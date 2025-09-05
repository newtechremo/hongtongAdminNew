import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { app, messaging } from 'firebase-admin';
import {
  FCM,
  FCM_TRANSACTIONS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  CreateFCMMessageDto,
  CreateFCMOptionDto,
  FCMBaseFCMOptions,
  FCMBaseMessage,
  FCMConditionMessage,
  FCMMulticastMessage,
  FCMNotification,
  FCMTokenMessage,
  FCMTopicMessage,
} from './dto/fcm-module-base.dto';
import {
  CreateFCMAndroidConfigDto,
  CreateFCMAndroidFCMOptionsDto,
  CreateFCMAndroidNotificationDto,
  CreateFCMAndroidNotificationLightSettings,
  CreateFCMApnsConfigDto,
  CreateFCMApnsFCMOptionsDto,
  CreateFCMApnsPayloadDto,
  CreateFCMApsAlertDto,
  CreateFCMApsCriticalSoundDto,
  CreateFCMApsDto,
  CreateFCMMessageTypeDto,
  CreateFCMNotificationDto,
  CreateFCMWebPushConfigDto,
  CreateFCMWebPushFcmOptionsDto,
  CreateFCMWebPushNotificationActionDto,
  CreateFCMWebPushNotificationDto,
} from './dto/create-fcm-notification.dto';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import {
  FCMAndroidConfig,
  FCMAndroidFCMOptions,
  FCMAndroidNotification,
  FCMAndroidNotificationLightSettings,
} from './dto/fcm-module-android.dto';
import {
  FCMApnsAps,
  FcmApnsConfig,
  FCMApnsFCMOptions,
  FCMApnsPayload,
  FCMApsAlert,
  FCMCriticalSound,
} from './dto/fcm-module-ios.dto';
import {
  FcmWebPushConfig,
  FCMWebPushFcmOptions,
  FCMWebPushNotification,
  FCMWebPushNotificationAction,
} from './dto/fcm-module-web-push.dto';
import { isString } from 'lodash';
import { FcmMessageTypeEnum } from './enum/fcm-message.enum';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { RemoFcmDataBaseDto } from './dto/remo-fcm-base-dto';
import { validate } from 'class-validator';
import { RemoLogger } from '../../logger/RemoLogger';
import { Environment } from '../../utils/EnvValidator';
import { ConfigService } from '@nestjs/config';
import { IReceiveFCMMessageDataPayload } from './interface/receiveFCMMessageDataPayload.interface';
import { calculateExponentialBackoff } from '../../utils/calculateUtil';
import { RetryAttemptSendFCMJobDataType } from '../scehdule-queue/fcm.processor';
import { Queue } from 'bullmq';
import { JobsOptions } from 'bullmq/dist/esm/types';
import { QueryRunner, Repository } from 'typeorm';
import { FcmTransactionEntity } from './entities/fcm-transaction.entity';
import { CreateFcmTransactionDto } from './dto/create-fcm-transaction.dto';
import {
  FindOneFcmTransactionBaseDto,
  FindOneRetryFCMTransactionDto,
} from './dto/find-fcm-transaction.dto';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { FCMTransactionGetOneForRetryDefaultSelect } from './constants/fcm-transaction.default-select';
import {
  FCMSendTransactionDocument,
  FcmSendTransactionSchema,
} from './schemas/fcm-send-transaction.schema';
import { Model } from 'mongoose';
import {
  FCMDeviceTokenDocument,
  FCMDeviceTokenSchema,
} from './schemas/fcm-device-token.schema';
import { InjectFCMQueue } from '../../decorators/inject-queue.decorator';
import App = app.App;
import BatchResponse = messaging.BatchResponse;

@Injectable()
export class FcmService {
  public readonly MULTICAST_TOKEN_LIST_MAX_SIZE = 500;
  public readonly MULTICAST_GENERATE_TASK_MAX_SIZE = 40;
  constructor(
    @Inject(FCM)
    private readonly fcmApp: App,
    @Inject(FCM_TRANSACTIONS_REPOSITORY)
    private readonly fcmTransactionsRepository: Repository<FcmTransactionEntity>,
    @Inject(FCMDeviceTokenSchema.getModelInjectName())
    private readonly fcmDeviceTokenDocumentModel: Model<FCMDeviceTokenDocument>,
    @Inject(FcmSendTransactionSchema.getModelInjectName())
    private readonly fcmSendHistoryDocumentModel: Model<FCMSendTransactionDocument>,
    @InjectFCMQueue()
    private readonly fcmQueue: Queue,
    private readonly logger: RemoLogger,
    private readonly configService: ConfigService,
  ) {}

  /**
   * generateFCMMessage 로 생성한 인스턴스의 타입에 따라서 FCM 메시지 전송하는 함수.
   * dryRun 은 기본 false 이지만 false 로 세팅하더라도 환경이 local, test 인 경우는 dryRun 으로 동작한다.
   * @param message
   * @param dryRun
   */
  async sendMessage<T>(message: FCMBaseMessage<T>, dryRun = false) {
    const nodeENV = this.configService.get('NODE_ENV');
    if (nodeENV === Environment.Local || nodeENV === Environment.Test)
      return 'test';
    const isAllowDryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test || dryRun;
    if (message instanceof FCMMulticastMessage) {
      const result = await this.fcmApp
        .messaging()
        .sendEachForMulticast(message, isAllowDryRun);
      return result;
    } else if (message instanceof FCMTokenMessage) {
      const result = await this.fcmApp.messaging().send(message, isAllowDryRun);
      return result;
    } else if (message instanceof FCMConditionMessage) {
      const result = await this.fcmApp.messaging().send(message, isAllowDryRun);
      return result;
    } else if (message instanceof FCMTopicMessage) {
      const result = await this.fcmApp.messaging().send(message, isAllowDryRun);
      return result;
    }
    throw new BadRequestException({
      message: `${BAD_REQUEST_RESPONSE_MESSAGE} The message format is not supported. The sendMessage method requires the message parameter to be one of the following message types: FCMMulticastMessage, FCMTokenMessage, FCMConditionMessage, or FCMTopicMessage.`,
    });
  }
  async sendMulticastMessageListWithOutRegisterJob<T>(
    messages: Array<FCMMulticastMessage<T>>,
    dryRun = false,
    queryRunner?: QueryRunner,
  ) {
    const settledResults = await Promise.allSettled(
      messages.map((message: FCMMulticastMessage<T>) =>
        this.sendMessage<T>(message, dryRun),
      ),
    );
    const fulfilledResponses = new Array<{
      message: FCMMulticastMessage<T>;
      response: BatchResponse;
    }>();
    const failureResponses = new Array<{
      message: FCMMulticastMessage<T>;
      response: BatchResponse;
    }>();
    const fulfilledBatchResponses = settledResults
      .filter((result) => result.status === 'fulfilled')
      .map(
        (fulfilled: PromiseFulfilledResult<BatchResponse>) => fulfilled.value,
      );
    const failureBatchResponses = fulfilledBatchResponses
      .filter((response: BatchResponse) => response.failureCount)
      .map((failureResponse: BatchResponse) =>
        failureResponse.responses.filter((response) => !response.success),
      )
      .flat();
    settledResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        /**
         * fullfiled 중에 value 인 BatchResponse 가 실패한 내역이 있는 response 일 때 failureResponses(재전송 시도 대상) 만들도록 한다.
         */
        const fulfilledResult = (
          result as PromiseFulfilledResult<BatchResponse>
        ).value;
        if (!fulfilledResult.failureCount) {
          fulfilledResponses.push({
            message: messages[index],
            response: fulfilledResult,
          });
          return;
        }
        failureResponses.push({
          message: messages[index],
          response: fulfilledResult,
        });
      }
    });
    const isRejectedData = settledResults
      .filter((result) => result.status === 'rejected')
      .map((result: PromiseRejectedResult) => result.reason);

    /**
     * reject 된 요청은 잘못된 요청이 만들어진 경우라고 보고(axios 네트워크 에러 및 파라미터 발리데이션 에러) 재전송 처리 하지 않는다.
     * fulfilled 된 요청중 failure 한 메시지 전송만 재전송 처리 하도록 한다.
     *
     * 재전송은 재전송 Queue 에 delay(지수 백오프) 작업으로 등록하고 2번 재시도 해보고 안되면 실패로 처리하고 작업 다시 등록하지 않는다.
     * 재시도중 성공한 것은 다음 작업에서 제외하고 실패한 것 만 작업에 들어가도록 한다.
     *
     * BullMQ Message Size 10,0000 byte 로 제한 걸어놔서 토큰데이터만 580여개 들어가면 꽉 참.
     * 해당 데이터는 DB 저장하고 (그룹 키로 Transaction UUID 발행) 해당 Transaction UUID 로 조회해서 전송하도록 수정.
     */
    const isRetryAttempt = failureResponses.length !== 0;
    return {
      fulfilledBatchResponses,
      isRejectedData,
      failureBatchResponses,
      failureResponses,
      isRetryAttempt,
    };
  }
  async sendMulticastMessageList<T>(
    messages: Array<FCMMulticastMessage<T>>,
    dryRun = false,
    queryRunner?: QueryRunner,
    attemptCount = 0,
  ) {
    if (attemptCount < 0)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} sendMulticastMessageList invalid attemptCount. attemptCount must be greaterThanOrEqual 0 `,
      });
    const {
      fulfilledBatchResponses,
      isRejectedData,
      failureBatchResponses,
      failureResponses,
      isRetryAttempt,
    } = await this.sendMulticastMessageListWithOutRegisterJob<T>(
      messages,
      dryRun,
      queryRunner,
    );
    if (!isRetryAttempt)
      return {
        fulfilledBatchResponses,
        isRejectedData,
        failureBatchResponses,
        failureResponses,
        isRetryAttempt,
      };
    /**
     * reject 된 요청은 잘못된 요청이 만들어진 경우라고 보고(axios 네트워크 에러 및 파라미터 발리데이션 에러) 재전송 처리 하지 않는다.
     * fulfilled 된 요청중 failure 한 메시지 전송만 재전송 처리 하도록 한다.
     *
     * 재전송은 재전송 Queue 에 delay(지수 백오프) 작업으로 등록하고 2번 재시도 해보고 안되면 실패로 처리하고 작업 다시 등록하지 않는다.
     * 재시도중 성공한 것은 다음 작업에서 제외하고 실패한 것 만 작업에 들어가도록 한다.
     *
     * BullMQ Message Size 10,0000 byte 로 제한 걸어놔서 토큰데이터만 580여개 들어가면 꽉 참.
     * 해당 데이터는 DB 저장하고 (그룹 키로 Transaction UUID 발행) 해당 Transaction UUID 로 조회해서 전송하도록 수정.
     */
    const failureMessages = failureResponses.map(
      (failureResponse) => failureResponse.message,
    );
    const createFcmTransactionDto = new CreateFcmTransactionDto({
      messages: failureMessages,
      isRetryTransaction: true,
    });
    const fcmTransaction = await this.saveFCMTransaction(
      createFcmTransactionDto,
      queryRunner,
    );
    const jobSequenceNo = attemptCount ? attemptCount : 0;
    const firstJobDelayMS = calculateExponentialBackoff(jobSequenceNo);
    const retryFCMJobName = this.generateFCMSendRetryJobName();
    const retryFCMJobData: RetryAttemptSendFCMJobDataType<T> = {
      jobName: retryFCMJobName,
      jobSequenceNo,
      transactionUUID: fcmTransaction.uuid,
      issuedAt: new Date(),
    };
    const retryFCMJobOptions: JobsOptions = {
      jobId: fcmTransaction.uuid,
      delay: firstJobDelayMS,
      removeOnComplete: true,
      removeOnFail: {
        count: 1000,
        age: 24 * 3600, // 1일 유지.
      },
    };
    const job = await this.fcmQueue.add(
      retryFCMJobName,
      retryFCMJobData,
      retryFCMJobOptions,
    );
    return {
      fulfilledBatchResponses,
      isRejectedData,
      failureBatchResponses,
      failureResponses,
      isRetryAttempt,
      job,
    };
  }
  /**
   * 동시에 최대 전송할 수 있는 대상 토큰 500개 단위로 전달된 모든 토큰의 Multicast Message 생성시 사용하는 함수.
   * 최대 500개 토큰을 가지고 있는 MultiCast Message 리스트 생성.
   * @param params
   * @param tokens
   */
  async generateALLFCMMulticastMessageList<T>(
    params: CreateFCMMessageDto<T>,
    tokens: Array<string>,
    transactionUUID?: string,
  ): Promise<{
    messages: Array<FCMMulticastMessage<T>>;
    isALLCreate: boolean;
  }> {
    let isALLCreate = false;
    const messages = [];
    while (!isALLCreate) {
      const generatedMessageList = await this.generateFCMMulticastMessageList(
        params,
        tokens,
        transactionUUID,
      );
      isALLCreate = generatedMessageList.isALLCreate;
      messages.push(...generatedMessageList.messages);
    }
    return {
      messages,
      isALLCreate,
    };
  }

  /**
   * 동시에 최대 전송할 수 있는 대상 토큰 500개 단위로 Multicast Message 생성시 사용하는 함수.
   * 최대 500개 토큰을 가지고 있는 MultiCast Message 리스트 생성. 단 최대 40개까지만 생성가능
   * 즉 20000개 토큰 대상으로 메시지 전송. 그외에는 버린다.
   * @param params
   * @param tokens
   * @param transactionUUID
   */
  async generateFCMMulticastMessageList<T>(
    params: CreateFCMMessageDto<T>,
    tokens: Array<string>,
    transactionUUID?: string,
  ): Promise<{
    messages: Array<FCMMulticastMessage<T>>;
    isALLCreate: boolean;
  }> {
    const generateMessageTasks = [];
    let iterationCount = 0;
    let isALLCreate = true;
    while (tokens.length > 0) {
      if (iterationCount >= this.MULTICAST_GENERATE_TASK_MAX_SIZE) {
        isALLCreate = false;
        break;
      }
      iterationCount += 1;
      // 배열의 첫 번째 요소를 제거
      generateMessageTasks.push(
        this.generateFCMMessage(
          params,
          new CreateFCMMessageTypeDto({
            tokens: tokens.splice(0, this.MULTICAST_TOKEN_LIST_MAX_SIZE),
          }),
          FcmMessageTypeEnum.MULTICAST,
          transactionUUID,
        ),
      );
    }
    const messages = await Promise.all(generateMessageTasks);
    return { messages, isALLCreate };
  }

  /**
   * FCM 메시지 전송 종류(인터페이스) 에 따른 validation Class 생성 함수.
   * 세팅하지 않을 곳은 null 도 세팅하지 않도록 주의 하도록 한다.(Non nullable, Non required)
   * @param params
   * @param createTypeParams
   * @param messageType
   * @param transactionUUID
   */
  async generateFCMMessage<T>(
    params: CreateFCMMessageDto<T>,
    createTypeParams: CreateFCMMessageTypeDto,
    messageType: FcmMessageTypeEnum,
    transactionUUID?: string,
  ) {
    let fcmMessage: FCMBaseMessage<T>;
    switch (messageType) {
      case FcmMessageTypeEnum.SINGLE:
        fcmMessage = new FCMTokenMessage();
        (fcmMessage as FCMTokenMessage<T>).token = createTypeParams.token;
        break;
      case FcmMessageTypeEnum.TOPIC:
        fcmMessage = new FCMTopicMessage();
        (fcmMessage as FCMTopicMessage<T>).topic = createTypeParams.topic;
        break;
      case FcmMessageTypeEnum.CONDITIONAL:
        fcmMessage = new FCMConditionMessage();
        (fcmMessage as FCMConditionMessage<T>).condition =
          createTypeParams.condition;
        break;
      case FcmMessageTypeEnum.MULTICAST:
        fcmMessage = new FCMMulticastMessage();
        (fcmMessage as FCMMulticastMessage<T>).tokens = createTypeParams.tokens;
        break;
      default:
        fcmMessage = new FCMTokenMessage();
        (fcmMessage as FCMTokenMessage<T>).token = createTypeParams.token;
        break;
    }
    if (params.data) {
      if (!(params.data instanceof RemoFcmDataBaseDto))
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} generateFCMMessage params.data must be extends RemoFcmDataBaseDto`,
        });
      if (transactionUUID) params.data.transactionUUID = transactionUUID;
      fcmMessage.data = params.data;
    }
    if (params.notification)
      fcmMessage.notification = this.generateFCMNotification(
        params.notification,
      );
    if (params.android)
      fcmMessage.android = this.generateFCMAndroidConfig<T>(
        params.android,
        transactionUUID,
      );
    if (params.apns)
      fcmMessage.apns = this.generateFCMApnsConfig<T>(
        params.apns,
        transactionUUID,
      );
    if (params.webpush)
      fcmMessage.webpush = this.generateFCMWebPushConfig<T>(
        params.webpush,
        transactionUUID,
      );
    if (params.fcmOptions)
      fcmMessage.fcmOptions = this.generateFCMBaseFCMOptions(
        fcmMessage.fcmOptions,
      );
    const isErrors = await validate(fcmMessage);
    this.logger.log(isErrors);
    if (isErrors.length)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE}`,
        errors: isErrors,
      });
    return fcmMessage;
  }

  generateFCMDataPayloadForSend<T>(
    params: RemoFcmDataBaseDto<T>,
  ): Record<string, string> {
    const payload = params.transactionUUID
      ? { transactionUUID: params.transactionUUID }
      : {};
    return params.receiverUUID
      ? Object.assign(payload, {
          isRemoFCM: JSON.stringify(params.isRemoFCM),
          receiverUUID: JSON.stringify(params.receiverUUID),
          data: JSON.stringify(params.data),
          resourceType: JSON.stringify(params.resourceType),
        })
      : Object.assign(payload, {
          isRemoFCM: JSON.stringify(params.isRemoFCM),
          data: JSON.stringify(params.data),
          resourceType: JSON.stringify(params.resourceType),
        });
  }
  generateFCMDataPayloadForReceive<T>(
    params: RemoFcmDataBaseDto<T>,
  ): IReceiveFCMMessageDataPayload<T> {
    return params.receiverUUID
      ? {
          isRemoFCM: params.isRemoFCM,
          receiverUUID: params.receiverUUID,
          data: params.data,
          resourceType: params.resourceType,
        }
      : {
          isRemoFCM: params.isRemoFCM,
          data: params.data,
          resourceType: params.resourceType,
        };
  }
  generateFCMNotification(params: CreateFCMNotificationDto): FCMNotification {
    const plain = instanceToPlain(params);
    const fcmNotification = new FCMNotification();
    Object.entries(plain).forEach(([key, value]) => {
      fcmNotification[key] = value;
    });
    return fcmNotification;
  }
  generateFCMBaseFCMOptions(params: CreateFCMOptionDto) {
    const plain = instanceToPlain(params);
    const fcmBaseFCMOptions = new FCMBaseFCMOptions();
    Object.entries(plain).forEach(([key, value]) => {
      fcmBaseFCMOptions[key] = value;
    });
    return fcmBaseFCMOptions;
  }
  generateFCMWebPushConfig<T>(
    params: CreateFCMWebPushConfigDto,
    transactionUUID?: string,
  ): FcmWebPushConfig {
    const plain = instanceToPlain(params);
    const fcmWebPushConfig = new FcmWebPushConfig();
    Object.entries(plain).forEach(([key, value]) => {
      if (key === 'notification') {
        fcmWebPushConfig[key] = this.generateFCMWebPushNotification(value);
        return;
      } else if (key === 'fcmOptions') {
        fcmWebPushConfig[key] = this.generateFCMWebPushFcmOptions(value);
        return;
      } else if (key === 'data') {
        if (transactionUUID) value.transactionUUID = transactionUUID;
        fcmWebPushConfig[key] = this.generateFCMDataPayloadForSend<T>(value);
        return;
      }
      fcmWebPushConfig[key] = value;
    });
    return fcmWebPushConfig;
  }
  generateFCMWebPushNotification(params: CreateFCMWebPushNotificationDto) {
    const plain = instanceToPlain(params);
    const fcmWebPushNotification = new FCMWebPushNotification();
    Object.entries(plain).forEach(([key, value]) => {
      if (key === 'actions') {
        fcmWebPushNotification[key] =
          this.generateFCMWebPushNotificationActions(value);
        return;
      }
      fcmWebPushNotification[key] = value;
    });
    return fcmWebPushNotification;
  }
  generateFCMWebPushNotificationActions(
    params: Array<CreateFCMWebPushNotificationActionDto>,
  ) {
    const plain = instanceToPlain(params);
    const fcmWebPushNotificationAction = plain.map((elem: any) =>
      plainToInstance(FCMWebPushNotificationAction, elem),
    );
    return fcmWebPushNotificationAction;
  }
  generateFCMWebPushFcmOptions(params: CreateFCMWebPushFcmOptionsDto) {
    const plain = instanceToPlain(params);
    const fcmWebPushFcmOptions = new FCMWebPushFcmOptions();
    Object.entries(plain).forEach(([key, value]) => {
      fcmWebPushFcmOptions[key] = value;
    });
    return fcmWebPushFcmOptions;
  }
  generateFCMApnsConfig<T>(
    params: CreateFCMApnsConfigDto,
    transactionUUID?: string,
  ): FcmApnsConfig {
    const plain = instanceToPlain(params);
    const fcmApnsConfig = new FcmApnsConfig();
    Object.entries(plain).forEach(([key, value]) => {
      if (key === 'payload') {
        fcmApnsConfig[key] = this.generateFCMApns<T>(value, transactionUUID);
        return;
      } else if (key === 'fcmOptions') {
        fcmApnsConfig[key] = this.generateFCMApnsFCMOptions(value);
        return;
      }
      fcmApnsConfig[key] = value;
    });
    return fcmApnsConfig;
  }
  generateFCMApns<T>(
    params: CreateFCMApnsPayloadDto,
    transactionUUID?: string,
  ) {
    const plain = instanceToPlain(params);
    const fcmApnsPayload = new FCMApnsPayload();
    Object.entries(plain).forEach(([key, value]) => {
      if (key === 'aps') {
        fcmApnsPayload[key] = this.generateFCMAps(value);
        return;
      } else if (key === 'data') {
        if (transactionUUID) value.transactionUUID = transactionUUID;
        fcmApnsPayload[key] = this.generateFCMDataPayloadForSend<T>(value);
        return;
      }
      fcmApnsPayload[key] = value;
    });
    return fcmApnsPayload;
  }
  generateFCMApnsFCMOptions(params: CreateFCMApnsFCMOptionsDto) {
    const plain = instanceToPlain(params);
    const fcmApnsFCMOptions = new FCMApnsFCMOptions();
    Object.entries(plain).forEach(([key, value]) => {
      fcmApnsFCMOptions[key] = value;
    });
    return fcmApnsFCMOptions;
  }

  generateFCMAps(params: CreateFCMApsDto) {
    const plain = instanceToPlain(params);
    const fcmApnsAps = new FCMApnsAps();
    Object.entries(plain).forEach(([key, value]) => {
      if (key === 'alert') {
        if (isString(value)) {
          fcmApnsAps[key] = value;
          return;
        }
        fcmApnsAps[key] = this.generateFCMApsAlert(value);
        return;
      } else if (key === 'sound') {
        if (isString(value)) {
          fcmApnsAps[key] = value;
          return;
        }
        fcmApnsAps[key] = this.generateFCMApsCriticalSound(value);
        return;
      }
      fcmApnsAps[key] = value;
    });
    return fcmApnsAps;
  }
  generateFCMApsAlert(params: CreateFCMApsAlertDto) {
    const plain = instanceToPlain(params);
    const fcmApsAlert = new FCMApsAlert();
    Object.entries(plain).forEach(([key, value]) => {
      fcmApsAlert[key] = value;
    });
    return fcmApsAlert;
  }
  generateFCMApsCriticalSound(params: CreateFCMApsCriticalSoundDto) {
    const plain = instanceToPlain(params);
    const fcmCriticalSound = new FCMCriticalSound();
    Object.entries(plain).forEach(([key, value]) => {
      fcmCriticalSound[key] = value;
    });
    return fcmCriticalSound;
  }
  generateFCMAndroidConfig<T>(
    params: CreateFCMAndroidConfigDto,
    transactionUUID?: string,
  ): FCMAndroidConfig {
    const plain = instanceToPlain(params);
    const fcmAndroidConfig = new FCMAndroidConfig();
    Object.entries(plain).forEach(([key, value]) => {
      if (key === 'notification') {
        fcmAndroidConfig[key] = this.generateFCMAndroidNotification(value);
        return;
      } else if (key === 'data') {
        if (transactionUUID) value.transactionUUID = transactionUUID;
        fcmAndroidConfig[key] = this.generateFCMDataPayloadForSend<T>(value);
        return;
      } else if (key === 'fcmOptions') {
        fcmAndroidConfig[key] = this.generateFCMAndroidFCMOptions(value);
        return;
      }
      fcmAndroidConfig[key] = value;
    });
    return fcmAndroidConfig;
  }
  generateFCMAndroidNotification(params: CreateFCMAndroidNotificationDto) {
    const plain = instanceToPlain(params);
    const fcmAndroidNotification = new FCMAndroidNotification();
    Object.entries(plain).forEach(([key, value]) => {
      if (key === 'lightSettings') {
        fcmAndroidNotification[key] =
          this.generateFCMAndroidNotificationLightSettings(value);
        return;
      }
      fcmAndroidNotification[key] = value;
    });
    return fcmAndroidNotification;
  }

  generateFCMAndroidFCMOptions(params: CreateFCMAndroidFCMOptionsDto) {
    const plain = instanceToPlain(params);
    const androidFCMOptions = new FCMAndroidFCMOptions();
    Object.entries(plain).forEach(([key, value]) => {
      androidFCMOptions[key] = value;
    });
    return androidFCMOptions;
  }

  generateFCMAndroidNotificationLightSettings(
    params: CreateFCMAndroidNotificationLightSettings,
  ) {
    const plain = instanceToPlain(params);
    const androidNotificationLightSettings =
      new FCMAndroidNotificationLightSettings();
    Object.entries(plain).forEach(([key, value]) => {
      androidNotificationLightSettings[key] = value;
    });
    return androidNotificationLightSettings;
  }
  generateFCMSendRetryJobName() {
    const defaultJobName = 'FCM Retry Job For';
    return `${defaultJobName} Message`;
  }
  saveFCMTransaction<T>(
    params: CreateFcmTransactionDto<T>,
    queryRunner?: QueryRunner,
  ) {
    const { messages, isRetryTransaction } = params;
    const plainMessages = instanceToPlain(messages);
    const entityParams = {
      messages: JSON.stringify(plainMessages),
      isRetryTransaction,
    };
    if (queryRunner) {
      const fcmTransactionEntity = queryRunner.manager.create(
        FcmTransactionEntity,
        entityParams,
      );
      return queryRunner.manager.save(
        FcmTransactionEntity,
        fcmTransactionEntity,
      );
    }
    const fcmTransactionEntity =
      this.fcmTransactionsRepository.create(entityParams);
    return this.fcmTransactionsRepository.save(fcmTransactionEntity);
  }

  async getOneFCMTransaction(
    params: FindOneFcmTransactionBaseDto,
    queryRunner?: QueryRunner,
  ) {
    if (params instanceof FindOneRetryFCMTransactionDto)
      return this.getOneRetryFCMTransaction(params, queryRunner);
    const findOneOptions: FindOneOptions<FcmTransactionEntity> = {
      select: FCMTransactionGetOneForRetryDefaultSelect,
      where: {
        uuid: params.uuid,
      },
      withDeleted: false,
    };
    if (queryRunner) {
      const fcmTransactionEntity = await queryRunner.manager.findOne(
        FcmTransactionEntity,
        findOneOptions,
      );
      return fcmTransactionEntity;
    }
    const fcmTransactionEntity = await this.fcmTransactionsRepository.findOne(
      findOneOptions,
    );
    return fcmTransactionEntity;
  }
  async getOneRetryFCMTransaction(
    params: FindOneRetryFCMTransactionDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<FcmTransactionEntity> = {
      select: FCMTransactionGetOneForRetryDefaultSelect,
      where: {
        uuid: params.uuid,
        isRetryTransaction: true,
      },
      withDeleted: false,
    };
    if (queryRunner) {
      const fcmTransactionEntity = await queryRunner.manager.findOne(
        FcmTransactionEntity,
        findOneOptions,
      );
      return fcmTransactionEntity;
    }
    const fcmTransactionEntity = await this.fcmTransactionsRepository.findOne(
      findOneOptions,
    );
    return fcmTransactionEntity;
  }
}
