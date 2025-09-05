import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { AllResourceType } from '../../types/message-resource-type';
import { QueryRunner } from 'typeorm';
import {
  SendFirstRiskAssessmentDto,
  SendOccasionalRiskAssessmentDto,
  SendRegularRiskAssessmentDto,
  SendRiskAssessmentMeetingRecordDocumentDto,
  SendWorkPlanDocumentDto,
} from './dto/send-risk-assessment.dto';
import { Profile } from '../profiles/entities/profile.entity';
import { CreateFCMMessageTypeDto } from '../emergency-sirens/dto/create-fcm-notification.dto';
import { User } from '../users/entities/user.entity';
import { Environment } from '../../utils/EnvValidator';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from '../emergency-sirens/dto/fcm-module-base.dto';
import { RegularRiskAssessmentDocumentDocument } from './schemas/regular-risk-assessment-document.schema';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { RemoFcmDataBaseDto } from '../emergency-sirens/dto/remo-fcm-base-dto';
import {
  OccasionalRiskAssessmentDocument,
  OccasionalRiskAssessmentDocumentDocument,
} from './schemas/occasional-risk-assessment-document.schema';
import { FirstRiskAssessmentDocumentDocument } from './schemas/first-risk-assessment-document.schema';
import {
  NotifyDocumentsToUUnConfirmSpecificResourceUsersDto,
  NotifyDocumentsToUUnConfirmUsersDTO,
  NotifyDocumentToApproversDTO,
  NotifyDocumentToUnConfirmUsersDTO,
} from './dto/notify-document.dto';
import { INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { RiskAssessmentCheckUserDocument } from './schemas/risk-assessment-check-user.schema';
import { RiskAssessmentDocumentDocument } from './schemas/risk-assessment-document.schema';
import {
  HongTongAttendanceEntity,
  HongTongAttendanceInfoEntity,
  HongTongAttendanceType,
} from '../../base/hongTongBaseEntity';
import { FcmService } from '../emergency-sirens/fcm.service';
import { OrganizationQuotaEnum } from '../organization-quota/enums/organization-quota.enum';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  WorkPlanForVehicleOperationsDocument,
  WorkPlanForVehicleOperationsDocumentSchema,
} from './schemas/work-plan-for-vehicle-operation-document.schema';
import {
  RiskAssessmentMeetingRecordDocument,
  RiskAssessmentMeetingRecordDocumentSchema,
} from './schemas/risk-assessment-meeting-record.schema';

@Injectable()
export class DocumentsFcmService {
  /**
   * 여러 문서의 여러 확인 대상자들에게 문서 확인 메시지 전송.
   *
   * 문서의 조직에 해당하는 출근 데이터들을 통해서 메시지 전송 대상자 확인 후 전송.
   *
   * @param params
   * @param queryRunner
   */
  async notifyDocumentsToUnConfirmSpecificResourceUsers(
    params: NotifyDocumentsToUUnConfirmSpecificResourceUsersDto,
    queryRunner?: QueryRunner,
  ) {
    const {
      resourceType,
      documents,
      tongPlaceAttendances,
      affiliatedCompanyType,
      fcmService,
      configService,
    } = params;
    if (!documents.length) return false;
    const userList = tongPlaceAttendances
      .filter(
        (item: TongPlaceAttendance) =>
          item.affiliatedCompanyType == affiliatedCompanyType,
      )
      .map((item: TongPlaceAttendance) => item.user as User);
    const messageTypeDto =
      this.getNotifyDocumentToUnConfirmUsersMessageTypeDto(userList);
    if (messageTypeDto.tokens.length) return false;
    const createMessageListParams = documents.map((document) => {
      const dataPayload =
        this.getNotifyDocumentToUnConfirmUsersMessageDataPayLoadDto(
          resourceType,
          document,
        );
      const createMessageParam =
        this.getNotifyDocumentToUnConfirmUsersCreateFCMMessageDto(dataPayload);
      return fcmService.generateFCMMulticastMessageList(
        createMessageParam,
        messageTypeDto.tokens,
      );
    });
    const nodeENV = configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageListParams = await Promise.all(createMessageListParams);
    await Promise.all(
      messageListParams.map(
        (messageList: {
          messages: Array<FCMMulticastMessage<any>>;
          isALLCreate: boolean;
        }) =>
          fcmService.sendMulticastMessageList(
            messageList.messages,
            dryRun,
            queryRunner,
            0,
          ),
      ),
    );
    return true;
  }
  /**
   * 여러 문서의 여러 확인 대상자들에게 문서 확인 메시지 전송.
   *
   * 문서의 조직에 해당하는 출근 데이터들을 통해서 메시지 전송 대상자 확인 후 전송.
   *
   * @param params
   * @param queryRunner
   */
  async notifyDocumentsToUnConfirmUsers(
    params: NotifyDocumentsToUUnConfirmUsersDTO,
    queryRunner?: QueryRunner,
  ) {
    const {
      resourceType,
      documents,
      orgResourceMap,
      organizationResource,
      fcmService,
      configService,
    } = params as NotifyDocumentsToUUnConfirmUsersDTO;
    if (!orgResourceMap) return false;
    const createMessageListParams =
      this.createMessageListParamsFromDocumentsRecursivelyWithOrgResourceMap(
        documents,
        resourceType,
        orgResourceMap,
        organizationResource,
        fcmService,
      );

    const nodeENV = configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageListParams = await Promise.all(createMessageListParams);
    await Promise.all(
      messageListParams.map(
        (messageList: {
          messages: Array<FCMMulticastMessage<any>>;
          isALLCreate: boolean;
        }) =>
          fcmService.sendMulticastMessageList(
            messageList.messages,
            dryRun,
            queryRunner,
            0,
          ),
      ),
    );
    return true;
  }
  /**
   * 확인 대상자들에게 문서 확인 메시지 전송.
   *
   * params.document 는 위험성평가, TBM, 안전교육등 문서 객체 혹은 문서 JSON 객체이다.
   *
   * 전송이 필요해서 전송시도 하고 성공시 true 반환. 전송 불필요하면 false 반환
   * @param params
   * @param queryRunner
   */
  async notifyDocumentToUnConfirmUsers(
    params: NotifyDocumentToUnConfirmUsersDTO,
    queryRunner?: QueryRunner,
  ) {
    const {
      resourceType,
      document,
      unConfirmUserList,
      fcmService,
      usersService,
      configService,
    } = params;
    const dataPayloadDto =
      this.getNotifyDocumentToUnConfirmUsersMessageDataPayLoadDto(
        resourceType,
        document,
      );
    const userList = unConfirmUserList.unConfirmedUserList.map(
      (user: RiskAssessmentCheckUserDocument) => user.uuid,
    );
    const unConfirmUserListData =
      await usersService.findUserTokenListForSendFCMByUserUUIDList(
        userList,
        queryRunner,
      );
    const messageTypeDto = this.getNotifyDocumentToUnConfirmUsersMessageTypeDto(
      unConfirmUserListData,
    );
    const messageParam =
      this.getNotifyDocumentToUnConfirmUsersCreateFCMMessageDto(dataPayloadDto);
    const nodeENV = configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageList = await fcmService.generateFCMMulticastMessageList(
      messageParam,
      messageTypeDto.tokens,
    );
    await fcmService.sendMulticastMessageList(
      messageList.messages,
      dryRun,
      queryRunner,
      0,
    );
  }
  /**
   * params.document 는 위험성평가, TBM, 안전교육등 문서 객체 혹은 문서 JSON 객체이다.
   *
   * 전송이 필요해서 전송시도 하고 성공시 true 반환. 전송 불필요하면 false 반환
   * @param params
   * @param queryRunner
   */
  async notifyDocumentToApprovers(
    params: NotifyDocumentToApproversDTO,
    queryRunner?: QueryRunner,
  ): Promise<boolean> {
    const {
      resourceType,
      document,
      findApprovalLineDto,
      fcmService,
      approvalLinesService,
      configService,
    } = params;
    const dataPayloadDto =
      this.getNotifyDocumentToApproversMessageDataPayLoadDto(
        resourceType,
        document,
      );
    dataPayloadDto.transactionUUID = generateUUID();
    const approvalLine =
      await approvalLinesService.findOneApprovalLineWithUserRelation(
        findApprovalLineDto,
      );
    const approvalLineUserListData = approvalLine.approvalItemList.map(
      (item) => (item.profile as Profile).owner,
    );
    const messageTypeDto = this.getNotifyDocumentToApproversMessageTypeDto(
      approvalLineUserListData,
    );
    if (!messageTypeDto.tokens.length) return false;
    const nodeENV = configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageParam =
      this.getNotifyDocumentToApproversCreateFCMMessageDto(dataPayloadDto);
    const messageList = await fcmService.generateFCMMulticastMessageList(
      messageParam,
      messageTypeDto.tokens,
    );
    await fcmService.sendMulticastMessageList(
      messageList.messages,
      dryRun,
      queryRunner,
      0,
    );
    return true;
  }

  /**
   * 위험성평가, TBM, 안전교육등 문서 확인이 필요한 사람들에게 보내는 메시지의 FCM Payload dto
   * document 는 위험성평가, TBM, 안전교육등 문서 객체 혹은 문서 JSON 객체이다.
   * @param resourceType
   * @param document
   */
  private getNotifyDocumentToUnConfirmUsersMessageDataPayLoadDto(
    resourceType: AllResourceType,
    document: any,
  ) {
    const data = JSON.parse(
      JSON.stringify({
        _id: document._id,
        contractor: document.contractor,
        partnerCompany: document.partnerCompany,
        tongPlace: document.tongPlace,
      }),
    );
    if (resourceType === 'RegularRiskAssessmentDocument') {
      return new SendRegularRiskAssessmentDto({
        resourceType,
        data,
      });
    } else if (resourceType === 'OccasionalRiskAssessmentDocument')
      return new SendOccasionalRiskAssessmentDto({
        resourceType,
        data,
      });
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} getNotifyDocumentToUnConfirmUsersMessageDataPayLoadDto unsupported resource type.`,
    });
  }
  /**
   * 위험성평가, TBM, 안전교육등 문서 확인이 필요한 사람들의 Token 을 모아서 CreateFCMMessageTypeDto 반환
   * @param unConfirmUserListData
   */
  private getNotifyDocumentToUnConfirmUsersMessageTypeDto(
    unConfirmUserListData: Array<User>,
  ) {
    const androidDeviceToken = unConfirmUserListData
      .filter((user) => user.deviceToken)
      .map((user) => user.deviceToken);
    const appleDeviceToken = unConfirmUserListData
      .filter((user) => user.appleDeviceToken)
      .map((user) => user.appleDeviceToken);
    const webDeviceToken = unConfirmUserListData
      .filter((user) => user.webDeviceToken)
      .map((user) => user.webDeviceToken);
    return new CreateFCMMessageTypeDto({
      tokens: [].concat(androidDeviceToken, appleDeviceToken, webDeviceToken),
    });
  }
  /**
   * 위험성평가, TBM, 안전교육등 문서 확인이 필요한 사람들을 대상으로 보내지는 메시지의
   * 문서 종류별 메시지 CreateFCMMessageDto 반환
   * @param dataPayloadDto
   */
  private getNotifyDocumentToUnConfirmUsersCreateFCMMessageDto(
    dataPayloadDto: RemoFcmDataBaseDto<any>,
  ) {
    if (dataPayloadDto instanceof SendRegularRiskAssessmentDto) {
      const messageParam =
        new CreateFCMMessageDto<RegularRiskAssessmentDocumentDocument>();
      messageParam.notification = {
        title: `[위험성 평가] 확인`,
        body: `위험성 평가 확인이 필요합니다.`,
      };
      messageParam.webpush = {
        notification: {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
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
            alert: {
              title: `[위험성 평가] 확인`,
              body: `위험성 평가 확인이 필요합니다.`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
          },
          data: dataPayloadDto,
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      return messageParam;
    } else if (dataPayloadDto instanceof SendOccasionalRiskAssessmentDto) {
      const messageParam =
        new CreateFCMMessageDto<OccasionalRiskAssessmentDocument>();
      messageParam.notification = {
        title: `[위험성 평가] 확인`,
        body: `위험성 평가 확인이 필요합니다.`,
      };
      messageParam.webpush = {
        notification: {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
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
            alert: {
              title: `[위험성 평가] 확인`,
              body: `위험성 평가 확인이 필요합니다.`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
          },
          data: dataPayloadDto,
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      return messageParam;
    }
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} getNotifyDocumentToUnConfirmUsersCreateFCMMessageDto unsupported resource type.`,
    });
  }

  /**
   * 위험성평가, TBM, 안전교육등 문서 결제가 필요한 사람들에게 보내는 메시지의 FCM Payload dto
   * document 는 위험성평가, TBM, 안전교육등 문서 객체 혹은 문서 JSON 객체이다.
   * @param resourceType
   * @param document
   */
  private getNotifyDocumentToApproversMessageDataPayLoadDto(
    resourceType: AllResourceType,
    document: any,
  ) {
    const data = JSON.parse(
      JSON.stringify({
        _id: document._id,
        contractor: document.contractor,
        partnerCompany: document.partnerCompany,
        tongPlace: document.tongPlace,
      }),
    );
    if (resourceType === 'RegularRiskAssessmentDocument') {
      return new SendRegularRiskAssessmentDto({
        resourceType,
        data,
      });
    } else if (resourceType === 'OccasionalRiskAssessmentDocument') {
      return new SendOccasionalRiskAssessmentDto({
        resourceType,
        data,
      });
    } else if (resourceType === 'FirstRiskAssessmentDocument') {
      return new SendFirstRiskAssessmentDto({
        resourceType,
        data,
      });
    } else if (
      resourceType ===
      WorkPlanForVehicleOperationsDocumentSchema.getCollectionName()
    ) {
      return new SendWorkPlanDocumentDto({
        resourceType,
        data,
      });
    } else if (
      resourceType ===
      RiskAssessmentMeetingRecordDocumentSchema.getCollectionName()
    ) {
      return new SendRiskAssessmentMeetingRecordDocumentDto({
        resourceType,
        data,
      });
    }
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} getNeedApproveDocumentMessageDataPayLoadDto unsupported resource type.`,
    });
  }

  /**
   * 위험성평가, TBM, 안전교육등 문서 결제가 필요한 사람들의 Token 을 모아서 CreateFCMMessageTypeDto 반환
   * @param approvalLineUserListData
   */
  private getNotifyDocumentToApproversMessageTypeDto(
    approvalLineUserListData: Array<User>,
  ) {
    const androidDeviceToken = approvalLineUserListData
      .filter((user) => user.deviceToken)
      .map((user) => user.deviceToken);
    const appleDeviceToken = approvalLineUserListData
      .filter((user) => user.appleDeviceToken)
      .map((user) => user.appleDeviceToken);
    const webDeviceToken = approvalLineUserListData
      .filter((user) => user.webDeviceToken)
      .map((user) => user.webDeviceToken);
    return new CreateFCMMessageTypeDto({
      tokens: [].concat(androidDeviceToken, appleDeviceToken, webDeviceToken),
    });
  }

  /**
   * 위험성평가, TBM, 안전교육등 문서 결제가 필요한 사람들을 대상으로 보내지는 메시지의
   * 문서 종류별 메시지 CreateFCMMessageDto 반환
   * @param dataPayloadDto
   */
  private getNotifyDocumentToApproversCreateFCMMessageDto(
    dataPayloadDto: RemoFcmDataBaseDto<any>,
  ) {
    if (dataPayloadDto instanceof SendRegularRiskAssessmentDto) {
      const messageParam =
        new CreateFCMMessageDto<RegularRiskAssessmentDocumentDocument>();
      messageParam.notification = {
        title: `[정기 위험성 평가] 결재`,
        body: `정기 위험성 평가 결재가 필요합니다.`,
      };
      messageParam.webpush = {
        notification: {
          title: `[정기 위험성 평가] 결재`,
          body: `정기 위험성 평가 결재가 필요합니다.`,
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
            alert: {
              title: `[정기 위험성 평가] 결재`,
              body: `정기 위험성 평가 결재가 필요합니다.`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
          },
          data: dataPayloadDto,
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `[정기 위험성 평가] 결재`,
          body: `정기 위험성 평가 결재가 필요합니다.`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      return messageParam;
    } else if (dataPayloadDto instanceof SendOccasionalRiskAssessmentDto) {
      const messageParam =
        new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
      messageParam.notification = {
        title: `[수시 위험성 평가] 결재`,
        body: `수시 위험성 평가 결재가 필요합니다.`,
      };
      messageParam.webpush = {
        notification: {
          title: `[수시 위험성 평가] 결재`,
          body: `수시 위험성 평가 결재가 필요합니다.`,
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
            alert: {
              title: `[수시 위험성 평가] 결재`,
              body: `수시 위험성 평가 결재가 필요합니다.`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
          },
          data: dataPayloadDto,
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `[수시 위험성 평가] 결재`,
          body: `수시 위험성 평가 결재가 필요합니다.`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      return messageParam;
    } else if (dataPayloadDto instanceof SendFirstRiskAssessmentDto) {
      const messageParam =
        new CreateFCMMessageDto<FirstRiskAssessmentDocumentDocument>();
      messageParam.notification = {
        title: `[최초 위험성 평가] 결재`,
        body: `최초 위험성 평가 결재가 필요합니다.`,
      };
      messageParam.webpush = {
        notification: {
          title: `[최초 위험성 평가] 결재`,
          body: `최초 위험성 평가 결재가 필요합니다.`,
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
            alert: {
              title: `[최초 위험성 평가] 결재`,
              body: `최초 위험성 평가 결재가 필요합니다.`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
          },
          data: dataPayloadDto,
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `[최초 위험성 평가] 결재`,
          body: `최초 위험성 평가 결재가 필요합니다.`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      return messageParam;
    } else if (dataPayloadDto instanceof SendWorkPlanDocumentDto) {
      const messageParam =
        new CreateFCMMessageDto<WorkPlanForVehicleOperationsDocument>();
      messageParam.notification = {
        title: `[작업계획서] 결재`,
        body: `작업계획서 결재가 필요합니다.`,
      };
      messageParam.webpush = {
        notification: {
          title: `[작업계획서] 결재`,
          body: `작업계획서 결재가 필요합니다.`,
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
            alert: {
              title: `[작업계획서] 결재`,
              body: `작업계획서 결재가 필요합니다.`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
          },
          data: dataPayloadDto,
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `[작업계획서 평가] 결재`,
          body: `작업계획서 결재가 필요합니다.`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      return messageParam;
    } else if (
      dataPayloadDto instanceof SendRiskAssessmentMeetingRecordDocumentDto
    ) {
      const messageParam =
        new CreateFCMMessageDto<RiskAssessmentMeetingRecordDocument>();
      messageParam.notification = {
        title: `[위험성평가 회의록] 결재`,
        body: `위험성평가 회의록 결재가 필요합니다.`,
      };
      messageParam.webpush = {
        notification: {
          title: `[위험성평가 회의록] 결재`,
          body: `위험성평가 회의록 결재가 필요합니다.`,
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
            alert: {
              title: `[위험성평가 회의록] 결재`,
              body: `위험성평가 회의록 결재가 필요합니다.`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
          },
          data: dataPayloadDto,
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `[위험성평가 회의록] 결재`,
          body: `위험성평가 회의록 결재가 필요합니다.`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      return messageParam;
    }
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} getNotifyDocumentToApproversCreateFCMMessageDto unsupported resource type.`,
    });
  }
  /**
   * 위험성평가, TBM, 안전교육등 문서 확인이 필요한 사람들의 출근 데이터 들에서 Token 을 모아서 CreateFCMMessageTypeDto 반환
   * @param attendanceEntities
   */
  private getNotifyDocumentsToUnConfirmUsersMessageTypeDto(
    attendanceEntities: Array<HongTongAttendanceEntity>,
  ) {
    return new CreateFCMMessageTypeDto({
      tokens: [].concat(
        ...attendanceEntities
          .map((item: HongTongAttendanceType) => {
            const data = [];
            const user = item.user as User;
            if (user.deviceToken) data.push(user.deviceToken);
            if (user.appleDeviceToken) data.push(user.appleDeviceToken);
            if (user.webDeviceToken) data.push(user.webDeviceToken);
            return data;
          })
          .flat(),
      ),
    });
  }

  /**
   * 문서에 조직 정보가 있는지 체크하는 함수.
   * @param document
   * @param organizationResource
   * @private
   */
  private isExistOrgResourceInDocument(
    document: any,
    organizationResource: OrganizationQuotaEnum,
  ) {
    if (organizationResource === OrganizationQuotaEnum.Contractor)
      return !!document.contractor;
    else if (organizationResource === OrganizationQuotaEnum.PartnerCompany)
      return !!document.partnerCompany;
    else if (organizationResource === OrganizationQuotaEnum.TongPlace)
      return !!document.tongPlace;
    throw new InternalServerErrorException({
      message: `${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE} checkOrgResourceExistInDocument unsupported organizationResource type.`,
    });
  }

  /**
   * 문서여러개의 메시지 전송 파라미터를 생성하는 함수.
   * @param documents
   * @param resourceType
   * @param orgResourceMap
   * @param organizationResource
   * @param fcmService
   * @param index
   * @param createMessageListParams
   * @private
   */
  private createMessageListParamsFromDocumentsRecursivelyWithOrgResourceMap(
    documents: RiskAssessmentDocumentDocument[],
    resourceType: AllResourceType,
    orgResourceMap: Map<
      string,
      {
        updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
        updatedAttendance: HongTongAttendanceEntity[];
      }
    >,
    organizationResource: OrganizationQuotaEnum,
    fcmService: FcmService,
    index = 0,
    createMessageListParams: Promise<{
      messages: Array<FCMMulticastMessage<any>>;
      isALLCreate: boolean;
    }>[] = [],
  ) {
    if (index < 0) return createMessageListParams;
    if (index >= documents.length) return createMessageListParams;

    const document = documents[index];

    if (!this.isExistOrgResourceInDocument(document, organizationResource)) {
      return this.createMessageListParamsFromDocumentsRecursivelyWithOrgResourceMap(
        documents,
        resourceType,
        orgResourceMap,
        organizationResource,
        fcmService,
        index + 1,
        createMessageListParams,
      );
    }

    if (
      !this.isHasUUIDKeyFromOrgResourceMap(
        document,
        orgResourceMap,
        organizationResource,
      )
    ) {
      return this.createMessageListParamsFromDocumentsRecursivelyWithOrgResourceMap(
        documents,
        resourceType,
        orgResourceMap,
        organizationResource,
        fcmService,
        index + 1,
        createMessageListParams,
      );
    }

    const attendanceAndAttendanceInfo = this.getByUUIDKeyFromOrgResourceMap(
      document,
      orgResourceMap,
      organizationResource,
    );
    if (!attendanceAndAttendanceInfo) {
      return this.createMessageListParamsFromDocumentsRecursivelyWithOrgResourceMap(
        documents,
        resourceType,
        orgResourceMap,
        organizationResource,
        fcmService,
        index + 1,
        createMessageListParams,
      );
    }
    const messageTypeDto =
      this.getNotifyDocumentsToUnConfirmUsersMessageTypeDto(
        attendanceAndAttendanceInfo.updatedAttendance,
      );

    const dataPayloadDto =
      this.getNotifyDocumentToUnConfirmUsersMessageDataPayLoadDto(
        resourceType,
        document,
      );
    const messageParam =
      this.getNotifyDocumentToUnConfirmUsersCreateFCMMessageDto(dataPayloadDto);
    createMessageListParams.push(
      fcmService.generateFCMMulticastMessageList(
        messageParam,
        messageTypeDto.tokens,
      ),
    );
    return this.createMessageListParamsFromDocumentsRecursivelyWithOrgResourceMap(
      documents,
      resourceType,
      orgResourceMap,
      organizationResource,
      fcmService,
      index + 1,
      createMessageListParams,
    );
  }

  /**
   * 조직별 출근 데이터 맵에서 문서가 가진 조직 uuid 키로 출근데이터 존재여부 조회 함수.
   * @param document
   * @param orgResourceMap
   * @param organizationResource
   * @private
   */
  private isHasUUIDKeyFromOrgResourceMap(
    document: any,
    orgResourceMap: Map<
      string,
      {
        updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
        updatedAttendance: HongTongAttendanceEntity[];
      }
    >,
    organizationResource: OrganizationQuotaEnum,
  ) {
    if (organizationResource === OrganizationQuotaEnum.Contractor)
      return document.contractor
        ? orgResourceMap.has(document.contractor.uuid)
        : false;
    else if (organizationResource === OrganizationQuotaEnum.PartnerCompany)
      return document.partnerCompany
        ? orgResourceMap.has(document.partnerCompany.uuid)
        : false;
    else if (organizationResource === OrganizationQuotaEnum.TongPlace)
      return document.tongPlace
        ? orgResourceMap.has(document.tongPlace.uuid)
        : false;
    return false;
  }

  /**
   * 조직별 출근 데이터 맵에서 문서가 가진 조직 uuid 키로 출근데이터 조회 함수.
   * @param document
   * @param orgResourceMap
   * @param organizationResource
   * @private
   */
  private getByUUIDKeyFromOrgResourceMap(
    document: any,
    orgResourceMap: Map<
      string,
      {
        updatedAttendanceInfo: Awaited<HongTongAttendanceInfoEntity>[];
        updatedAttendance: HongTongAttendanceEntity[];
      }
    >,
    organizationResource: OrganizationQuotaEnum,
  ) {
    if (organizationResource === OrganizationQuotaEnum.Contractor)
      return document.contractor
        ? orgResourceMap.get(document.contractor.uuid)
        : undefined;
    else if (organizationResource === OrganizationQuotaEnum.PartnerCompany)
      return document.partnerCompany
        ? orgResourceMap.get(document.partnerCompany.uuid)
        : undefined;
    else if (organizationResource === OrganizationQuotaEnum.TongPlace)
      return document.tongPlace
        ? orgResourceMap.get(document.tongPlace.uuid)
        : undefined;
    return undefined;
  }
}
