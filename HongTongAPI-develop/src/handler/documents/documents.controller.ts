import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  Param,
  Patch,
  Query,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { DocumentsService } from './documents.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { UnAuthorizationResponse } from '../../baseResponse/unAuthorizationResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { ConflictResponse } from '../../baseResponse/conflictResponse';
import { TooManyRequestResponse } from '../../baseResponse/tooManyRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RoleGuard } from '../../guard/RoleGuard';
import { RequestParam } from '../../decorators/RequestParam';
import { Request } from 'express';
import { executeQueryAndOperationWithTransaction } from '../../utils/executeQueryWithTransaction';
import { DataSource } from 'typeorm';
import {
  COGNITO_IDENTITY,
  DATA_SOURCE,
  WORK_PLAN_GUIDE_DATA,
} from '../../constants/ProvideConstants';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { RemoLogger } from '../../logger/RemoLogger';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { RequestQuery } from '../../decorators/RequestQuery';
import { SearchTongPlaceCategoryTypeParamsDto } from './dto/search-risk-category.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  FindConfirmAndUnConfirmListFromDocumentWithRangeParamsDto,
  GetAllDocumentDto,
  GetAllDocumentParamsDto,
  GetAllDocumentQueryDto,
  GetOneDetailRiskAssessmentDocumentDto,
  GetOneDetailRiskAssessmentDocumentParamsDto,
  GetOneRiskAssessmentDocumentWithRangeParamsDto,
  GetOneRiskAssessmentDocumentWithRangeQueryDto,
  GetOrganizationDocumentAggregationQueryDto,
  GetWorkPlanGuideDataQueryDto,
} from './dto/get-document.dto';
import { RiskAssessmentDocumentDocument } from './schemas/risk-assessment-document.schema';
import {
  FindAssessmentDocumentsSuccessResponse,
  FindEndedAssessmentDocumentConfirmAndUnConfirmWithRangeParamsResponse,
  FindOneDetailAssessmentDocumentsSuccessResponse,
} from './responses/find-assessment-document.success.response';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { FindPartnerCompanyJoinToTongPlaceWithPageDto } from '../partner-company-join-to-tong-place/dto/find-partner-company-join-to-tong-place.dto';
import {
  GetOrganizationDocumentAggregationSuccessResponse,
  GetOrganizationTBMDocumentAggregationSuccessResponse,
} from './responses/get-organization-document-aggregation.success.response';
import {
  ChangeConfirmStateDto,
  ConfirmDocumentBodyDto,
  ConfirmDocumentParamsDto,
} from './dto/change-confirm-state.dto';
import { RiskAssessmentConfirmedListDocument } from './schemas/risk-assessment-confirmed-list.schema';
import { RiskAssessmentUnConfirmedListDocument } from './schemas/risk-assessment-unconfirmed-list.schema';
import { ConfirmAssessmentDocumentSuccessResponse } from './responses/confirm-assessment-document.success.response';
import { CheckDocumentsService } from './check-documents.service';
import {
  FindMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto,
  FindMappedTBMUnConfirmedAndConfirmedCountItemDto,
  FindMappedTBMUnConfirmedAndConfirmedCountListDto,
  FindRiskAssessmentConfirmListDto,
} from './dto/find-risk-assessment-confirm-list.dto';
import { TBMDocument, TBMDocumentSchema } from './schemas/tbm-document.schema';
import {
  FindOneDetailTBMDocumentsSuccessResponse,
  FindTBMDocumentsSuccessResponse,
} from './responses/find-tbm-document.success.response';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import * as moment from 'moment-timezone';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';
import {
  WorkPlanForVehicleOperationsDocument,
  WorkPlanForVehicleOperationsDocumentSchema,
} from './schemas/work-plan-for-vehicle-operation-document.schema';
import { FindAllWorkPlanDocumentSuccessResponse } from './responses/find-work-plan-document.success.response';
import { workPlanDocumentGuideDataType } from './work-plan-document-guide.provider';
import {
  WorkPlanDocumentWorkPlaceOperatingPathAndMethodGuideDataBaseResponse,
  WorkPlanDocumentWorkPlaceSafetyCheckGuideDataBaseResponse,
} from './responses/create-work-plan-document.success.response';
import {
  RiskAssessmentMeetingRecordDocument,
  RiskAssessmentMeetingRecordDocumentSchema,
} from './schemas/risk-assessment-meeting-record.schema';
import { FindRiskAssessmentMeetingRecordDocumentsSuccessResponse } from './responses/find-risk-assessment-meeting-record-document.success.response';
import { RiskAssessmentMeetingRecordDocumentBaseResponse } from './responses/create-risk-assessment-meeting-record-document.success.response';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { PartnerCompanyAttendancesService } from '../partner-company-attendances/partner-company-attendances.service';
import { PartnerCompanyAttendanceInfosService } from '../partner-company-attendance-infos/partner-company-attendance-infos.service';
import { ContractorAttendancesService } from '../contractor-attendances/contractor-attendances.service';
import { ContractorAttendanceInfosService } from '../contractor-attendance-infos/contractor-attendance-infos.service';
import {
  FindContractorAttendanceInfoDto,
  FindPartnerCompanyAttendanceInfoDto,
  FindTongPlaceAttendanceInfoDto,
} from '../attendances/dto/find-attendance-info.dto';
import {
  CognitoIdentityClient,
  GetOpenIdTokenForDeveloperIdentityCommand,
} from '@aws-sdk/client-cognito-identity';
import { GetCognitoIdentityResponse } from '../users/responses/get-cognito-token.success.response';
import { GetCognitoTokenWithUUIDDto } from '../users/dto/get-cognito-token.dto';
import { ConfigService } from '@nestjs/config';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';

@ApiExtraModels(
  WorkPlanDocumentWorkPlaceSafetyCheckGuideDataBaseResponse,
  WorkPlanDocumentWorkPlaceOperatingPathAndMethodGuideDataBaseResponse,
  RiskAssessmentMeetingRecordDocumentBaseResponse,
)
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/documents'])
@Controller({ version: '1', path: RESOURCE_ENUM['/documents'] })
export class DocumentsController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    @Inject(WORK_PLAN_GUIDE_DATA)
    private readonly workPlanGuideData: Readonly<workPlanDocumentGuideDataType>,
    @Inject(COGNITO_IDENTITY)
    private cognitoIdentityClient: CognitoIdentityClient,
    private readonly documentsService: DocumentsService,
    private readonly checkDocumentsService: CheckDocumentsService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,

    private readonly partnerCompanyAttendancesService: PartnerCompanyAttendancesService,
    private readonly partnerCompanyAttendanceInfosService: PartnerCompanyAttendanceInfosService,

    private readonly contractorAttendancesService: ContractorAttendancesService,
    private readonly contractorAttendanceInfosService: ContractorAttendanceInfosService,
    private readonly partnerCompanyJoinToTonPlacesService: PartnerCompanyJoinToTongPlacesService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}
  @ApiOperation({
    summary: `작업 계획서 가이드 데이터 조회 API.`,
    description: `작업 계획서 가이드 데이터 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.VIEWER},${USER_TYPE.COMMON_MEMBER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 가이드 데이터.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath(
            'WorkPlanDocumentWorkPlaceSafetyCheckGuideDataBaseResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'WorkPlanDocumentWorkPlaceOperatingPathAndMethodGuideDataBaseResponse',
          ),
        },
      ],
    },
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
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
  @Get(`/work-plan-documents/guide-data`)
  async GetWorkPlanGuideData(@Query() query: GetWorkPlanGuideDataQueryDto) {
    const copied = Object.assign({}, this.workPlanGuideData);
    const result = {};
    try {
      Object.entries(copied).forEach(([key, value]) => {
        const specificData = {};
        specificData[query.category] = value[query.category];
        result[key] = specificData;
      });
      return result;
    } catch (e) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} GetWorkPlanGuideData invalid query parameter`,
      });
    }
  }

  @ApiOperation({
    summary: `위험성 평가 문서 리스트 조회 API.`,
    description: `위험성 평가 문서 리스트 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.VIEWER},${USER_TYPE.COMMON_MEMBER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조호된 문서리스트 데이터.`,
    type: FindAssessmentDocumentsSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `위험성평가 문서 조회할 현장의 uuid`,
  })
  @ApiQuery({
    type: () => GetAllDocumentQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(`/all-risk-assessment-documents/:tongPlaceUUID`)
  async GetAllAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: GetAllDocumentParamsDto,
    @RequestQuery() query: GetAllDocumentQueryDto,
  ): Promise<{
    documents: RiskAssessmentDocumentDocument[];
    totalCount: number;
  }> {
    const paramsDto = new GetAllDocumentDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    if (query.contractorUUID) paramsDto.contractorUUID = query.contractorUUID;
    if (query.partnerCompanyUUID)
      paramsDto.partnerCompanyUUID = query.partnerCompanyUUID;
    if (query.kind) paramsDto.kind = query.kind;
    paramsDto.count = query.count;
    paramsDto.page = query.page;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const { documents, totalCount } =
          await this.documentsService.findDocuments(
            paramsDto,
            queryRunner,
            session,
          );
        const findMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto =
          new FindMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto({
            checkWorkingDate: moment
              .tz(new Date(), tongPlace.timeZoneLocale)
              .startOf('day')
              .toDate(),
            documents: documents.map((item) => item._id.toHexString()),
          });
        const mapped =
          await this.checkDocumentsService.findMappedRiskAssessmentUnConfirmedAndConfirmedCountList(
            findMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto,
            tongPlace,
            session,
          );
        return {
          documents: documents.map((document) => {
            const documentJson = document.toJSON();
            documentJson['documentConfirmData'] =
              mapped[documentJson._id.toHexString()];
            return documentJson;
          }),
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위험성 평가 문서 리스트 조회 API.`,
    description: `위험성 평가 문서 리스트 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.VIEWER},${USER_TYPE.COMMON_MEMBER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조호된 문서리스트 데이터.`,
    type: FindAssessmentDocumentsSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `위험성평가 문서 조회할 현장의 uuid`,
  })
  @ApiQuery({
    type: () => GetAllDocumentQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get(`/all-risk-assessment-documents/:tongPlaceUUID/admin`)
  async GetAllAssessmentDocumentByAdmin(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: GetAllDocumentParamsDto,
    @RequestQuery() query: GetAllDocumentQueryDto,
  ): Promise<{
    documents: RiskAssessmentDocumentDocument[];
    totalCount: number;
  }> {
    const paramsDto = new GetAllDocumentDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    if (query.contractorUUID) paramsDto.contractorUUID = query.contractorUUID;
    if (query.partnerCompanyUUID)
      paramsDto.partnerCompanyUUID = query.partnerCompanyUUID;
    if (query.kind) paramsDto.kind = query.kind;
    paramsDto.count = query.count;
    paramsDto.page = query.page;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const { documents, totalCount } =
          await this.documentsService.findDocuments(
            paramsDto,
            queryRunner,
            session,
          );
        const findMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto =
          new FindMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto({
            checkWorkingDate: moment
              .tz(new Date(), tongPlace.timeZoneLocale)
              .startOf('day')
              .toDate(),
            documents: documents.map((item) => item._id.toHexString()),
          });
        const mapped =
          await this.checkDocumentsService.findMappedRiskAssessmentUnConfirmedAndConfirmedCountList(
            findMappedRiskAssessmentUnConfirmedAndConfirmedCountListDto,
            tongPlace,
            session,
          );
        return {
          documents: documents.map((document) => {
            const documentJson = document.toJSON();
            documentJson['documentConfirmData'] =
              mapped[documentJson._id.toHexString()];
            return documentJson;
          }),
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `TBM 문서 리스트 조회 API.`,
    description: `TBM 문서 리스트 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조호된 문서리스트 데이터.`,
    type: FindTBMDocumentsSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `위험성평가 문서 조회할 현장의 uuid`,
  })
  @ApiQuery({
    type: () => GetAllDocumentQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(`/tbm-documents/:tongPlaceUUID`)
  async GetAllTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: GetAllDocumentParamsDto,
    @RequestQuery() query: GetAllDocumentQueryDto,
  ): Promise<{
    documents: TBMDocument[];
    totalCount: number;
  }> {
    const paramsDto = new GetAllDocumentDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    if (query.contractorUUID) paramsDto.contractorUUID = query.contractorUUID;
    if (query.partnerCompanyUUID)
      paramsDto.partnerCompanyUUID = query.partnerCompanyUUID;
    if (query.sortKey) paramsDto.sortKey = query.sortKey;
    paramsDto.kind = TBMDocumentSchema.getCollectionName();
    paramsDto.count = query.count;
    paramsDto.page = query.page;
    paramsDto.workingDay = query.workingDay;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { documents, totalCount } =
          await this.documentsService.findTBMDocuments(
            paramsDto,
            this.tongPlacesService,
            queryRunner,
            session,
          );
        const findMappedTBMUnConfirmedAndConfirmedCountListDto =
          new FindMappedTBMUnConfirmedAndConfirmedCountListDto({
            findDtoList: documents.map((item) => {
              return new FindMappedTBMUnConfirmedAndConfirmedCountItemDto({
                document: item._id.toHexString(),
                checkWorkingDate: (item as TBMDocument).workingDay,
              });
            }),
          });
        const mapped =
          await this.checkDocumentsService.findMappedTBMUnConfirmedAndConfirmedCountList(
            findMappedTBMUnConfirmedAndConfirmedCountListDto,
            session,
          );
        return {
          documents: documents.map((document) => {
            const documentJson = document.toJSON();
            documentJson['documentConfirmData'] =
              mapped[documentJson._id.toHexString()];
            return documentJson;
          }),
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: ` 위험성평가 회의록 문서 리스트 조회 API.`,
    description: `위험성평가 회의록 문서 리스트 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 문서리스트 데이터.`,
    type: FindRiskAssessmentMeetingRecordDocumentsSuccessResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(`/risk-assessment-meeting-record-documents/:tongPlaceUUID`)
  async GetAllRiskAssessmentMeetingRecordDocument(
    @Param()
    params: GetAllDocumentParamsDto,
    @Query() query: GetAllDocumentQueryDto,
  ): Promise<{
    documents: RiskAssessmentMeetingRecordDocument[];
    totalCount: number;
  }> {
    const paramsDto = new GetAllDocumentDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    if (query.contractorUUID) paramsDto.contractorUUID = query.contractorUUID;
    if (query.partnerCompanyUUID)
      paramsDto.partnerCompanyUUID = query.partnerCompanyUUID;
    if (query.sortKey) paramsDto.sortKey = query.sortKey;
    paramsDto.kind =
      RiskAssessmentMeetingRecordDocumentSchema.getCollectionName();
    paramsDto.count = query.count;
    paramsDto.page = query.page;
    paramsDto.workingDay = query.workingDay;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { documents, totalCount } =
          await this.documentsService.findRiskAssessmentMeetingRecordDocuments(
            paramsDto,
            this.tongPlacesService,
            queryRunner,
            session,
          );
        const findMappedTBMUnConfirmedAndConfirmedCountListDto =
          new FindMappedTBMUnConfirmedAndConfirmedCountListDto({
            findDtoList: documents.map((item) => {
              return new FindMappedTBMUnConfirmedAndConfirmedCountItemDto({
                document: item._id.toHexString(),
                checkWorkingDate: (item as RiskAssessmentMeetingRecordDocument)
                  .meetingDay,
              });
            }),
          });
        const mapped =
          await this.checkDocumentsService.findMappedTBMUnConfirmedAndConfirmedCountList(
            findMappedTBMUnConfirmedAndConfirmedCountListDto,
            session,
          );
        return {
          documents: documents.map((document) => {
            const documentJson = document.toJSON();
            documentJson['documentConfirmData'] =
              mapped[documentJson._id.toHexString()];
            return documentJson;
          }),
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `작업계획서 문서 리스트 조회 API.`,
    description: `작업계획서 문서 리스트 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 문서리스트 데이터.`,
    type: FindAllWorkPlanDocumentSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `위험성평가 문서 조회할 현장의 uuid`,
  })
  @ApiQuery({
    type: () => GetAllDocumentQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(`/work-plan-documents/vehicle-operation/:tongPlaceUUID`)
  async GetAllWorkPlanDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: GetAllDocumentParamsDto,
    @RequestQuery() query: GetAllDocumentQueryDto,
  ): Promise<{
    documents: WorkPlanForVehicleOperationsDocument[];
    totalCount: number;
  }> {
    const paramsDto = new GetAllDocumentDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    if (query.contractorUUID) paramsDto.contractorUUID = query.contractorUUID;
    if (query.partnerCompanyUUID)
      paramsDto.partnerCompanyUUID = query.partnerCompanyUUID;
    if (query.sortKey) paramsDto.sortKey = query.sortKey;
    paramsDto.kind =
      WorkPlanForVehicleOperationsDocumentSchema.getCollectionName();
    paramsDto.count = query.count;
    paramsDto.page = query.page;
    paramsDto.workingDay = query.workingDay;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { documents, totalCount } =
          await this.documentsService.findWorkPlanDocuments(
            paramsDto,
            this.tongPlacesService,
            queryRunner,
            session,
          );
        return {
          documents: documents.map((document) => {
            const documentJson = document.toJSON();
            return documentJson;
          }),
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위험성 평가, 작업계획서, 위험성평가 회의록 문서 상세 조회 API.`,
    description: `위험성 평가, 작업계획서, 위험성평가 회의록 문서 상세 조회 API. 모든 권한 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 상세문서 데이터.`,
    type: FindOneDetailAssessmentDocumentsSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `위험성평가 문서 조회할 현장의 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `상세 조회할 위험성평가 document _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(`/all-risk-assessment-documents/:tongPlaceUUID/detail/:documentId`)
  async FindOneDetailAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: GetOneDetailRiskAssessmentDocumentParamsDto,
  ): Promise<{
    document: RiskAssessmentDocumentDocument;
    riskAssessmentConfirmedList: RiskAssessmentConfirmedListDocument;
    riskAssessmentUnConfirmedList: RiskAssessmentUnConfirmedListDocument;
  }> {
    const paramsDto = new GetOneDetailRiskAssessmentDocumentDto();
    paramsDto.documentId = params.documentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        paramsDto.tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const {
          document,
          riskAssessmentUnConfirmedList,
          riskAssessmentConfirmedList,
        } = await this.documentsService.findOneDetailDocument(
          paramsDto,
          this.checkDocumentsService,
          queryRunner,
          session,
        );
        return {
          document,
          riskAssessmentUnConfirmedList,
          riskAssessmentConfirmedList,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `종료된 위험성 평가 문서 기간에 따른 확인자&미확인자 리스트 조회 API.`,
    description: `종료된 위험성 평가 문서 기간에 따른 확인자&미확인자 리스트 조회 API. 모든 권한 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 데이터.`,
    type: FindEndedAssessmentDocumentConfirmAndUnConfirmWithRangeParamsResponse,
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
    name: `tongPlaceUUID`,
    description: `위험성평가 문서 조회할 현장의 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `상세 조회할 위험성평가 document _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(
    `/all-risk-assessment-documents/:tongPlaceUUID/detail/:documentId/confirm-list`,
  )
  async FindEndedAssessmentConfirmAndUnConfirmListWithRangeParams(
    @Query()
    queryDto: GetOneRiskAssessmentDocumentWithRangeQueryDto,
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: GetOneRiskAssessmentDocumentWithRangeParamsDto,
  ): Promise<{
    document: RiskAssessmentDocumentDocument;
    riskAssessmentConfirmedList: Array<RiskAssessmentConfirmedListDocument>;
    riskAssessmentUnConfirmedList: Array<RiskAssessmentUnConfirmedListDocument>;
  }> {
    const paramsDto = new GetOneDetailRiskAssessmentDocumentDto();
    paramsDto.documentId = params.documentId;
    const rangeParamsDto =
      new FindConfirmAndUnConfirmListFromDocumentWithRangeParamsDto();
    if (queryDto.startedAt) rangeParamsDto.startedAt = queryDto.startedAt;
    if (queryDto.endedAt) rangeParamsDto.endedAt = queryDto.endedAt;
    if (queryDto.cursor) rangeParamsDto.cursor = queryDto.cursor;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        paramsDto.tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const {
          document,
          riskAssessmentUnConfirmedList,
          riskAssessmentConfirmedList,
        } =
          await this.documentsService.findConfirmAndUnConfirmListFromEndedDocumentWithRangeParams(
            paramsDto,
            rangeParamsDto,
            this.checkDocumentsService,
            queryRunner,
            session,
          );
        return {
          document,
          riskAssessmentUnConfirmedList,
          riskAssessmentConfirmedList,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `TBM 문서 상세 조회 API.`,
    description: `TBM 문서 상세 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 상세문서 데이터.`,
    type: FindOneDetailTBMDocumentsSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `TBM 문서 조회할 현장의 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `상세 조회할 TBM document _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(`/tbm-documents/:tongPlaceUUID/detail/:documentId`)
  async FindOneDetailTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: GetOneDetailRiskAssessmentDocumentParamsDto,
  ): Promise<{
    document: TBMDocument;
    riskAssessmentConfirmedList: RiskAssessmentConfirmedListDocument;
    riskAssessmentUnConfirmedList: RiskAssessmentUnConfirmedListDocument;
  }> {
    const paramsDto = new GetOneDetailRiskAssessmentDocumentDto();
    paramsDto.documentId = params.documentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        paramsDto.tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const {
          document,
          riskAssessmentUnConfirmedList,
          riskAssessmentConfirmedList,
        } = await this.documentsService.findOneTBMDetailDocument(
          paramsDto,
          this.checkDocumentsService,
          queryRunner,
          session,
        );
        return {
          document,
          riskAssessmentUnConfirmedList,
          riskAssessmentConfirmedList,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위험성 평가 현장 협력사 목록, 협력사, 현장 조회 API`,
    description: `위험성 평가 현장 협력사 목록, 협력사, 현장 조회 API ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 검색된 위험요인,개선대책리스트`,
    type: GetOrganizationDocumentAggregationSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `문서데이터 검색할 현장 uuid`,
    required: true,
  })
  @ApiQuery({
    type: () => GetOrganizationDocumentAggregationQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get('/organizations/:tongPlaceUUID/aggregations/approve-data')
  async getOrganizationDocumentAggregationList(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchTongPlaceCategoryTypeParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetOrganizationDocumentAggregationQueryDto,
    @Req() req: Request,
  ) {
    if (query.contractorUUID && query.partnerCompanyUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid Request Query parameter`,
      });
    const isContractorManager = !!query.contractorUUID;
    const isPartnerCompanyManager = !!query.partnerCompanyUUID;
    const paramsDto = new GetAllDocumentDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    if (isContractorManager) {
      if (!req.decodedToken.user.permission.Contractor)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access this resource data. Not Contractor User`,
        });
      const existPermission =
        req.decodedToken.user.permission.Contractor[query.contractorUUID];
      if (!existPermission)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access Other Contractor resource data.`,
        });
      /**
       * 시공사 관리자로 검색.
       */
      paramsDto.contractorUUID = query.contractorUUID;
    } else if (isPartnerCompanyManager) {
      if (!req.decodedToken.user.permission.PartnerCompany)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access this resource data. Not PartnerCompany User`,
        });
      const existPermission =
        req.decodedToken.user.permission.PartnerCompany[
          query.partnerCompanyUUID
        ];
      if (!existPermission)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access Other PartnerCompany resource data.`,
        });
      /**
       * 협력사 관리자로 검색.
       */
      paramsDto.partnerCompanyUUID = query.partnerCompanyUUID;
    }

    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (isContractorManager) {
          const findPartnerCompanyJoinToTongPlaceWithPageDto =
            new FindPartnerCompanyJoinToTongPlaceWithPageDto({
              tongPlaceUUID: paramsDto.tongPlaceUUID,
            });
          findPartnerCompanyJoinToTongPlaceWithPageDto.page = query.page;
          findPartnerCompanyJoinToTongPlaceWithPageDto.count = query.count;
          const [joinPartnerCompanyList, joinPartnerCompanyListTotalCount] =
            await Promise.all([
              this.partnerCompanyJoinToTonPlacesService.findPartnerCompanyJoinedTongPlaceNotRelations(
                findPartnerCompanyJoinToTongPlaceWithPageDto,
                queryRunner,
              ),
              this.partnerCompanyJoinToTonPlacesService.findPartnerCompanyJoinedTongPlaceNotRelationCount(
                findPartnerCompanyJoinToTongPlaceWithPageDto,
                queryRunner,
              ),
            ]);
          paramsDto.joinedPartnerCompanyUUIDList = joinPartnerCompanyList.map(
            (join) => join.partnerCompany as string,
          );
          paramsDto.joinedPartnerCompanyUUIDListTotalCount =
            joinPartnerCompanyListTotalCount;
          return await this.documentsService.findAggregatedDocuments(
            paramsDto,
            queryRunner,
            session,
          );
        }
        return await this.documentsService.findAggregatedDocuments(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `TBM 현장 협력사 목록, 협력사, 현장 조회 API`,
    description: `TBM 평가 현장 협력사 목록, 협력사, 현장 조회 API ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 검색된 위험요인,개선대책리스트`,
    type: GetOrganizationTBMDocumentAggregationSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `문서데이터 검색할 현장 uuid`,
    required: true,
  })
  @ApiQuery({
    type: () => GetOrganizationDocumentAggregationQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get('/tbm-documents/organizations/:tongPlaceUUID/aggregations/approve-data')
  async getOrganizationTBMDocumentAggregationList(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchTongPlaceCategoryTypeParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetOrganizationDocumentAggregationQueryDto,
    @Req() req: Request,
  ) {
    if (query.contractorUUID && query.partnerCompanyUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid Request Query parameter`,
      });
    const isContractorManager = !!query.contractorUUID;
    const isPartnerCompanyManager = !!query.partnerCompanyUUID;
    const paramsDto = new GetAllDocumentDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    if (isContractorManager) {
      if (!req.decodedToken.user.permission.Contractor)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access this resource data. Not Contractor User`,
        });
      const existPermission =
        req.decodedToken.user.permission.Contractor[query.contractorUUID];
      if (!existPermission)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access Other Contractor resource data.`,
        });
      /**
       * 시공사 관리자로 검색.
       */
      paramsDto.contractorUUID = query.contractorUUID;
    } else if (isPartnerCompanyManager) {
      if (!req.decodedToken.user.permission.PartnerCompany)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access this resource data. Not PartnerCompany User`,
        });
      const existPermission =
        req.decodedToken.user.permission.PartnerCompany[
          query.partnerCompanyUUID
        ];
      if (!existPermission)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access Other PartnerCompany resource data.`,
        });
      /**
       * 협력사 관리자로 검색.
       */
      paramsDto.partnerCompanyUUID = query.partnerCompanyUUID;
    }

    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (isContractorManager) {
          const findPartnerCompanyJoinToTongPlaceWithPageDto =
            new FindPartnerCompanyJoinToTongPlaceWithPageDto({
              tongPlaceUUID: paramsDto.tongPlaceUUID,
            });
          findPartnerCompanyJoinToTongPlaceWithPageDto.page = query.page;
          findPartnerCompanyJoinToTongPlaceWithPageDto.count = query.count;
          const [joinPartnerCompanyList, joinPartnerCompanyListTotalCount] =
            await Promise.all([
              this.partnerCompanyJoinToTonPlacesService.findPartnerCompanyJoinedTongPlaceNotRelations(
                findPartnerCompanyJoinToTongPlaceWithPageDto,
                queryRunner,
              ),
              this.partnerCompanyJoinToTonPlacesService.findPartnerCompanyJoinedTongPlaceNotRelationCount(
                findPartnerCompanyJoinToTongPlaceWithPageDto,
                queryRunner,
              ),
            ]);
          paramsDto.joinedPartnerCompanyUUIDList = joinPartnerCompanyList.map(
            (join) => join.partnerCompany as string,
          );
          paramsDto.joinedPartnerCompanyUUIDListTotalCount =
            joinPartnerCompanyListTotalCount;
          return await this.documentsService.findAggregatedTBMDocuments(
            paramsDto,
            queryRunner,
            session,
          );
        }
        return await this.documentsService.findAggregatedTBMDocuments(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위험성평가 회의록 현장 협력사 목록, 협력사, 현장 조회 API`,
    description: `위험성평가 회의록 현장 협력사 목록, 협력사, 현장 조회 API ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 검색된 위험요인,개선대책리스트`,
    type: GetOrganizationTBMDocumentAggregationSuccessResponse,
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
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(
    '/risk-assessment-meeting-record-documents/organizations/:tongPlaceUUID/aggregations/approve-data',
  )
  async getOrganizationRiskAssessmentMeetingRecordDocumentAggregationList(
    @Param()
    params: SearchTongPlaceCategoryTypeParamsDto,
    @Query()
    query: GetOrganizationDocumentAggregationQueryDto,
    @Req() req: Request,
  ) {
    if (query.contractorUUID && query.partnerCompanyUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid Request Query parameter`,
      });
    const isContractorManager = !!query.contractorUUID;
    const isPartnerCompanyManager = !!query.partnerCompanyUUID;
    const paramsDto = new GetAllDocumentDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    if (isContractorManager) {
      if (!req.decodedToken.user.permission.Contractor)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access this resource data. Not Contractor User`,
        });
      const existPermission =
        req.decodedToken.user.permission.Contractor[query.contractorUUID];
      if (!existPermission)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access Other Contractor resource data.`,
        });
      /**
       * 시공사 관리자로 검색.
       */
      paramsDto.contractorUUID = query.contractorUUID;
    } else if (isPartnerCompanyManager) {
      if (!req.decodedToken.user.permission.PartnerCompany)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access this resource data. Not PartnerCompany User`,
        });
      const existPermission =
        req.decodedToken.user.permission.PartnerCompany[
          query.partnerCompanyUUID
        ];
      if (!existPermission)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access Other PartnerCompany resource data.`,
        });
      /**
       * 협력사 관리자로 검색.
       */
      paramsDto.partnerCompanyUUID = query.partnerCompanyUUID;
    }

    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (isContractorManager) {
          const findPartnerCompanyJoinToTongPlaceWithPageDto =
            new FindPartnerCompanyJoinToTongPlaceWithPageDto({
              tongPlaceUUID: paramsDto.tongPlaceUUID,
            });
          findPartnerCompanyJoinToTongPlaceWithPageDto.page = query.page;
          findPartnerCompanyJoinToTongPlaceWithPageDto.count = query.count;
          const [joinPartnerCompanyList, joinPartnerCompanyListTotalCount] =
            await Promise.all([
              this.partnerCompanyJoinToTonPlacesService.findPartnerCompanyJoinedTongPlaceNotRelations(
                findPartnerCompanyJoinToTongPlaceWithPageDto,
                queryRunner,
              ),
              this.partnerCompanyJoinToTonPlacesService.findPartnerCompanyJoinedTongPlaceNotRelationCount(
                findPartnerCompanyJoinToTongPlaceWithPageDto,
                queryRunner,
              ),
            ]);
          paramsDto.joinedPartnerCompanyUUIDList = joinPartnerCompanyList.map(
            (join) => join.partnerCompany as string,
          );
          paramsDto.joinedPartnerCompanyUUIDListTotalCount =
            joinPartnerCompanyListTotalCount;
          return await this.documentsService.findAggregatedRiskAssessmentMeetingRecordDocuments(
            paramsDto,
            queryRunner,
            session,
          );
        }
        return await this.documentsService.findAggregatedRiskAssessmentMeetingRecordDocuments(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `작업계획서 현장 협력사 목록, 협력사, 현장 조회 API`,
    description: `작업계획서 평가 현장 협력사 목록, 협력사, 현장 조회 API ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 검색된 작업계획서 리스트`,
    type: GetOrganizationDocumentAggregationSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `문서데이터 검색할 현장 uuid`,
    required: true,
  })
  @ApiQuery({
    type: () => GetOrganizationDocumentAggregationQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(
    '/work-plan-documents/organizations/:tongPlaceUUID/aggregations/approve-data',
  )
  async getOrganizationWorkPlanDocumentAggregationList(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchTongPlaceCategoryTypeParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetOrganizationDocumentAggregationQueryDto,
    @Req() req: Request,
  ) {
    if (query.contractorUUID && query.partnerCompanyUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid Request Query parameter`,
      });
    const isContractorManager = !!query.contractorUUID;
    const isPartnerCompanyManager = !!query.partnerCompanyUUID;
    const paramsDto = new GetAllDocumentDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    if (isContractorManager) {
      if (!req.decodedToken.user.permission.Contractor)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access this resource data. Not Contractor User`,
        });
      const existPermission =
        req.decodedToken.user.permission.Contractor[query.contractorUUID];
      if (!existPermission)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access Other Contractor resource data.`,
        });
      /**
       * 시공사 관리자로 검색.
       */
      paramsDto.contractorUUID = query.contractorUUID;
    } else if (isPartnerCompanyManager) {
      if (!req.decodedToken.user.permission.PartnerCompany)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access this resource data. Not PartnerCompany User`,
        });
      const existPermission =
        req.decodedToken.user.permission.PartnerCompany[
          query.partnerCompanyUUID
        ];
      if (!existPermission)
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} not allowed access Other PartnerCompany resource data.`,
        });
      /**
       * 협력사 관리자로 검색.
       */
      paramsDto.partnerCompanyUUID = query.partnerCompanyUUID;
    }

    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (isContractorManager) {
          const findPartnerCompanyJoinToTongPlaceWithPageDto =
            new FindPartnerCompanyJoinToTongPlaceWithPageDto({
              tongPlaceUUID: paramsDto.tongPlaceUUID,
            });
          findPartnerCompanyJoinToTongPlaceWithPageDto.page = query.page;
          findPartnerCompanyJoinToTongPlaceWithPageDto.count = query.count;
          const [joinPartnerCompanyList, joinPartnerCompanyListTotalCount] =
            await Promise.all([
              this.partnerCompanyJoinToTonPlacesService.findPartnerCompanyJoinedTongPlaceNotRelations(
                findPartnerCompanyJoinToTongPlaceWithPageDto,
                queryRunner,
              ),
              this.partnerCompanyJoinToTonPlacesService.findPartnerCompanyJoinedTongPlaceNotRelationCount(
                findPartnerCompanyJoinToTongPlaceWithPageDto,
                queryRunner,
              ),
            ]);
          paramsDto.joinedPartnerCompanyUUIDList = joinPartnerCompanyList.map(
            (join) => join.partnerCompany as string,
          );
          paramsDto.joinedPartnerCompanyUUIDListTotalCount =
            joinPartnerCompanyListTotalCount;
          return await this.documentsService.findAggregatedWorkPlanDocuments(
            paramsDto,
            queryRunner,
            session,
          );
        }
        return await this.documentsService.findAggregatedWorkPlanDocuments(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `위험성 평가 및 TBM 문서 확인 API.`,
    description: `위험성 평가 및 TBM 문서 확인 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    ${lineBreakFromMD}
    
    
    요청의 Body 파라미터에 userUUID 는 아래와 같은 이유로 세팅에 주의를 요한다.
    위험성평가 확인용으로 API 호출시에는 세팅하지 않도록 주의한다.
    위험성평가는 API 호출자의 토큰정보 기반으로 확인자 세팅되며`,
  })
  @ApiOkResponse({
    description: `조회 성공. 수정된 확인,미확인자 목록 데이터.`,
    type: ConfirmAssessmentDocumentSuccessResponse,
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
    name: `tongPlaceUUID`,
    description: `위험성 평가, TBM 문서 현장의 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `확인 위험성 평가, TBM 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(
    `/all-risk-assessment-documents/:tongPlaceUUID/confirm-list/:documentId`,
  )
  async ConfirmAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ConfirmDocumentParamsDto,
    @Body() body: ConfirmDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    riskAssessmentConfirmedList: RiskAssessmentConfirmedListDocument;
    riskAssessmentUnConfirmedList: RiskAssessmentUnConfirmedListDocument;
  }> {
    const requester = req.decodedToken.user.user;
    const paramsDto = new ChangeConfirmStateDto();
    paramsDto.document = params.documentId;
    paramsDto.userUUID = body.userUUID ? body.userUUID : requester.uuid;
    paramsDto.checkWorkingDate = body.checkWorkingDate;
    const riskAssessmentMeetingRecordDocument =
      await this.documentsService.getRiskAssessmentMeetingRecordDocumentWhenIsSameKind(
        params.documentId,
      );
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        paramsDto.tongPlace = tongPlace;
        if (riskAssessmentMeetingRecordDocument) {
          paramsDto.checkWorkingDate =
            riskAssessmentMeetingRecordDocument.meetingDay;
          const tongPlaceAttendance =
            await this.tongPlaceAttendancesService.findOneTongPlaceAttendanceForConfirmDocument(
              {
                userUUID: paramsDto.userUUID,
                tongPlaceUUID: tongPlace.uuid,
                attendanceApproved: true,
                targetDay: paramsDto.checkWorkingDate,
              },
              queryRunner,
            );
          const targetRiskAssessmentConfirmList =
            await this.checkDocumentsService.findRiskAssessmentConfirmedList(
              new FindRiskAssessmentConfirmListDto({
                checkWorkingDate: paramsDto.checkWorkingDate,
                document: paramsDto.document,
              }),
              tongPlace,
              session,
            );
          if (!tongPlaceAttendance)
            throw new BadRequestException({
              message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found attendance for confirm`,
            });

          if (!targetRiskAssessmentConfirmList)
            throw new BadRequestException({
              message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist risk assessment meeting record confirm init data`,
            });
          if (
            tongPlaceAttendance.affiliatedCompanyType ===
            ATTENDANCE_COMPANY_TYPE.CONTRACTOR
          ) {
            const [attendance, attendanceInfo] = await Promise.all([
              this.contractorAttendancesService.findOneContractorAttendanceForConfirmDocument(
                {
                  userUUID: paramsDto.userUUID,
                  attendanceApproved: true,
                  contractorUUID: tongPlaceAttendance.contractorUUID,
                  tongPlaceUUID: tongPlace.uuid,
                  targetDay: tongPlaceAttendance.attendanceDateLocal,
                },
                queryRunner,
              ),
              this.contractorAttendanceInfosService.findOneContractorAttendanceInfo(
                new FindContractorAttendanceInfoDto({
                  userUUID: paramsDto.userUUID,
                  attendanceApproved: true,
                  contractorUUID: tongPlaceAttendance.contractorUUID,
                  tongPlaceUUID: tongPlace.uuid,
                }),
                false,
                queryRunner,
              ),
            ]);
            const riskAssessmentConfirmedList =
              await this.checkDocumentsService.addCheckUserInConfirmedListWithAttendance(
                targetRiskAssessmentConfirmList,
                [attendance],
                [attendanceInfo],
                session,
              );
            return {
              riskAssessmentConfirmedList,
              riskAssessmentUnConfirmedList: {
                checkWorkingDate: paramsDto.checkWorkingDate,
                unConfirmedUserList: [],
                count: 0,
                document: paramsDto.document,
              },
            };
          } else if (
            tongPlaceAttendance.affiliatedCompanyType ===
            ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
          ) {
            const [attendance, attendanceInfo] = await Promise.all([
              this.partnerCompanyAttendancesService.findOnePartnerCompanyAttendanceForConfirmDocument(
                {
                  userUUID: paramsDto.userUUID,
                  attendanceApproved: true,
                  partnerCompanyUUID: tongPlaceAttendance.partnerCompanyUUID,
                  tongPlaceUUID: tongPlace.uuid,
                  targetDay: tongPlaceAttendance.attendanceDateLocal,
                },
                queryRunner,
              ),
              this.partnerCompanyAttendanceInfosService.findOnePartnerCompanyAttendanceInfo(
                new FindPartnerCompanyAttendanceInfoDto({
                  userUUID: paramsDto.userUUID,
                  attendanceApproved: true,
                  partnerCompanyUUID: tongPlaceAttendance.partnerCompanyUUID,
                  tongPlaceUUID: tongPlace.uuid,
                }),
                false,
                queryRunner,
              ),
            ]);
            const riskAssessmentConfirmedList =
              await this.checkDocumentsService.addCheckUserInConfirmedListWithAttendance(
                targetRiskAssessmentConfirmList,
                [attendance],
                [attendanceInfo],
                session,
              );
            return {
              riskAssessmentConfirmedList,
              riskAssessmentUnConfirmedList: {
                checkWorkingDate: paramsDto.checkWorkingDate,
                unConfirmedUserList: [],
                count: 0,
                document: paramsDto.document,
              },
            };
          }
          const attendanceInfo =
            await this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
              new FindTongPlaceAttendanceInfoDto({
                userUUID: paramsDto.userUUID,
                tongPlaceUUID: tongPlace.uuid,
                attendanceApproved: true,
              }),
              false,
              queryRunner,
            );
          const riskAssessmentConfirmedList =
            await this.checkDocumentsService.addCheckUserInConfirmedListWithAttendance(
              targetRiskAssessmentConfirmList,
              [tongPlaceAttendance],
              [attendanceInfo],
              session,
            );
          return {
            riskAssessmentConfirmedList,
            riskAssessmentUnConfirmedList: {
              checkWorkingDate: paramsDto.checkWorkingDate,
              unConfirmedUserList: [],
              count: 0,
              document: paramsDto.document,
            },
          };
        }
        const { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList } =
          await this.documentsService.changeRiskAssessmentDocumentConfirmState(
            paramsDto,
            this.checkDocumentsService,
            queryRunner,
            session,
          );
        return { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary:
      '현장통 Private File Resource 접근 토큰 발급(Cognito token) API. (사용자 Bearer authorization)',
    description: `현장통 Private File Resource 접근 토큰 발급(Cognito token). (사용자 Bearer authorization)`,
  })
  @ApiCreatedResponse({
    description: '발급 성공. 전체 private Resource 조회 Cognito token.',
    type: GetCognitoIdentityResponse,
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
  @Get('/all-private-files/access-tokens/cognito')
  async getCognitoTokenForContractorFromBackOffice(
    @Query() query: GetCognitoTokenWithUUIDDto,
  ) {
    const IdentityPoolId = this.configService.get('COG_ADMIN_IDENTITY_POOL_ID');
    const cognitoDevProviderName = this.configService.get(
      'COG_ADMIN_PROVIDER_NAME',
    );
    const adminSecretKey = this.configService.get('ADMIN_SECRET_KEY');
    const Bucket = this.configService.get('S3BUCKET_PRIVATE');
    const Region = this.configService.get('S3BUCKET_REGION');
    const command = new GetOpenIdTokenForDeveloperIdentityCommand({
      IdentityPoolId,
      Logins: {
        [cognitoDevProviderName]: adminSecretKey,
      },
      TokenDuration: 15 * 60, // seconds
    });
    const { IdentityId, Token } =
      await this.multerService.getOpenIdTokenForDeveloperIdentityCommand(
        command,
      );
    return {
      Region,
      Bucket,
      IdentityId,
      Token,
      IdentityPoolId,
    };
  }
}
