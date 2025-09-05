import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiGoneResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
  PickType,
} from '@nestjs/swagger';
import { Queue } from 'bullmq';
import { JobsOptions } from 'bullmq/dist/esm/types';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { addHours, addMinutes, differenceInYears } from 'date-fns';

import { Request } from 'express';
import { uniqBy } from 'lodash';
import * as moment from 'moment-timezone';
import { DataSource } from 'typeorm';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ConflictResponse } from '../../baseResponse/conflictResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  GONE_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import {
  DEVELOPMENT_SYSTEM_LEAVE_ALARM_HOUR,
  DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
  DEVELOPMENT_SYSTEM_LEAVE_MINUTE,
  PRODUCTION_SYSTEM_LEAVE_ALARM_HOUR,
  PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
  PRODUCTION_SYSTEM_LEAVE_MINUTE,
} from '../../constants/SystemLeaveConstants';
import { InjectAttendanceQueue } from '../../decorators/inject-queue.decorator';
import { RequestParam } from '../../decorators/RequestParam';
import { RequestQuery } from '../../decorators/RequestQuery';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RoleGuard } from '../../guard/RoleGuard';
import { RemoLogger } from '../../logger/RemoLogger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { Environment } from '../../utils/EnvValidator';
import {
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { generateGFMTable, lineBreakFromMD } from '../../utils/MarkDownUtils';
import { genSystemLeaveJobName } from '../../utils/StringUtil';
import { transformWrapperControllerBoolean } from '../../utils/transformWrapper';
import { generateSystemLeaveJobId } from '../../utils/UUIDUtils';
import { AttendanceAccidentsService } from '../attendance-accidents/attendance-accidents.service';
import { CreateAttendanceAccidentDto } from '../attendance-accidents/dto/create-attendance-accident.dto';
import { AttendanceCountsService } from '../attendance-counts/attendance-counts.service';
import {
  UpdateContractorAttendanceCountDto,
  UpdatePartnerCompanyAttendanceCountDto,
  UpdateTongPlaceAttendanceCountDto,
} from '../attendance-counts/dto/update-attendance-counts.dto';
import { AttendancesService } from '../attendances/attendances.service';
import {
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceQRAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import {
  FindContractorAttendanceInfoDto,
  FindPartnerCompanyAttendanceInfoDto,
  FindTongPlaceAttendanceInfoDto,
} from '../attendances/dto/find-attendance-info.dto';
import {
  FindContractorAttendanceDto,
  FindPartnerCompanyAttendanceDto,
  FindTongPlaceAttendanceDto,
  FindTongPlaceAttendanceWithPageNation,
} from '../attendances/dto/find-attendance.dto';
import { GetAttendanceDefaultQueryDto } from '../attendances/dto/getAttendanceByKeywordQuery.dto';
import { RemoveAttendanceDto } from '../attendances/dto/remove-attendance.dto';
import { UpdateTongPlaceAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import {
  UpdateContractorAttendanceInfoDto,
  UpdatePartnerCompanyAttendanceInfoDto,
  UpdateTongPlaceAttendanceInfoDto,
} from '../attendances/dto/update-attendance-info.dto';
import {
  UpdateContractorLeaveWorkTimeBodyDto,
  UpdateContractorLeaveWorkTimeDto,
  UpdatePartnerCompanyLeaveWorkTimeBodyDto,
  UpdatePartnerCompanyLeaveWorkTimeDto,
  UpdateTongPlaceLeaveWorkTimeBodyDto,
  UpdateTongPlaceLeaveWorkTimeDto,
} from '../attendances/dto/update-leave-work-time.dto';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import { ContractorAttendanceCountsService } from '../contractor-attendance-counts/contractor-attendance-counts.service';
import { ContractorAttendanceInfosService } from '../contractor-attendance-infos/contractor-attendance-infos.service';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendancesService } from '../contractor-attendances/contractor-attendances.service';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ApproveContractorAttendanceSuccessResponse } from '../contractor-attendances/responses/contractor-attendance.success.response';
import { ContractorJobTitlesService } from '../contractor-job-titles/contractor-job-titles.service';
import { GetContractorJobTitleQueryDto } from '../contractor-job-titles/dto/getContractorJobTitleByKeywordQuery.dto';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { ContractorPermissionsService } from '../contractor-permissions/contractor-permissions.service';
import { ContractorsService } from '../contractors/contractors.service';
import { FindContractorDto } from '../contractors/dto/find-contractor.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorDefaultSuccessResponse } from '../contractors/responses/contractor.success.response';
import { CheckDocumentsService } from '../documents/check-documents.service';
import { DocumentsService } from '../documents/documents.service';
import { SendOccasionalRiskAssessmentDto } from '../documents/dto/send-risk-assessment.dto';
import { OccasionalRiskAssessmentDocument } from '../documents/schemas/occasional-risk-assessment-document.schema';
import { RiskAssessmentDocumentDocument } from '../documents/schemas/risk-assessment-document.schema';
import { CreateFCMMessageTypeDto } from '../emergency-sirens/dto/create-fcm-notification.dto';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from '../emergency-sirens/dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { FcmService } from '../emergency-sirens/fcm.service';
import { SearchJobTitleSuccessResponse } from '../job-titles/responses/job-title.success.response';
import { FindPartnerCompanyDto } from '../partner-companies/dto/find-partner-company.dto';
import { GetPartnerCompanyQueryDto } from '../partner-companies/dto/getPartnerCompanyByKeywordQuery.dto';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { GetPartnerCompanyWithTongPlaceUUIDWithContractorUUIDSuccessResponse } from '../partner-companies/responses/partner-company-find-permissions.success.response';
import { PartnerCompanyAttendanceCountsService } from '../partner-company-attendance-counts/partner-company-attendance-counts.service';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendanceInfosService } from '../partner-company-attendance-infos/partner-company-attendance-infos.service';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendancesService } from '../partner-company-attendances/partner-company-attendances.service';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { PartnerCompanyPermissionsService } from '../partner-company-permissions/partner-company-permissions.service';
import { PermissionsService } from '../permissions/permissions.service';
import { ProfilesService } from '../profiles/profiles.service';
import { SafetyEducationsService } from '../safety-educations/safety-educations.service';
import {
  generateSystemLeaveJobOptions,
  SystemLeaveJobDataType,
} from '../scehdule-queue/attendance.processor';
import { TeamPermissionsService } from '../team-permissions/team-permissions.service';
import { TongPlaceAttendanceCountsService } from '../tong-place-attendance-counts/tong-place-attendance-counts.service';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { GetTongPlaceJobTitleQueryDto } from '../tong-place-job-titles/dto/getTongPlaceJobTitleByKeywordQuery.dto';
import { TongPlaceJobTitlesService } from '../tong-place-job-titles/tong-place-job-titles.service';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { User } from '../users/entities/user.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UsersService } from '../users/users.service';
import {
  GetIsTodayAttendanceDto,
  GetIsTodayAttendanceQueryDto,
} from './dto/get-is-today-attendance.dto';
import { TongPlaceAttendance } from './entities/tong-place-attendance.entity';
import { FindTongPlaceWithContractor } from './responses/find-tong-place-attendance.success.response';
import { GetUserTongPlaceAttendanceSuccessResponse } from './responses/get-attendance-count.success.response';
import {
  GetIsTodayAttendanceSuccessResponse,
  SearchTongPlaceAttendanceSuccessResponse,
  TongPlaceAttendanceDefaultSuccessResponse,
} from './responses/tong-place-attendance.success.response';
import { TongPlaceAttendancesService } from './tong-place-attendances.service';
import { administratorPermissionCheck } from './utils/administrator-permission-check';
import { attendanceParamCheck } from './utils/attendance-param-check';
import {
  attendancePermissionCheck,
  attendanceWithLatestAttendancePermissionCheck,
} from './utils/attendance-permission-check';
import { checkTongPlaceAllowState } from './utils/check-tong-place-allow-state';
import {
  createHistoryResourceAttendanceParam,
  createQRTemplateResourceAttendanceParam,
  createResourceAttendanceParam,
} from './utils/create-resource-attendance-param';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/tong-place-attendances'])
@Controller({ version: '1', path: RESOURCE_ENUM['/tong-place-attendances'] })
export class TongPlaceAttendancesController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @InjectAttendanceQueue() private readonly attendanceQueue: Queue,
    private readonly usersService: UsersService,
    private readonly profilesService: ProfilesService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,
    private readonly tongPlaceAttendanceCountsService: TongPlaceAttendanceCountsService,
    private readonly tongPlaceJobTitlesService: TongPlaceJobTitlesService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly contractorsService: ContractorsService,
    private readonly contractorJobTitlesService: ContractorJobTitlesService,
    private readonly contractorAttendancesService: ContractorAttendancesService,
    private readonly contractorAttendanceInfosService: ContractorAttendanceInfosService,
    private readonly contractorAttendanceCountsService: ContractorAttendanceCountsService,
    private readonly contractorPermissionsService: ContractorPermissionsService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompaniesService: PartnerCompaniesService,
    private readonly partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
    private readonly partnerCompanyAttendanceInfosService: PartnerCompanyAttendanceInfosService,
    private readonly partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService,
    private readonly partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService,
    private readonly partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly teamPermissionsService: TeamPermissionsService,
    private readonly attendancesService: AttendancesService,
    private readonly attendanceCountsService: AttendanceCountsService,
    private readonly attendanceAccidentsService: AttendanceAccidentsService,
    private readonly permissionsService: PermissionsService,
    private readonly checkDocumentsService: CheckDocumentsService,
    private readonly documentsService: DocumentsService,
    private readonly safetyEducationsService: SafetyEducationsService,
    private readonly fcmService: FcmService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}

  async riskAssessmentPush(
    user: User,
    documents: RiskAssessmentDocumentDocument[],
  ) {
    const nodeENV = this.configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageTypeDto = new CreateFCMMessageTypeDto();
    const androidDeviceToken = user.deviceToken;
    const appleDeviceToken = user.appleDeviceToken;
    const webDeviceToken = user.webDeviceToken;
    messageTypeDto.tokens = [
      androidDeviceToken,
      appleDeviceToken,
      webDeviceToken,
    ].filter((value) => value !== null && value !== undefined);
    if (messageTypeDto.tokens.length) {
      /**
       * message 전달받을 대상이 있을 때만 발송
       */
      for (const document of documents) {
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: JSON.parse(
            JSON.stringify({
              _id: document._id,
              contractor: document.contractor,
              partnerCompany: document.partnerCompany,
              tongPlace: document.tongPlace,
            }),
          ),
        });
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
        const messageList =
          await this.fcmService.generateFCMMulticastMessageList(
            messageParam,
            messageTypeDto.tokens,
          );
        await this.fcmService.sendMulticastMessageList(
          messageList.messages,
          dryRun,
          null,
          0,
        );
      }
    }
  }

  @ApiOperation({
    summary: `현장찾아 출근하기 API.`,
    description: `현장찾아 출근하기 API. ${lineBreakFromMD}
    권한 승인 여부 상관없이 무조건 attendanceApproved: false 로 생성이 되며 출근 카운팅이 되지 않는다 (관리자 페이지에서 최초 출근 승인시 counting)${lineBreakFromMD}
    출근시 affiliatedCompanyType 에 따라 해당 소속 출근, 출근 정보도 생성이 된다.${lineBreakFromMD}
    affiliatedCompanyType: 'CONTRACTOR' | 현장출근, 현장 출근 정보, 시공사 출근, 시공사 출근 정보 생성.${lineBreakFromMD}
    affiliatedCompanyType: 'PARTNER_COMPANY' | 현장출근, 현장 출근 정보, 협력사 출근, 협력사 출근 정보, (시공사 있을 시) 시공사 출근, 시공사 출근 정보 생성.${lineBreakFromMD}
    affiliatedCompanyType: 'TONG_PLACE' | 현장출근, 현장 출근 정보 생성.${lineBreakFromMD}
    협력사 혹은 직책/직종이 없는 경우 등록하기 버튼을 생성으로 간주하여 create api 로 생성 후 조회하여 사용한다.${lineBreakFromMD}
    ex. 직책/직종 직접입력시 param 입력 후 완료 버튼을 눌렀을 때 create job title api 호출로 생성 -> 직책/직종 검색 api 다시 호출하면 생성된 직책/직종이 검색된다. 혹은 create api return 값의 uuid 를 사용하면 된다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공.`,
    type: TongPlaceAttendanceDefaultSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Post('/')
  async createTongPlaceAttendance(
    @Body() body: CreateTongPlaceAttendanceBodyDto,
    @Req() req: Request,
  ) {
    const nodeEnv = this.configService.get('NODE_ENV');
    const requester = req.decodedToken.user.user;
    const requesterUUID = req.decodedToken.user.user.uuid;
    /**
     * @TODO 2025-04-03
     * 테스트 환경에서 처리 용이를 위해 환경에 따른 처리 추가.
     */
    body.attendanceTime =
      nodeEnv === Environment.Test ? new Date(body.attendanceTime) : new Date(); // UTC-0 time
    const profile = (req.decodedToken.user.user as User).profile;

    // body param 체크
    await attendanceParamCheck(body);
    // tong place allowState 체크
    const checkedTongPlace = await checkTongPlaceAllowState(
      this.tongPlacesService,
      body.tongPlaceUUID,
    );
    const updateTongPlaceAttendanceApproveDto =
      new UpdateTongPlaceAttendanceApproveDto({
        targetDay:
          nodeEnv === Environment.Test
            ? new Date(body.attendanceTime)
            : new Date(),
        tongPlaceUUID: body.tongPlaceUUID,
      });

    const tongPlace = await this.tongPlacesService.findTongPlace(
      new FindTongPlaceDto({
        tongPlaceUUID: body.tongPlaceUUID,
      }),
    );
    const targetDay = moment
      .tz(body.attendanceTime, tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const targetDayUTC = moment(body.attendanceTime).startOf('day').toDate();
    // 오늘 출근한 사람이라면 Conflict error
    const todayAttendance =
      await this.tongPlaceAttendancesService.findOneTongPlaceAttendanceWithDeleted(
        new FindTongPlaceAttendanceDto({
          targetDay: targetDay,
          userUUID: requesterUUID,
          tongPlaceUUID: body.tongPlaceUUID,
        }),
      );
    if (todayAttendance) {
      throw new ConflictException({
        message: `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
      });
    }
    /**
     * 마지막 출근(현장과 상관없이 유저의) attendanceTime 으로부터 24시간 이내인지 체크.
     */

    const anotherTongPlaceAttendance =
      await this.tongPlaceAttendancesService.findOneTargetDayAttendanceAtAnotherTongPlace(
        {
          date: body.attendanceTime,
          userUUID: requesterUUID,
          tongPlaceUUID: body.tongPlaceUUID,
        },
      );
    if (anotherTongPlaceAttendance) {
      const existAttendanceTimeMoment = moment(
        anotherTongPlaceAttendance.attendanceDateLocal,
      );
      const currentTimeMoment = moment(body.attendanceTime);
      const diffInHours = currentTimeMoment.diff(
        existAttendanceTimeMoment,
        'hours',
      );
      const isAvailableAfter = diffInHours >= 24;
      if (!anotherTongPlaceAttendance.leaveWorkTime) {
        if (!isAvailableAfter)
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
          });
      }
    }
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        let contractor = null;
        if (body.contractorUUID) {
          const findContractorParam = new FindContractorDto();
          findContractorParam.contractorUUID = body.contractorUUID;
          contractor = await this.contractorsService.findContractor(
            findContractorParam,
            queryRunner,
          );
        }
        let partnerCompany = null;
        if (body.partnerCompanyUUID) {
          const findPartnerCompanyParam = new FindPartnerCompanyDto();
          findPartnerCompanyParam.partnerCompanyUUID = body.partnerCompanyUUID;
          partnerCompany =
            await this.partnerCompaniesService.findPartnerCompany(
              findPartnerCompanyParam,
              queryRunner,
            );
        }

        // permission 체크 및 생성
        const {
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          teamPermission,
        } = await attendancePermissionCheck(
          body,
          req,
          this.tongPlaceAttendancesService,
          this.permissionsService,
          this.contractorPermissionsService,
          this.partnerCompanyPermissionsService,
          this.tongPlacePermissionsService,
          this.teamPermissionsService,
          queryRunner,
        );
        administratorPermissionCheck(
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
        );
        // attendance param 생성
        const {
          contractorAttendanceParams,
          partnerCompanyAttendanceParams,
          tongPlaceAttendanceParams,
        } = await createResourceAttendanceParam(
          body,
          req,
          this.contractorAttendancesService,
          this.partnerCompanyAttendancesService,
          this.tongPlaceAttendancesService,
          this.permissionsService,
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          contractor,
          partnerCompany,
          queryRunner,
        );

        // attendance count create
        const counting =
          await this.attendanceCountsService.findAndCreateAttendanceCounts(
            body,
            contractor,
            partnerCompany,
            tongPlace,
            queryRunner,
          );
        // attendance count update
        const updatedCounting =
          await this.attendanceCountsService.attendanceCountUpdateWithRoleWhenApproved(
            contractorAttendanceParams,
            partnerCompanyAttendanceParams,
            tongPlaceAttendanceParams,
            profile,
            contractor,
            partnerCompany,
            tongPlace,
            queryRunner,
          );

        if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
          const [tongPlaceAttendance, contractorAttendance] = await Promise.all(
            [
              this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
                tongPlaceAttendanceParams,
                queryRunner,
              ),
              this.attendancesService.contractorAttendanceAndAttendanceInfo(
                contractorAttendanceParams,
                queryRunner,
              ),
            ],
          );
          if (tongPlaceAttendanceParams.body.attendanceApproved) {
            this.temporarySwapUserAndJobTitleToEntity({
              contractorAttendance,
              tongPlaceAttendance,
              requester,
            });
            const [riskAndTBMDocuments] = await Promise.all([
              this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [
                    contractorAttendance.contractorAttendance,
                  ],
                  updatedAttendanceInfo: [
                    contractorAttendance.contractorAttendanceInfo,
                  ],
                },
                this.checkDocumentsService,
                queryRunner,
                session,
              ),
              this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [
                    contractorAttendance.contractorAttendance,
                  ],
                  updatedAttendanceInfo: [
                    contractorAttendance.contractorAttendanceInfo,
                  ],
                },
                queryRunner,
                session,
              ),
            ]);
            /**
             * 위험성 평가 push 알림 발송
             */
            const riskDocuments =
              riskAndTBMDocuments.operatingOccasionalDocuments;
            if (riskDocuments.length) {
              await this.riskAssessmentPush(requester, riskDocuments);
            }
          }
          return {
            contractorAttendance,
            partnerCompanyAttendance: null,
            tongPlaceAttendance,
          };
        } else if (
          body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
        ) {
          if (body.contractorUUID) {
            const [
              tongPlaceAttendance,
              partnerCompanyAttendance,
              contractorAttendance,
            ] = await Promise.all([
              this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
                tongPlaceAttendanceParams,
                queryRunner,
              ),
              this.attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
                partnerCompanyAttendanceParams,
                queryRunner,
              ),
              this.attendancesService.contractorAttendanceAndAttendanceInfo(
                contractorAttendanceParams,
                queryRunner,
              ),
            ]);
            if (tongPlaceAttendanceParams.body.attendanceApproved) {
              this.temporarySwapUserAndJobTitleToEntity({
                contractorAttendance,
                partnerCompanyAttendance,
                tongPlaceAttendance,
                requester,
              });
              const [riskAndTBMDocuments] = await Promise.all([
                this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  this.checkDocumentsService,
                  queryRunner,
                  session,
                ),
                this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  queryRunner,
                  session,
                ),
              ]);
              /**
               * 위험성 평가 push 알림 발송
               */
              const riskDocuments =
                riskAndTBMDocuments.operatingOccasionalDocuments;
              if (riskDocuments.length) {
                await this.riskAssessmentPush(requester, riskDocuments);
              }
            }
            return {
              contractorAttendance,
              partnerCompanyAttendance,
              tongPlaceAttendance,
            };
          } else {
            const [tongPlaceAttendance, partnerCompanyAttendance] =
              await Promise.all([
                this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
                  tongPlaceAttendanceParams,
                  queryRunner,
                ),
                this.attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
                  partnerCompanyAttendanceParams,
                  queryRunner,
                ),
              ]);
            if (tongPlaceAttendanceParams.body.attendanceApproved) {
              this.temporarySwapUserAndJobTitleToEntity({
                partnerCompanyAttendance,
                tongPlaceAttendance,
                requester,
              });
              const [riskAndTBMDocuments] = await Promise.all([
                this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  this.checkDocumentsService,
                  queryRunner,
                  session,
                ),
                this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  queryRunner,
                  session,
                ),
              ]);
              /**
               * 위험성 평가 push 알림 발송
               */
              const riskDocuments =
                riskAndTBMDocuments.operatingOccasionalDocuments;
              if (riskDocuments.length) {
                await this.riskAssessmentPush(requester, riskDocuments);
              }
            }
            return {
              contractorAttendance: null,
              partnerCompanyAttendance,
              tongPlaceAttendance,
            };
          }
        } else if (
          body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.TONG_PLACE
        ) {
          const tongPlaceAttendance =
            await this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
              tongPlaceAttendanceParams,
              queryRunner,
            );
          if (tongPlaceAttendanceParams.body.attendanceApproved) {
            this.temporarySwapUserAndJobTitleToEntity({
              tongPlaceAttendance,
              requester,
            });
            const [riskAndTBMDocuments] = await Promise.all([
              this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [tongPlaceAttendance.tongPlaceAttendance],
                  updatedAttendanceInfo: [
                    tongPlaceAttendance.tongPlaceAttendanceInfo,
                  ],
                },
                this.checkDocumentsService,
                queryRunner,
                session,
              ),
              this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [tongPlaceAttendance.tongPlaceAttendance],
                  updatedAttendanceInfo: [
                    tongPlaceAttendance.tongPlaceAttendanceInfo,
                  ],
                },
                queryRunner,
                session,
              ),
            ]);
            /**
             * 위험성 평가 push 알림 발송
             */
            const riskDocuments =
              riskAndTBMDocuments.operatingOccasionalDocuments;
            if (riskDocuments.length) {
              await this.riskAssessmentPush(requester, riskDocuments);
            }
          }
          return {
            contractorAttendance: null,
            partnerCompanyAttendance: null,
            tongPlaceAttendance,
          };
        }
      },
      getSerializedErrorHandler(this.logger),
    );
    /**
     * 시스템 퇴근 미사용 현장이면 시스템 퇴근 작업 등록 안한다.
     */
    if (!tongPlace.useSystemLeave)
      return result.tongPlaceAttendance.tongPlaceAttendance;
    const now = new Date();
    const alarmDate =
      nodeEnv === Environment.Production
        ? addHours(now, PRODUCTION_SYSTEM_LEAVE_ALARM_HOUR)
        : addHours(now, DEVELOPMENT_SYSTEM_LEAVE_ALARM_HOUR);
    const leaveDate =
      nodeEnv === Environment.Production
        ? addMinutes(alarmDate, PRODUCTION_SYSTEM_LEAVE_MINUTE)
        : addMinutes(alarmDate, DEVELOPMENT_SYSTEM_LEAVE_MINUTE);
    const jobName = genSystemLeaveJobName(
      result.tongPlaceAttendance.tongPlaceAttendance,
      requesterUUID,
    );
    await Promise.all(
      Array.from(
        {
          length: Environment.Development
            ? DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH
            : PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
        },
        (_k, v) =>
          generateSystemLeaveJobId(
            result.tongPlaceAttendance.tongPlaceAttendance,
            v,
          ),
      ).map((jobId) => this.attendanceQueue.remove(jobId)),
    );

    const jobId = generateSystemLeaveJobId(
      result.tongPlaceAttendance.tongPlaceAttendance,
      0,
    );
    const jobData: SystemLeaveJobDataType = {
      attendances: {
        tongPlaceAttendance: {
          attendance: result.tongPlaceAttendance.tongPlaceAttendance,
          attendanceInfo: result.tongPlaceAttendance.tongPlaceAttendanceInfo,
        },
        contractorAttendance: {
          attendance:
            result.contractorAttendance !== null
              ? result.contractorAttendance.contractorAttendance
              : null,
          attendanceInfo:
            result.contractorAttendance !== null
              ? result.contractorAttendance.contractorAttendanceInfo
              : null,
        },
        partnerCompanyAttendance: {
          attendance:
            result.partnerCompanyAttendance !== null
              ? result.partnerCompanyAttendance.partnerCompanyAttendance
              : null,
          attendanceInfo:
            result.partnerCompanyAttendance !== null
              ? result.partnerCompanyAttendance.partnerCompanyAttendanceInfo
              : null,
        },
      },
      jobName: jobName,
      jobSequenceNo: 0,
      alarmDate,
      leaveDate,
    };
    const jobOptions: JobsOptions = generateSystemLeaveJobOptions(
      jobId,
      alarmDate,
      now,
    );
    await this.attendanceQueue.add(jobName, jobData, jobOptions);
    return result.tongPlaceAttendance.tongPlaceAttendance;
  }

  @ApiOperation({
    summary: `내 현장 출근 API. (해당 현장에 마지막 출근 이력이 있고, 첫 출근이 승인된 유저만 가능(permission 이 승인된 유저))`,
    description: `내 현장 출근 API. (해당 현장에 마지막 출근 이력이 있고, 첫 출근이 승인된 유저만 가능(permission 이 승인된 유저))${lineBreakFromMD}
    권한이 있더라도 attendanceApproved: false 로 생성이 되며 출근 카운팅이 되지 않는다 (관리자 페이지에서 출근 승인시 counting)${lineBreakFromMD}
    attendanceInfo 의 affiliatedCompanyType 에 따라 권한확인을 하며 단독현장 출근이 아닌 이상 하나라도 출근 승인이 되지 않았다면 BadRequestException throw.${lineBreakFromMD}
    출근시 affiliatedCompanyType 에 따라 해당 소속 출근, 마지막 출근도 생성이 된다.${lineBreakFromMD}
    affiliatedCompanyType: 'CONTRACTOR' | 현장출근, 현장 마지막 출근, 시공사 출근, 시공사 마지막 출근 생성.${lineBreakFromMD}
    affiliatedCompanyType: 'PARTNER_COMPANY' | 현장출근, 현장 마지막 출근, 협력사 출근, 협력사 마지막 출근, (시공사 있을 시) 시공사 출근, 시공사 마지막 출근 생성.${lineBreakFromMD}
    affiliatedCompanyType: 'TONG_PLACE' | 현장출근, 현장 마지막 출근 생성.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공.`,
    type: TongPlaceAttendanceDefaultSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @Roles([
    RoleGuardDTOFactory.build('body', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: [
          'ADMIN',
          'OWNER',
          'CO_OWNER',
          'MANAGER',
          'VIEWER',
          'COMMON_MEMBER',
        ],
        hierarchyStrength: 0,
      },
    }),
  ])
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post('/with-latest-attendance-history')
  async createTongPlaceAttendanceWithLatestAttendance(
    @Body() body: CreateTongPlaceAttendanceBodyDto,
    @Req() req: Request,
  ) {
    const nodeEnv = this.configService.get('NODE_ENV');
    const requester = req.decodedToken.user.user;
    const requesterUUID = req.decodedToken.user.user.uuid;
    /**
     * @TODO 2025-04-03
     * 테스트 환경에서 처리 용이를 위해 환경에 따른 처리 추가.
     */
    body.attendanceTime =
      nodeEnv === Environment.Test ? new Date(body.attendanceTime) : new Date(); // UTC-0 time
    const profile = (req.decodedToken.user.user as User).profile;
    const updateTongPlaceAttendanceApproveDto =
      new UpdateTongPlaceAttendanceApproveDto({
        targetDay:
          nodeEnv === Environment.Test
            ? new Date(body.attendanceTime)
            : new Date(),
        tongPlaceUUID: body.tongPlaceUUID,
      });
    // body param 체크
    await attendanceParamCheck(body);
    // tong place allowState 체크
    const checkedTongPlace = await checkTongPlaceAllowState(
      this.tongPlacesService,
      body.tongPlaceUUID,
    );

    const tongPlace = await this.tongPlacesService.findTongPlace(
      new FindTongPlaceDto({
        tongPlaceUUID: body.tongPlaceUUID,
      }),
    );
    const targetDay = moment
      .tz(body.attendanceTime, tongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();
    const targetDayUTC = moment(body.attendanceTime).startOf('day').toDate();
    // 오늘 출근한 사람이라면 Conflict error
    const todayAttendance =
      await this.tongPlaceAttendancesService.findOneTongPlaceAttendanceWithDeleted(
        new FindTongPlaceAttendanceDto({
          targetDay: targetDay,
          userUUID: requesterUUID,
          tongPlaceUUID: body.tongPlaceUUID,
        }),
      );
    if (todayAttendance) {
      throw new ConflictException({
        message: `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
      });
    }

    const anotherTongPlaceAttendance =
      await this.tongPlaceAttendancesService.findOneTargetDayAttendanceAtAnotherTongPlace(
        {
          date: body.attendanceTime,
          userUUID: requesterUUID,
          tongPlaceUUID: body.tongPlaceUUID,
        },
      );

    if (anotherTongPlaceAttendance) {
      const existAttendanceTimeMoment = moment(
        anotherTongPlaceAttendance.attendanceDateLocal,
      );
      const currentTimeMoment = moment(body.attendanceTime);
      const diffInHours = currentTimeMoment.diff(
        existAttendanceTimeMoment,
        'hours',
      );
      const isAvailableAfter = diffInHours >= 24;
      if (!anotherTongPlaceAttendance.leaveWorkTime) {
        if (!isAvailableAfter)
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
          });
      }
    }

    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        let contractor = null;
        if (body.contractorUUID) {
          const findContractorParam = new FindContractorDto();
          findContractorParam.contractorUUID = body.contractorUUID;
          contractor = await this.contractorsService.findContractor(
            findContractorParam,
            queryRunner,
          );
        }
        let partnerCompany = null;
        if (body.partnerCompanyUUID) {
          const findPartnerCompanyParam = new FindPartnerCompanyDto();
          findPartnerCompanyParam.partnerCompanyUUID = body.partnerCompanyUUID;
          partnerCompany =
            await this.partnerCompaniesService.findPartnerCompany(
              findPartnerCompanyParam,
              queryRunner,
            );
        }

        // user permission 체크
        const {
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
        } = await attendanceWithLatestAttendancePermissionCheck(
          body,
          req,
          this.permissionsService,
          this.contractorPermissionsService,
          this.partnerCompanyPermissionsService,
          this.tongPlacePermissionsService,
          queryRunner,
        );

        // attendance param 생성
        const {
          contractorAttendanceParams,
          partnerCompanyAttendanceParams,
          tongPlaceAttendanceParams,
        } = await createHistoryResourceAttendanceParam(
          body,
          req,
          this.contractorAttendancesService,
          this.partnerCompanyAttendancesService,
          this.tongPlaceAttendancesService,
          this.permissionsService,
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          contractor,
          queryRunner,
        );

        // attendance count create
        const counting =
          await this.attendanceCountsService.findAndCreateAttendanceCounts(
            body,
            contractor,
            partnerCompany,
            tongPlace,
            queryRunner,
          );
        // attendance count update
        const updatedCounting =
          await this.attendanceCountsService.attendanceCountUpdateWithRoleWhenApproved(
            contractorAttendanceParams,
            partnerCompanyAttendanceParams,
            tongPlaceAttendanceParams,
            profile,
            contractor,
            partnerCompany,
            tongPlace,
            queryRunner,
          );

        if (body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.CONTRACTOR) {
          const [tongPlaceAttendance, contractorAttendance] = await Promise.all(
            [
              this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
                tongPlaceAttendanceParams,
                queryRunner,
              ),
              this.attendancesService.contractorAttendanceAndAttendanceInfo(
                contractorAttendanceParams,
                queryRunner,
              ),
            ],
          );
          if (tongPlaceAttendanceParams.body.attendanceApproved) {
            this.temporarySwapUserAndJobTitleToEntity({
              contractorAttendance,
              tongPlaceAttendance,
              requester,
            });
            const [riskAndTBMDocuments] = await Promise.all([
              this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [
                    contractorAttendance.contractorAttendance,
                  ],
                  updatedAttendanceInfo: [
                    contractorAttendance.contractorAttendanceInfo,
                  ],
                },
                this.checkDocumentsService,
                queryRunner,
                session,
              ),
              this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [
                    contractorAttendance.contractorAttendance,
                  ],
                  updatedAttendanceInfo: [
                    contractorAttendance.contractorAttendanceInfo,
                  ],
                },
                queryRunner,
                session,
              ),
            ]);
            /**
             * 위험성 평가 push 알림 발송
             */
            const riskDocuments =
              riskAndTBMDocuments.operatingOccasionalDocuments;
            if (riskDocuments.length) {
              await this.riskAssessmentPush(requester, riskDocuments);
            }
          }
          return {
            contractorAttendance,
            partnerCompanyAttendance: null,
            tongPlaceAttendance,
          };
        } else if (
          body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
        ) {
          if (body.contractorUUID) {
            const [
              tongPlaceAttendance,
              partnerCompanyAttendance,
              contractorAttendance,
            ] = await Promise.all([
              this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
                tongPlaceAttendanceParams,
                queryRunner,
              ),
              this.attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
                partnerCompanyAttendanceParams,
                queryRunner,
              ),
              this.attendancesService.contractorAttendanceAndAttendanceInfo(
                contractorAttendanceParams,
                queryRunner,
              ),
            ]);
            if (tongPlaceAttendanceParams.body.attendanceApproved) {
              this.temporarySwapUserAndJobTitleToEntity({
                contractorAttendance,
                partnerCompanyAttendance,
                tongPlaceAttendance,
                requester,
              });
              const [riskAndTBMDocuments] = await Promise.all([
                this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  this.checkDocumentsService,
                  queryRunner,
                  session,
                ),
                this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  queryRunner,
                  session,
                ),
              ]);
              /**
               * 위험성 평가 push 알림 발송
               */
              const riskDocuments =
                riskAndTBMDocuments.operatingOccasionalDocuments;
              if (riskDocuments.length) {
                await this.riskAssessmentPush(requester, riskDocuments);
              }
            }
            return {
              contractorAttendance,
              partnerCompanyAttendance,
              tongPlaceAttendance,
            };
          } else {
            const [tongPlaceAttendance, partnerCompanyAttendance] =
              await Promise.all([
                this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
                  tongPlaceAttendanceParams,
                  queryRunner,
                ),
                this.attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
                  partnerCompanyAttendanceParams,
                  queryRunner,
                ),
              ]);
            if (tongPlaceAttendanceParams.body.attendanceApproved) {
              this.temporarySwapUserAndJobTitleToEntity({
                partnerCompanyAttendance,
                tongPlaceAttendance,
                requester,
              });
              const [riskAndTBMDocuments] = await Promise.all([
                this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  this.checkDocumentsService,
                  queryRunner,
                  session,
                ),
                this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  queryRunner,
                  session,
                ),
              ]);
              /**
               * 위험성 평가 push 알림 발송
               */
              const riskDocuments =
                riskAndTBMDocuments.operatingOccasionalDocuments;
              if (riskDocuments.length) {
                await this.riskAssessmentPush(requester, riskDocuments);
              }
            }
            return {
              contractorAttendance: null,
              partnerCompanyAttendance,
              tongPlaceAttendance,
            };
          }
        } else if (
          body.affiliatedCompanyType === ATTENDANCE_COMPANY_TYPE.TONG_PLACE
        ) {
          const tongPlaceAttendance =
            await this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
              tongPlaceAttendanceParams,
              queryRunner,
            );
          if (tongPlaceAttendanceParams.body.attendanceApproved) {
            this.temporarySwapUserAndJobTitleToEntity({
              tongPlaceAttendance,
              requester,
            });
            const [riskAndTBMDocuments] = await Promise.all([
              this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [tongPlaceAttendance.tongPlaceAttendance],
                  updatedAttendanceInfo: [
                    tongPlaceAttendance.tongPlaceAttendanceInfo,
                  ],
                },
                this.checkDocumentsService,
                queryRunner,
                session,
              ),
              this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [tongPlaceAttendance.tongPlaceAttendance],
                  updatedAttendanceInfo: [
                    tongPlaceAttendance.tongPlaceAttendanceInfo,
                  ],
                },
                queryRunner,
                session,
              ),
            ]);
            /**
             * 위험성 평가 push 알림 발송
             */
            const riskDocuments =
              riskAndTBMDocuments.operatingOccasionalDocuments;
            if (riskDocuments.length) {
              await this.riskAssessmentPush(requester, riskDocuments);
            }
          }
          return {
            contractorAttendance: null,
            partnerCompanyAttendance: null,
            tongPlaceAttendance,
          };
        }
      },
      getSerializedErrorHandler(this.logger),
    );
    /**
     * 시스템 퇴근 미사용 현장이면 시스템 퇴근 작업 등록 안한다.
     */
    if (!tongPlace.useSystemLeave)
      return result.tongPlaceAttendance.tongPlaceAttendance;
    const now = new Date();
    const alarmDate =
      nodeEnv === Environment.Production
        ? addHours(now, PRODUCTION_SYSTEM_LEAVE_ALARM_HOUR)
        : addHours(now, DEVELOPMENT_SYSTEM_LEAVE_ALARM_HOUR);
    const leaveDate =
      nodeEnv === Environment.Production
        ? addMinutes(alarmDate, PRODUCTION_SYSTEM_LEAVE_MINUTE)
        : addMinutes(alarmDate, DEVELOPMENT_SYSTEM_LEAVE_MINUTE);
    const jobName = genSystemLeaveJobName(
      result.tongPlaceAttendance.tongPlaceAttendance,
      requesterUUID,
    );
    await Promise.all(
      Array.from(
        {
          length: Environment.Development
            ? DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH
            : PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
        },
        (_k, v) =>
          generateSystemLeaveJobId(
            result.tongPlaceAttendance.tongPlaceAttendance,
            v,
          ),
      ).map((jobId) => this.attendanceQueue.remove(jobId)),
    );

    const jobId = generateSystemLeaveJobId(
      result.tongPlaceAttendance.tongPlaceAttendance,
      0,
    );
    const jobData: SystemLeaveJobDataType = {
      attendances: {
        tongPlaceAttendance: {
          attendance: result.tongPlaceAttendance.tongPlaceAttendance,
          attendanceInfo: result.tongPlaceAttendance.tongPlaceAttendanceInfo,
        },
        contractorAttendance: {
          attendance:
            result.contractorAttendance !== null
              ? result.contractorAttendance.contractorAttendance
              : null,
          attendanceInfo:
            result.contractorAttendance !== null
              ? result.contractorAttendance.contractorAttendanceInfo
              : null,
        },
        partnerCompanyAttendance: {
          attendance:
            result.partnerCompanyAttendance !== null
              ? result.partnerCompanyAttendance.partnerCompanyAttendance
              : null,
          attendanceInfo:
            result.partnerCompanyAttendance !== null
              ? result.partnerCompanyAttendance.partnerCompanyAttendanceInfo
              : null,
        },
      },
      jobName: jobName,
      jobSequenceNo: 0,
      alarmDate,
      leaveDate,
    };
    const jobOptions: JobsOptions = generateSystemLeaveJobOptions(
      jobId,
      alarmDate,
      now,
    );
    await this.attendanceQueue.add(jobName, jobData, jobOptions);
    return result.tongPlaceAttendance.tongPlaceAttendance;
  }

  @ApiOperation({
    summary: `QR 출근 API. (해당 현장에 마지막 출근 이력이 있고, 첫 출근이 승인된 유저만 가능(permission 이 승인된 유저))`,
    description: `QR 출근 API. (해당 현장에 마지막 출근 이력이 있고, 첫 출근이 승인된 유저만 가능(permission 이 승인된 유저))${lineBreakFromMD}
    관리자 페이지에서 출근 승인 필요없이 바로 출근처리가 된다.(카운팅 +1)${lineBreakFromMD}
    출근시 affiliatedCompanyType 에 따라 해당 소속 출근, 마지막 출근도 생성이 된다.${lineBreakFromMD}
    affiliatedCompanyType: 'CONTRACTOR' | 현장출근, 현장 마지막 출근, 시공사 출근, 시공사 마지막 출근 생성.${lineBreakFromMD}
    affiliatedCompanyType: 'PARTNER_COMPANY' | 현장출근, 현장 마지막 출근, 협력사 출근, 협력사 마지막 출근, (시공사 있을 시) 시공사 출근, 시공사 마지막 출근 생성.${lineBreakFromMD}
    affiliatedCompanyType: 'TONG_PLACE' | 현장출근, 현장 마지막 출근 생성.${lineBreakFromMD}
    리더기에서 호출하는 API`,
  })
  @ApiCreatedResponse({
    description: `생성 성공.`,
    type: TongPlaceAttendanceDefaultSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @Roles([
    RoleGuardDTOFactory.build('body', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: [
          'ADMIN',
          'OWNER',
          'CO_OWNER',
          'MANAGER',
          'VIEWER',
          'COMMON_MEMBER',
        ],
        hierarchyStrength: 0,
      },
    }),
  ])
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post('/qr-attendance')
  async createTongPlaceAttendanceWithQR(
    @Body() body: CreateTongPlaceQRAttendanceDto,
    @Req() req: Request,
  ) {
    const nodeEnv = this.configService.get('NODE_ENV');
    const requesterUUID = body.userUUID;
    const requester = await this.usersService.findUserTokenForSendFCMByUserUUID(
      body.userUUID,
    );
    const updateTongPlaceAttendanceApproveDto =
      new UpdateTongPlaceAttendanceApproveDto({
        targetDay: new Date(),
        tongPlaceUUID: body.tongPlaceUUID,
      });
    // tong place allowState 체크
    const checkedTongPlace = await checkTongPlaceAllowState(
      this.tongPlacesService,
      body.tongPlaceUUID,
    );
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace = await this.tongPlacesService.findTongPlace(
          new FindTongPlaceDto({
            tongPlaceUUID: body.tongPlaceUUID,
          }),
          queryRunner,
        );
        const current = new Date();
        const targetDay = moment
          .tz(current, tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const targetDayUTC = moment(current).startOf('day').toDate();
        // 오늘 출근한 사람이라면 Conflict error
        const todayAttendance =
          await this.tongPlaceAttendancesService.findOneTongPlaceAttendanceWithDeleted(
            new FindTongPlaceAttendanceDto({
              targetDay: targetDay,
              userUUID: requesterUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            }),
            queryRunner,
          );
        if (todayAttendance) {
          throw new ConflictException({
            message: `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
          });
        }

        const anotherTongPlaceAttendance =
          await this.tongPlaceAttendancesService.findOneTargetDayAttendanceAtAnotherTongPlace(
            {
              date: current,
              userUUID: requesterUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            },
          );
        if (anotherTongPlaceAttendance) {
          const existAttendanceTimeMoment = moment(
            anotherTongPlaceAttendance.attendanceDateLocal,
          );
          const currentTimeMoment = moment(current);
          const diffInHours = currentTimeMoment.diff(
            existAttendanceTimeMoment,
            'hours',
          );
          const isAvailableAfter = diffInHours >= 24;
          if (!anotherTongPlaceAttendance.leaveWorkTime) {
            if (!isAvailableAfter)
              throw new ConflictException({
                message: `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
              });
          }
        }

        // user tong place attendance find
        const findLatestTongPlaceAttendanceParams =
          new FindTongPlaceAttendanceDto({
            userUUID: requesterUUID,
            tongPlaceUUID: body.tongPlaceUUID,
          });
        const findLatestApprovedTongPlaceAttendanceParams =
          new FindTongPlaceAttendanceDto({
            userUUID: requesterUUID,
            tongPlaceUUID: body.tongPlaceUUID,
            attendanceApproved: true,
          });
        const [latestTongPlaceAttendance, latestApprovedTongPlaceAttendance] =
          await Promise.all([
            this.tongPlaceAttendancesService.findLatestTongPlaceAttendance(
              findLatestTongPlaceAttendanceParams,
              true,
              queryRunner,
            ),
            this.tongPlaceAttendancesService.findLatestTongPlaceAttendance(
              findLatestApprovedTongPlaceAttendanceParams,
              false,
              queryRunner,
            ),
          ]);
        if (!latestTongPlaceAttendance || latestTongPlaceAttendance.deletedAt) {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} QR attendance not support first attendance.`,
          });
        }
        if (!latestApprovedTongPlaceAttendance) {
          throw new ForbiddenException({
            message: `${FORBIDDEN_RESPONSE_MESSAGE} need attendance approve at least once.`,
          });
        }

        const tongPlaceAttendanceBody = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType:
            latestTongPlaceAttendance.affiliatedCompanyType,
          attendanceTime: new Date(),
          affiliatedCompany: latestTongPlaceAttendance.affiliatedCompany,
          attendanceApproved: true,
          isFirstAttendance: false,
          teamUUID: latestTongPlaceAttendance.team.uuid,
          jobTitleUUID: latestTongPlaceAttendance.jobTitle.uuid,
          role: latestTongPlaceAttendance.role,
          tongPlaceUUID: body.tongPlaceUUID,
          contractorUUID: latestTongPlaceAttendance.contractorUUID,
          partnerCompanyUUID: latestTongPlaceAttendance.partnerCompanyUUID,
          contractorRole: latestTongPlaceAttendance.contractorRole,
          partnerCompanyRole: latestTongPlaceAttendance.partnerCompanyRole,
        });

        let contractor = null;
        if (tongPlaceAttendanceBody.contractorUUID) {
          const findContractorParam = new FindContractorDto();
          findContractorParam.contractorUUID =
            tongPlaceAttendanceBody.contractorUUID;
          contractor = await this.contractorsService.findContractor(
            findContractorParam,
            queryRunner,
          );
        }
        let partnerCompany = null;
        if (tongPlaceAttendanceBody.partnerCompanyUUID) {
          const findPartnerCompanyParam = new FindPartnerCompanyDto();
          findPartnerCompanyParam.partnerCompanyUUID =
            tongPlaceAttendanceBody.partnerCompanyUUID;
          partnerCompany =
            await this.partnerCompaniesService.findPartnerCompany(
              findPartnerCompanyParam,
              queryRunner,
            );
        }

        // attendance param 생성
        const {
          contractorAttendanceParams,
          partnerCompanyAttendanceParams,
          tongPlaceAttendanceParams,
        } = await createQRTemplateResourceAttendanceParam(
          tongPlaceAttendanceBody,
          body.userUUID,
          contractor,
        );
        // attendance count
        await this.attendanceCountsService.findAndCreateAttendanceCounts(
          tongPlaceAttendanceBody,
          contractor,
          partnerCompany,
          tongPlace,
          queryRunner,
        );
        // attendance count update
        await this.attendanceCountsService.attendanceCountUpdateWithRole(
          contractorAttendanceParams,
          partnerCompanyAttendanceParams,
          tongPlaceAttendanceParams,
          (latestTongPlaceAttendance.user as User).profile,
          contractor,
          partnerCompany,
          tongPlace,
          queryRunner,
        );
        if (
          tongPlaceAttendanceBody.affiliatedCompanyType ===
          ATTENDANCE_COMPANY_TYPE.CONTRACTOR
        ) {
          const [tongPlaceAttendance, contractorAttendance] = await Promise.all(
            [
              this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
                tongPlaceAttendanceParams,
                queryRunner,
              ),
              this.attendancesService.contractorAttendanceAndAttendanceInfo(
                contractorAttendanceParams,
                queryRunner,
              ),
            ],
          );
          if (tongPlaceAttendanceBody.attendanceApproved) {
            this.temporarySwapUserAndJobTitleToEntity({
              contractorAttendance,
              tongPlaceAttendance,
              latestTongPlaceAttendance,
            });
            const [riskAndTBMDocuments] = await Promise.all([
              this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [
                    contractorAttendance.contractorAttendance,
                  ],
                  updatedAttendanceInfo: [
                    contractorAttendance.contractorAttendanceInfo,
                  ],
                },
                this.checkDocumentsService,
                queryRunner,
                session,
              ),
              this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [
                    contractorAttendance.contractorAttendance,
                  ],
                  updatedAttendanceInfo: [
                    contractorAttendance.contractorAttendanceInfo,
                  ],
                },
                queryRunner,
                session,
              ),
            ]);
            /**
             * 위험성 평가 push 알림 발송
             */
            const riskDocuments =
              riskAndTBMDocuments.operatingOccasionalDocuments;
            if (riskDocuments.length) {
              await this.riskAssessmentPush(requester, riskDocuments);
            }
          }
          this.temporarySwapUserToUUID({
            contractorAttendance,
            tongPlaceAttendance,
          });
          return {
            contractorAttendance,
            partnerCompanyAttendance: null,
            tongPlaceAttendance,
          };
        } else if (
          tongPlaceAttendanceBody.affiliatedCompanyType ===
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
        ) {
          if (tongPlaceAttendanceBody.contractorUUID) {
            const [
              tongPlaceAttendance,
              contractorAttendance,
              partnerCompanyAttendance,
            ] = await Promise.all([
              this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
                tongPlaceAttendanceParams,
                queryRunner,
              ),
              this.attendancesService.contractorAttendanceAndAttendanceInfo(
                contractorAttendanceParams,
                queryRunner,
              ),
              this.attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
                partnerCompanyAttendanceParams,
                queryRunner,
              ),
            ]);
            if (tongPlaceAttendanceBody.attendanceApproved) {
              this.temporarySwapUserAndJobTitleToEntity({
                contractorAttendance,
                partnerCompanyAttendance,
                tongPlaceAttendance,
                latestTongPlaceAttendance,
              });
              const [riskAndTBMDocuments] = await Promise.all([
                this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  this.checkDocumentsService,
                  queryRunner,
                  session,
                ),
                this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  queryRunner,
                  session,
                ),
              ]);
              /**
               * 위험성 평가 push 알림 발송
               */
              const riskDocuments =
                riskAndTBMDocuments.operatingOccasionalDocuments;
              if (riskDocuments.length) {
                await this.riskAssessmentPush(requester, riskDocuments);
              }
            }
            this.temporarySwapUserToUUID({
              contractorAttendance,
              partnerCompanyAttendance,
              tongPlaceAttendance,
            });
            return {
              contractorAttendance,
              partnerCompanyAttendance,
              tongPlaceAttendance,
            };
          } else {
            const [tongPlaceAttendance, partnerCompanyAttendance] =
              await Promise.all([
                this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
                  tongPlaceAttendanceParams,
                  queryRunner,
                ),
                this.attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
                  partnerCompanyAttendanceParams,
                  queryRunner,
                ),
              ]);
            if (tongPlaceAttendanceBody.attendanceApproved) {
              this.temporarySwapUserAndJobTitleToEntity({
                partnerCompanyAttendance,
                tongPlaceAttendance,
                latestTongPlaceAttendance,
              });
              const [riskAndTBMDocuments] = await Promise.all([
                this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  this.checkDocumentsService,
                  queryRunner,
                  session,
                ),
                this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                  updateTongPlaceAttendanceApproveDto,
                  checkedTongPlace,
                  {
                    updatedAttendance: [
                      partnerCompanyAttendance.partnerCompanyAttendance,
                    ],
                    updatedAttendanceInfo: [
                      partnerCompanyAttendance.partnerCompanyAttendanceInfo,
                    ],
                  },
                  queryRunner,
                  session,
                ),
              ]);
              /**
               * 위험성 평가 push 알림 발송
               */
              const riskDocuments =
                riskAndTBMDocuments.operatingOccasionalDocuments;
              if (riskDocuments.length) {
                await this.riskAssessmentPush(requester, riskDocuments);
              }
            }
            this.temporarySwapUserToUUID({
              partnerCompanyAttendance,
              tongPlaceAttendance,
            });
            return {
              contractorAttendance: null,
              partnerCompanyAttendance,
              tongPlaceAttendance,
            };
          }
        } else if (
          tongPlaceAttendanceBody.affiliatedCompanyType ===
          ATTENDANCE_COMPANY_TYPE.TONG_PLACE
        ) {
          const tongPlaceAttendance =
            await this.attendancesService.tongPlaceAttendanceAndAttendanceInfo(
              tongPlaceAttendanceParams,
              queryRunner,
            );
          if (tongPlaceAttendanceBody.attendanceApproved) {
            this.temporarySwapUserAndJobTitleToEntity({
              tongPlaceAttendance,
              latestTongPlaceAttendance,
            });
            const [riskAndTBMDocuments] = await Promise.all([
              this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [tongPlaceAttendance.tongPlaceAttendance],
                  updatedAttendanceInfo: [
                    tongPlaceAttendance.tongPlaceAttendanceInfo,
                  ],
                },
                this.checkDocumentsService,
                queryRunner,
                session,
              ),
              this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
                updateTongPlaceAttendanceApproveDto,
                checkedTongPlace,
                {
                  updatedAttendance: [tongPlaceAttendance.tongPlaceAttendance],
                  updatedAttendanceInfo: [
                    tongPlaceAttendance.tongPlaceAttendanceInfo,
                  ],
                },
                queryRunner,
                session,
              ),
            ]);
            /**
             * 위험성 평가 push 알림 발송
             */
            const riskDocuments =
              riskAndTBMDocuments.operatingOccasionalDocuments;
            if (riskDocuments.length) {
              await this.riskAssessmentPush(requester, riskDocuments);
            }
          }
          this.temporarySwapUserToUUID({
            tongPlaceAttendance,
          });
          return {
            contractorAttendance: null,
            partnerCompanyAttendance: null,
            tongPlaceAttendance,
          };
        }
      },
      getSerializedErrorHandler(this.logger),
    );
    /**
     * 시스템 퇴근 미사용 현장이면 시스템 퇴근 작업 등록 안한다.
     */
    if (!checkedTongPlace.useSystemLeave)
      return result.tongPlaceAttendance.tongPlaceAttendance;
    // document 등록으로 인해 tongPlaceAttendance 가 업데이트 되면서 user 가 uuid 가 아니라 user entity 로 나옴.
    // user 에 userUUID 할당되게 변경한 다음 return 한 값으로 job 등록
    const now = new Date();
    const alarmDate =
      nodeEnv === Environment.Production
        ? addHours(now, PRODUCTION_SYSTEM_LEAVE_ALARM_HOUR)
        : addHours(now, DEVELOPMENT_SYSTEM_LEAVE_ALARM_HOUR);
    const leaveDate =
      nodeEnv === Environment.Production
        ? addMinutes(alarmDate, PRODUCTION_SYSTEM_LEAVE_MINUTE)
        : addMinutes(alarmDate, DEVELOPMENT_SYSTEM_LEAVE_MINUTE);
    const jobName = genSystemLeaveJobName(
      result.tongPlaceAttendance.tongPlaceAttendance,
      requesterUUID,
    );
    await Promise.all(
      Array.from(
        {
          length: Environment.Development
            ? DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH
            : PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
        },
        (_k, v) =>
          generateSystemLeaveJobId(
            result.tongPlaceAttendance.tongPlaceAttendance,
            v,
          ),
      ).map((jobId) => this.attendanceQueue.remove(jobId)),
    );
    const jobId = generateSystemLeaveJobId(
      result.tongPlaceAttendance.tongPlaceAttendance,
      0,
    );
    const jobData: SystemLeaveJobDataType = {
      attendances: {
        tongPlaceAttendance: {
          attendance: result.tongPlaceAttendance.tongPlaceAttendance,
          attendanceInfo: result.tongPlaceAttendance.tongPlaceAttendanceInfo,
        },
        contractorAttendance: {
          attendance:
            result.contractorAttendance !== null
              ? result.contractorAttendance.contractorAttendance
              : null,
          attendanceInfo:
            result.contractorAttendance !== null
              ? result.contractorAttendance.contractorAttendanceInfo
              : null,
        },
        partnerCompanyAttendance: {
          attendance:
            result.partnerCompanyAttendance !== null
              ? result.partnerCompanyAttendance.partnerCompanyAttendance
              : null,
          attendanceInfo:
            result.partnerCompanyAttendance !== null
              ? result.partnerCompanyAttendance.partnerCompanyAttendanceInfo
              : null,
        },
      },
      jobName: jobName,
      jobSequenceNo: 0,
      alarmDate,
      leaveDate,
    };
    const jobOptions: JobsOptions = generateSystemLeaveJobOptions(
      jobId,
      alarmDate,
      now,
    );
    await this.attendanceQueue.add(jobName, jobData, jobOptions);
    return result.tongPlaceAttendance.tongPlaceAttendance;
  }

  @ApiOperation({
    summary: `출근 현장 조회 API. 현장정보와 시공사 정보가 같이 내려간다. 연결된 시공사가 없다면 시공사는 null.`,
    description: `출근 현장 조회 API. 현장정보와 시공사 정보가 같이 내려간다. 연결된 시공사가 없다면 시공사는 null.${lineBreakFromMD}
    /v1/tong-places/search 에서 contractor 를 같이 내려보내주는 것으로 변경됨.`,
    deprecated: true,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 현장 리스트와 연결된 시공사 정보.`,
    type: FindTongPlaceWithContractor,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `조회할 현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/find-one-tong-place-with-contractor/:tongPlaceUUID')
  async findOneTongPlaceWithContractor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
  ) {
    const result = await this.tongPlacesService.findOneTongPlaceWithContractor(
      params,
    );
    const tongPlace = instanceToPlain(result, { excludePrefixes: ['__'] });
    const contractor = await result.contractor;
    return { tongPlace: plainToInstance(TongPlace, tongPlace), contractor };
  }

  @ApiOperation({
    summary: `현장 시공사 검색 API.`,
    description: `현장 시공사 검색 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 현장의 시공사 정보.`,
    type: ContractorDefaultSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiQuery({
    description: '현장 UUID',
    name: 'tongPlaceUUID',
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/search-contractor')
  async getContractorWithTongPlaceUUID(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindTongPlaceDto,
  ) {
    return await this.contractorsService.getContractorWithTongPlaceUUID(query);
  }

  @ApiOperation({
    summary: `현장 시공사 직책/직종 검색 API.`,
    description: `현장 시공사 직책/직종 검색 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 현장 시공사의 직책/직종.`,
    type: SearchJobTitleSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiQuery({
    type: GetContractorJobTitleQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/search-contractor-job-title')
  async getContractorJobTitle(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetContractorJobTitleQueryDto,
  ) {
    return await this.contractorJobTitlesService.getContractorJobTitle(query);
  }

  @ApiOperation({
    summary: `현장, 시공사 에 속한 협력사 검색 API.`,
    description: `현장, 시공사 에 속한 협력사 검색 API.${lineBreakFromMD}
    Query 파라미터에 contractorUUID 나 tongPlaceUUID 둘중에 하나만 세팅하며 세팅한 곳에 따라
- Contractor's 협력사 검색 동작.
- TongPlace's 협력사 검색 동작.${lineBreakFromMD}
${lineBreakFromMD}
***프론트 헤더에 전체 현장 세팅된 경우는 contractorUUID 를 보내도록 한다.***`,
  })
  @ApiOkResponse({
    description: `조회 성공. Query 파라미터에 contractorUUID 나 tongPlaceUUID 에 따라 다르게 조회 됨.${lineBreakFromMD}
- contractorUUID: 시강사의 협력사 정보.
- tongPlaceUUID: 현장의 협력사 정보.`,
    type: [GetPartnerCompanyWithTongPlaceUUIDWithContractorUUIDSuccessResponse],
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiQuery({
    type: GetPartnerCompanyQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/search-partner-company')
  async getPartnerCompanyWithTongPlaceUUIDWithContractorUUID(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetPartnerCompanyQueryDto,
  ) {
    const { partnerCompany, count } =
      await this.partnerCompaniesService.getPartnerCompanyWithTongPlaceUUIDWithContractorUUID(
        query,
      );

    const partnerCompanyTeamListArray = await Promise.all(
      partnerCompany.map((pc) => pc.partnerCompanyTeamList),
    );
    const partnerCompanies = instanceToPlain(partnerCompany, {
      excludePrefixes: ['__'],
    });
    return {
      partnerCompany: partnerCompanies.map((pc: any, index: number) => {
        pc.partnerCompanyTeamList = partnerCompanyTeamListArray[index];
        return pc;
      }),
      count,
    };
  }

  @ApiOperation({
    summary: `현장 직책/직종 검색 API. 협력사의 경우 따로 직책/직종이 없어 현장의 직책/직종을 사용한다.`,
    description: `현장 직책/직종 검색 API. 협력사의 경우 따로 직책/직종이 없어 현장의 직책/직종을 사용한다.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 현장 현장의 직책/직종.`,
    type: SearchJobTitleSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiQuery({
    type: GetTongPlaceJobTitleQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/search-tong-place-job-title')
  async getTongPlaceJobTitle(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetTongPlaceJobTitleQueryDto,
  ) {
    return await this.tongPlaceJobTitlesService.getTongPlaceJobTitle(query);
  }

  @ApiOperation({
    summary: `현장 퇴근 API.`,
    description: `현장 퇴근 API. 현장 출근 데이터에 contractorUUID, partnerCompanyUUID 가 null 이 아니라면 각 resource 별 출근도 같이 퇴근처리된다.${lineBreakFromMD}
    사고 등록이 없다면 note 는 USER_OUT 으로, 사고 등록이 있다면 ACCIDENT_OUT 으로 보낸다.`,
  })
  @ApiCreatedResponse({
    description: `퇴근 성공.`,
    type: TongPlaceAttendanceDefaultSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Patch('/leave-work')
  async updateLeaveWorkTime(
    @Body() body: UpdateTongPlaceLeaveWorkTimeBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    body.leaveWorkTime = new Date(body.leaveWorkTime);
    this.logger.log(body);
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const leaveTongPlaceWorkParams = new UpdateTongPlaceLeaveWorkTimeDto();
        leaveTongPlaceWorkParams.body = body;
        leaveTongPlaceWorkParams.userUUID = userUUID;

        const leaveWorkTongPlaceAttendance =
          await this.tongPlaceAttendancesService.updateLeaveWorkTime(
            leaveTongPlaceWorkParams,
            queryRunner,
          );
        let leaveWorkContractorAttendance = null;
        if (leaveWorkTongPlaceAttendance.contractorUUID) {
          const leaveContractorWorkBodyParams =
            new UpdateContractorLeaveWorkTimeBodyDto({
              ...body,
              contractorUUID: leaveWorkTongPlaceAttendance.contractorUUID,
            });
          const leaveContractorWorkParams =
            new UpdateContractorLeaveWorkTimeDto();
          leaveContractorWorkParams.body = leaveContractorWorkBodyParams;
          leaveContractorWorkParams.userUUID = userUUID;
          leaveWorkContractorAttendance =
            await this.contractorAttendancesService.updateLeaveWorkTime(
              leaveContractorWorkParams,
              queryRunner,
            );
        }
        let leaveWorkPartnerCompanyAttendance = null;
        if (leaveWorkTongPlaceAttendance.partnerCompanyUUID) {
          const leavePartnerCompanyWorkBodyParams =
            new UpdatePartnerCompanyLeaveWorkTimeBodyDto({
              ...body,
              partnerCompanyUUID:
                leaveWorkTongPlaceAttendance.partnerCompanyUUID,
            });
          const leavePartnerCompanyWorkParams =
            new UpdatePartnerCompanyLeaveWorkTimeDto();
          leavePartnerCompanyWorkParams.body =
            leavePartnerCompanyWorkBodyParams;
          leavePartnerCompanyWorkParams.userUUID = userUUID;
          leaveWorkPartnerCompanyAttendance =
            await this.partnerCompanyAttendancesService.updateLeaveWorkTime(
              leavePartnerCompanyWorkParams,
              queryRunner,
            );
        }
        const count =
          await this.attendanceCountsService.leaveWorkAttendanceCountUpdateWithRole(
            body,
            leaveWorkTongPlaceAttendance,
            leaveWorkContractorAttendance,
            leaveWorkPartnerCompanyAttendance,
            queryRunner,
          );

        // 사고 발생 있을 때 attendance accident 추가
        if (body.attendanceAccident) {
          const createAttendanceAccidentParams =
            new CreateAttendanceAccidentDto({
              ...body.attendanceAccident,
              tongPlaceAttendanceUUID: leaveWorkTongPlaceAttendance.uuid,
            });
          const attendanceAccident =
            await this.attendanceAccidentsService.createAttendanceAccident(
              createAttendanceAccidentParams,
              queryRunner,
            );
        }
        return leaveWorkTongPlaceAttendance;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `현장 출퇴근 현황 조회 API.`,
    description: `하나의 현장에 대한 현장 출근 상세 조회 API. query 의 targetDay 는 date-time 형식으로 보낸다.${lineBreakFromMD}
    role 의 경우 문서에는 contractorRole, partnerCompanyRole 이 있지만 서버에서 각 resource 에 맞게 값을 바꾼 후 지워서 보내기 때문에 응답 값에 role 만 뜨는 게 맞다.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: SearchTongPlaceAttendanceSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: GONE_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiParam({
    description: '현장 uuid',
    name: 'tongPlaceUUID',
  })
  @ApiQuery({
    type: GetAttendanceDefaultQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/attendance-details/:tongPlaceUUID')
  async searchTongPlaceAttendance(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetAttendanceDefaultQueryDto,
  ) {
    if (query.contractorUUID || query.partnerCompanyUUID) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID or partnerCompanyUUID is not needed.`,
      });
    }
    if (query.teamUUID) {
      query.teamUUID = Array.isArray(query.teamUUID)
        ? query.teamUUID
        : [query.teamUUID];
    }
    if (query.attendanceAccident) {
      query.attendanceAccident = transformWrapperControllerBoolean(
        String(query.attendanceAccident),
      );
    }
    if (query.attendanceApproved) {
      query.attendanceApproved = transformWrapperControllerBoolean(
        String(query.attendanceApproved),
      );
    }

    const { tongPlaceAttendance, count } = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlace = await this.tongPlacesService.findTongPlace(
          new FindTongPlaceDto({
            tongPlaceUUID: params.tongPlaceUUID,
          }),
          queryRunner,
        );
        query.targetDay = moment
          .tz(query.targetDay, tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const attendances =
          await this.tongPlaceAttendancesService.searchTongPlaceAttendance(
            params,
            query,
            true,
            queryRunner,
          );
        const UUIDList = attendances.tongPlaceAttendance.map((item) => {
          const user = item.user as User;
          return user.uuid;
        });
        const profileList = await this.profilesService.findProfileList(
          UUIDList,
          true,
          queryRunner,
        );
        attendances.tongPlaceAttendance.forEach((item, idx) => {
          const profile = profileList.filter(
            (profile) => profile.owner.uuid === UUIDList[idx],
          )[0];
          Object.assign(item, { profile });
        });
        return attendances;
      },
      getSerializedErrorHandler(this.logger),
    );
    if (count !== 0) {
      const attendanceResult = tongPlaceAttendance.map((item) => {
        const modifyAttendanceInfo = {
          ...item,
          userUUID: item.user.uuid,
        };
        delete modifyAttendanceInfo.tongPlace;
        delete modifyAttendanceInfo.user;
        delete modifyAttendanceInfo.contractorRole;
        delete modifyAttendanceInfo.partnerCompanyRole;
        return modifyAttendanceInfo;
      });
      return {
        tongPlaceAttendance: attendanceResult,
        count,
      };
    } else {
      return {
        tongPlaceAttendance: [],
        count: 0,
      };
    }
  }

  @ApiOperation({
    summary: `하나의 현장에 대한 현장 최초 출근, 권한 있는 출근 모두 승인 API.`,
    description: `하나의 현장에 대한 현장 최초 출근(현장 찾아 출근하기), 권한 있는 출근(내 현장 출근) 모두 승인 API.${lineBreakFromMD}
    현장 출근 상세 페이지에서 출근 승인시 사용하며 해당 날짜의 유저 출근 데이터 중${lineBreakFromMD}
    최초 출근 승인의 경우 attendanceApproved: false, isFirstAttendance:true 인 출근(시공사, 협력사, 현장)을 모두 찾아 승인하고,${lineBreakFromMD}
    권한 있는 출근 승인의 경우 attendanceApproved: false, isFirstAttendance: false 인 출근(시공사, 협력사, 현장)을 모두 찾아 승인한다.${lineBreakFromMD}
    resource 별 출근 기록이 확인된 경우 출근 승인 + 카운트 업데이트 + 권한 승인이 이루어지며,${lineBreakFromMD}
    승인할 출근이 없다면 404 NotFoundException throw.${lineBreakFromMD}
    출근 승인 purpose 목록은 아래와 같다.${lineBreakFromMD}
    ${generateGFMTable([
      ['purpose path parameter', '목적'],
      [
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        '최초 출근(현장 찾아 출근하기) 모두 승인',
      ],
      [
        ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE,
        '출근(내 현장 출근) 모두 승인',
      ],
    ])}`,
  })
  @ApiCreatedResponse({
    description: `업데이트 성공.`,
    type: ApproveContractorAttendanceSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiParam({
    name: 'purpose',
    description: '최초 출근 승인인지, 권한이 있는 출근 승인인지 구분',
  })
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch('/approve-attendance/:purpose')
  @Roles([
    RoleGuardDTOFactory.build('body', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  async approveTongPlaceAttendance(
    @Param('purpose') purpose: ATTENDANCE_APPROVE_ENUM,
    @Body() body: UpdateTongPlaceAttendanceApproveDto,
    @Req() req: Request,
  ) {
    const providerUUID = req.decodedToken.user.user.uuid;
    const checkedTongPlace = await checkTongPlaceAllowState(
      this.tongPlacesService,
      body.tongPlaceUUID,
    );

    const {
      riskAndTBMDocuments,
      safetyEducationDocuments,
      updatedTongPlaceAttendanceResult,
      messageResponse,
    } = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        // 시공사 없는 현장도 있기 때문에 contractor 검색 후 진행
        const findTongPlaceParams = new FindTongPlaceDto();
        findTongPlaceParams.tongPlaceUUID = body.tongPlaceUUID;
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceWithContractor(
            findTongPlaceParams,
            queryRunner,
          );
        const contractor = await tongPlace.contractor;
        const targetDay = moment
          .tz(new Date(body.targetDay), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const findTongPlaceAttendanceParams = new FindTongPlaceAttendanceDto({
          targetDay: targetDay,
          attendanceApproved: false,
          isFirstAttendance:
            purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          tongPlaceUUID: body.tongPlaceUUID,
        });
        // update tong place
        /**
         * 승인 할 현장 출근들을 찾아 attendance 와 attendanceInfo 를 승인하는 작업
         */
        const updatedTongPlaceAttendanceResult =
          await this.attendancesService.updateTongPlaceAttendanceData(
            findTongPlaceAttendanceParams,
            targetDay,
            body,
            purpose,
            queryRunner,
            providerUUID,
            this.permissionsService,
            this.tongPlaceAttendanceCountsService,
          );

        // 업데이트된 현장 출근 데이터들
        const updatedTongPlaceData =
          updatedTongPlaceAttendanceResult.updatedTongPlaceAttendance;

        // update contractor
        const updatedContractorAttendanceResult =
          await this.attendancesService.updateContractorAttendanceData(
            updatedTongPlaceData,
            contractor,
            targetDay,
            purpose,
            body,
            queryRunner,
            providerUUID,
            this.permissionsService,
            this.contractorAttendanceCountsService,
          );

        // update partner company
        const updatedPartnerCompanyAttendanceResult =
          await this.attendancesService.updatePartnerCompaniesAttendanceData(
            updatedTongPlaceData,
            body,
            targetDay,
            purpose,
            queryRunner,
            providerUUID,
            this.permissionsService,
            this.partnerCompanyAttendanceCountsService,
          );

        const mergedUpdatedPartnerCompanyAttendanceResult: {
          updatedAttendance: PartnerCompanyAttendance[];
          updatedAttendanceInfo: PartnerCompanyAttendanceInfo[];
        } = {
          updatedAttendance: [],
          updatedAttendanceInfo: [],
        };
        const mergedUpdatedContractorAttendanceResult: {
          updatedAttendance: ContractorAttendance[];
          updatedAttendanceInfo: ContractorAttendanceInfo[];
        } = {
          updatedAttendance: [],
          updatedAttendanceInfo: [],
        };
        if (updatedPartnerCompanyAttendanceResult) {
          updatedPartnerCompanyAttendanceResult
            .filter((result) => result !== undefined)
            .forEach((result) => {
              mergedUpdatedPartnerCompanyAttendanceResult.updatedAttendance.push(
                ...result.updatedPartnerCompanyAttendance,
              );
              mergedUpdatedPartnerCompanyAttendanceResult.updatedAttendanceInfo.push(
                ...result.updatedPartnerCompanyAttendanceInfo,
              );
            });
        }
        if (updatedContractorAttendanceResult) {
          updatedContractorAttendanceResult
            .filter((result) => result !== undefined)
            .forEach((result) => {
              mergedUpdatedContractorAttendanceResult.updatedAttendance.push(
                ...result.updatedContractorAttendance,
              );
              mergedUpdatedContractorAttendanceResult.updatedAttendanceInfo.push(
                ...result.updatedContractorAttendanceInfo,
              );
            });
        }
        const [
          riskAndTBMDocuments,
          safetyEducationDocuments,
          contractorRiskAndTBMDocuments,
          contractorSafetyEducationDocuments,
        ] = await Promise.all([
          this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
            body,
            checkedTongPlace,
            mergedUpdatedPartnerCompanyAttendanceResult,
            this.checkDocumentsService,
            queryRunner,
            session,
          ),
          this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
            body,
            checkedTongPlace,
            mergedUpdatedPartnerCompanyAttendanceResult,
            queryRunner,
            session,
          ),
          this.documentsService.upsertRiskAssessmentConfirmAndUnConfirmList(
            body,
            checkedTongPlace,
            mergedUpdatedContractorAttendanceResult,
            this.checkDocumentsService,
            queryRunner,
            session,
          ),
          this.safetyEducationsService.upsertSafetyEducationConfirmAndUnConfirmList(
            body,
            checkedTongPlace,
            mergedUpdatedContractorAttendanceResult,
            queryRunner,
            session,
          ),
        ]);
        riskAndTBMDocuments.operatingOccasionalDocuments.push(
          ...contractorRiskAndTBMDocuments.operatingOccasionalDocuments,
        );
        riskAndTBMDocuments.operatingOccasionalDocuments = uniqBy(
          riskAndTBMDocuments.operatingOccasionalDocuments,
          '_id',
        );
        riskAndTBMDocuments.operatingTBMDocuments.push(
          ...contractorRiskAndTBMDocuments.operatingTBMDocuments,
        );
        riskAndTBMDocuments.operatingTBMDocuments = uniqBy(
          riskAndTBMDocuments.operatingTBMDocuments,
          '_id',
        );
        safetyEducationDocuments.operatingSafetyEducationDocuments.push(
          ...contractorSafetyEducationDocuments.operatingSafetyEducationDocuments,
        );
        safetyEducationDocuments.operatingSafetyEducationDocuments = uniqBy(
          safetyEducationDocuments.operatingSafetyEducationDocuments,
          '_id',
        );
        return {
          riskAndTBMDocuments,
          safetyEducationDocuments,
          updatedTongPlaceAttendanceResult,
          messageResponse: {
            message: `first attendance list approval completed`,
          },
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    /**
     * 위험성 평가 push 알림 발송
     */
    const riskDocuments = riskAndTBMDocuments.operatingOccasionalDocuments;
    /**
     * @TODO 2024-10-18 확인자, 미확인자 리스트 수정할 때 FCM 전송 대상 유저 리스트 생성 및 payload 생성부 수정 필요.
     * 기존에는 현장에 대해서 통으로 보냈는데
     * 수정될 로직은 각 조직별 대상 문서에 대해서 대상 유저들에게 보내는 로직이 추가로 필요.
     */
    const userList =
      updatedTongPlaceAttendanceResult.updatedTongPlaceAttendance.map(
        (item: TongPlaceAttendance) => item.user as User,
      );
    const nodeENV = this.configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageTypeDto = new CreateFCMMessageTypeDto();
    const androidDeviceToken = userList
      .filter((user: User) => user.deviceToken)
      .map((user: User) => user.deviceToken);
    const appleDeviceToken = userList
      .filter((user: User) => user.appleDeviceToken)
      .map((user: User) => user.appleDeviceToken);
    const webDeviceToken = userList
      .filter((user: User) => user.webDeviceToken)
      .map((user: User) => user.webDeviceToken);
    messageTypeDto.tokens = [].concat(
      androidDeviceToken,
      appleDeviceToken,
      webDeviceToken,
    );
    if (!messageTypeDto.tokens.length) return messageResponse;
    if (!riskDocuments.length) return messageResponse;
    const messageListParams = await Promise.all(
      riskDocuments.map((document: RiskAssessmentDocumentDocument) => {
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: JSON.parse(
            JSON.stringify({
              _id: document._id,
              contractor: document.contractor,
              partnerCompany: document.partnerCompany,
              tongPlace: document.tongPlace,
            }),
          ),
        });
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
        return this.fcmService.generateFCMMulticastMessageList(
          messageParam,
          messageTypeDto.tokens,
        );
      }),
    );
    await Promise.all(
      messageListParams.map(
        (messageList: {
          messages: Array<
            FCMMulticastMessage<OccasionalRiskAssessmentDocument>
          >;
          isALLCreate: boolean;
        }) =>
          this.fcmService.sendMulticastMessageList(
            messageList.messages,
            dryRun,
            null,
            0,
          ),
      ),
    );

    return messageResponse;
  }

  @ApiOperation({
    summary: `유저 현장 출근 내역 조회 API.`,
    description: `유저 현장 출근 내역 조회 API. 특정 유저의 출근 내역 조회이므로 query 의 userUUID 필수.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: GetUserTongPlaceAttendanceSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiGoneResponse({
    description: GONE_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiQuery({
    type: PickType(FindTongPlaceAttendanceWithPageNation, [
      'page',
      'count',
      'userUUID',
      'tongPlaceUUID',
    ]),
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/user-attendance-list')
  async findUserTongPlaceAttendance(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindTongPlaceAttendanceWithPageNation,
  ) {
    return await this.tongPlaceAttendancesService.findTongPlaceAttendanceWithPageNation(
      query,
    );
  }

  @ApiOperation({
    summary: `출근 거부 API. (출근 기록 완전 삭제)`,
    description: `출근 거부 API. (출근 기록 완전 삭제)`,
    deprecated: true,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 출근 기록`,
    type: TongPlaceAttendanceDefaultSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiNotFoundResponse({
    description: NOT_FOUND_RESPONSE_MESSAGE,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `현장 uuid`,
  })
  @ApiParam({
    name: `tongPlaceAttendanceUUID`,
    description: `삭제할 출근 uuid`,
  })
  @Delete('/:tongPlaceUUID/:tongPlaceAttendanceUUID')
  async removeTongPlaceAttendance(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: RemoveAttendanceDto,
  ) {
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlaceAttendance =
          await this.tongPlaceAttendancesService.findOneTongPlaceAttendance(
            new FindTongPlaceAttendanceDto({
              uuid: params.tongPlaceAttendanceUUID,
              tongPlaceUUID: params.tongPlaceUUID,
            }),
            queryRunner,
          );
        const userUUID =
          tongPlaceAttendance.user instanceof User
            ? (tongPlaceAttendance.user as User).uuid
            : tongPlaceAttendance.user.toString();
        const tongPlaceAttendanceInfo =
          await this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
            new FindTongPlaceAttendanceInfoDto({
              userUUID: userUUID,
              tongPlaceUUID: params.tongPlaceUUID,
            }),
            false,
            queryRunner,
          );

        // count 변경시 필요한 user profile
        const userProfile = await this.profilesService.findProfile(
          userUUID,
          false,
          queryRunner,
        );
        const birthDay = userProfile.birthDay;
        const isBirthDay = userProfile.birthDay !== null;
        const is65Age = isBirthDay
          ? differenceInYears(new Date(), new Date(birthDay)) >= 65
          : false;

        // attendance info 삭제 or 변경
        if (
          tongPlaceAttendance.isFirstAttendance === true &&
          tongPlaceAttendanceInfo.firstAttendanceTime.getTime() ===
            tongPlaceAttendanceInfo.lastAttendanceTime.getTime()
        ) {
          await this.tongPlaceAttendanceInfosService.removeTongPlaceAttendanceInfo(
            tongPlaceAttendanceInfo,
            queryRunner,
          );
        } else {
          // tong Place attendance info lastAttendanceTime update
          const latestTongPlaceAttendance =
            await this.tongPlaceAttendancesService.findLatestTongPlaceAttendanceNotTargetDay(
              new FindTongPlaceAttendanceDto({
                targetDay: tongPlaceAttendance.attendanceDateLocal,
                userUUID: userUUID,
                tongPlaceUUID: params.tongPlaceUUID,
              }),
              false,
              queryRunner,
            );
          const updateTongPlaceAttendanceInfoParams =
            new UpdateTongPlaceAttendanceInfoDto({
              ...latestTongPlaceAttendance,
              lastAttendanceTime: latestTongPlaceAttendance.attendanceTime,
              teamUUID: latestTongPlaceAttendance.team.uuid,
              jobTitleUUID: latestTongPlaceAttendance.jobTitle.uuid,
            });
          await this.tongPlaceAttendanceInfosService.updateTongPlaceAttendanceInfo(
            tongPlaceAttendanceInfo,
            updateTongPlaceAttendanceInfoParams,
            queryRunner,
          );
        }

        // count decrease
        if (
          tongPlaceAttendance.attendanceApproved === true &&
          tongPlaceAttendance.role !== USER_TYPE.VIEWER
        ) {
          const decreaseTongPlaceAttendanceCountParams =
            new UpdateTongPlaceAttendanceCountDto({
              targetDay: tongPlaceAttendance.attendanceDateLocal,
              counting: 1,
              administratorCounting:
                tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                  ? undefined
                  : 1,
              commonMemberCounting:
                tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                  ? 1
                  : undefined,
              firstAttendanceAdministratorCounting:
                tongPlaceAttendance.isFirstAttendance === true &&
                tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                  ? undefined
                  : tongPlaceAttendance.isFirstAttendance === true &&
                    tongPlaceAttendance.role !== USER_TYPE.COMMON_MEMBER
                  ? 1
                  : undefined,
              firstAttendanceCommonMemberCounting:
                tongPlaceAttendance.isFirstAttendance === true &&
                tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                  ? 1
                  : tongPlaceAttendance.isFirstAttendance === true &&
                    tongPlaceAttendance.role !== USER_TYPE.COMMON_MEMBER
                  ? undefined
                  : undefined,
              elderlyAdministratorCounting:
                is65Age && tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                  ? undefined
                  : 1,
              elderlyCommonMemberCounting:
                is65Age && tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                  ? 1
                  : undefined,
              tongPlaceUUID: params.tongPlaceUUID,
            });
          await this.tongPlaceAttendanceCountsService.decreaseTongPlaceAttendanceCount(
            decreaseTongPlaceAttendanceCountParams,
            queryRunner,
          );
        }

        // 마지막으로 출근 내역 지움
        const removedTongPlaceAttendance =
          await this.tongPlaceAttendancesService.removeTongPlaceAttendance(
            tongPlaceAttendance,
            queryRunner,
          );

        if (tongPlaceAttendance.contractorUUID) {
          const contractorAttendance =
            await this.contractorAttendancesService.findOneContractorAttendance(
              new FindContractorAttendanceDto({
                contractorUUID: tongPlaceAttendance.contractorUUID,
                targetDayUTC: tongPlaceAttendance.attendanceDateUTC,
                tongPlaceUUID: params.tongPlaceUUID,
                userUUID: userUUID,
              }),
              queryRunner,
            );
          const contractorAttendanceInfo =
            await this.contractorAttendanceInfosService.findOneContractorAttendanceInfo(
              new FindContractorAttendanceInfoDto({
                userUUID: userUUID,
                contractorUUID: tongPlaceAttendance.contractorUUID,
                tongPlaceUUID: params.tongPlaceUUID,
              }),
              false,
              queryRunner,
            );
          if (
            contractorAttendanceInfo.isFirstAttendance === true &&
            contractorAttendanceInfo.firstAttendanceTime.getTime() ===
              contractorAttendanceInfo.lastAttendanceTime.getTime()
          ) {
            await this.contractorAttendanceInfosService.removeContractorAttendanceInfo(
              contractorAttendanceInfo,
              queryRunner,
            );
          } else {
            // contractor attendance info lastAttendanceTime update
            const latestContractorAttendance =
              await this.contractorAttendancesService.findLatestContractorAttendanceNotTargetDay(
                new FindContractorAttendanceDto({
                  targetDay: contractorAttendance.attendanceDateLocal,
                  userUUID: userUUID,
                  tongPlaceUUID: params.tongPlaceUUID,
                  contractorUUID: tongPlaceAttendance.contractorUUID,
                }),
                false,
                queryRunner,
              );
            const updateContractorAttendanceInfoParams =
              new UpdateContractorAttendanceInfoDto({
                ...latestContractorAttendance,
                lastAttendanceTime: latestContractorAttendance.attendanceTime,
                teamUUID: latestContractorAttendance.team.uuid,
                jobTitleUUID: latestContractorAttendance.jobTitle.uuid,
              });
            await this.contractorAttendanceInfosService.updateContractorAttendanceInfo(
              contractorAttendanceInfo,
              updateContractorAttendanceInfoParams,
              queryRunner,
            );
          }

          // count decrease
          if (
            contractorAttendance.attendanceApproved === true &&
            contractorAttendance.role !== USER_TYPE.VIEWER
          ) {
            const decreaseContractorAttendanceCountParams =
              new UpdateContractorAttendanceCountDto({
                targetDay: contractorAttendance.attendanceDateLocal,
                counting: 1,
                administratorCounting:
                  contractorAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? undefined
                    : 1,
                commonMemberCounting:
                  contractorAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? 1
                    : undefined,
                firstAttendanceAdministratorCounting:
                  tongPlaceAttendance.isFirstAttendance === true &&
                  tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? undefined
                    : tongPlaceAttendance.isFirstAttendance === true &&
                      tongPlaceAttendance.role !== USER_TYPE.COMMON_MEMBER
                    ? 1
                    : undefined,
                firstAttendanceCommonMemberCounting:
                  tongPlaceAttendance.isFirstAttendance === true &&
                  tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? 1
                    : tongPlaceAttendance.isFirstAttendance === true &&
                      tongPlaceAttendance.role !== USER_TYPE.COMMON_MEMBER
                    ? undefined
                    : undefined,
                elderlyAdministratorCounting:
                  is65Age &&
                  contractorAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? undefined
                    : 1,
                elderlyCommonMemberCounting:
                  is65Age &&
                  contractorAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? 1
                    : undefined,
                tongPlaceUUID: params.tongPlaceUUID,
                contractorUUID:
                  contractorAttendance.contractor instanceof Contractor
                    ? (contractorAttendance.contractor as Contractor).uuid
                    : contractorAttendance.contractor.toString(),
              });
            await this.contractorAttendanceCountsService.decreaseContractorAttendanceCount(
              decreaseContractorAttendanceCountParams,
              queryRunner,
            );
          }

          // 마지막으로 contractorAttendance 출근 내역 지움
          await this.contractorAttendancesService.removeContractorAttendance(
            contractorAttendance,
            queryRunner,
          );
        }

        if (tongPlaceAttendance.partnerCompanyUUID) {
          const partnerCompanyAttendance =
            await this.partnerCompanyAttendancesService.findOnePartnerCompanyAttendance(
              new FindPartnerCompanyAttendanceDto({
                partnerCompanyUUID: tongPlaceAttendance.partnerCompanyUUID,
                targetDayUTC: tongPlaceAttendance.attendanceDateUTC,
                tongPlaceUUID: params.tongPlaceUUID,
                userUUID: userUUID,
              }),
              queryRunner,
            );
          const partnerCompanyAttendanceInfo =
            await this.partnerCompanyAttendanceInfosService.findOnePartnerCompanyAttendanceInfo(
              new FindPartnerCompanyAttendanceInfoDto({
                userUUID: userUUID,
                partnerCompanyUUID: tongPlaceAttendance.partnerCompanyUUID,
                tongPlaceUUID: params.tongPlaceUUID,
              }),
              false,
              queryRunner,
            );
          if (
            partnerCompanyAttendanceInfo.isFirstAttendance === true &&
            partnerCompanyAttendanceInfo.firstAttendanceTime.getTime() ===
              partnerCompanyAttendanceInfo.lastAttendanceTime.getTime()
          ) {
            await this.partnerCompanyAttendanceInfosService.removePartnerCompanyAttendanceInfo(
              partnerCompanyAttendanceInfo,
              queryRunner,
            );
          } else {
            // partner company attendance info lastAttendanceTime update
            const latestPartnerCompanyAttendance =
              await this.partnerCompanyAttendancesService.findLatestPartnerCompanyAttendanceNotTargetDay(
                new FindPartnerCompanyAttendanceDto({
                  targetDay: partnerCompanyAttendance.attendanceDateLocal,
                  userUUID: userUUID,
                  tongPlaceUUID: params.tongPlaceUUID,
                  partnerCompanyUUID: tongPlaceAttendance.partnerCompanyUUID,
                }),
                false,
                queryRunner,
              );
            const updatePartnerCompanyAttendanceInfoParams =
              new UpdatePartnerCompanyAttendanceInfoDto({
                ...latestPartnerCompanyAttendance,
                lastAttendanceTime:
                  latestPartnerCompanyAttendance.attendanceTime,
                teamUUID: latestPartnerCompanyAttendance.team.uuid,
                jobTitleUUID: latestPartnerCompanyAttendance.jobTitle.uuid,
              });
            await this.partnerCompanyAttendanceInfosService.updatePartnerCompanyAttendanceInfo(
              partnerCompanyAttendanceInfo,
              updatePartnerCompanyAttendanceInfoParams,
              queryRunner,
            );
          }

          // count decrease
          if (
            partnerCompanyAttendance.attendanceApproved === true &&
            partnerCompanyAttendance.role !== USER_TYPE.VIEWER
          ) {
            const decreasePartnerCompanyAttendanceCountParams =
              new UpdatePartnerCompanyAttendanceCountDto({
                targetDay: partnerCompanyAttendance.attendanceDateLocal,
                counting: 1,
                administratorCounting:
                  partnerCompanyAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? undefined
                    : 1,
                commonMemberCounting:
                  partnerCompanyAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? 1
                    : undefined,
                firstAttendanceAdministratorCounting:
                  tongPlaceAttendance.isFirstAttendance === true &&
                  tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? undefined
                    : tongPlaceAttendance.isFirstAttendance === true &&
                      tongPlaceAttendance.role !== USER_TYPE.COMMON_MEMBER
                    ? 1
                    : undefined,
                firstAttendanceCommonMemberCounting:
                  tongPlaceAttendance.isFirstAttendance === true &&
                  tongPlaceAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? 1
                    : tongPlaceAttendance.isFirstAttendance === true &&
                      tongPlaceAttendance.role !== USER_TYPE.COMMON_MEMBER
                    ? undefined
                    : undefined,
                elderlyAdministratorCounting:
                  is65Age &&
                  partnerCompanyAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? undefined
                    : 1,
                elderlyCommonMemberCounting:
                  is65Age &&
                  partnerCompanyAttendance.role === USER_TYPE.COMMON_MEMBER
                    ? 1
                    : undefined,
                tongPlaceUUID: params.tongPlaceUUID,
                partnerCompanyUUID:
                  partnerCompanyAttendance.partnerCompany instanceof
                  PartnerCompany
                    ? (
                        partnerCompanyAttendance.partnerCompany as PartnerCompany
                      ).uuid
                    : partnerCompanyAttendance.partnerCompany.toString(),
              });
            await this.partnerCompanyAttendanceCountsService.decreasePartnerCompanyAttendanceCount(
              decreasePartnerCompanyAttendanceCountParams,
              queryRunner,
            );
          }

          // 마지막으로 partnerCompanyAttendance 출근 내역 지움
          await this.partnerCompanyAttendancesService.removePartnerCompanyAttendance(
            partnerCompanyAttendance,
            queryRunner,
          );
        }

        return removedTongPlaceAttendance;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `근로자용 소속변경 출근하기 API.`,
    description: `근로자용 소속변경 출근하기 API. ${lineBreakFromMD}
    출근 승인이 되지 않았을 때만 가능하며 이미 출근 승인이 된 경우는 BadRequest. ${lineBreakFromMD}
    오늘 출근을 삭제하고 다시 생성(현장 찾아 출근하기)한다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공.`,
    type: TongPlaceAttendanceDefaultSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiParam({
    description: '이전에 출근한 현장 UUID',
    name: `beforeTongPlaceUUID`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Post('/affiliation-change-attendance/:beforeTongPlaceUUID')
  async createModifyTongPlaceAttendance(
    @Param('beforeTongPlaceUUID')
    beforeTongPlaceUUID: string,
    @Body() body: CreateTongPlaceAttendanceBodyDto,
    @Req() req: Request,
  ) {
    // 승인 안받은 출근만 가능함 (승인된 출근이면 BadRequest.)
    // 현장출근 삭제 및 info 마지막 출근시간 변경
    // 시공사이면 시공사 출근 삭제 및 info 마지막 출근 시간 변경
    // 협력사이면 협력사 출근 삭제 및 info 마지막 출근 시간 변경
    // 시스템 퇴근 queue 삭제
    // 새로 출근 시작
    const requesterUUID = req.decodedToken.user.user.uuid;
    const nodeEnv = this.configService.get('NODE_ENV');
    /**
     * @TODO 2025-04-03
     * 테스트 환경에서 처리 용이를 위해 환경에 따른 처리 추가.
     */
    body.attendanceTime =
      nodeEnv === Environment.Test ? new Date(body.attendanceTime) : new Date(); // UTC-0 time
    // body param 체크
    await attendanceParamCheck(body);
    const [tongPlace, beforeTongPlace] = await Promise.all([
      this.tongPlacesService.findTongPlace(
        new FindTongPlaceDto({
          tongPlaceUUID: body.tongPlaceUUID,
        }),
      ),
      this.tongPlacesService.findTongPlace(
        new FindTongPlaceDto({
          tongPlaceUUID: beforeTongPlaceUUID,
        }),
      ),
    ]);
    const beforeTongPlaceTargetDay = moment
      .tz(body.attendanceTime, beforeTongPlace.timeZoneLocale)
      .startOf('day')
      .toDate();

    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const [
          latestTongPlaceAttendance,
          latestTongPlaceAttendanceNotTargetDay,
          tongPlaceAttendanceInfo,
        ] = await Promise.all([
          this.tongPlaceAttendancesService.findLatestTongPlaceAttendance(
            new FindTongPlaceAttendanceDto({
              userUUID: requesterUUID,
              tongPlaceUUID: beforeTongPlaceUUID,
            }),
            false,
            queryRunner,
          ),
          this.tongPlaceAttendancesService.findLatestTongPlaceAttendanceNotTargetDay(
            new FindTongPlaceAttendanceDto({
              targetDay: beforeTongPlaceTargetDay,
              userUUID: requesterUUID,
              tongPlaceUUID: beforeTongPlaceUUID,
            }),
            false,
            queryRunner,
          ),
          this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
            new FindTongPlaceAttendanceInfoDto({
              userUUID: requesterUUID,
              tongPlaceUUID: beforeTongPlaceUUID,
            }),
            false,
            queryRunner,
          ),
        ]);
        if (
          latestTongPlaceAttendance &&
          latestTongPlaceAttendance.attendanceApproved === true
        ) {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} already approved attendance.`,
          });
        }

        if (latestTongPlaceAttendanceNotTargetDay) {
          await this.tongPlaceAttendanceInfosService.updateTongPlaceAttendanceInfo(
            tongPlaceAttendanceInfo,
            new UpdateTongPlaceAttendanceInfoDto({
              ...latestTongPlaceAttendanceNotTargetDay,
              lastAttendanceTime:
                latestTongPlaceAttendanceNotTargetDay.attendanceTime,
            }),
            queryRunner,
          );
        } else {
          await this.tongPlaceAttendanceInfosService.removeTongPlaceAttendanceInfo(
            tongPlaceAttendanceInfo,
            queryRunner,
          );
        }
        if (tongPlace.useSystemLeave) {
          await Promise.all(
            Array.from(
              {
                length: Environment.Development
                  ? DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH
                  : PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
              },
              (_k, v) => generateSystemLeaveJobId(latestTongPlaceAttendance, v),
            ).map((jobId) => this.attendanceQueue.remove(jobId)),
          );
        }
        await this.tongPlaceAttendancesService.removeTongPlaceAttendance(
          latestTongPlaceAttendance,
          queryRunner,
        );

        const latestTargetDayUTC = new Date(
          latestTongPlaceAttendance.attendanceDateUTC,
        );
        if (latestTongPlaceAttendance.contractorUUID) {
          const [
            latestContractorAttendance,
            latestContractorAttendanceNotTargetDay,
            contractorAttendanceInfo,
          ] = await Promise.all([
            this.contractorAttendancesService.findLatestContractorAttendance(
              new FindContractorAttendanceDto({
                userUUID: requesterUUID,
                contractorUUID: latestTongPlaceAttendance.contractorUUID,
                tongPlaceUUID: beforeTongPlaceUUID,
              }),
              false,
              queryRunner,
            ),
            this.contractorAttendancesService.findLatestContractorAttendanceNotTargetDay(
              new FindContractorAttendanceDto({
                targetDayUTC: latestTargetDayUTC,
                userUUID: requesterUUID,
                contractorUUID: latestTongPlaceAttendance.contractorUUID,
                tongPlaceUUID: beforeTongPlaceUUID,
              }),
              false,
              queryRunner,
            ),
            this.contractorAttendanceInfosService.findOneContractorAttendanceInfo(
              new FindContractorAttendanceInfoDto({
                userUUID: requesterUUID,
                contractorUUID: latestTongPlaceAttendance.contractorUUID,
                tongPlaceUUID: beforeTongPlaceUUID,
              }),
              false,
              queryRunner,
            ),
          ]);

          if (latestContractorAttendanceNotTargetDay) {
            await this.contractorAttendanceInfosService.updateContractorAttendanceInfo(
              contractorAttendanceInfo,
              new UpdateContractorAttendanceInfoDto({
                ...latestContractorAttendanceNotTargetDay,
                lastAttendanceTime:
                  latestContractorAttendanceNotTargetDay.attendanceTime,
              }),
              queryRunner,
            );
          } else {
            await this.contractorAttendanceInfosService.removeContractorAttendanceInfo(
              contractorAttendanceInfo,
              queryRunner,
            );
          }
          await this.contractorAttendancesService.removeContractorAttendance(
            latestContractorAttendance,
            queryRunner,
          );
        }

        if (latestTongPlaceAttendance.partnerCompanyUUID) {
          const [
            latestPartnerCompanyAttendance,
            latestPartnerCompanyAttendanceNotTargetDay,
            PartnerCompanyAttendanceInfo,
          ] = await Promise.all([
            this.partnerCompanyAttendancesService.findLatestPartnerCompanyAttendance(
              new FindPartnerCompanyAttendanceDto({
                userUUID: requesterUUID,
                partnerCompanyUUID:
                  latestTongPlaceAttendance.partnerCompanyUUID,
                tongPlaceUUID: beforeTongPlaceUUID,
              }),
              false,
              queryRunner,
            ),
            this.partnerCompanyAttendancesService.findLatestPartnerCompanyAttendanceNotTargetDay(
              new FindPartnerCompanyAttendanceDto({
                targetDayUTC: latestTargetDayUTC,
                userUUID: requesterUUID,
                partnerCompanyUUID:
                  latestTongPlaceAttendance.partnerCompanyUUID,
                tongPlaceUUID: beforeTongPlaceUUID,
              }),
              false,
              queryRunner,
            ),
            this.partnerCompanyAttendanceInfosService.findOnePartnerCompanyAttendanceInfo(
              new FindPartnerCompanyAttendanceInfoDto({
                userUUID: requesterUUID,
                partnerCompanyUUID:
                  latestTongPlaceAttendance.partnerCompanyUUID,
                tongPlaceUUID: beforeTongPlaceUUID,
              }),
              false,
              queryRunner,
            ),
          ]);

          if (latestPartnerCompanyAttendanceNotTargetDay) {
            await this.partnerCompanyAttendanceInfosService.updatePartnerCompanyAttendanceInfo(
              PartnerCompanyAttendanceInfo,
              new UpdatePartnerCompanyAttendanceInfoDto({
                ...latestPartnerCompanyAttendanceNotTargetDay,
                lastAttendanceTime:
                  latestPartnerCompanyAttendanceNotTargetDay.attendanceTime,
              }),
              queryRunner,
            );
          } else {
            await this.partnerCompanyAttendanceInfosService.removePartnerCompanyAttendanceInfo(
              PartnerCompanyAttendanceInfo,
              queryRunner,
            );
          }
          await this.partnerCompanyAttendancesService.removePartnerCompanyAttendance(
            latestPartnerCompanyAttendance,
            queryRunner,
          );
        }
      },
      getSerializedErrorHandler(this.logger),
    );
    // 새 출근 만들기
    const newAttendance = await this.createTongPlaceAttendance(body, req);
    return newAttendance;
  }
  @ApiOperation({
    summary: `위급사이렌 알림 받은 유저의 해당 현장 당일 출근 여부 체크용 API.`,
    description: `위급사이렌 알림 받은 유저의 해당 현장 당일 출근 여부 체크용 API. ${lineBreakFromMD}`,
  })
  @ApiCreatedResponse({
    description: `생성 성공.`,
    type: GetIsTodayAttendanceSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiForbiddenResponse({
    description: FORBIDDEN_RESPONSE_MESSAGE,
    type: ForbiddenRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/is-today-attendance')
  async getIsTodayAttendance(
    @Query() query: GetIsTodayAttendanceQueryDto,
    @Req() req: Request,
  ) {
    const requesterUUID = req.decodedToken.user.user.uuid;
    const existTodayAttendance =
      await this.tongPlaceAttendancesService.findOneTodayAttendanceWithOutRelation(
        new GetIsTodayAttendanceDto({
          userUUID: requesterUUID,
          tongPlaceUUID: query.tongPlaceUUID,
        }),
      );
    if (existTodayAttendance)
      return plainToInstance(GetIsTodayAttendanceSuccessResponse, {
        isTodayAttendance: true,
        attendanceApproved: existTodayAttendance.attendanceApproved,
      });
    return plainToInstance(GetIsTodayAttendanceSuccessResponse, {
      isTodayAttendance: false,
      attendanceApproved: false,
    });
  }

  private temporarySwapUserAndJobTitleToEntity(params: {
    latestTongPlaceAttendance?: TongPlaceAttendance;
    partnerCompanyAttendance?: {
      partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
      partnerCompanyAttendance: PartnerCompanyAttendance;
    };
    contractorAttendance?: {
      contractorAttendanceInfo: ContractorAttendanceInfo;
      contractorAttendance: ContractorAttendance;
    };
    tongPlaceAttendance: {
      tongPlaceAttendanceInfo: TongPlaceAttendanceInfo;
      tongPlaceAttendance: TongPlaceAttendance;
    };
    requester?: User;
  }) {
    if (params.latestTongPlaceAttendance) {
      if (params.contractorAttendance && !params.partnerCompanyAttendance) {
        params.contractorAttendance.contractorAttendance.user =
          params.latestTongPlaceAttendance.user;
        params.contractorAttendance.contractorAttendanceInfo.jobTitle =
          params.latestTongPlaceAttendance.jobTitle;
      } else if (
        params.partnerCompanyAttendance &&
        params.contractorAttendance
      ) {
        params.contractorAttendance.contractorAttendance.user =
          params.latestTongPlaceAttendance.user;
        params.contractorAttendance.contractorAttendanceInfo.jobTitle =
          params.latestTongPlaceAttendance.jobTitle;
        params.partnerCompanyAttendance.partnerCompanyAttendance.user =
          params.latestTongPlaceAttendance.user;
        params.partnerCompanyAttendance.partnerCompanyAttendanceInfo.jobTitle =
          params.latestTongPlaceAttendance.jobTitle;
      } else if (
        params.partnerCompanyAttendance &&
        !params.contractorAttendance
      ) {
        params.partnerCompanyAttendance.partnerCompanyAttendance.user =
          params.latestTongPlaceAttendance.user;
        params.partnerCompanyAttendance.partnerCompanyAttendanceInfo.jobTitle =
          params.latestTongPlaceAttendance.jobTitle;
      }
      params.tongPlaceAttendance.tongPlaceAttendance.user =
        params.latestTongPlaceAttendance.user;
      params.tongPlaceAttendance.tongPlaceAttendance.jobTitle =
        params.latestTongPlaceAttendance.jobTitle;
      return;
    } else if (!params.requester) {
      if (params.contractorAttendance && !params.partnerCompanyAttendance) {
        params.contractorAttendance.contractorAttendance.user =
          params.tongPlaceAttendance.tongPlaceAttendanceInfo.user;
        params.contractorAttendance.contractorAttendanceInfo.jobTitle =
          params.tongPlaceAttendance.tongPlaceAttendanceInfo.jobTitle;
      } else if (
        params.partnerCompanyAttendance &&
        params.contractorAttendance
      ) {
        params.contractorAttendance.contractorAttendance.user =
          params.tongPlaceAttendance.tongPlaceAttendanceInfo.user;
        params.contractorAttendance.contractorAttendanceInfo.jobTitle =
          params.tongPlaceAttendance.tongPlaceAttendanceInfo.jobTitle;
        params.partnerCompanyAttendance.partnerCompanyAttendance.user =
          params.tongPlaceAttendance.tongPlaceAttendanceInfo.user;
        params.partnerCompanyAttendance.partnerCompanyAttendanceInfo.jobTitle =
          params.tongPlaceAttendance.tongPlaceAttendanceInfo.jobTitle;
      } else if (
        params.partnerCompanyAttendance &&
        !params.contractorAttendance
      ) {
        params.partnerCompanyAttendance.partnerCompanyAttendance.user =
          params.tongPlaceAttendance.tongPlaceAttendanceInfo.user;
        params.partnerCompanyAttendance.partnerCompanyAttendanceInfo.jobTitle =
          params.tongPlaceAttendance.tongPlaceAttendanceInfo.jobTitle;
      }
      return;
    }
    if (params.contractorAttendance && !params.partnerCompanyAttendance) {
      params.contractorAttendance.contractorAttendance.user = params.requester;
    } else if (params.partnerCompanyAttendance && params.contractorAttendance) {
      params.contractorAttendance.contractorAttendance.user = params.requester;
      params.partnerCompanyAttendance.partnerCompanyAttendance.user =
        params.requester;
    } else if (
      params.partnerCompanyAttendance &&
      !params.contractorAttendance
    ) {
      params.partnerCompanyAttendance.partnerCompanyAttendance.user =
        params.requester;
    }
  }

  private temporarySwapUserToUUID(params: {
    contractorAttendance?: {
      contractorAttendanceInfo: ContractorAttendanceInfo;
      contractorAttendance: ContractorAttendance;
    };
    partnerCompanyAttendance?: {
      partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
      partnerCompanyAttendance: PartnerCompanyAttendance;
    };
    tongPlaceAttendance: {
      tongPlaceAttendanceInfo: TongPlaceAttendanceInfo;
      tongPlaceAttendance: TongPlaceAttendance;
    };
  }) {
    if (params.contractorAttendance && !params.partnerCompanyAttendance) {
      params.contractorAttendance.contractorAttendance.user = (
        params.tongPlaceAttendance.tongPlaceAttendance.user as User
      ).uuid;
    } else if (params.partnerCompanyAttendance && params.contractorAttendance) {
      params.contractorAttendance.contractorAttendance.user = (
        params.tongPlaceAttendance.tongPlaceAttendance.user as User
      ).uuid;
      params.partnerCompanyAttendance.partnerCompanyAttendance.user = (
        params.tongPlaceAttendance.tongPlaceAttendance.user as User
      ).uuid;
    } else if (params.partnerCompanyAttendance) {
      params.partnerCompanyAttendance.partnerCompanyAttendance.user = (
        params.tongPlaceAttendance.tongPlaceAttendance.user as User
      ).uuid;
    }
    params.tongPlaceAttendance.tongPlaceAttendance.user = (
      params.tongPlaceAttendance.tongPlaceAttendance.user as User
    ).uuid;
  }
}
