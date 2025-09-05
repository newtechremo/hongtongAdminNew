import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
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
} from '@nestjs/swagger';
import { Queue } from 'bullmq';
import { plainToInstance } from 'class-transformer';
import { differenceInYears } from 'date-fns';
import { Request } from 'express';
import { uniqBy } from 'lodash';
import * as moment from 'moment-timezone';
import { DataSource } from 'typeorm';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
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
  DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
  PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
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
import { PERMISSION_STATE, RESOURCE_ENUM } from '../../settings/QuotaManager';
import { Environment } from '../../utils/EnvValidator';
import {
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { generateGFMTable, lineBreakFromMD } from '../../utils/MarkDownUtils';
import { transformWrapperControllerBoolean } from '../../utils/transformWrapper';
import { generateSystemLeaveJobId } from '../../utils/UUIDUtils';
import { UpdatePartnerCompanyAttendanceCountDto } from '../attendance-counts/dto/update-attendance-counts.dto';
import { AttendancesService } from '../attendances/attendances.service';
import {
  FindPartnerCompanyAttendanceDto,
  FindTongPlaceAttendanceDto,
} from '../attendances/dto/find-attendance.dto';
import { GetAttendanceDefaultQueryDto } from '../attendances/dto/getAttendanceByKeywordQuery.dto';
import {
  UpdatePartnerCompanyAttendanceApproveDto,
  UpdatePartnerCompanyAttendanceApproveParamsDto,
} from '../attendances/dto/update-attendance-approve.dto';
import {
  UpdateAttendanceRoleDefaultDto,
  UpdateTongPlaceAttendanceRoleDto,
} from '../attendances/dto/update-attendance-role.dto';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import { ContractorAttendanceCountsService } from '../contractor-attendance-counts/contractor-attendance-counts.service';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ApproveContractorAttendanceSuccessResponse } from '../contractor-attendances/responses/contractor-attendance.success.response';
import { CheckDocumentsService } from '../documents/check-documents.service';
import { DocumentsFcmService } from '../documents/documents-fcm.service';
import { DocumentsService } from '../documents/documents.service';
import {
  NotifyDocumentsToUUnConfirmSpecificResourceUsersDto,
  NotifyDocumentsToUUnConfirmUsersDTO,
} from '../documents/dto/notify-document.dto';
import { OccasionalRiskAssessmentDocument } from '../documents/schemas/occasional-risk-assessment-document.schema';
import { FcmService } from '../emergency-sirens/fcm.service';
import { OrganizationQuotaEnum } from '../organization-quota/enums/organization-quota.enum';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendanceCountsService } from '../partner-company-attendance-counts/partner-company-attendance-counts.service';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { UpsertPartnerCompanyPermissionDto } from '../partner-company-permissions/dto/upsert-partner-company-permission.dto';
import { PartnerCompanyPermissionsService } from '../partner-company-permissions/partner-company-permissions.service';
import { PartnerCompanyPermissionNotRelationSuccessResponse } from '../partner-company-permissions/responses/partner-company-permission.success.response';
import { FindPartnerCompanyPermissionDto } from '../permissions/dto/find-permission.dto';
import { UpdatePartnerCompanyRoleDto } from '../permissions/dto/update-permission-role.dto';
import { PermissionsService } from '../permissions/permissions.service';
import { ProfilesService } from '../profiles/profiles.service';
import { SafetyEducationsService } from '../safety-educations/safety-educations.service';
import { TongPlaceAttendanceCountsService } from '../tong-place-attendance-counts/tong-place-attendance-counts.service';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { checkTongPlaceAllowState } from '../tong-place-attendances/utils/check-tong-place-allow-state';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { User } from '../users/entities/user.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { PartnerCompanyAttendance } from './entities/partner-company-attendance.entity';
import { PartnerCompanyAttendancesService } from './partner-company-attendances.service';
import { SearchPartnerCompanyAttendanceSuccessResponse } from './responses/partner-company-attendance.success.response';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/partner-company-attendances'])
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/partner-company-attendances'],
})
export class PartnerCompanyAttendancesController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    @InjectAttendanceQueue() private readonly attendanceQueue: Queue,
    private readonly contractorAttendanceCountsService: ContractorAttendanceCountsService,
    private readonly partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
    private readonly partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService,
    private readonly partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlaceAttendanceCountsService: TongPlaceAttendanceCountsService,
    private readonly attendancesService: AttendancesService,
    private readonly permissionsService: PermissionsService,
    private readonly profilesService: ProfilesService,
    private readonly documentsService: DocumentsService,
    private readonly documentsFcmService: DocumentsFcmService,
    private readonly checkDocumentsService: CheckDocumentsService,
    private readonly safetyEducationsService: SafetyEducationsService,
    private readonly fcmService: FcmService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `협력사 출퇴근 현황 조회 API.`,
    description: `하나의 현장에 대한 협력사 출근 상세 조회 API. query 의 targetDay 는 date-time 형식으로 보낸다.${lineBreakFromMD}
    role 의 경우 문서에는 contractorRole, partnerCompanyRole 이 있지만 서버에서 각 resource 에 맞게 값을 바꾼 후 지워서 보내기 때문에 응답 값에 role 만 뜨는 게 맞다.`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: SearchPartnerCompanyAttendanceSuccessResponse,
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
  async searchPartnerCompanyAttendance(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlaceDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetAttendanceDefaultQueryDto,
  ) {
    if (!query.partnerCompanyUUID) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} partnerCompanyUUID is needed.`,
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
      const attendanceResult = tongPlaceAttendance.map(
        (item: TongPlaceAttendance) => {
          const modifyAttendanceInfo = {
            ...item,
            userUUID: (item.user as User).uuid,
            role: item.partnerCompanyRole, // 협력사 role 로 바꿔준다
          };
          delete modifyAttendanceInfo.tongPlace;
          delete modifyAttendanceInfo.user;
          delete modifyAttendanceInfo.contractorRole;
          delete modifyAttendanceInfo.partnerCompanyRole;
          return modifyAttendanceInfo;
        },
      );
      // name 은 partnerCompanyAttendance 지만 tongPlaceAttendance 를 내려보내고 있다.
      return {
        partnerCompanyAttendance: attendanceResult,
        count,
      };
    } else {
      return {
        partnerCompanyAttendance: [],
        count: 0,
      };
    }
  }

  @ApiOperation({
    summary: `하나의 현장에 대한 협력사 최초 출근, 권한 있는 출근 모두 승인 API.`,
    description: `하나의 현장에 대한 협력사 최초 출근(현장 찾아 출근하기), 권한 있는 출근(내 현장 출근) 모두 승인 API.${lineBreakFromMD}
    협력사 출근 상세 페이지에서 출근 승인시 사용하며 해당 날짜의 유저 출근 데이터 중${lineBreakFromMD}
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
    RoleGuard,
    EmergencySirenGuard,
  )
  @Patch('/approve-attendance/:purpose')
  @Roles([
    RoleGuardDTOFactory.build('body', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  async approvePartnerCompanyAttendance(
    @Param('purpose') purpose: ATTENDANCE_APPROVE_ENUM,
    @Body() body: UpdatePartnerCompanyAttendanceApproveDto,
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

        // update tong place
        const findTongPlaceAttendanceParams = new FindTongPlaceAttendanceDto({
          targetDay: targetDay,
          attendanceApproved: false,
          isFirstAttendance:
            purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          tongPlaceUUID: body.tongPlaceUUID,
          partnerCompanyUUID: body.partnerCompanyUUID,
        });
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
        // 이미 tongPlaceAttendance 를 partnerCompanyUUID 가 있는 것으로 찾았기 때문에 따로 partnerCompanyUUID 가 있는 출근만 filter 할 필요가 없다.
        // resource 별 변수 이름 통일시키기 위해 filter 추가...
        // partnerCompanyUUID 로 모든 출근을 찾게 된다면 다른 현장과 관련된 partnerCompanyAttendance 를 승인시킬 수 있기 때문에 userUUID 를 findParam 에 추가하여 찾는다.
        const updatedPartnerCompanyAttendanceResult =
          await this.attendancesService.updatePartnerCompanyAttendanceData(
            updatedTongPlaceData,
            body,
            targetDay,
            purpose,
            queryRunner,
            providerUUID,
            this.permissionsService,
            this.partnerCompanyAttendanceCountsService,
          );
        /**
         * 협력사 출근 데이터가 유저 별로 생기는데 이게 Array 로 한번 더 감싸져 있으므로 병합해서 전달한다.
         */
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
    await this.documentsFcmService.notifyDocumentsToUnConfirmUsers(
      new NotifyDocumentsToUUnConfirmUsersDTO({
        resourceType: 'OccasionalRiskAssessmentDocument',
        documents: riskAndTBMDocuments.operatingOccasionalDocuments,
        orgResourceMap: riskAndTBMDocuments.partnerCompanyAttendanceMap,
        organizationResource: OrganizationQuotaEnum.PartnerCompany,
        fcmService: this.fcmService,
        configService: this.configService,
      }),
    );
    const isSend =
      await this.documentsFcmService.notifyDocumentsToUnConfirmSpecificResourceUsers(
        new NotifyDocumentsToUUnConfirmSpecificResourceUsersDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          documents: riskAndTBMDocuments.operatingOccasionalDocuments,
          tongPlaceAttendances:
            updatedTongPlaceAttendanceResult.updatedTongPlaceAttendance,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          fcmService: this.fcmService,
          configService: this.configService,
        }),
      );
    if (!isSend) return messageResponse;
    return messageResponse;
  }
  @ApiOperation({
    summary: `하나의 현장의 특정 유저에 대한 협력사 최초 출근, 권한 있는 출근 승인 API.`,
    description: `하나의 현장의 특정 유저에 대한 시공사 최초 출근, 권한 있는 출근 승인.${lineBreakFromMD}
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
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    RoleGuard,
    EmergencySirenGuard,
  )
  @Patch('/approve-attendance/users/:userUUID/:purpose')
  @Roles([
    RoleGuardDTOFactory.build('body', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  async approveOnePartnerCompanyAttendance(
    @Param() params: UpdatePartnerCompanyAttendanceApproveParamsDto,
    @Body() body: UpdatePartnerCompanyAttendanceApproveDto,
    @Req() req: Request,
  ) {
    const { purpose, userUUID } = params;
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

        // update tong place
        const findTongPlaceAttendanceParams = new FindTongPlaceAttendanceDto({
          userUUID,
          targetDay: targetDay,
          attendanceApproved: false,
          isFirstAttendance:
            purpose === ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          tongPlaceUUID: body.tongPlaceUUID,
          partnerCompanyUUID: body.partnerCompanyUUID,
        });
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
        // 이미 tongPlaceAttendance 를 partnerCompanyUUID 가 있는 것으로 찾았기 때문에 따로 partnerCompanyUUID 가 있는 출근만 filter 할 필요가 없다.
        // resource 별 변수 이름 통일시키기 위해 filter 추가...
        // partnerCompanyUUID 로 모든 출근을 찾게 된다면 다른 현장과 관련된 partnerCompanyAttendance 를 승인시킬 수 있기 때문에 userUUID 를 findParam 에 추가하여 찾는다.
        const updatedPartnerCompanyAttendanceResult =
          await this.attendancesService.updatePartnerCompanyAttendanceData(
            updatedTongPlaceData,
            body,
            targetDay,
            purpose,
            queryRunner,
            providerUUID,
            this.permissionsService,
            this.partnerCompanyAttendanceCountsService,
          );
        /**
         * 협력사 출근 데이터가 유저 별로 생기는데 이게 Array 로 한번 더 감싸져 있으므로 병합해서 전달한다.
         */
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
    await this.documentsFcmService.notifyDocumentsToUnConfirmUsers(
      new NotifyDocumentsToUUnConfirmUsersDTO({
        resourceType: 'OccasionalRiskAssessmentDocument',
        documents: riskAndTBMDocuments.operatingOccasionalDocuments,
        orgResourceMap: riskAndTBMDocuments.partnerCompanyAttendanceMap,
        organizationResource: OrganizationQuotaEnum.PartnerCompany,
        fcmService: this.fcmService,
        configService: this.configService,
      }),
    );
    const isSend =
      await this.documentsFcmService.notifyDocumentsToUnConfirmSpecificResourceUsers(
        new NotifyDocumentsToUUnConfirmSpecificResourceUsersDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          documents: riskAndTBMDocuments.operatingOccasionalDocuments,
          tongPlaceAttendances:
            updatedTongPlaceAttendanceResult.updatedTongPlaceAttendance,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          fcmService: this.fcmService,
          configService: this.configService,
        }),
      );
    if (!isSend) return messageResponse;
    return messageResponse;
  }

  @ApiOperation({
    summary: `하나의 현장의 특정 유저에 대한 협력사 최초 출근, 권한 있는 출근 거부 API.`,
    description: `하나의 현장의 특정 유저에 대한 시공사 최초 출근, 권한 있는 출근 거부.${lineBreakFromMD}
    resource 별 최초 출근에 대해서는 resource 별 권한, 출근 정보 삭제 된다.${lineBreakFromMD}
    거부할 출근이 없다면 404 NotFoundException throw.${lineBreakFromMD}`,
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
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    RoleGuard,
    EmergencySirenGuard,
  )
  @Delete('/approve-attendance/users/:userUUID/:purpose')
  @Roles([
    RoleGuardDTOFactory.build('body', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  async rejectOnePartnerCompanyAttendance(
    @Param() params: UpdatePartnerCompanyAttendanceApproveParamsDto,
    @Body() body: UpdatePartnerCompanyAttendanceApproveDto,
    @Req() req: Request,
  ) {
    const { purpose, userUUID } = params;
    const providerUUID = req.decodedToken.user.user.uuid;
    const checkedTongPlace = await checkTongPlaceAllowState(
      this.tongPlacesService,
      body.tongPlaceUUID,
    );
    const { messageResponse, updatedTongPlaceAttendanceResult } =
      await executeQueryAndOperationWithTransaction(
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

          // update tong place
          const findTongPlaceAttendanceParams = new FindTongPlaceAttendanceDto({
            userUUID,
            targetDay: targetDay,
            attendanceApproved: false,
            tongPlaceUUID: body.tongPlaceUUID,
            partnerCompanyUUID: body.partnerCompanyUUID,
          });
          const updatedTongPlaceAttendanceResult =
            await this.attendancesService.rejectTongPlaceAttendanceData(
              findTongPlaceAttendanceParams,
              this.permissionsService,
              queryRunner,
            );

          // 업데이트된 현장 출근 데이터들
          const updatedTongPlaceData =
            updatedTongPlaceAttendanceResult.srcTongPlaceAttendance;

          // update contractor
          const updatedContractorAttendanceResult =
            await this.attendancesService.rejectContractorAttendanceData(
              updatedTongPlaceData,
              contractor,
              targetDay,
              body,
              this.permissionsService,
              queryRunner,
            );

          // update partner company
          // 이미 tongPlaceAttendance 를 partnerCompanyUUID 가 있는 것으로 찾았기 때문에 따로 partnerCompanyUUID 가 있는 출근만 filter 할 필요가 없다.
          // resource 별 변수 이름 통일시키기 위해 filter 추가...
          // partnerCompanyUUID 로 모든 출근을 찾게 된다면 다른 현장과 관련된 partnerCompanyAttendance 를 승인시킬 수 있기 때문에 userUUID 를 findParam 에 추가하여 찾는다.
          const updatedPartnerCompanyAttendanceResult =
            await this.attendancesService.rejectPartnerCompanyAttendanceData(
              updatedTongPlaceData,
              body,
              targetDay,
              this.permissionsService,
              queryRunner,
            );
          /**
           * 협력사 출근 데이터가 유저 별로 생기는데 이게 Array 로 한번 더 감싸져 있으므로 병합해서 전달한다.
           */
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
                  ...plainToInstance(
                    PartnerCompanyAttendance,
                    result.srcPartnerCompanyAttendance,
                  ),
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
                  ...plainToInstance(
                    ContractorAttendance,
                    result.srcContractorAttendance,
                  ),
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
            this.documentsService.rejectRiskAssessmentConfirmAndUnConfirmList(
              body,
              checkedTongPlace,
              mergedUpdatedPartnerCompanyAttendanceResult,
              this.checkDocumentsService,
              queryRunner,
              session,
            ),
            this.safetyEducationsService.removeSafetyEducationConfirmAndUnConfirmList(
              body,
              checkedTongPlace,
              mergedUpdatedPartnerCompanyAttendanceResult,
              queryRunner,
              session,
            ),
            this.documentsService.rejectRiskAssessmentConfirmAndUnConfirmList(
              body,
              checkedTongPlace,
              mergedUpdatedContractorAttendanceResult,
              this.checkDocumentsService,
              queryRunner,
              session,
            ),
            this.safetyEducationsService.removeSafetyEducationConfirmAndUnConfirmList(
              body,
              checkedTongPlace,
              mergedUpdatedContractorAttendanceResult,
              queryRunner,
              session,
            ),
          ]);
          return {
            updatedTongPlaceAttendanceResult,
            messageResponse: {
              message: `first attendance list approval completed`,
            },
          };
        },
        getSerializedErrorHandler(this.logger),
      );
    await Promise.all(
      updatedTongPlaceAttendanceResult.srcTongPlaceAttendance.map(
        (tongPlaceAttendance: TongPlaceAttendance) => {
          return Array.from(
            {
              length: Environment.Development
                ? DEVELOPMENT_SYSTEM_LEAVE_JOB_REMOVE_LENGTH
                : PRODUCTION_SYSTEM_LEAVE_JOB_REMOVE_LENGTH,
            },
            (_k, v) => generateSystemLeaveJobId(tongPlaceAttendance, v),
          ).map((jobId) => this.attendanceQueue.remove(jobId));
        },
      ),
    );
    return messageResponse;
  }

  @ApiOperation({
    summary: `협력사 출근 상세보기에서 권한 변경 API.`,
    description: `협력사 출근 상세보기에서 권한 변경 API.${lineBreakFromMD}
    role 목록은 아래와 같다.${lineBreakFromMD}
    ${generateGFMTable([
      ['role path parameter', '목적'],
      [USER_TYPE.CO_OWNER, '관리자로 권한 변경'],
      [USER_TYPE.COMMON_MEMBER, '일반 근로자로 권한 변경'],
    ])}`,
  })
  @ApiCreatedResponse({
    description: `권한 변경 성공.`,
    type: PartnerCompanyPermissionNotRelationSuccessResponse,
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
    name: 'role',
    description: '관리자로 권한 변경인지 일반 근로자로 권한 변경인지 구분',
  })
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    RoleGuard,
    EmergencySirenGuard,
  )
  @Patch('/change-role/:role')
  @Roles([
    RoleGuardDTOFactory.build('body', 'partnerCompanyUUID', PartnerCompany, {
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
  async changePartnerCompanyRole(
    @Param('role') role: USER_TYPE,
    @Body() body: UpdatePartnerCompanyRoleDto,
    @Req() req: Request,
  ) {
    await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        // 출근이 승인 안된 상태라면 throw error
        const latestTongPlaceAttendance =
          await this.tongPlaceAttendancesService.findLatestTongPlaceAttendance(
            new FindTongPlaceAttendanceDto({
              userUUID: body.userUUID,
              partnerCompanyUUID: body.partnerCompanyUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            }),
            false,
            queryRunner,
          );
        const latestPartnerCompanyAttendance =
          await this.partnerCompanyAttendancesService.findLatestPartnerCompanyAttendance(
            new FindPartnerCompanyAttendanceDto({
              userUUID: body.userUUID,
              partnerCompanyUUID: body.partnerCompanyUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            }),
            false,
            queryRunner,
          );
        if (!latestTongPlaceAttendance || !latestPartnerCompanyAttendance) {
          throw new NotFoundException({
            message: `${NOT_FOUND_RESPONSE_MESSAGE} attendance.`,
          });
        }
        if (
          latestTongPlaceAttendance.attendanceApproved === false ||
          latestPartnerCompanyAttendance.attendanceApproved === false
        ) {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} not approved attendance.`,
          });
        }

        // 현장 출근의 partnerCompanyRole 업데이트
        const updatePartnerCompanyRoleInTongPlaceAttendanceParams =
          new UpdateTongPlaceAttendanceRoleDto();
        updatePartnerCompanyRoleInTongPlaceAttendanceParams.partnerCompanyRole =
          role;
        const [
          updatedTongPlaceAttendanceAndInfo,
          updatedPartnerCompanyAttendanceAndInfo,
          updatedPartnerCompanyPermissionAndProfile,
        ] = await Promise.all([
          // 현장 출근의 partnerCompanyRole 변경
          this.attendancesService.upsertRoleTongPlaceAttendanceAndAttendanceInfo(
            new FindTongPlaceAttendanceDto({
              userUUID: body.userUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            }),
            updatePartnerCompanyRoleInTongPlaceAttendanceParams,
            queryRunner,
          ),
          // 협력사 출근의 role 변경
          this.attendancesService.upsertRolePartnerCompanyAttendanceAndAttendanceInfo(
            new FindPartnerCompanyAttendanceDto({
              userUUID: body.userUUID,
              partnerCompanyUUID: body.partnerCompanyUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            }),
            new UpdateAttendanceRoleDefaultDto({
              role: role,
            }),
            queryRunner,
          ),
          // 협력사 권한 변경
          this.permissionsService.upsertPartnerCompanyPermissionAndPermissionProfile(
            new FindPartnerCompanyPermissionDto({
              userUUID: body.userUUID,
              partnerCompanyUUID: body.partnerCompanyUUID,
            }),
            new UpsertPartnerCompanyPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: role,
              userUUID: body.userUUID,
              partnerCompanyUUID: body.partnerCompanyUUID,
              providerUUID: req.decodedToken.user.user.uuid,
            }),
            queryRunner,
          ),
        ]);

        // partner company count 변경
        const updatedPartnerCompanyAttendance =
          updatedPartnerCompanyAttendanceAndInfo.updatedPartnerCompanyAttendance;
        const userProfile = await this.profilesService.findProfile(
          body.userUUID,
          false,
          queryRunner,
        );
        const birthDay = userProfile.birthDay;
        const isBirthDay = userProfile.birthDay !== null;
        const is65Age = isBirthDay
          ? differenceInYears(new Date(), new Date(birthDay)) >= 65
          : false;
        if (role === USER_TYPE.COMMON_MEMBER) {
          const commonMemberIncreasePartnerCompanyAttendanceCountParams =
            new UpdatePartnerCompanyAttendanceCountDto({
              targetDay: new Date(
                updatedPartnerCompanyAttendance.attendanceDateLocal,
              ),
              administratorCounting: undefined,
              commonMemberCounting: 1,
              firstAttendanceAdministratorCounting: undefined,
              firstAttendanceCommonMemberCounting:
                updatedPartnerCompanyAttendance.isFirstAttendance === true
                  ? 1
                  : undefined,
              elderlyAdministratorCounting: undefined,
              elderlyCommonMemberCounting: is65Age ? 1 : undefined,
              partnerCompanyUUID: body.partnerCompanyUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            });
          const commonMemberDecreasePartnerCompanyAttendanceCountParams =
            new UpdatePartnerCompanyAttendanceCountDto({
              targetDay: new Date(
                updatedPartnerCompanyAttendance.attendanceDateLocal,
              ),
              administratorCounting: 1,
              commonMemberCounting: undefined,
              firstAttendanceAdministratorCounting:
                updatedPartnerCompanyAttendance.isFirstAttendance === true
                  ? 1
                  : undefined,
              firstAttendanceCommonMemberCounting: undefined,
              elderlyAdministratorCounting: is65Age ? 1 : undefined,
              elderlyCommonMemberCounting: undefined,
              partnerCompanyUUID: body.partnerCompanyUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            });
          await this.partnerCompanyAttendanceCountsService.increasePartnerCompanyAttendanceCount(
            commonMemberIncreasePartnerCompanyAttendanceCountParams,
            queryRunner,
          );
          await this.partnerCompanyAttendanceCountsService.decreasePartnerCompanyAttendanceCount(
            commonMemberDecreasePartnerCompanyAttendanceCountParams,
            queryRunner,
          );
        } else {
          const managerIncreasePartnerCompanyAttendanceCountParams =
            new UpdatePartnerCompanyAttendanceCountDto({
              targetDay: new Date(
                updatedPartnerCompanyAttendance.attendanceDateLocal,
              ),
              administratorCounting: 1,
              commonMemberCounting: undefined,
              firstAttendanceAdministratorCounting:
                updatedPartnerCompanyAttendance.isFirstAttendance === true
                  ? 1
                  : undefined,
              firstAttendanceCommonMemberCounting: undefined,
              elderlyAdministratorCounting: is65Age ? 1 : undefined,
              elderlyCommonMemberCounting: undefined,
              partnerCompanyUUID: body.partnerCompanyUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            });
          const managerDecreasePartnerCompanyAttendanceCountParams =
            new UpdatePartnerCompanyAttendanceCountDto({
              targetDay: new Date(
                updatedPartnerCompanyAttendance.attendanceDateLocal,
              ),
              administratorCounting: undefined,
              commonMemberCounting: 1,
              firstAttendanceAdministratorCounting: undefined,
              firstAttendanceCommonMemberCounting:
                updatedPartnerCompanyAttendance.isFirstAttendance === true
                  ? 1
                  : undefined,
              elderlyAdministratorCounting: undefined,
              elderlyCommonMemberCounting: is65Age ? 1 : undefined,
              partnerCompanyUUID: body.partnerCompanyUUID,
              tongPlaceUUID: body.tongPlaceUUID,
            });
          await this.partnerCompanyAttendanceCountsService.increasePartnerCompanyAttendanceCount(
            managerIncreasePartnerCompanyAttendanceCountParams,
            queryRunner,
          );
          await this.partnerCompanyAttendanceCountsService.decreasePartnerCompanyAttendanceCount(
            managerDecreasePartnerCompanyAttendanceCountParams,
            queryRunner,
          );
        }
      },
      getSerializedErrorHandler(this.logger),
    );
    return await this.partnerCompanyPermissionsService.findOnePartnerCompanyPermission(
      new FindPartnerCompanyPermissionDto({
        userUUID: body.userUUID,
        partnerCompanyUUID: body.partnerCompanyUUID,
      }),
    );
  }
}
