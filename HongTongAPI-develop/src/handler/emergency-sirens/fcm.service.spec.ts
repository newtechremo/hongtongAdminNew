import { Test, TestingModule } from '@nestjs/testing';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { BadRequestException, Logger } from '@nestjs/common';
import { EmergencySirensModule } from './emergency-sirens.module';
import { HttpService } from '@nestjs/axios';
import { fcmProvider } from './fcm.provider';
import { ConfigService } from '@nestjs/config';
import { FcmService } from './fcm.service';
import {
  DATA_SOURCE,
  FCM,
  FCM_TRANSACTIONS_REPOSITORY,
  REDIS,
} from '../../constants/ProvideConstants';
import { app, messaging } from 'firebase-admin';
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
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
  FCMNotification,
  FCMTokenMessage,
} from './dto/fcm-module-base.dto';
import { validate } from 'class-validator';
import { DatabaseModule } from '../../database/database.module';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  FcmWebPushConfig,
  FCMWebPushFcmOptions,
  FCMWebPushNotification,
  FCMWebPushNotificationAction,
} from './dto/fcm-module-web-push.dto';
import { FCMDirEnum } from './enum/fcm-web.enum';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  FCMApnsAps,
  FcmApnsConfig,
  FCMApnsFCMOptions,
  FCMApnsPayload,
  FCMApsAlert,
  FCMCriticalSound,
} from './dto/fcm-module-ios.dto';
import {
  FCMAndroidConfig,
  FCMAndroidFCMOptions,
  FCMAndroidNotification,
  FCMAndroidNotificationLightSettings,
} from './dto/fcm-module-android.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
  FCMNotificationProxyEnum,
  FCMNotificationVisibilityEnum,
} from './enum/fcm-android.enum';
import { FcmMessageTypeEnum } from './enum/fcm-message.enum';
import { IReceiveFCMMessageDataPayload } from './interface/receiveFCMMessageDataPayload.interface';
import { instanceToPlain } from 'class-transformer';
import { User } from '../users/entities/user.entity';
import { SendSystemLeaveAlarmDto } from '../scehdule-queue/dto/send-system-leave-alarm.dto';
import { SendResponse } from 'firebase-admin/lib/messaging/messaging-api';
import { FirebaseError } from 'firebase-admin/lib/app';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import {
  ATTENDANCE_PROCESSOR,
  BULL_ATTENDANCE_QUEUE,
  BULL_FCM_QUEUE,
  BULL_INITIALIZATION_QUEUE,
  BULL_QUEUE,
  BULL_TONG_PLACE_STATE_QUEUE,
  BULL_USER_REMOVE_QUEUE,
  FCM_PROCESSOR,
  INITIALIZATION_PROCESSOR,
  PAYMENT_PROCESSOR,
  TONG_PLACE_STATE_PROCESSOR,
  USER_REMOVE_PROCESSOR,
} from '../../constants/QueueNameConstants';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { Queue } from 'bullmq';
import { delay } from '../../utils/TestUtil';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import Redis from 'ioredis';
import { redisProviders } from '../../redis/redis.provider';
import { CreateFcmTransactionDto } from './dto/create-fcm-transaction.dto';
import { FcmTransactionEntity } from './entities/fcm-transaction.entity';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import mongoose from 'mongoose';
import { GlobalHttpModule } from '../http.module';
import App = app.App;
import BatchResponse = messaging.BatchResponse;

function createValidWebPushNotificationActions() {
  const params = [new CreateFCMWebPushNotificationActionDto()];
  params[0].action = '동작';
  params[0].icon = 'https://example.com/icons/1.jpeg';
  params[0].title = '동작 제목';
  return params;
}
function createValidWebPushNotificationDto() {
  const params = new CreateFCMWebPushNotificationDto();
  params.title = '알림 제목';
  params.body = '알림 내용';
  params.dir = FCMDirEnum.ltr;
  params.actions = createValidWebPushNotificationActions();
  params.badge = 'https://example.com/badges/1.jpeg';
  params.icon = 'https://example.com/icons/1.jpeg';
  params.image = 'https://example.com/images/1.jpeg';
  params.lang = 'ko-KR';
  params.renotify = true;
  params.requireInteraction = true;
  params.silent = true;
  params.tag = '태그';
  params.timestamp = Date.now();
  params.vibrate = [200, 100, 100];
  return params;
}

function createValidWebPushFcmOptionsDto() {
  const params = new CreateFCMWebPushFcmOptionsDto();
  params.link = 'https://example.com/images/1.jpeg';
  return params;
}

function createValidWebPushFcmConfigDto(
  webPushNotificationDto: CreateFCMWebPushNotificationDto,
  webPushFcmOptionsDto: CreateFCMWebPushFcmOptionsDto,
) {
  const params = new CreateFCMWebPushConfigDto();
  params.headers = {};
  params.notification = webPushNotificationDto;
  params.fcmOptions = webPushFcmOptionsDto;
  params.data = {
    resource: JSON.stringify({ uuid: generateUUID() }),
    resourceType: 'Contractor',
  };
  return params;
}

function createValidFCMCriticalSoundDto() {
  const params = new CreateFCMApsCriticalSoundDto();
  params.name = '소리이름';
  params.critical = true;
  params.volume = 1.0;
  return params;
}

function createValidFCMApsAlertDto() {
  const params = new CreateFCMApsAlertDto();
  params.title = '알림제목';
  params.subtitle = '알림 부제목';
  params.body = '알림 내용';
  params.locKey = 'Localizable.strings key';
  params.locArgs = ['Localizable.strings key 대체 문자'];
  params.titleLocKey = '알림 제목 대신 사용할 Localizable.strings key';
  params.titleLocArgs = ['titleLocKey 대체 문자'];
  params.subtitleLocKey = '알림 부제목 대신 사용할 Localizable.strings key';
  params.subtitleLocArgs = ['subtitleLocKey 대체 문자'];
  params.actionLocKey = '문서에는 없어서 알 수 없음';
  params.launchImage = '이미지 파일 이름';
  return params;
}

function createValidFCMApsDto() {
  const params = new CreateFCMApsDto();
  params.alert = createValidFCMApsAlertDto();
  params.sound = createValidFCMCriticalSoundDto();
  params.badge = 1;
  params.category = 'dd';
  params.mutableContent = true;
  params.contentAvailable = true;
  params.threadId = generateUUID();
  return params;
}

function createValidFcmApnsFCMOptionsDto() {
  const params = new CreateFCMApnsFCMOptionsDto();
  params.analyticsLabel = '분석 데이터 라벨';
  params.imageUrl = 'https://example.com/images/1.jpeg';
  return params;
}

function createValidFCMApnsDto() {
  const params = new CreateFCMApnsPayloadDto();
  params.aps = createValidFCMApsDto();
  return params;
}

function createValidFCMApnsConfigDto() {
  const params = new CreateFCMApnsConfigDto();
  params.headers = {
    priority: '5',
  };
  params.payload = createValidFCMApnsDto();
  params.fcmOptions = createValidFcmApnsFCMOptionsDto();
  return params;
}

function createValidFCMAndroidNotificationLightSettingsDto() {
  const params = new CreateFCMAndroidNotificationLightSettings();
  params.color = 'ffffff';
  params.lightOnDurationMillis = 1234;
  params.lightOffDurationMillis = 1234;
  return params;
}

function createValidFCMAndroidFCMOptionsDto() {
  const params = new CreateFCMAndroidFCMOptionsDto();
  params.analyticsLabel = '데이터 분석용 라벨';
  return params;
}

function createValidFCMAndroidNotificationDto() {
  const params = new CreateFCMAndroidNotificationDto();
  params.title = '알림 제목';
  params.body = '알림 내용';
  params.icon = '알림 아이콘 Drawable.id';
  params.color = 'ffffff';
  params.sound = '알림음 /res/raw/ 파일이름';
  params.tag = '알림 대체 식별자';
  params.clickAction = '클릭시 인텐트 필터 action';
  params.bodyLocKey = '알림 내용 문자열리소스 키.';
  params.bodyLocArgs = ['bodyLocKey 대체용 키'];
  params.titleLocKey = '알림 제목 문자열리소스 키.';
  params.titleLocArgs = ['titleLocKey 대체용 키'];
  params.channelId = '알림 채널 아이디.';
  params.ticker = '접근성 티커 텍스트';
  params.sticky = false;
  params.eventTimestamp = new Date().toISOString() as unknown as Date;
  params.localOnly = true;
  params.priority = FCMNotificationPriorityEnum.max;
  params.defaultSound = true;
  params.defaultVibrateTimings = true;
  params.defaultLightSettings = true;
  params.lightSettings = createValidFCMAndroidNotificationLightSettingsDto();
  params.vibrateTimingsMillis = [0];
  params.visibility = FCMNotificationVisibilityEnum.public;
  params.notificationCount = 1;
  params.image = '이미지 유알엘';
  params.proxy = FCMNotificationProxyEnum.allow;
  return params;
}

function createValidFCMAndroidConfigDto() {
  const dto = new CreateFCMApnsPayloadDto();
  const data: IReceiveFCMMessageDataPayload<CreateFCMApnsPayloadDto> = {
    data: JSON.stringify(dto),
    resourceType: 'Contractor',
    isRemoFCM: JSON.stringify(true),
  };
  const params = new CreateFCMAndroidConfigDto();
  params.collapseKey = 'key';
  params.priority = AndroidMessagePriorityEnum.high;
  params.ttl = '123' as unknown as number;
  params.restrictedPackageName = 'com.example.com';
  params.data = instanceToPlain(data);
  params.notification = createValidFCMAndroidNotificationDto();
  params.fcmOptions = createValidFCMAndroidFCMOptionsDto();
  return params;
}

function createValidFCMNotificationDto() {
  const params = new CreateFCMNotificationDto();
  params.title = '테스트 타이틀';
  params.body = '테스트 타이틀';
  params.imageUrl = 'https://example.com/images/1.jpeg';
  return params;
}

describe('FCM Service spec', () => {
  const iosDeviceToken =
    'd-gEVW3LqkClvZ5E9GfPf2:APA91bGaLMPbw3CC5voR5DwhGSGWUU4M9OYhARfeDRaMIq_IO1G0lUhL3rZc4sG9SZlphE0_2_1ci_RuAMk0WLHpgYWIetFn3jBc0_tk1htuCNIizaShPxBkngFF-3FFCk15-ic312Zl';
  const androidDeviceToken =
    'fOMbu8W6Sl6UX0TtGftdZb:APA91bEY9aFZegf92uNy4gVdFrrbxx2WvFNki4U8i_X_rFc8vAXhDQPxtmxk9luqZ99tp-EZ-LNkqMapBodFVcz-DH4bMdChdL00ciwZ7kwolUq2HoXrHzp8GHscHVjkByxonYRhMr6L';
  const MockTokenTotalLength = 500 * 40 * 1;
  let module: TestingModule;
  let dataSource: DataSource;
  let fcmApp: App;
  let redis: Redis;
  let initializationProcessor: InitializationProcessor;
  let userRemoveProcessor: UserRemoveProcessor;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let fcmProcessor: FCMProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
  let fcmQueue: Queue;
  let httpService: HttpService;
  let fcmService: FcmService;
  let configService: ConfigService;

  let fcmTransactionsRepository: Repository<FcmTransactionEntity>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [],
      providers: [...redisProviders, fcmProvider, ConfigService, FcmService],
      imports: [
        DatabaseModule,
        MongodbModule.forRootAsync(
          [join(__dirname, '**', '*.schema{.ts,.js}')],
          {
            autoIndex: true,
            autoCreate: true,
            authSource: 'admin',
            connectTimeoutMS: 1000 * 10,
            socketTimeoutMS: 1000 * 10,
            minPoolSize: 10,
            maxPoolSize: 20,
          },
        ),
        MongoProvidersModule,
        RemoLoggerModule.register(new Logger(EmergencySirensModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    await module.init();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    redis = module.get<Redis>(REDIS);
    fcmApp = module.get<App>(FCM);
    paymentProcessor = module.get<PaymentProcessor>(PAYMENT_PROCESSOR);
    attendanceProcessor = module.get<AttendanceProcessor>(ATTENDANCE_PROCESSOR);
    tongPlaceStateProcessor = module.get<TongPlaceStateProcessor>(
      TONG_PLACE_STATE_PROCESSOR,
    );
    initializationProcessor = module.get<InitializationProcessor>(
      INITIALIZATION_PROCESSOR,
    );
    userRemoveProcessor = module.get<UserRemoveProcessor>(
      USER_REMOVE_PROCESSOR,
    );
    fcmProcessor = module.get<FCMProcessor>(FCM_PROCESSOR);
    initializationQueue = module.get(BULL_INITIALIZATION_QUEUE);
    userRemoveQueue = module.get(BULL_USER_REMOVE_QUEUE);
    paymentQueue = module.get<Queue>(BULL_QUEUE);
    attendanceQueue = module.get<Queue>(BULL_ATTENDANCE_QUEUE);
    tongPlaceStateQueue = module.get<Queue>(BULL_TONG_PLACE_STATE_QUEUE);
    fcmQueue = module.get<Queue>(BULL_FCM_QUEUE);
    httpService = module.get<HttpService>(HttpService);
    fcmService = module.get<FcmService>(FcmService);
    configService = module.get<ConfigService>(ConfigService);

    fcmTransactionsRepository = module.get<Repository<FcmTransactionEntity>>(
      FCM_TRANSACTIONS_REPOSITORY,
    );
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await fcmApp.delete();
    await Promise.all([
      paymentQueue.close(),
      attendanceQueue.close(),
      tongPlaceStateQueue.close(),
      userRemoveQueue.close(),
      initializationQueue.close(),
      fcmQueue.close(),
    ]);
    await delay(300);
    await Promise.all([
      paymentProcessor.worker.close(),
      attendanceProcessor.worker.close(),
      tongPlaceStateProcessor.worker.close(),
      userRemoveProcessor.worker.close(),
      initializationProcessor.worker.close(),
      fcmProcessor.worker.close(),
    ]);

    await fcmTransactionsRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe('fcmService.generateFCMNotification spec', () => {
    it('should return valid FCMNotification instance', async () => {
      const params = createValidFCMNotificationDto();
      const fcmNotificationInstance =
        fcmService.generateFCMNotification(params);
      expect(fcmNotificationInstance).toBeInstanceOf(FCMNotification);
      const isErrors = await validate(fcmNotificationInstance);
      expect(isErrors.length).toEqual(0);
    });
    it('should return invalid FCMNotification instance', async () => {
      const params = new CreateFCMNotificationDto();
      params.title = 1 as unknown as string;
      params.body = true as unknown as string;
      params.imageUrl = 'data';
      const fcmNotificationInstance =
        fcmService.generateFCMNotification(params);
      expect(fcmNotificationInstance).toBeInstanceOf(FCMNotification);
      const isErrors = await validate(fcmNotificationInstance);
      expect(isErrors.length).toEqual(3);
    });
  });
  describe('fcmService.generateFCMMulticastMessageList spec', () => {
    it('should return spliced Multicast message(isALLCreate = true)', async () => {
      const messageTypeDto = new CreateFCMMessageTypeDto();
      messageTypeDto.tokens = [];
      const notification = {
        title: `시스템 퇴근 알림`,
        body: `퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다.`,
      };
      const dataPayloadDto = new SendSystemLeaveAlarmDto({
        resourceType: 'TongPlaceAttendanceInfo',
        data: instanceToPlain({ a: 'ddd' }),
      });
      const messageParam = new CreateFCMMessageDto<User>();
      messageParam.notification = notification;
      messageParam.webpush = {
        notification: {
          ...notification,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      messageParam.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: notification,
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          ...notification,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      Array.from({ length: MockTokenTotalLength }, (k, v) => {
        messageTypeDto.tokens.push(iosDeviceToken + v);
      });
      const message = await fcmService.generateFCMMulticastMessageList(
        messageParam,
        messageTypeDto.tokens,
      );
      expect(message.messages).toBeInstanceOf(Array);
      expect(message.messages.length).toEqual(
        fcmService.MULTICAST_GENERATE_TASK_MAX_SIZE,
      );
      expect(message.isALLCreate).toEqual(true);
      message.messages.forEach((message: FCMMulticastMessage<User>) => {
        expect(message.tokens.length).toEqual(
          fcmService.MULTICAST_TOKEN_LIST_MAX_SIZE,
        );
      });
    });
    it('should return spliced Multicast message(isALLCreate = false)', async () => {
      const messageTypeDto = new CreateFCMMessageTypeDto();
      messageTypeDto.tokens = [];
      const notification = {
        title: `시스템 퇴근 알림`,
        body: `퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다.`,
      };
      const dataPayloadDto = new SendSystemLeaveAlarmDto({
        resourceType: 'TongPlaceAttendanceInfo',
        data: instanceToPlain({ a: 'ddd' }),
      });
      const messageParam = new CreateFCMMessageDto<User>();
      messageParam.notification = notification;
      messageParam.webpush = {
        notification: {
          ...notification,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      messageParam.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: notification,
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          ...notification,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      Array.from({ length: MockTokenTotalLength * 2 }, (k, v) => {
        messageTypeDto.tokens.push(iosDeviceToken + v);
      });
      const message = await fcmService.generateFCMMulticastMessageList(
        messageParam,
        messageTypeDto.tokens,
      );
      expect(message.messages).toBeInstanceOf(Array);
      expect(message.messages.length).toEqual(
        fcmService.MULTICAST_GENERATE_TASK_MAX_SIZE,
      );
      expect(message.isALLCreate).toEqual(false);
      message.messages.forEach((message: FCMMulticastMessage<User>) => {
        expect(message.tokens.length).toEqual(
          fcmService.MULTICAST_TOKEN_LIST_MAX_SIZE,
        );
      });
    });
  });
  describe('fcmService.generateALLFCMMulticastMessageList spec', () => {
    const mockDeviceTokensSize = 10000 * 10;
    const mockDeviceTokens = Array.from(
      { length: mockDeviceTokensSize },
      () => androidDeviceToken,
    );
    it('should return all messages', async () => {
      const notification = {
        title: `시스템 퇴근 알림`,
        body: `퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다.`,
      };
      const dataPayloadDto = new SendSystemLeaveAlarmDto({
        resourceType: 'TongPlaceAttendanceInfo',
        data: instanceToPlain({ a: 'ddd' }),
      });
      const messageParam = new CreateFCMMessageDto<User>();
      messageParam.notification = notification;
      messageParam.webpush = {
        notification: {
          ...notification,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      messageParam.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: notification,
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          ...notification,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      const generatedMessageList =
        await fcmService.generateALLFCMMulticastMessageList(
          messageParam,
          mockDeviceTokens,
        );
      expect(generatedMessageList).toBeDefined();
      expect(generatedMessageList.messages).toBeInstanceOf(Array);
      expect(generatedMessageList.messages.length).toEqual(
        mockDeviceTokensSize / fcmService.MULTICAST_TOKEN_LIST_MAX_SIZE,
      );
      expect(
        generatedMessageList.messages.reduce(
          (curr, acc) => curr + acc.tokens.length,
          0,
        ),
      ).toEqual(mockDeviceTokensSize);
      expect(generatedMessageList.isALLCreate).toEqual(true);
    });
  });
  describe('fcmService.sendMulticastMessageList spec', () => {
    const mockDeviceTokensSize = 10000 * 10;
    const mockDeviceTokens = Array.from(
      { length: mockDeviceTokensSize },
      () => androidDeviceToken,
    );
    let mockGeneratedMessageList;
    beforeEach(async () => {
      const notification = {
        title: `시스템 퇴근 알림`,
        body: `퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다.`,
      };
      const dataPayloadDto = new SendSystemLeaveAlarmDto({
        resourceType: 'TongPlaceAttendanceInfo',
        data: instanceToPlain({ a: 'ddd' }),
      });
      const messageParam = new CreateFCMMessageDto<User>();
      messageParam.notification = notification;
      messageParam.webpush = {
        notification: {
          ...notification,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      messageParam.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: notification,
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          ...notification,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      mockGeneratedMessageList =
        await fcmService.generateALLFCMMulticastMessageList(
          messageParam,
          mockDeviceTokens,
        );
    });
    it('should return all success', async () => {
      let callCount = 0;
      jest
        .spyOn(fcmService, 'sendMessage')
        .mockImplementation(
          async (params: FCMMulticastMessage<any>, dryRun?: boolean) => {
            if (callCount === 0) {
              callCount += 1;
              const responses = params.tokens.map((token) => {
                const sendResponse: SendResponse = {
                  error: undefined,
                  messageId: token,
                  success: true,
                };
                return sendResponse;
              });
              const response: BatchResponse = {
                failureCount: 0,
                responses,
                successCount: responses.length,
              };
              return Promise.resolve(response);
            } else if (callCount === 1) {
              callCount += 1;
              const responses = params.tokens.map((token) => {
                const sendResponse: SendResponse = {
                  error: {
                    code: 429,
                    message: 'TooManyRequest',
                    toJSON: JSON.parse(JSON.stringify(this)),
                  } as unknown as FirebaseError,
                  messageId: token,
                  success: false,
                };
                return sendResponse;
              });
              const response: BatchResponse = {
                failureCount: responses.length,
                responses,
                successCount: 0,
              };
              return Promise.resolve(response);
            }
            return Promise.reject(
              new BadRequestException({
                message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid parameter`,
              }),
            );
          },
        );
      const result = await fcmService.sendMulticastMessageList(
        mockGeneratedMessageList.messages,
      );
      expect(result).toBeDefined();
      expect(result.fulfilledBatchResponses).toBeInstanceOf(Array);
      expect(result.isRejectedData).toBeInstanceOf(Array);
      expect(result.failureResponses).toBeInstanceOf(Array);
      result.fulfilledBatchResponses.forEach((fulfilledResponse) => {
        expect(
          fulfilledResponse.successCount > 0 ||
            fulfilledResponse.failureCount > 0,
        ).toEqual(true);
      });
      expect(result.isRetryAttempt).toEqual(true);
    });
  });
  describe('fcmService.saveFCMTransaction spec', () => {
    it('should return saved fcm transaction entity', async () => {
      const messageTypeDto = new CreateFCMMessageTypeDto();
      messageTypeDto.tokens = [];
      const notification = {
        title: `시스템 퇴근 알림`,
        body: `퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다.`,
      };
      const dataPayloadDto = new SendSystemLeaveAlarmDto({
        resourceType: 'TongPlaceAttendanceInfo',
        data: instanceToPlain({ a: 'ddd' }),
      });
      const messageParam = new CreateFCMMessageDto<User>();
      messageParam.notification = notification;
      messageParam.webpush = {
        notification: {
          ...notification,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      messageParam.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: notification,
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          ...notification,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      Array.from({ length: MockTokenTotalLength }, (k, v) => {
        messageTypeDto.tokens.push(iosDeviceToken + v);
      });
      const multicastMessages =
        await fcmService.generateALLFCMMulticastMessageList(
          messageParam,
          messageTypeDto.tokens,
        );
      const mockFailureResponses = multicastMessages.messages.map(
        (
          message,
        ): {
          message: FCMMulticastMessage<any>;
          response: BatchResponse;
        } => {
          return {
            message,
            response: {
              failureCount: message.tokens.length,
              responses: message.tokens.map((token, index) => {
                return {
                  messageId: `${token}-${index}`,
                  success: false,
                };
              }),
              successCount: 0,
            },
          };
        },
      );
      const failureMessages = mockFailureResponses.map(
        (failureResponse) => failureResponse.message,
      );
      const createFcmTransactionDto = new CreateFcmTransactionDto({
        messages: failureMessages,
        isRetryTransaction: true,
      });
      const fcmTransaction = await fcmService.saveFCMTransaction(
        createFcmTransactionDto,
      );
      expect(fcmTransaction).toBeDefined();
      expect(fcmTransaction.uuid).toBeDefined();
      expect(fcmTransaction.isRetryTransaction).toEqual(
        createFcmTransactionDto.isRetryTransaction,
      );
      expect(fcmTransaction.messages).not.toBeNull();

      const retryTargetMessages = JSON.parse(fcmTransaction.messages);

      expect(retryTargetMessages.length).toEqual(
        multicastMessages.messages.length,
      );
      const plain = instanceToPlain(multicastMessages.messages);
      expect(retryTargetMessages).toEqual(plain);
    });
  });
  describe('FCMWebPush 데이터 spec', () => {
    describe('fcmService.generateFCMWebPushFcmOptions spec', () => {
      it('should return valid FCMWebPushFcmOptions instance', async () => {
        const params = createValidWebPushFcmOptionsDto();
        const webPushFcmOptions =
          fcmService.generateFCMWebPushFcmOptions(params);
        expect(webPushFcmOptions).toBeInstanceOf(FCMWebPushFcmOptions);
        const isErrors = await validate(webPushFcmOptions);
        expect(isErrors.length).toEqual(0);
      });
      it('should return invalid FCMWebPushFcmOptions instance', async () => {
        const params = new CreateFCMWebPushFcmOptionsDto();
        params.link = 1 as unknown as string;
        const webPushFcmOptions =
          fcmService.generateFCMWebPushFcmOptions(params);
        expect(webPushFcmOptions).toBeInstanceOf(FCMWebPushFcmOptions);
        const isErrors = await validate(webPushFcmOptions);
        expect(isErrors.length).toEqual(1);
      });
    });
    describe('fcmService.generateFCMWebPushNotificationActions spec', () => {
      it('should return valid FCMWebPushNotificationAction instance', async () => {
        const params = createValidWebPushNotificationActions();
        const fcmWebPushNotificationActions =
          fcmService.generateFCMWebPushNotificationActions(params);
        expect(fcmWebPushNotificationActions).toBeInstanceOf(Array);
        fcmWebPushNotificationActions.forEach((option) => {
          expect(option).toBeInstanceOf(FCMWebPushNotificationAction);
        });
        const isErrors = await validate(fcmWebPushNotificationActions);
        expect(isErrors.length).toEqual(0);
      });
      it('should return invalid FCMWebPushNotificationAction instance', async () => {
        const params = [new CreateFCMWebPushNotificationActionDto()];
        params[0].action = 1 as unknown as string;
        params[0].icon = true as unknown as string;
        params[0].title = true as unknown as string;
        const fcmWebPushNotificationActions =
          fcmService.generateFCMWebPushNotificationActions(params);
        expect(fcmWebPushNotificationActions).toBeInstanceOf(Array);
        fcmWebPushNotificationActions.forEach((option) => {
          expect(option).toBeInstanceOf(FCMWebPushNotificationAction);
        });
        const isErrors = await validate(fcmWebPushNotificationActions[0]);
        expect(isErrors.length).toEqual(3);
      });
    });
    describe('fcmService.generateFCMWebPushNotification spec', () => {
      it('should return valid FCMWebPushNotification instance', async () => {
        const params = createValidWebPushNotificationDto();
        const fcmWebPushNotification =
          fcmService.generateFCMWebPushNotification(params);
        expect(fcmWebPushNotification).toBeInstanceOf(FCMWebPushNotification);
        fcmWebPushNotification.actions.forEach((option) => {
          expect(option).toBeInstanceOf(FCMWebPushNotificationAction);
        });
        const isErrors = await validate(fcmWebPushNotification);
        expect(isErrors.length).toEqual(0);
      });
    });
    describe('fcmService.generateFCMWebPushConfig spec', () => {
      it('should return valid FcmWebPushConfig instance', async () => {
        const webPushNotificationDto = createValidWebPushNotificationDto();
        const webPushFcmOptionsDto = createValidWebPushFcmOptionsDto();
        const params = createValidWebPushFcmConfigDto(
          webPushNotificationDto,
          webPushFcmOptionsDto,
        );
        const fcmWebPushConfig = fcmService.generateFCMWebPushConfig(params);
        expect(fcmWebPushConfig).toBeInstanceOf(FcmWebPushConfig);
        expect(fcmWebPushConfig.notification).toBeInstanceOf(
          FCMWebPushNotification,
        );
        expect(fcmWebPushConfig.fcmOptions).toBeInstanceOf(
          FCMWebPushFcmOptions,
        );
        fcmWebPushConfig.notification.actions.forEach((option) => {
          expect(option).toBeInstanceOf(FCMWebPushNotificationAction);
        });
        const isErrors = await validate(fcmWebPushConfig);
        expect(isErrors.length).toEqual(0);
      });
    });
  });
  describe('FCMApns 데이터 spec', () => {
    describe('fcmService.generateFCMApsCriticalSound spec', () => {
      it('should return valid FCMCriticalSound instance', async () => {
        const params = createValidFCMCriticalSoundDto();
        const fcmApsCriticalSound =
          fcmService.generateFCMApsCriticalSound(params);
        expect(fcmApsCriticalSound).toBeInstanceOf(FCMCriticalSound);
        const isErrors = await validate(fcmApsCriticalSound);
        expect(isErrors.length).toEqual(0);
      });
    });
    describe('fcmService.generateFCMApsAlert spec', () => {
      it('should return valid FCMCriticalSound instance', async () => {
        const params = createValidFCMApsAlertDto();
        const fcmApsAlert = fcmService.generateFCMApsAlert(params);
        expect(fcmApsAlert).toBeInstanceOf(FCMApsAlert);
        const isErrors = await validate(fcmApsAlert);
        expect(isErrors.length).toEqual(0);
      });
    });
    describe('fcmService.generateFCMAps spec', () => {
      it('should return valid FCMApnsAps instance', async () => {
        const params = createValidFCMApsDto();
        const fcmApnsAps = fcmService.generateFCMAps(params);
        expect(fcmApnsAps).toBeInstanceOf(FCMApnsAps);
        const isErrors = await validate(fcmApnsAps);
        expect(isErrors.length).toEqual(0);
      });
    });
    describe('fcmService.generateFCMApnsFCMOptions spec', () => {
      it('should return valid FCMApnsFCMOptions instance', async () => {
        const params = createValidFcmApnsFCMOptionsDto();
        const fcmApnsFCMOptions = fcmService.generateFCMApnsFCMOptions(params);
        expect(fcmApnsFCMOptions).toBeInstanceOf(FCMApnsFCMOptions);
        const isErrors = await validate(fcmApnsFCMOptions);
        expect(isErrors.length).toEqual(0);
      });
    });
    describe('fcmService.generateFCMApns spec', () => {
      it('should return valid FCMApnsPayload instance', async () => {
        const params = createValidFCMApnsDto();
        const fcmApns = fcmService.generateFCMApns(params);
        expect(fcmApns).toBeInstanceOf(FCMApnsPayload);
        const isErrors = await validate(fcmApns);
        expect(isErrors.length).toEqual(0);
      });
    });
    describe('fcmService.generateFCMApnsConfig spec', () => {
      it('should return valid FcmApnsConfig instance', async () => {
        const params = createValidFCMApnsConfigDto();
        const fcmApnsConfig = fcmService.generateFCMApnsConfig(params);
        expect(fcmApnsConfig).toBeInstanceOf(FcmApnsConfig);
        const isErrors = await validate(fcmApnsConfig);
        expect(isErrors.length).toEqual(0);
      });
    });
  });
  describe('FCMAndroid 데이터 spec', () => {
    describe('fcmService.generateFCMAndroidNotificationLightSettings spec', () => {
      it('should return valid FCMAndroidNotificationLightSettings instance', async () => {
        const params = createValidFCMAndroidNotificationLightSettingsDto();
        const fcmAndroidNotificationLightSettings =
          fcmService.generateFCMAndroidNotificationLightSettings(params);
        expect(fcmAndroidNotificationLightSettings).toBeInstanceOf(
          FCMAndroidNotificationLightSettings,
        );
        const isErrors = await validate(fcmAndroidNotificationLightSettings);
        expect(isErrors.length).toEqual(0);
      });
    });
    describe('fcmService.generateFCMAndroidFCMOptions spec', () => {
      it('should return valid FCMAndroidFCMOptions instance', async () => {
        const params = createValidFCMAndroidFCMOptionsDto();
        const fcmAndroidFCMOptions =
          fcmService.generateFCMAndroidFCMOptions(params);
        expect(fcmAndroidFCMOptions).toBeInstanceOf(FCMAndroidFCMOptions);
        const isErrors = await validate(fcmAndroidFCMOptions);
        expect(isErrors.length).toEqual(0);
      });
    });
    describe('fcmService.generateFCMAndroidNotification spec', () => {
      it('should return valid FCMAndroidNotification instance', async () => {
        const params = createValidFCMAndroidNotificationDto();
        const fcmAndroidNotification =
          fcmService.generateFCMAndroidNotification(params);
        expect(fcmAndroidNotification).toBeInstanceOf(FCMAndroidNotification);
        const isErrors = await validate(fcmAndroidNotification);
        expect(isErrors.length).toEqual(0);
      });
    });
    describe('fcmService.generateFCMAndroidConfig spec', () => {
      it('should return valid FCMAndroidConfig instance', async () => {
        const params = createValidFCMAndroidConfigDto();
        const fcmAndroidConfig = fcmService.generateFCMAndroidConfig(params);
        expect(fcmAndroidConfig).toBeInstanceOf(FCMAndroidConfig);
        const isErrors = await validate(fcmAndroidConfig);
        expect(isErrors.length).toEqual(0);
      });
    });
  });
  describe('FCMMessage 데이터 spec', () => {
    it('should return valid FCMTokenMessage instance', async () => {
      const params = new CreateFCMMessageDto();
      params.notification = createValidFCMNotificationDto();
      params.webpush = createValidWebPushFcmConfigDto(
        createValidWebPushNotificationDto(),
        createValidWebPushFcmOptionsDto(),
      );
      params.apns = createValidFCMApnsConfigDto();
      params.android = createValidFCMAndroidConfigDto();
      const typeDto = new CreateFCMMessageTypeDto();
      typeDto.token = 'token';
      const fcmMessage = await fcmService.generateFCMMessage(
        params,
        typeDto,
        FcmMessageTypeEnum.SINGLE,
      );
      expect(fcmMessage).toBeInstanceOf(FCMTokenMessage);
      const isErrors = await validate(fcmMessage);
      expect(isErrors.length).toEqual(0);
    });
  });
});
