import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiConsumes,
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
import { plainToInstance } from 'class-transformer';
import { isArray, isDateString } from 'class-validator';
import { Request } from 'express';
import { ClientSession } from 'mongoose';
import { HongTongPermissionProfileEntity } from 'src/base/hongTongBaseEntity';
import { DataSource, QueryRunner } from 'typeorm';
import {
  CONTRACTOR_PREFIX,
  PARTNER_COMPANY_PREFIX,
  TONG_PLACE_PREFIX,
} from '../../aws/multerStorageService/constants/prefix-constant';
import {
  DeleteMultipleFileParamsDto,
  DeleteSingleFileParamsDto,
} from '../../aws/multerStorageService/dto/delete-file-params.dto';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import {
  validateFileCountsAndSizes,
  validateFileCountsAndSizesWithDocument,
} from '../../aws/multerStorageService/file-filter';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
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
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  ADD_FILE_KEY_FILES,
  ADDITIONAL_ATTACHMENTS,
  ATTACHMENTS,
  ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
  FILE_KEY_ADDITIONAL_ACCIDENT_IMAGES,
  FILE_KEY_FILES,
  FILE_KEY_FLAGGER_CERTIFICATE_OF_COMPLETION_IMAGES,
  FILE_KEY_FLAGGER_CERTIFICATION_IMAGES,
  FILE_KEY_MACHINE_EQUIPMENT_SPECIFICATION_FILES,
  FILE_KEY_OPERATING_PATH_AND_METHOD_FILES,
  FILE_KEY_OPERATOR_CERTIFICATE_OF_COMPLETION_IMAGES,
  FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
  FILE_KEY_PRELIMINARY_RESEARCH_FILES,
  FILE_KEY_TAKE_ACTION_RESULT_IMAGES,
  FILE_KEY_TBM_IMAGES,
} from '../../constants/FileMimeConstants';
import {
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH,
  WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
} from '../../constants/MongoConstraintConstants';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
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
  executeOperationWithTransaction,
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { ApprovalItem } from '../approval-items/entities/approval-item.entity';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { FindApprovalLineDto } from '../approval-lines/dto/find-approval-line.dto';
import { AttendancesService } from '../attendances/attendances.service';
import { FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto } from '../attendances/dto/find-attendance-for-init-confirm-list.dto';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorsService } from '../contractors/contractors.service';
import { FindContractorDto } from '../contractors/dto/find-contractor.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { CreateFCMMessageDto } from '../emergency-sirens/dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { FcmService } from '../emergency-sirens/fcm.service';
import { DefaultFilePropsType } from '../files/schemas/default-file.schema';
import { FindPartnerCompanyDto } from '../partner-companies/dto/find-partner-company.dto';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import {
  FindContractorPermissionProfileDto,
  FindPartnerCompanyPermissionProfileDto,
} from '../permissions/dto/find-permission-profile.dto';
import { Profile } from '../profiles/entities/profile.entity';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UsersService } from '../users/users.service';
import { CheckDocumentsService } from './check-documents.service';
import { DocumentsFcmService } from './documents-fcm.service';
import { DocumentsService } from './documents.service';
import {
  AddAdditionalRiskFactorBodyDto,
  AddAdditionalRiskFactorDto,
  AddPartnerCompanyAdditionalRiskFactorItemParamsDto,
} from './dto/create-additional-risk-factor.dto';
import { CreateDefaultFileDto } from './dto/create-default-file.dto';
import {
  CreateContractorFirstRiskAssessmentDocumentDto,
  CreatePartnerCompanyDocumentParamsDto,
  CreatePartnerCompanyFirstRiskAssessmentDocumentBodyDto,
  CreatePartnerCompanyRiskAssessmentMeetingRecordDocumentBodyDto,
  CreatePartnerCompanyTBMDocumentBodyDto,
  CreatePartnerCompanyWorkPlanForVehicleDocumentBodyDto,
  CreateRiskAssessmentMeetingRecordDocumentDto,
  CreateTBMDocumentDto,
} from './dto/create-document.dto';
import {
  CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto,
  CreatePartnerCompanyOccasionalRiskFrequencyAssessmentDocumentBodyDto,
  CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
} from './dto/create-occasional-risk-frequency-assessment.dto';
import {
  CreateContractorOccasionalRiskLevelAssessmentDocumentDto,
  CreatePartnerCompanyOccasionalRiskLevelAssessmentDocumentBodyDto,
  CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
} from './dto/create-occasional-risk-level-assessment.dto';
import {
  AddAChaAccidentItemBodyDto,
  AddAChaAccidentItemDto,
  AddCircuitAcceptablePointItemBodyDto,
  AddCircuitAcceptablePointItemDto,
  AddPartnerCompanyAChaAccidentItemParamsDto,
  AddPartnerCompanyCircuitAcceptablePointItemParamsDto,
  CreateAChaAccidentItemDto,
  CreateNoteItemDto,
  CreateNoteItemMongoDto,
} from './dto/create-optional-information.dto';
import {
  CreatePartnerCompanyReviewItemParamsDto,
  CreateReviewItemBodyDto,
  CreateReviewItemDto,
} from './dto/create-review-item.dto';
import { CreateRiskAssessmentConfirmListDto } from './dto/create-risk-assessment-confirm-list.dto';
import {
  CreatePartnerCompanyRiskMajorCategoryBodyDto,
  CreatePartnerCompanyRiskMajorCategoryDto,
  CreatePartnerCompanyRiskMajorCategoryParamsDto,
  CreatePartnerCompanyRiskSubCategoryBodyDto,
  CreatePartnerCompanyRiskSubCategoryDto,
  CreatePartnerCompanyRiskSubCategoryParamsDto,
} from './dto/create-risk-category.dto';
import {
  AddPartnerCompanyTakeActionResultItemParamsDto,
  AddTakeActionResultBodyDto,
  AddTakeActionResultItemDto,
} from './dto/create-take-action-result.dto';
import {
  CreatePartnerCompanyTBMAChaAccidentItemParamsDto,
  CreateTbmAChaAccidentBodyDto,
  CreateTbmAChaAccidentDto,
} from './dto/create-tbm-acha-accident.dto';
import {
  AddPartnerCompanyTBMImageParamsDto,
  AddTBMImageBodyDto,
  AddTBMImageDto,
} from './dto/create-tbm-image.dto';
import {
  CreatePartnerCompanyTBMNoteItemParamsDto,
  CreateTbmAChaNoteBodyDto,
  CreateTbmNoteDto,
} from './dto/create-tbm-note.dto';
import { CreateWorkPlanForVehicleOperationDocumentDto } from './dto/create-work-plan-document.dto';
import {
  DeleteAdditionalRiskFactorItemDto,
  DeleteAdditionalRiskFactorQueryDto,
  DeletePartnerCompanyAdditionalRiskFactorItemParamsDto,
} from './dto/delete-additional-risk-factor.dto';
import {
  DeleteAChaAccidentItemDto,
  DeleteAChaAccidentItemQueryDto,
  DeleteCircuitAcceptablePointItemDto,
  DeleteCircuitAcceptablePointItemQueryDto,
  DeletePartnerCompanyAChaAccidentItemParamsDto,
  DeletePartnerCompanyCircuitAcceptablePointItemParamsDto,
} from './dto/delete-optional-information.dto';
import {
  DeleteReviewItemFromPartnerCompanyDocumentDto,
  DeleteReviewItemFromPartnerCompanyDocumentParamsDto,
  DeleteReviewItemQueryDto,
} from './dto/delete-review-item.dto';
import {
  DeletePartnerCompanyRiskAssessmentItemParamsDto,
  DeleteRiskAssessmentItemDto,
} from './dto/delete-risk-assessment.dto';
import {
  DeletePartnerCompanyRiskMajorCategoryDto,
  DeletePartnerCompanyRiskMajorCategoryParamsDto,
  DeletePartnerCompanyRiskSubCategoryDto,
  DeletePartnerCompanyRiskSubCategoryParamsDto,
} from './dto/delete-risk-category.dto';
import {
  DeletePartnerCompanyTakeActionResultItemParamsDto,
  DeleteTakeActionResultItemDto,
  DeleteTakeActionResultQueryDto,
} from './dto/delete-take-action-result.dto';
import {
  DeletePartnerCompanyTBMAChaAccidentItemParamsDto,
  DeleteTbmAChaAccidentDto,
} from './dto/delete-tbm-acha-accident.dto';
import {
  DeletePartnerCompanyTBMImageParamsDto,
  DeleteTBMImageQueryDto,
} from './dto/delete-tbm-image.dto';
import {
  DeletePartnerCompanyTBMNoteItemParamsDto,
  DeleteTbmNoteDto,
} from './dto/delete-tbm-note.dto';
import { CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto } from './dto/init-confirm-list-with-attendance-history.dto';
import {
  NotifyDocumentToApproversDTO,
  NotifyDocumentToUnConfirmUsersDTO,
} from './dto/notify-document.dto';
import {
  GetRiskCategoryQueryDto,
  SearchPartnerCompanyCategoryTypeParamsDto,
} from './dto/search-risk-category.dto';
import { SendTBMDocumentDto } from './dto/send-tbm-document.dto';
import {
  ModifyAdditionalRiskFactorBodyDto,
  ModifyAdditionalRiskFactorItemDto,
  ModifyPartnerCompanyAdditionalRiskFactorItemParamsDto,
} from './dto/update-additional-risk-factor.dto';
import {
  UpdatePartnerCompanyApprovalItemDto,
  UpdatePartnerCompanyApprovalItemParamsDto,
} from './dto/update-approval-line.dto';
import {
  ModifyFirstAndRegularRiskAssessmentDocumentBodyDto,
  ModifyFirstAndRegularRiskAssessmentDocumentByPartnerCompanyParamsDto,
  UpdateDocumentDurationBodyDto,
  UpdateDocumentDurationDto,
  UpdatePartnerCompanyDocumentDurationParamsDto,
} from './dto/update-document.dto';
import { ModifyOccasionalRiskAssessmentDocumentBodyDto } from './dto/update-occasional-document.dto';
import {
  AddAttachmentToRiskAssessmentRecordMeetingDocumentBodyDto,
  AddFileToRiskAssessmentRecordMeetingDocumentBodyDto,
  AddFileToRiskAssessmentRecordMeetingDocumentDto,
  AddNoteToRiskAssessmentRecordMeetingDocumentBodyDto,
  AddNoteToRiskAssessmentRecordMeetingDocumentDto,
  RemoveNoteToRiskAssessmentRecordMeetingDocumentDto,
  RemoveNoteToRiskAssessmentRecordMeetingDocumentQueryDto,
  RemoveRiskAssessmentRecordMeetingDocumentAttachmentQueryDto,
  RemoveRiskAssessmentRecordMeetingDocumentFileDto,
  RemoveRiskAssessmentRecordMeetingDocumentFileQueryDto,
  UpdatePartnerCompanyRiskAssessmentRecordMeetingDocumentParamsDto,
  UpdateRiskAssessmentRecordMeetingDocumentBodyDto,
} from './dto/update-risk-assessment-record-meeting-document.dto';
import {
  ModifyPartnerCompanyTakeActionResultItemParamsDto,
  ModifyTakeActionResultItemBodyDto,
  ModifyTakeActionResultItemDto,
} from './dto/update-take-action-result.dto';
import {
  UpdatePartnerCompanyTBMDocumentParamsDto,
  UpdateTBMDocumentBodyDto,
  UpdateTBMDocumentDto,
} from './dto/update-tbm-document.dto';
import {
  UpdatePartnerCompanyWorkPlanDocumentParamsDto,
  UpdateWorkPlanActorSettledBodyDto,
  UpdateWorkPlanActorSettledDto,
  UpdateWorkPlanForVehicleDocumentBodyDto,
} from './dto/update-work-plan-document.dto';
import {
  ApprovalItemDocumentBaseResponse,
  CreateFirstAssessmentDocumentSuccessResponse,
  CreateRegularRiskAssessmentDocumentSuccessResponse,
} from './responses/create-first-assessment-document.success.response';
import { CreateRiskAssessmentMeetingRecordDocumentSuccessResponse } from './responses/create-risk-assessment-meeting-record-document.success.response';
import {
  CreateRiskSubCategorySuccessResponse,
  CreateTongPlaceRiskMajorCategorySuccessResponse,
} from './responses/create-risk-category.success.response';
import { AChaAccidentDocumentBaseResponse } from './responses/create-simple-text.success.response';
import { NoteDocumentBaseResponse } from './responses/create-tbm-document.success.response';
import { CreateWorkPlanDocumentSuccessResponse } from './responses/create-work-plan-document.success.response';
import {
  DeletePartnerCompanyRiskMajorCategorySuccessResponse,
  DeletePartnerCompanyRiskSubCategorySuccessResponse,
} from './responses/delete-risk-category.success.response';
import { FindOneDetailAssessmentDocumentsSuccessResponse } from './responses/find-assessment-document.success.response';
import {
  SearchRiskFactorCategorySuccessResponse,
  SearchRiskMajorCategorySuccessResponse,
} from './responses/search-risk-category.success.response';
import { OccasionalRiskAssessmentDocumentDocument } from './schemas/occasional-risk-assessment-document.schema';
import { RiskAssessmentDocumentDocument } from './schemas/risk-assessment-document.schema';
import { RiskAssessmentMeetingRecordDocumentSchema } from './schemas/risk-assessment-meeting-record.schema';
import { TBMDocument, TBMDocumentSchema } from './schemas/tbm-document.schema';
import { WorkPlanForVehicleOperationsDocumentSchema } from './schemas/work-plan-for-vehicle-operation-document.schema';
import { dateTransformToTongPlaceTimeZoneStartOf } from './utils/date-transform';
import { generateJobTitleStringWithPermissionProfile } from './utils/generate-job-title-string';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/documents/partner-companies'])
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/documents/partner-companies'],
})
export class DocumentsPartnerCompaniesController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly documentsService: DocumentsService,
    private readonly checkDocumentsService: CheckDocumentsService,
    private readonly riskCategoriesService: RiskCategoriesService,
    private readonly approvalLinesService: ApprovalLinesService,
    private readonly contractorsService: ContractorsService,
    private readonly partnerCompaniesService: PartnerCompaniesService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly attendancesService: AttendancesService,
    private readonly documentsFCMService: DocumentsFcmService,
    private readonly usersService: UsersService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly fcmService: FcmService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `협력사 작업공종 대분류 생성 API.`,
    description: `협력사 작업공종 대분류 생성 API.(현장에 생성됨) ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 협력사(현장) 작업공종 대분류.`,
    type: CreateTongPlaceRiskMajorCategorySuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `작업공종 대분류 생성될 협력사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/risk-categories/major`)
  async createPartnerCompanyMajorRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    _params: CreatePartnerCompanyRiskMajorCategoryParamsDto,
    @Body() body: CreatePartnerCompanyRiskMajorCategoryBodyDto,
  ) {
    const paramsDto = new CreatePartnerCompanyRiskMajorCategoryDto();
    paramsDto.tongPlaceUUID = body.tongPlaceUUID;
    paramsDto.text = body.text;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.savePartnerCompanyRiskMajorCategory(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 작업공종 대분류 삭제(포함된 소분류, 위험요인,개선대책 까지) API.`,
    description: `협력사 작업공종 대분류 삭제(포함된 소분류, 위험요인,개선대책 까지) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 협력사 작업공종 대분류.`,
    type: DeletePartnerCompanyRiskMajorCategorySuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `작업공종 대분류 삭제할 협력사의 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `작업공종 대분류 삭제할 현장의 uuid`,
  })
  @ApiParam({
    name: `majorCategoryUUID`,
    description: `삭제할 작업공종 대분류 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/tong-places/:tongPlaceUUID/risk-categories/major/:majorCategoryUUID`,
  )
  async deletePartnerCompanyMajorRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyRiskMajorCategoryParamsDto,
  ) {
    const paramsDto = new DeletePartnerCompanyRiskMajorCategoryDto();
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.majorCategoryUUID = params.majorCategoryUUID;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.deletePartnerCompanyRiskMajorCategory(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 작업공종 소분류 생성 API.`,
    description: `협력사 작업공종 소분류 생성 API(현장에 생성됨). ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 협력사(현장) 작업공종 소분류.`,
    type: CreateRiskSubCategorySuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `작업공종 소분류 생성될 협력사의 uuid`,
  })
  @ApiParam({
    name: `majorCategoryUUID`,
    description: `현장 작업공종 대분류 UUID`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/risk-categories/major/:majorCategoryUUID/sub`)
  async createPartnerCompanySubRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    _params: CreatePartnerCompanyRiskSubCategoryParamsDto,
    @Body() body: CreatePartnerCompanyRiskSubCategoryBodyDto,
  ) {
    const paramsDto = new CreatePartnerCompanyRiskSubCategoryDto();
    paramsDto.majorCategoryUUID = body.majorCategoryUUID;
    paramsDto.text = body.text;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.savePartnerCompanyRiskSubCategory(
          paramsDto,
          body.tongPlaceUUID,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 작업공종 소분류 삭제(포함된 위험요인,개선대책 까지) API.`,
    description: `협력사 작업공종 소분류 삭제(포함된 위험요인,개선대책 까지) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 협력사 작업공종 소분류.`,
    type: DeletePartnerCompanyRiskSubCategorySuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `작업공종 소분류 삭제할 협력사의 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `작업공종 소분류 삭제할 현장의 uuid`,
  })
  @ApiParam({
    name: `majorCategoryUUID`,
    description: `삭제할 작업공종 소분류가 포함된 대분류 uuid`,
  })
  @ApiParam({
    name: `subCategoryUUID`,
    description: `삭제할 작업공종 소분류 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/tong-places/:tongPlaceUUID/risk-categories/major/:majorCategoryUUID/sub/:subCategoryUUID`,
  )
  async deletePartnerCompanySubRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyRiskSubCategoryParamsDto,
  ) {
    const paramsDto = new DeletePartnerCompanyRiskSubCategoryDto();
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.majorCategoryUUID = params.majorCategoryUUID;
    paramsDto.subCategoryUUID = params.subCategoryUUID;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.deletePartnerCompanyRiskSubCategory(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 최초 위험성 평가 문서 생성 API.`,
    description: `협력사 최초 위험성 평가 문서 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 문서데이터.`,
    type: CreateFirstAssessmentDocumentSuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `최초 위험성평가 문서 생성될 협력사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID`)
  async createPartnerCompanyFirstAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreatePartnerCompanyDocumentParamsDto,
    @Body() body: CreatePartnerCompanyFirstRiskAssessmentDocumentBodyDto,
    @Req() req: Request,
  ) {
    const paramsDto = new CreateContractorFirstRiskAssessmentDocumentDto();
    const { partnerCompanyUUID } = params;
    const {
      tongPlaceUUID,
      contractorUUID,
      approveLineUUID,
      startDate,
      endDate,
      constructionTypes,
    } = body;
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findContractorDto.contractorUUID = contractorUUID;
    findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (contractorUUID) {
          const [
            contractor,
            tongPlace,
            tongPlaceEntity,
            approvalLine,
            partnerCompany,
          ] = await Promise.all([
            this.contractorsService.findOneContractorInMongo(
              findContractorDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
              findTongPlaceDto.tongPlaceUUID,
              {},
              queryRunner,
            ),
            this.approvalLinesService.findOneApprovalLineWithUserRelation(
              findApprovalLineDto,
              queryRunner,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
          ]);
          paramsDto.tongPlace = tongPlace;
          paramsDto.partnerCompany = partnerCompany;
          paramsDto.contractor = contractor;
          paramsDto.approvalLine = approvalLine;
          paramsDto.constructionTypes = constructionTypes;
          paramsDto.startedAt = dateTransformToTongPlaceTimeZoneStartOf(
            tongPlaceEntity,
            startDate,
            body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
          );
          paramsDto.endedAt = dateTransformToTongPlaceTimeZoneStartOf(
            tongPlaceEntity,
            endDate,
            body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
          );
          const firstAssessmentDocument =
            await this.documentsService.createFirstRiskAssessmentDocument(
              paramsDto,
              queryRunner,
              session,
            );
          return { firstAssessmentDocument: firstAssessmentDocument.toJSON() };
        }
        const [tongPlace, tongPlaceEntity, approvalLine, partnerCompany] =
          await Promise.all([
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
              findTongPlaceDto.tongPlaceUUID,
              {},
              queryRunner,
            ),
            this.approvalLinesService.findOneApprovalLineWithUserRelation(
              findApprovalLineDto,
              queryRunner,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
          ]);
        paramsDto.tongPlace = tongPlace;
        paramsDto.partnerCompany = partnerCompany;
        paramsDto.approvalLine = approvalLine;
        paramsDto.constructionTypes = constructionTypes;
        paramsDto.startedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          startDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        paramsDto.endedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          endDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        const firstAssessmentDocument =
          await this.documentsService.createFirstRiskAssessmentDocument(
            paramsDto,
            queryRunner,
            session,
          );
        return { firstAssessmentDocument: firstAssessmentDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );

    await this.documentsFCMService.notifyDocumentToApprovers(
      new NotifyDocumentToApproversDTO({
        resourceType: 'FirstRiskAssessmentDocument',
        document: result.firstAssessmentDocument,
        findApprovalLineDto,
        fcmService: this.fcmService,
        approvalLinesService: this.approvalLinesService,
        configService: this.configService,
      }),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 정기 위험성 평가 문서 생성 API.`,
    description: `협력사 정기 위험성 평가 문서 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 문서데이터.`,
    type: CreateRegularRiskAssessmentDocumentSuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `최초 위험성평가 문서 생성될 협력사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/regular-risk-assessments`)
  async createPartnerCompanyRegularRiskAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreatePartnerCompanyDocumentParamsDto,
    @Body() body: CreatePartnerCompanyFirstRiskAssessmentDocumentBodyDto,
    @Req() req: Request,
  ) {
    const paramsDto = new CreateContractorFirstRiskAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { partnerCompanyUUID } = params;
    const {
      tongPlaceUUID,
      contractorUUID,
      approveLineUUID,
      startDate,
      endDate,
      constructionTypes,
    } = body;
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findContractorDto.contractorUUID = contractorUUID;
    findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (contractorUUID) {
          const [
            contractor,
            tongPlace,
            tongPlaceEntity,
            approvalLine,
            partnerCompany,
          ] = await Promise.all([
            this.contractorsService.findOneContractorInMongo(
              findContractorDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
              findTongPlaceDto.tongPlaceUUID,
              {},
              queryRunner,
            ),
            this.approvalLinesService.findOneApprovalLineWithUserRelation(
              findApprovalLineDto,
              queryRunner,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
          ]);
          paramsDto.tongPlace = tongPlace;
          paramsDto.partnerCompany = partnerCompany;
          paramsDto.contractor = contractor;
          paramsDto.approvalLine = approvalLine;
          paramsDto.constructionTypes = constructionTypes;
          paramsDto.startedAt = startDate;
          paramsDto.endedAt = endDate;
          const regularRiskAssessmentDocument =
            await this.documentsService.createRegularRiskAssessmentDocument(
              paramsDto,
              queryRunner,
              session,
            );
          const initResult =
            await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
              new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
                {
                  attendancesService: this.attendancesService,
                  documentsService: this.documentsService,
                  document: regularRiskAssessmentDocument,
                  tongPlaceEntity,
                  findAttendanceForInitConfirmListDto:
                    new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto(
                      {
                        partnerCompanyUUID: partnerCompany.uuid,
                        tongPlaceEntity,
                      },
                    ),
                  partnerCompanyUUID: partnerCompany.uuid,
                },
              ),
              queryRunner,
              session,
            );
          if (initResult) {
            const { riskAssessmentUnConfirmedList } = initResult;
            return {
              regularRiskAssessmentDocument:
                regularRiskAssessmentDocument.toJSON(),
              approvalLine,
              riskAssessmentUnConfirmedList,
            };
          }
          return {
            regularRiskAssessmentDocument:
              regularRiskAssessmentDocument.toJSON(),
          };
        }
        const [tongPlace, tongPlaceEntity, approvalLine, partnerCompany] =
          await Promise.all([
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
              findTongPlaceDto.tongPlaceUUID,
              {},
              queryRunner,
            ),
            this.approvalLinesService.findOneApprovalLineWithUserRelation(
              findApprovalLineDto,
              queryRunner,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
          ]);
        paramsDto.tongPlace = tongPlace;
        paramsDto.partnerCompany = partnerCompany;
        paramsDto.approvalLine = approvalLine;
        paramsDto.constructionTypes = constructionTypes;
        paramsDto.startedAt = startDate;
        paramsDto.endedAt = endDate;
        const regularRiskAssessmentDocument =
          await this.documentsService.createRegularRiskAssessmentDocument(
            paramsDto,
            queryRunner,
            session,
          );
        const initResult =
          await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
            new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
              {
                attendancesService: this.attendancesService,
                documentsService: this.documentsService,
                document: regularRiskAssessmentDocument,
                tongPlaceEntity,
                findAttendanceForInitConfirmListDto:
                  new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto(
                    {
                      partnerCompanyUUID: partnerCompany.uuid,
                      tongPlaceEntity,
                    },
                  ),
                partnerCompanyUUID: partnerCompany.uuid,
              },
            ),
            queryRunner,
            session,
          );
        if (initResult) {
          const { riskAssessmentUnConfirmedList } = initResult;
          return {
            regularRiskAssessmentDocument:
              regularRiskAssessmentDocument.toJSON(),
            approvalLine,
            riskAssessmentUnConfirmedList,
          };
        }
        return {
          regularRiskAssessmentDocument: regularRiskAssessmentDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    await this.documentsFCMService.notifyDocumentToApprovers(
      new NotifyDocumentToApproversDTO({
        resourceType: 'RegularRiskAssessmentDocument',
        document: result.regularRiskAssessmentDocument,
        findApprovalLineDto,
        fcmService: this.fcmService,
        approvalLinesService: this.approvalLinesService,
        configService: this.configService,
      }),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 수시 위험성 평가 문서(위험강도) 생성 API.`,
    description: `협력사 수시 위험성 평가 문서(위험강도) 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 문서데이터.`,
    type: CreateFirstAssessmentDocumentSuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `수시 위험성평가 문서 생성될 협력사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/occasional-risk-assessments/risk-level`)
  async createPartnerCompanyOccasionalRiskLevelAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreatePartnerCompanyDocumentParamsDto,
    @Body()
    body: CreatePartnerCompanyOccasionalRiskLevelAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    occasionalAssessmentDocument: OccasionalRiskAssessmentDocumentDocument;
  }> {
    const paramsDto =
      new CreateContractorOccasionalRiskLevelAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { partnerCompanyUUID } = params;
    const {
      tongPlaceUUID,
      contractorUUID,
      approveLineUUID,
      startDate,
      endDate,
      constructionTypes,
      isUseOptionalInformationInput,
      optionalInformation,
    } = body;
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
    findContractorDto.contractorUUID = contractorUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const findPartnerCompanyPermissionProfileDto =
      new FindPartnerCompanyPermissionProfileDto({
        userUUID: req.decodedToken.user.user.uuid,
        partnerCompanyUUID: partnerCompanyUUID,
      });
    const permissionProfile =
      await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
        findPartnerCompanyPermissionProfileDto,
      );
    paramsDto.constructionTypes = plainToInstance(
      CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
      constructionTypes,
    );
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (contractorUUID) {
          const {
            contractor,
            tongPlace,
            tongPlaceEntity,
            approvalLine,
            partnerCompany,
          } = await this.getResourceMetaDataFromMySQLAndMongoWhenIsContractor(
            findContractorDto,
            session,
            findTongPlaceDto,
            findApprovalLineDto,
            queryRunner,
            findPartnerCompanyDto,
          );
          paramsDto.tongPlace = tongPlace;
          paramsDto.partnerCompany = partnerCompany;
          paramsDto.contractor = contractor;
          paramsDto.approvalLine = approvalLine;
          paramsDto.constructionTypes.forEach((constructionType) => {
            constructionType.majorCategory.subCategories.forEach(
              (subCategory) => {
                if (subCategory.reviewItems) {
                  subCategory.reviewItems.forEach((itemDto) => {
                    itemDto.uuid = req.decodedToken.user.user.uuid;
                    itemDto.permissionProfileUUID = permissionProfile.uuid;
                    itemDto.profileType = PartnerCompanyPermissionProfile.name;
                    itemDto.name = req.decodedToken.user.user.profile.name;
                    if (contractor) itemDto.contractorName = contractor.name;
                    itemDto.affiliatedCompany = partnerCompany.name;
                    itemDto.jobTitle =
                      generateJobTitleStringWithPermissionProfile(
                        permissionProfile,
                      );
                  });
                }
              },
            );
          });
          paramsDto.startedAt = dateTransformToTongPlaceTimeZoneStartOf(
            tongPlaceEntity,
            startDate,
            body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
          );
          paramsDto.endedAt = dateTransformToTongPlaceTimeZoneStartOf(
            tongPlaceEntity,
            endDate,
            body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
          );
          if (isUseOptionalInformationInput) {
            paramsDto.isUseOptionalInformationInput =
              isUseOptionalInformationInput;
            paramsDto.optionalInformation = optionalInformation;
          }
          const occasionalAssessmentDocument =
            await this.documentsService.createOccasionalRiskAssessmentDocument(
              paramsDto,
              queryRunner,
              session,
            );
          const initResult =
            await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
              new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
                {
                  attendancesService: this.attendancesService,
                  documentsService: this.documentsService,
                  document: occasionalAssessmentDocument,
                  tongPlaceEntity,
                  findAttendanceForInitConfirmListDto:
                    new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto(
                      {
                        partnerCompanyUUID: partnerCompany.uuid,
                        tongPlaceEntity,
                      },
                    ),
                  partnerCompanyUUID: partnerCompany.uuid,
                },
              ),
              queryRunner,
              session,
            );
          if (initResult) {
            const { riskAssessmentUnConfirmedList } = initResult;
            return {
              occasionalAssessmentDocument:
                occasionalAssessmentDocument.toJSON(),
              approvalLine,
              riskAssessmentUnConfirmedList,
            };
          }
          return {
            occasionalAssessmentDocument: occasionalAssessmentDocument.toJSON(),
          };
        }

        const [tongPlace, tongPlaceEntity, approvalLine, partnerCompany] =
          await Promise.all([
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
              findTongPlaceDto.tongPlaceUUID,
              {},
              queryRunner,
            ),
            this.approvalLinesService.findOneApprovalLineWithUserRelation(
              findApprovalLineDto,
              queryRunner,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
          ]);
        paramsDto.tongPlace = tongPlace;
        paramsDto.partnerCompany = partnerCompany;
        paramsDto.approvalLine = approvalLine;
        paramsDto.constructionTypes.forEach((constructionType) => {
          constructionType.majorCategory.subCategories.forEach(
            (subCategory) => {
              if (subCategory.reviewItems) {
                subCategory.reviewItems.forEach((itemDto) => {
                  itemDto.uuid = req.decodedToken.user.user.uuid;
                  itemDto.permissionProfileUUID = permissionProfile.uuid;
                  itemDto.profileType = PartnerCompanyPermissionProfile.name;
                  itemDto.name = req.decodedToken.user.user.profile.name;
                  itemDto.affiliatedCompany = partnerCompany.name;
                  itemDto.jobTitle =
                    generateJobTitleStringWithPermissionProfile(
                      permissionProfile,
                    );
                });
              }
            },
          );
        });
        paramsDto.startedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          startDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        paramsDto.endedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          endDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        if (isUseOptionalInformationInput) {
          paramsDto.isUseOptionalInformationInput =
            isUseOptionalInformationInput;
          paramsDto.optionalInformation = optionalInformation;
        }
        const occasionalAssessmentDocument =
          await this.documentsService.createOccasionalRiskAssessmentDocument(
            paramsDto,
            queryRunner,
            session,
          );
        const initResult =
          await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
            new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
              {
                attendancesService: this.attendancesService,
                documentsService: this.documentsService,
                document: occasionalAssessmentDocument,
                tongPlaceEntity,
                findAttendanceForInitConfirmListDto:
                  new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto(
                    {
                      partnerCompanyUUID: partnerCompany.uuid,
                      tongPlaceEntity,
                    },
                  ),
                partnerCompanyUUID: partnerCompany.uuid,
              },
            ),
            queryRunner,
            session,
          );
        if (initResult) {
          const { riskAssessmentUnConfirmedList } = initResult;
          return {
            occasionalAssessmentDocument: occasionalAssessmentDocument.toJSON(),
            approvalLine,
            riskAssessmentUnConfirmedList,
          };
        }
        return {
          occasionalAssessmentDocument: occasionalAssessmentDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    /**
     * 초기화시 확인 대사장로 포함된 사람들에게 알림 발송
     */
    if (result.riskAssessmentUnConfirmedList) {
      await this.documentsFCMService.notifyDocumentToUnConfirmUsers(
        new NotifyDocumentToUnConfirmUsersDTO({
          resourceType: 'OccasionalRiskAssessmentDocument',
          document: result.occasionalAssessmentDocument,
          unConfirmUserList: result.riskAssessmentUnConfirmedList,
          usersService: this.usersService,
          fcmService: this.fcmService,
          configService: this.configService,
        }),
      );
    }
    await this.documentsFCMService.notifyDocumentToApprovers(
      new NotifyDocumentToApproversDTO({
        resourceType: 'OccasionalRiskAssessmentDocument',
        document: result.occasionalAssessmentDocument,
        findApprovalLineDto,
        fcmService: this.fcmService,
        approvalLinesService: this.approvalLinesService,
        configService: this.configService,
      }),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 수시 위험성 평가 문서(위험빈도) 생성 API.`,
    description: `협력사 수시 위험성 평가 문서(위험빈도) 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 문서데이터.`,
    type: CreateFirstAssessmentDocumentSuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `수시 위험성평가 문서 생성될 협력사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/occasional-risk-assessments/risk-frequency`)
  async createPartnerCompanyOccasionalRiskFrequencyAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreatePartnerCompanyDocumentParamsDto,
    @Body()
    body: CreatePartnerCompanyOccasionalRiskFrequencyAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    occasionalAssessmentDocument: OccasionalRiskAssessmentDocumentDocument;
  }> {
    const paramsDto =
      new CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { partnerCompanyUUID } = params;
    const {
      tongPlaceUUID,
      contractorUUID,
      approveLineUUID,
      startDate,
      endDate,
      constructionTypes,
      isUseOptionalInformationInput,
      optionalInformation,
    } = body;
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
    findContractorDto.contractorUUID = contractorUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const findPartnerCompanyPermissionProfileDto =
      new FindPartnerCompanyPermissionProfileDto({
        userUUID: req.decodedToken.user.user.uuid,
        partnerCompanyUUID: partnerCompanyUUID,
      });
    const permissionProfile =
      await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
        findPartnerCompanyPermissionProfileDto,
      );
    paramsDto.constructionTypes = plainToInstance(
      CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
      constructionTypes,
    );
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (contractorUUID) {
          const {
            contractor,
            tongPlace,
            tongPlaceEntity,
            approvalLine,
            partnerCompany,
          } = await this.getResourceMetaDataFromMySQLAndMongoWhenIsContractor(
            findContractorDto,
            session,
            findTongPlaceDto,
            findApprovalLineDto,
            queryRunner,
            findPartnerCompanyDto,
          );
          paramsDto.tongPlace = tongPlace;
          paramsDto.partnerCompany = partnerCompany;
          paramsDto.contractor = contractor;
          paramsDto.approvalLine = approvalLine;
          paramsDto.constructionTypes.forEach((constructionType) => {
            constructionType.majorCategory.subCategories.forEach(
              (subCategory) => {
                if (subCategory.reviewItems) {
                  subCategory.reviewItems.forEach((itemDto) => {
                    itemDto.uuid = req.decodedToken.user.user.uuid;
                    itemDto.permissionProfileUUID = permissionProfile.uuid;
                    itemDto.profileType = PartnerCompanyPermissionProfile.name;
                    itemDto.name = req.decodedToken.user.user.profile.name;
                    if (contractor) itemDto.contractorName = contractor.name;
                    itemDto.affiliatedCompany = partnerCompany.name;
                    itemDto.jobTitle =
                      generateJobTitleStringWithPermissionProfile(
                        permissionProfile,
                      );
                  });
                }
              },
            );
          });
          paramsDto.startedAt = dateTransformToTongPlaceTimeZoneStartOf(
            tongPlaceEntity,
            startDate,
            body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
          );
          paramsDto.endedAt = dateTransformToTongPlaceTimeZoneStartOf(
            tongPlaceEntity,
            endDate,
            body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
          );
          if (isUseOptionalInformationInput) {
            paramsDto.isUseOptionalInformationInput =
              isUseOptionalInformationInput;
            paramsDto.optionalInformation = optionalInformation;
          }
          const occasionalAssessmentDocument =
            await this.documentsService.createOccasionalRiskAssessmentDocument(
              paramsDto,
              queryRunner,
              session,
            );
          const initResult =
            await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
              new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
                {
                  attendancesService: this.attendancesService,
                  documentsService: this.documentsService,
                  document: occasionalAssessmentDocument,
                  tongPlaceEntity,
                  findAttendanceForInitConfirmListDto:
                    new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto(
                      {
                        partnerCompanyUUID: partnerCompany.uuid,
                        tongPlaceEntity,
                      },
                    ),
                  partnerCompanyUUID: partnerCompany.uuid,
                },
              ),
              queryRunner,
              session,
            );
          if (initResult) {
            const { riskAssessmentUnConfirmedList } = initResult;
            return {
              occasionalAssessmentDocument:
                occasionalAssessmentDocument.toJSON(),
              approvalLine,
              riskAssessmentUnConfirmedList,
            };
          }
          return {
            occasionalAssessmentDocument: occasionalAssessmentDocument.toJSON(),
          };
        }

        const [tongPlace, tongPlaceEntity, approvalLine, partnerCompany] =
          await Promise.all([
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
              findTongPlaceDto.tongPlaceUUID,
              {},
              queryRunner,
            ),
            this.approvalLinesService.findOneApprovalLineWithUserRelation(
              findApprovalLineDto,
              queryRunner,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
          ]);
        paramsDto.tongPlace = tongPlace;
        paramsDto.partnerCompany = partnerCompany;
        paramsDto.approvalLine = approvalLine;
        paramsDto.constructionTypes.forEach((constructionType) => {
          constructionType.majorCategory.subCategories.forEach(
            (subCategory) => {
              if (subCategory.reviewItems) {
                subCategory.reviewItems.forEach((itemDto) => {
                  itemDto.uuid = req.decodedToken.user.user.uuid;
                  itemDto.permissionProfileUUID = permissionProfile.uuid;
                  itemDto.profileType = PartnerCompanyPermissionProfile.name;
                  itemDto.name = req.decodedToken.user.user.profile.name;
                  itemDto.affiliatedCompany = partnerCompany.name;
                  itemDto.jobTitle =
                    generateJobTitleStringWithPermissionProfile(
                      permissionProfile,
                    );
                });
              }
            },
          );
        });
        paramsDto.startedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          startDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        paramsDto.endedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          endDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        if (isUseOptionalInformationInput) {
          paramsDto.isUseOptionalInformationInput =
            isUseOptionalInformationInput;
          paramsDto.optionalInformation = optionalInformation;
        }
        const occasionalAssessmentDocument =
          await this.documentsService.createOccasionalRiskAssessmentDocument(
            paramsDto,
            queryRunner,
            session,
          );
        const initResult =
          await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
            {
              attendancesService: this.attendancesService,
              documentsService: this.documentsService,
              document: occasionalAssessmentDocument,
              tongPlaceEntity,
              findAttendanceForInitConfirmListDto:
                new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto({
                  partnerCompanyUUID: partnerCompany.uuid,
                  tongPlaceEntity,
                }),
              partnerCompanyUUID: partnerCompany.uuid,
            },
            queryRunner,
            session,
          );
        if (initResult) {
          const { riskAssessmentUnConfirmedList } = initResult;
          return {
            occasionalAssessmentDocument: occasionalAssessmentDocument.toJSON(),
            approvalLine,
            riskAssessmentUnConfirmedList,
          };
        }
        return {
          occasionalAssessmentDocument: occasionalAssessmentDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    /**
     * 초기화시 확인 대사장로 포함된 사람들에게 알림 발송
     */
    if (result.riskAssessmentUnConfirmedList) {
      await this.documentsFCMService.notifyDocumentToUnConfirmUsers(
        new NotifyDocumentToUnConfirmUsersDTO({
          resourceType: 'OccasionalRiskAssessmentDocument',
          document: result.occasionalAssessmentDocument,
          unConfirmUserList: result.riskAssessmentUnConfirmedList,
          usersService: this.usersService,
          fcmService: this.fcmService,
          configService: this.configService,
        }),
      );
    }
    await this.documentsFCMService.notifyDocumentToApprovers(
      new NotifyDocumentToApproversDTO({
        resourceType: 'OccasionalRiskAssessmentDocument',
        document: result.occasionalAssessmentDocument,
        findApprovalLineDto,
        fcmService: this.fcmService,
        approvalLinesService: this.approvalLinesService,
        configService: this.configService,
      }),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 TBM 문서 생성 API.`,
    description: `협력사 TBM 문서 생성 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 TBM 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateTBMDefaultDocumentSuccessResponse'),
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
    name: `partnerCompanyUUID`,
    description: `TBM 문서 생설할 시공사 uuid`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([{ name: FILE_KEY_TBM_IMAGES, maxCount: 10 }]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/tbm-assessments`)
  async createPartnerCompanyTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreatePartnerCompanyDocumentParamsDto,
    @Body()
    body: CreatePartnerCompanyTBMDocumentBodyDto,
    @UploadedFiles()
    files: {
      tbm_images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { partnerCompanyUUID } = params;
    const { contractorUUID, tongPlaceUUID, approveLineUUID } = body;
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
    findContractorDto.contractorUUID = contractorUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const paramsDto = new CreateTBMDocumentDto();
    if (files && files.tbm_images && files.tbm_images.length) {
      paramsDto.tbmImages = await Promise.all(
        files.tbm_images.map((tbmImage) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: tbmImage,
              prefix: PARTNER_COMPANY_PREFIX,
              resourceUUID: params.partnerCompanyUUID,
            }),
          ),
        ),
      );
    }
    const findPartnerCompanyPermissionProfileDto =
      new FindPartnerCompanyPermissionProfileDto({
        userUUID: req.decodedToken.user.user.uuid,
        partnerCompanyUUID: partnerCompanyUUID,
      });
    const permissionProfile =
      await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
        findPartnerCompanyPermissionProfileDto,
      );
    paramsDto.riskAssessmentDocumentId = body.riskAssessmentDocumentId;
    paramsDto.authorName = requester.profile.name;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.riskLevelMode = parseInt(body.riskLevelMode.toString(), 10);
    paramsDto.taskDescription = body.taskDescription;
    paramsDto.safetyMeasure = body.safetyMeasure;
    paramsDto.riskFactor = body.riskFactor;
    paramsDto.constructionTypes = body.constructionTypes;
    if (body.etcDescription) paramsDto.etcDescription = body.etcDescription;
    if (body.notes) {
      paramsDto.notes = body.notes.map((item) => {
        const dto = new CreateNoteItemDto();
        dto.text = item.text;
        dto.authorUUID = requester.uuid;
        return dto;
      });
    }
    if (body.aChaAccidents) {
      paramsDto.aChaAccidents = body.aChaAccidents.map((item) => {
        const dto = new CreateAChaAccidentItemDto();
        dto.text = item.text;
        dto.authorUUID = requester.uuid;
        return dto;
      });
    }
    const { tbmDocument, approvalLine } =
      await executeQueryAndOperationWithTransaction(
        this.dataSource,
        async (queryRunner, session) => {
          if (contractorUUID) {
            const {
              contractor,
              tongPlace,
              tongPlaceEntity,
              approvalLine,
              partnerCompany,
            } = await this.getResourceMetaDataFromMySQLAndMongoWhenIsContractor(
              findContractorDto,
              session,
              findTongPlaceDto,
              findApprovalLineDto,
              queryRunner,
              findPartnerCompanyDto,
            );
            paramsDto.tongPlace = tongPlace;
            paramsDto.partnerCompany = partnerCompany;
            paramsDto.contractor = contractor;
            paramsDto.approvalLine = approvalLine;
            paramsDto.workingDay = dateTransformToTongPlaceTimeZoneStartOf(
              tongPlaceEntity,
              body.workingDay,
              body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
            );
            const tbmDocument = await this.documentsService.createTBMDocument(
              paramsDto,
              tongPlaceEntity,
              queryRunner,
              session,
            );
            const initResult =
              await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
                new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
                  {
                    attendancesService: this.attendancesService,
                    documentsService: this.documentsService,
                    document: tbmDocument,
                    tongPlaceEntity,
                    findAttendanceForInitConfirmListDto:
                      new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto(
                        {
                          partnerCompanyUUID: partnerCompany.uuid,
                          tongPlaceEntity,
                        },
                      ),
                    partnerCompanyUUID: partnerCompany.uuid,
                  },
                ),
                queryRunner,
                session,
              );
            if (initResult) {
              const { riskAssessmentUnConfirmedList } = initResult;
              return {
                tbmDocument: tbmDocument.toJSON(),
                approvalLine,
                riskAssessmentUnConfirmedList,
              };
            }
            return { tbmDocument: tbmDocument.toJSON(), approvalLine };
          }

          const [tongPlace, tongPlaceEntity, approvalLine, partnerCompany] =
            await Promise.all([
              this.tongPlacesService.findOneTongPlaceInMongo(
                findTongPlaceDto,
                session,
              ),
              this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
                findTongPlaceDto.tongPlaceUUID,
                {},
                queryRunner,
              ),
              this.approvalLinesService.findOneApprovalLineWithUserRelation(
                findApprovalLineDto,
                queryRunner,
              ),
              this.partnerCompaniesService.findOnePartnerCompanyInMongo(
                findPartnerCompanyDto,
                session,
              ),
            ]);
          paramsDto.tongPlace = tongPlace;
          paramsDto.partnerCompany = partnerCompany;
          paramsDto.approvalLine = approvalLine;
          paramsDto.workingDay = dateTransformToTongPlaceTimeZoneStartOf(
            tongPlaceEntity,
            body.workingDay,
            body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
          );
          const tbmDocument = await this.documentsService.createTBMDocument(
            paramsDto,
            tongPlaceEntity,
            queryRunner,
            session,
          );
          const initResult =
            await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
              new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
                {
                  attendancesService: this.attendancesService,
                  documentsService: this.documentsService,
                  document: tbmDocument,
                  tongPlaceEntity,
                  findAttendanceForInitConfirmListDto:
                    new FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto(
                      {
                        partnerCompanyUUID: partnerCompany.uuid,
                        tongPlaceEntity,
                      },
                    ),
                  partnerCompanyUUID: partnerCompany.uuid,
                },
              ),
              queryRunner,
              session,
            );
          if (initResult) {
            const { riskAssessmentUnConfirmedList } = initResult;
            return {
              tbmDocument: tbmDocument.toJSON(),
              approvalLine,
              riskAssessmentUnConfirmedList,
            };
          }
          return {
            tbmDocument: tbmDocument.toJSON(),
            approvalLine,
          };
        },
        getSerializedErrorHandler(this.logger),
      );
    const nodeENV = this.configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageParam = new CreateFCMMessageDto<TBMDocument>();
    const dataPayloadDto = new SendTBMDocumentDto({
      resourceType: TBMDocumentSchema.getCollectionName(),
      data: JSON.parse(
        JSON.stringify({
          _id: tbmDocument._id,
          contractor: tbmDocument.contractor,
          partnerCompany: tbmDocument.partnerCompany,
          tongPlace: tbmDocument.tongPlace,
          workingDay: tbmDocument.workingDay,
        }),
      ),
    });
    const tbmMessageTitle = `TBM 서명 요청.`;
    messageParam.notification = {
      title: tbmMessageTitle,
      body: `${tbmDocument.taskDescription}`,
    };
    messageParam.webpush = {
      notification: {
        title: tbmMessageTitle,
        body: `${tbmDocument.taskDescription}`,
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
            title: tbmMessageTitle,
            body: `${tbmDocument.taskDescription}`,
          },
          category: 'NEW_MESSAGE_CATEGORY',
        },
        data: dataPayloadDto,
      },
    };
    messageParam.android = {
      priority: AndroidMessagePriorityEnum.high,
      notification: {
        title: tbmMessageTitle,
        body: `${tbmDocument.taskDescription}`,
        priority: FCMNotificationPriorityEnum.max,
      },
      data: dataPayloadDto,
    };
    const fcmTokens = approvalLine.approvalItemList
      .map((approveItem: ApprovalItem): Array<string> => {
        const tokens: Array<string> = [];
        if ((approveItem.profile as Profile).owner.deviceToken)
          tokens.push((approveItem.profile as Profile).owner.deviceToken);
        if ((approveItem.profile as Profile).owner.appleDeviceToken)
          tokens.push((approveItem.profile as Profile).owner.appleDeviceToken);
        if ((approveItem.profile as Profile).owner.webDeviceToken)
          tokens.push((approveItem.profile as Profile).owner.webDeviceToken);
        return tokens;
      })
      .flat();
    const { messages } = await this.fcmService.generateFCMMulticastMessageList(
      messageParam,
      fcmTokens,
    );
    await this.fcmService.sendMulticastMessageList(messages, dryRun, null, 0);
    return { tbmDocument };
  }

  @ApiOperation({
    summary: `협력사 차량 운행 작업계획서 생성 API.`,
    description: `협력사 차량 운행 작업계획서 생성 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 차량 운행 작업계획서.`,
    type: CreateWorkPlanDocumentSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_OPERATOR_CERTIFICATE_OF_COMPLETION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_FLAGGER_CERTIFICATION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_FLAGGER_CERTIFICATE_OF_COMPLETION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_PRELIMINARY_RESEARCH_FILES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_MACHINE_EQUIPMENT_SPECIFICATION_FILES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_OPERATING_PATH_AND_METHOD_FILES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      { name: ATTACHMENTS, maxCount: 5 },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/work-plan-documents/vehicle-operation`)
  async createPartnerCompanyWorkPlanForVehicleOperationDocument(
    @Param()
    params: CreatePartnerCompanyDocumentParamsDto,
    @Body()
    body: CreatePartnerCompanyWorkPlanForVehicleDocumentBodyDto,
    @UploadedFiles()
    files: {
      operator_certification_images?: Express.Multer.File[];
      operator_certificate_of_completion_images?: Express.Multer.File[];
      flagger_certification_images?: Express.Multer.File[];
      flagger_certificate_of_completion_images?: Express.Multer.File[];
      preliminary_research_files?: Express.Multer.File[];
      machine_equipment_specification_files?: Express.Multer.File[];
      operating_path_and_method_files?: Express.Multer.File[];
      attachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { partnerCompanyUUID } = params;
    const { tongPlaceUUID, approveLineUUID, contractorUUID } = body;
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    const paramsDto = new CreateWorkPlanForVehicleOperationDocumentDto();
    findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    if (contractorUUID) findContractorDto.contractorUUID = contractorUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    validateFileCountsAndSizes(
      files,
      ATTACHMENTS,
      'WorkPlanForVehicleOperationDocument',
      DOCUMENT_ATTACHMENT_MAX_LENGTH,
      ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
      'all',
    );
    const uploadFileMap = new Map<string, { url: string; name: string }[]>();
    const uploadResult =
      await this.multerService.uploadFilesInCreateWorkPlanDocument(
        TONG_PLACE_PREFIX,
        tongPlaceUUID,
        [ATTACHMENTS],
        false,
        files,
      );
    uploadResult.forEach(({ url, key, name }) => {
      if (uploadFileMap.has(key)) {
        const existUploadFiles = uploadFileMap.get(key);
        existUploadFiles.push({ url, name });
        uploadFileMap.set(key, existUploadFiles);
        return;
      }
      uploadFileMap.set(key, [{ url, name }]);
    });
    if (files && files.attachments && files.attachments.length) {
      const attachments = await Promise.all(
        files.attachments.map((attachment) =>
          this.multerService.uploadExtensionNotLimitedWithOriginalNamePrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: attachment,
              prefix: TONG_PLACE_PREFIX,
              resourceUUID: tongPlaceUUID,
            }),
          ),
        ),
      );
      paramsDto.attachments = plainToInstance(
        CreateDefaultFileDto,
        attachments,
      );
    }
    const permissionProfile =
      await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
        new FindPartnerCompanyPermissionProfileDto({
          userUUID: requester.uuid,
          partnerCompanyUUID: partnerCompanyUUID,
        }),
      );
    if (!permissionProfile)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist permission profile`,
      });

    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [
          contractor,
          tongPlace,
          tongPlaceEntity,
          approvalLine,
          partnerCompany,
        ] = await Promise.all([
          contractorUUID
            ? this.contractorsService.findOneContractorInMongo(
                findContractorDto,
                session,
              )
            : undefined,
          this.tongPlacesService.findOneTongPlaceInMongo(
            findTongPlaceDto,
            session,
          ),
          this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            findTongPlaceDto.tongPlaceUUID,
            {},
            queryRunner,
          ),
          this.approvalLinesService.findOneApprovalLineWithUserRelation(
            findApprovalLineDto,
            queryRunner,
          ),
          this.partnerCompaniesService.findOnePartnerCompanyInMongo(
            findPartnerCompanyDto,
            session,
          ),
        ]);
        if (contractor) paramsDto.contractor = contractor;
        paramsDto.partnerCompany = partnerCompany;
        paramsDto.tongPlace = tongPlace;
        paramsDto.approvalLine = approvalLine;
        paramsDto.authorName = permissionProfile.name;
        paramsDto.workingPlace = body.workingPlace;
        paramsDto.workingCategory = body.workingCategory;
        paramsDto.workingName = body.workingName;
        paramsDto.workerCount = body.workerCount;
        paramsDto.operators = body.operators;
        paramsDto.flaggers = body.flaggers;
        if (body.preliminaryResearch)
          paramsDto.preliminaryResearch = body.preliminaryResearch;
        if (body.machineEquipmentSpecifications)
          paramsDto.machineEquipmentSpecifications =
            body.machineEquipmentSpecifications;
        paramsDto.workplaceSafetyCheckList = body.workplaceSafetyCheckList;
        if (body.operatingPathAndMethod)
          paramsDto.operatingPathAndMethod = body.operatingPathAndMethod;
        // paramsDto.startedAt = isDateString(body.startDate)
        //   ? new Date(body.startDate)
        //   : body.startDate;
        // paramsDto.endedAt = isDateString(body.endDate)
        //   ? new Date(body.endDate)
        //   : body.endDate;
        paramsDto.startedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          isDateString(body.startDate)
            ? new Date(body.startDate)
            : body.startDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        paramsDto.endedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          isDateString(body.endDate) ? new Date(body.endDate) : body.endDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        const workPlanDocument =
          await this.documentsService.createWorkPlanForVehicleOperationsDocument(
            paramsDto,
            uploadFileMap,
            queryRunner,
            session,
          );
        return { workPlanDocument: workPlanDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
    await this.documentsFCMService.notifyDocumentToApprovers(
      new NotifyDocumentToApproversDTO({
        resourceType:
          WorkPlanForVehicleOperationsDocumentSchema.getCollectionName(),
        document: result.workPlanDocument,
        findApprovalLineDto,
        fcmService: this.fcmService,
        approvalLinesService: this.approvalLinesService,
        configService: this.configService,
      }),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 위험성 평가 회의록 생성 API.`,
    description: `협력사 위험성 평가 회의록 생성 API. 협력사 ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 위험성 평가 회의록.`,
    type: CreateRiskAssessmentMeetingRecordDocumentSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_FILES,
        maxCount: RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH,
      },
      { name: ATTACHMENTS, maxCount: 5 },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/risk-assessment-meeting-record-documents`)
  async createPartnerCompanyRiskAssessmentMeetingRecordDocument(
    @Param()
    params: CreatePartnerCompanyDocumentParamsDto,
    @Body()
    body: CreatePartnerCompanyRiskAssessmentMeetingRecordDocumentBodyDto,
    @UploadedFiles()
    files: {
      files?: Express.Multer.File[];
      attachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { partnerCompanyUUID } = params;
    const { tongPlaceUUID, approveLineUUID } = body;
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const paramsDto = new CreateRiskAssessmentMeetingRecordDocumentDto();
    validateFileCountsAndSizes(
      files,
      ATTACHMENTS,
      'RiskAssessmentMeetingRecordDocument',
      DOCUMENT_ATTACHMENT_MAX_LENGTH,
      ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
      'all',
    );
    let uploadResults: Array<DefaultFilePropsType>;
    let uploadAttachmentsResults: Array<DefaultFilePropsType>;
    if (files && files.files && files.files.length) {
      uploadResults = await Promise.all(
        files.files.map((file) => {
          return this.multerService.uploadPrivateFileReturnDefaultFilePropsType(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: PARTNER_COMPANY_PREFIX,
              resourceUUID: partnerCompanyUUID,
            }),
          );
        }),
      );
    }
    if (files && files.attachments && files.attachments.length) {
      uploadAttachmentsResults = await Promise.all(
        files.attachments.map((attachment) =>
          this.multerService.uploadExtensionNotLimitedWithOriginalNamePrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: attachment,
              prefix: PARTNER_COMPANY_PREFIX,
              resourceUUID: partnerCompanyUUID,
            }),
          ),
        ),
      );
    }
    const permissionProfile =
      await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
        new FindPartnerCompanyPermissionProfileDto({
          userUUID: requester.uuid,
          partnerCompanyUUID,
        }),
      );

    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [tongPlace, tongPlaceEntity, approvalLine, partnerCompany] =
          await Promise.all([
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),

            this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
              findTongPlaceDto.tongPlaceUUID,
              {},
              queryRunner,
            ),
            this.approvalLinesService.findOneApprovalLineWithUserRelation(
              findApprovalLineDto,
              queryRunner,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
          ]);
        paramsDto.partnerCompany = partnerCompany;
        paramsDto.tongPlace = tongPlace;
        paramsDto.approvalLine = approvalLine;
        if (uploadResults)
          paramsDto.files = uploadResults.map(
            (result) => new CreateDefaultFileDto(result),
          );
        if (uploadAttachmentsResults)
          paramsDto.attachments = uploadAttachmentsResults.map(
            (result) => new CreateDefaultFileDto(result),
          );
        if (body.notes) {
          paramsDto.notes = body.notes.map(
            (note) => new CreateNoteItemMongoDto(note),
          );
        }
        paramsDto.authorName = permissionProfile.name;
        paramsDto.meetingPlaceName = body.meetingPlaceName;
        paramsDto.description = body.description;
        paramsDto.jobTitle =
          generateJobTitleStringWithPermissionProfile(permissionProfile);
        paramsDto.meetingDay = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          isDateString(body.meetingDay)
            ? new Date(body.meetingDay)
            : body.meetingDay,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        const riskAssessmentMeetingRecordDocument =
          await this.documentsService.createRiskAssessmentMeetingRecordDocument(
            paramsDto,
            queryRunner,
            session,
          );
        await this.checkDocumentsService.createRiskAssessmentConfirmAndUnConfirmList(
          new CreateRiskAssessmentConfirmListDto({
            checkWorkingDate: riskAssessmentMeetingRecordDocument.meetingDay,
            document: riskAssessmentMeetingRecordDocument._id.toHexString(),
          }),
          tongPlaceEntity,
          session,
        );
        return {
          riskAssessmentMeetingRecordDocument:
            riskAssessmentMeetingRecordDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    await this.documentsFCMService.notifyDocumentToApprovers(
      new NotifyDocumentToApproversDTO({
        resourceType:
          RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
        document: result.riskAssessmentMeetingRecordDocument,
        findApprovalLineDto,
        fcmService: this.fcmService,
        approvalLinesService: this.approvalLinesService,
        configService: this.configService,
      }),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 차량 운행 작업계획서 수정 API.`,
    description: `협력사 차량 운행 작업계획서 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 차량 운행 작업계획서.`,
    type: CreateWorkPlanDocumentSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_OPERATOR_CERTIFICATE_OF_COMPLETION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_FLAGGER_CERTIFICATION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_FLAGGER_CERTIFICATE_OF_COMPLETION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_PRELIMINARY_RESEARCH_FILES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_MACHINE_EQUIPMENT_SPECIFICATION_FILES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_OPERATING_PATH_AND_METHOD_FILES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: ADDITIONAL_ATTACHMENTS,
        maxCount: DOCUMENT_ATTACHMENT_MAX_LENGTH,
      },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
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
    `:partnerCompanyUUID/work-plan-documents/vehicle-operation/:workPlanDocumentId`,
  )
  async updatePartnerCompanyWorkPlanForVehicleOperationDocument(
    @Param()
    params: UpdatePartnerCompanyWorkPlanDocumentParamsDto,
    @Body()
    body: UpdateWorkPlanForVehicleDocumentBodyDto,
    @UploadedFiles()
    files: {
      operator_certification_images?: Express.Multer.File[];
      operator_certificate_of_completion_images?: Express.Multer.File[];
      flagger_certification_images?: Express.Multer.File[];
      flagger_certificate_of_completion_images?: Express.Multer.File[];
      preliminary_research_files?: Express.Multer.File[];
      machine_equipment_specification_files?: Express.Multer.File[];
      operating_path_and_method_files?: Express.Multer.File[];
      additionalAttachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { partnerCompanyUUID } = params;
    const { approveLineUUID, tongPlaceUUID } = body;
    const findApprovalLineDto = new FindApprovalLineDto();
    const paramsDto = new CreateWorkPlanForVehicleOperationDocumentDto();
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const document =
      await this.documentsService.findOneWorkPlanForVehicleOperationsDocument({
        _id: body._id,
      });
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found by document id`,
      });
    validateFileCountsAndSizesWithDocument(
      files,
      { document, documentTargetFileField: ATTACHMENTS },
      ADDITIONAL_ATTACHMENTS,
      'WorkPlanForVehicleOperationsDocument',
      DOCUMENT_ATTACHMENT_MAX_LENGTH,
      ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
      'all',
    );
    const uploadFileMap = new Map<string, { url: string; name: string }[]>();
    const uploadResult =
      await this.multerService.uploadFilesInCreateWorkPlanDocument(
        TONG_PLACE_PREFIX,
        tongPlaceUUID,
        [],
        false,
        files,
      );
    uploadResult.forEach(({ url, key, name }) => {
      if (uploadFileMap.has(key)) {
        const existUploadFiles = uploadFileMap.get(key);
        existUploadFiles.push({ url, name });
        uploadFileMap.set(key, existUploadFiles);
        return;
      }
      uploadFileMap.set(key, [{ url, name }]);
    });
    if (
      files &&
      files.additionalAttachments &&
      files.additionalAttachments.length
    ) {
      const attachments = await Promise.all(
        files.additionalAttachments.map((attachment) =>
          this.multerService.uploadExtensionNotLimitedWithOriginalNamePrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: attachment,
              prefix: TONG_PLACE_PREFIX,
              resourceUUID: tongPlaceUUID,
            }),
          ),
        ),
      );
      const attachmentDtoList = plainToInstance(
        CreateDefaultFileDto,
        attachments,
      );
      if (isArray(paramsDto.attachments)) {
        paramsDto.attachments.push(...attachmentDtoList);
      } else {
        paramsDto.attachments = attachmentDtoList;
      }
    }

    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [approvalLine, tongPlaceEntity] = await Promise.all([
          this.approvalLinesService.findOneApprovalLineWithUserRelation(
            findApprovalLineDto,
            queryRunner,
          ),
          this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            tongPlaceUUID,
            {},
            queryRunner,
          ),
        ]);
        paramsDto._id = body._id;
        paramsDto.approvalLine = approvalLine;
        paramsDto.authorName = body.authorName;
        paramsDto.jobTitle = body.jobTitle;
        paramsDto.workingPlace = body.workingPlace;
        paramsDto.workingCategory = body.workingCategory;
        paramsDto.workingName = body.workingName;
        paramsDto.workerCount = body.workerCount;
        paramsDto.operators = body.operators;
        paramsDto.flaggers = body.flaggers;
        paramsDto.preliminaryResearch = body.preliminaryResearch;
        paramsDto.machineEquipmentSpecifications =
          body.machineEquipmentSpecifications;
        paramsDto.workplaceSafetyCheckList = body.workplaceSafetyCheckList;
        paramsDto.operatingPathAndMethod = body.operatingPathAndMethod;
        // paramsDto.startedAt = isDateString(body.startDate)
        //   ? new Date(body.startDate)
        //   : body.startDate;
        // paramsDto.endedAt = isDateString(body.endDate)
        //   ? new Date(body.endDate)
        //   : body.endDate;
        paramsDto.startedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          isDateString(body.startDate)
            ? new Date(body.startDate)
            : body.startDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        paramsDto.endedAt = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlaceEntity,
          isDateString(body.endDate) ? new Date(body.endDate) : body.endDate,
          body.timeZone ? body.timeZone : tongPlaceEntity.timeZoneLocale,
        );
        const workPlanDocument =
          await this.documentsService.updateWorkPlanForVehicleOperationsDocument(
            paramsDto,
            uploadFileMap,
            queryRunner,
            session,
          );
        return { workPlanDocument: workPlanDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 위험성 평가 회의록 수정 API.`,
    description: `협력사 위험성 평가 회의록 수정 API. 협력사 ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 위험성 평가 회의록.`,
    type: CreateRiskAssessmentMeetingRecordDocumentSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: ADD_FILE_KEY_FILES,
        maxCount: RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH,
      },
      { name: ADDITIONAL_ATTACHMENTS, maxCount: 5 },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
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
    `:partnerCompanyUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId`,
  )
  async updatePartnerCompanyRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdatePartnerCompanyRiskAssessmentRecordMeetingDocumentParamsDto,
    @Body()
    body: UpdateRiskAssessmentRecordMeetingDocumentBodyDto,
    @UploadedFiles()
    files: {
      add_files?: Express.Multer.File[];
      additionalAttachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const bucket = this.configService.get('S3BUCKET_PRIVATE');
    const { partnerCompanyUUID } = params;
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
    body._id = params.riskAssessmentRecordMeetingDocumentId;
    const document =
      await this.documentsService.findOneRiskAssessmentMeetingRecordDocument(
        params.riskAssessmentRecordMeetingDocumentId,
      );
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document.`,
      });
    validateFileCountsAndSizesWithDocument(
      files,
      { document, documentTargetFileField: ATTACHMENTS },
      ADDITIONAL_ATTACHMENTS,
      'RiskAssessmentMeetingRecordDocument',
      DOCUMENT_ATTACHMENT_MAX_LENGTH,
      ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
      'all',
    );
    let uploadResults: Array<DefaultFilePropsType>;
    let uploadAttachmentsResults: Array<DefaultFilePropsType>;
    if (files && files.add_files && files.add_files.length) {
      uploadResults = await Promise.all(
        files.add_files.map((file) => {
          return this.multerService.uploadPrivateFileReturnDefaultFilePropsType(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: partnerCompanyUUID,
            }),
          );
        }),
      );
    }
    if (
      files &&
      files.additionalAttachments &&
      files.additionalAttachments.length
    ) {
      uploadAttachmentsResults = await Promise.all(
        files.additionalAttachments.map((attachment) =>
          this.multerService.uploadExtensionNotLimitedWithOriginalNamePrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: attachment,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.partnerCompanyUUID,
            }),
          ),
        ),
      );
    }
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (uploadResults) {
          const addFilesDocumentDtoList = uploadResults.map(
            (result) => new CreateDefaultFileDto(result),
          );
          addFilesDocumentDtoList.forEach((dto) => {
            if (!isArray(body.files)) {
              body.files = [dto];
              return;
            }
            body.files.push(dto);
          });
        }
        if (uploadAttachmentsResults) {
          const addAttachmentsDtoList = uploadAttachmentsResults.map(
            (result) => new CreateDefaultFileDto(result),
          );
          addAttachmentsDtoList.forEach((dto) => {
            if (!isArray(body.attachments)) {
              body.attachments = [dto];
              return;
            }
            body.attachments.push(dto);
          });
        }
        const {
          riskAssessmentMeetingRecordDocument,
          removeFiles,
          removeAttachments,
        } =
          await this.documentsService.updateRiskAssessmentMeetingRecordDocument(
            body,
            queryRunner,
            session,
          );
        const removedFileAndAttachment = removeFiles.concat(removeAttachments);
        if (removedFileAndAttachment && removedFileAndAttachment.length)
          await this.multerService.deletePrivateFile(
            new DeleteMultipleFileParamsDto({
              bucket,
              fileURLList: removedFileAndAttachment.map(
                (removeFile) => removeFile.url,
              ),
            }),
          );
        return {
          riskAssessmentMeetingRecordDocument:
            riskAssessmentMeetingRecordDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 위험성평가 회의록 문서에 파일 추가 API.`,
    description: `협력사 위험성평가 회의록 문서에 파일 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 위험성평가 회의록 문서.`,
    type: CreateRiskAssessmentMeetingRecordDocumentSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_FILES,
        maxCount: RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH,
      },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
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
    `:partnerCompanyUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/files`,
  )
  async addPartnerCompanyImageToRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdatePartnerCompanyRiskAssessmentRecordMeetingDocumentParamsDto,
    @Body()
    _body: AddFileToRiskAssessmentRecordMeetingDocumentBodyDto,
    @UploadedFiles()
    files: {
      files?: Express.Multer.File[];
    },
  ) {
    const paramsDto = new AddFileToRiskAssessmentRecordMeetingDocumentDto();
    if (files && files.files && files.files.length) {
      paramsDto.filePropsType =
        await this.multerService.uploadPrivateFileReturnDefaultFilePropsType(
          new UploadSingleFileParamsDto({
            bucket: this.configService.get('S3BUCKET_PRIVATE'),
            file: files.files[0],
            prefix: PARTNER_COMPANY_PREFIX,
            resourceUUID: params.partnerCompanyUUID,
          }),
        );
    }
    paramsDto.riskAssessmentRecordMeetingDocumentId =
      params.riskAssessmentRecordMeetingDocumentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const riskAssessmentMeetingRecordDocument =
          await this.documentsService.addFilesToRiskAssessmentRecordMeetingDocument(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          riskAssessmentMeetingRecordDocument:
            riskAssessmentMeetingRecordDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `협력사 위험성평가 회의록 문서에 첨부파일(attachments) 추가 API.`,
    description: `협력사 위험성평가 회의록 문서에 첨부파일(attachments) 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 위험성평가 회의록 문서.`,
    type: CreateRiskAssessmentMeetingRecordDocumentSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: ATTACHMENTS,
        maxCount: DOCUMENT_ATTACHMENT_MAX_LENGTH,
      },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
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
    `:partnerCompanyUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/attachments`,
  )
  async addPartnerCompanyAttachmentToRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdatePartnerCompanyRiskAssessmentRecordMeetingDocumentParamsDto,
    @Body()
    _body: AddAttachmentToRiskAssessmentRecordMeetingDocumentBodyDto,
    @UploadedFiles()
    files: {
      attachments?: Express.Multer.File[];
    },
  ) {
    const paramsDto = new AddFileToRiskAssessmentRecordMeetingDocumentDto();
    const document =
      await this.documentsService.findOneRiskAssessmentMeetingRecordDocument(
        params.riskAssessmentRecordMeetingDocumentId,
      );
    if (!document)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found document.`,
      });
    validateFileCountsAndSizesWithDocument(
      files,
      { document, documentTargetFileField: ATTACHMENTS },
      ATTACHMENTS,
      ATTACHMENTS,
      DOCUMENT_ATTACHMENT_MAX_LENGTH,
      ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
      'all',
    );
    if (files && files.attachments && files.attachments.length) {
      paramsDto.filePropsType =
        await this.multerService.uploadExtensionNotLimitedWithOriginalNamePrivateFile(
          new UploadSingleFileParamsDto({
            bucket: this.configService.get('S3BUCKET_PRIVATE'),
            file: files.attachments[0],
            prefix: PARTNER_COMPANY_PREFIX,
            resourceUUID: params.partnerCompanyUUID,
          }),
        );
    }
    paramsDto.riskAssessmentRecordMeetingDocumentId =
      params.riskAssessmentRecordMeetingDocumentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const riskAssessmentMeetingRecordDocument =
          await this.documentsService.addAttachmentToRiskAssessmentRecordMeetingDocument(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          riskAssessmentMeetingRecordDocument:
            riskAssessmentMeetingRecordDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 위험성평가 회의록 문서에 파일 제거 API.`,
    description: `협력사 위험성평가 회의록 문서에 파일 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `제거 성공. 제거된 위험성평가 회의록 문서.`,
    type: CreateRiskAssessmentMeetingRecordDocumentSuccessResponse,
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
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/files`,
  )
  async removePartnerCompanyImageFromRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdatePartnerCompanyRiskAssessmentRecordMeetingDocumentParamsDto,
    @Query()
    query: RemoveRiskAssessmentRecordMeetingDocumentFileQueryDto,
  ) {
    const paramsDto = new RemoveRiskAssessmentRecordMeetingDocumentFileDto();
    paramsDto.riskAssessmentRecordMeetingDocumentId =
      params.riskAssessmentRecordMeetingDocumentId;
    paramsDto.fileId = query.fileId;
    paramsDto.url = query.url;
    const deleteFileParam = new DeleteSingleFileParamsDto();
    deleteFileParam.bucket = this.configService.get('S3BUCKET_PRIVATE');
    deleteFileParam.fileURL = paramsDto.url;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [riskAssessmentMeetingRecordDocument] = await Promise.all([
          this.documentsService.removeRiskAssessmentRecordMeetingDocumentFile(
            paramsDto,
            queryRunner,
            session,
          ),
          this.multerService.deletePrivateFile(deleteFileParam),
        ]);
        return {
          riskAssessmentMeetingRecordDocument:
            riskAssessmentMeetingRecordDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 위험성평가 회의록 문서에 첨부파일(attachments) 제거 API.`,
    description: `협력사 위험성평가 회의록 문서에 첨부파일(attachments) 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `제거 성공. 제거된 위험성평가 회의록 문서.`,
    type: CreateRiskAssessmentMeetingRecordDocumentSuccessResponse,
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
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/attachments`,
  )
  async removePartnerCompanyAttachmentFromRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdatePartnerCompanyRiskAssessmentRecordMeetingDocumentParamsDto,
    @Query()
    query: RemoveRiskAssessmentRecordMeetingDocumentAttachmentQueryDto,
  ) {
    const paramsDto = new RemoveRiskAssessmentRecordMeetingDocumentFileDto();
    paramsDto.riskAssessmentRecordMeetingDocumentId =
      params.riskAssessmentRecordMeetingDocumentId;
    paramsDto.fileId = query.fileId;
    paramsDto.url = query.url;
    const deleteFileParam = new DeleteSingleFileParamsDto();
    deleteFileParam.bucket = this.configService.get('S3BUCKET_PRIVATE');
    deleteFileParam.fileURL = paramsDto.url;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [riskAssessmentMeetingRecordDocument] = await Promise.all([
          this.documentsService.removeRiskAssessmentRecordMeetingDocumentAttachment(
            paramsDto,
            queryRunner,
            session,
          ),
          this.multerService.deletePrivateFile(deleteFileParam),
        ]);
        return {
          riskAssessmentMeetingRecordDocument:
            riskAssessmentMeetingRecordDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 위험성평가 회의록 문서에 비고 추가 API.`,
    description: `협력사 위험성평가 회의록 문서에 비고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 위험성평가 회의록 문서.`,
    type: CreateRiskAssessmentMeetingRecordDocumentSuccessResponse,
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
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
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
    `:partnerCompanyUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/notes`,
  )
  async addPartnerCompanyNoteToRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdatePartnerCompanyRiskAssessmentRecordMeetingDocumentParamsDto,
    @Body()
    _body: AddNoteToRiskAssessmentRecordMeetingDocumentBodyDto,
    @Req() req: Request,
  ) {
    const paramsDto = new AddNoteToRiskAssessmentRecordMeetingDocumentDto();
    paramsDto.riskAssessmentRecordMeetingDocumentId =
      params.riskAssessmentRecordMeetingDocumentId;
    paramsDto.note = _body.note;
    paramsDto.note.authorUUID = req.decodedToken.user.user.uuid;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const riskAssessmentMeetingRecordDocument =
          await this.documentsService.addNoteToRiskAssessmentRecordMeetingDocument(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          riskAssessmentMeetingRecordDocument:
            riskAssessmentMeetingRecordDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `협력사 위험성평가 회의록 문서에 비고 제거 API.`,
    description: `협력사 위험성평가 회의록 문서에 비고 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `제거 성공. 제거된 위험성평가 회의록 문서.`,
    type: CreateRiskAssessmentMeetingRecordDocumentSuccessResponse,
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
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/notes`,
  )
  async removePartnerCompanyNoteFromRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdatePartnerCompanyRiskAssessmentRecordMeetingDocumentParamsDto,
    @Query()
    query: RemoveNoteToRiskAssessmentRecordMeetingDocumentQueryDto,
  ) {
    const paramsDto = new RemoveNoteToRiskAssessmentRecordMeetingDocumentDto();
    paramsDto.riskAssessmentRecordMeetingDocumentId =
      params.riskAssessmentRecordMeetingDocumentId;
    paramsDto.noteId = query.noteId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const riskAssessmentMeetingRecordDocument =
          await this.documentsService.removeRiskAssessmentRecordMeetingDocumentNote(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          riskAssessmentMeetingRecordDocument:
            riskAssessmentMeetingRecordDocument.toJSON(),
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 차량 운행 작업계획서 운전수, 신호수 확정 여부 토글 API.`,
    description: `협력사 차량 운행 작업계획서 운전수, 신호수 확정 여부 토글 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 차량 운행 작업계획서.`,
    type: CreateWorkPlanDocumentSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      {
        name: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_OPERATOR_CERTIFICATE_OF_COMPLETION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_FLAGGER_CERTIFICATION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_FLAGGER_CERTIFICATE_OF_COMPLETION_IMAGES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_PRELIMINARY_RESEARCH_FILES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_MACHINE_EQUIPMENT_SPECIFICATION_FILES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
      {
        name: FILE_KEY_OPERATING_PATH_AND_METHOD_FILES,
        maxCount: WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
      },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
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
    `:partnerCompanyUUID/work-plan-documents/vehicle-operation/:workPlanDocumentId/work-plan-actors`,
  )
  async updateWorkPlanActorSettled(
    @Param()
    params: UpdatePartnerCompanyWorkPlanDocumentParamsDto,
    @Body()
    body: UpdateWorkPlanActorSettledBodyDto,
  ) {
    const { workPlanDocumentId } = params;
    const { _id, isSettled, target } = body;
    const paramsDto = new UpdateWorkPlanActorSettledDto();
    paramsDto.workPlanDocumentId = workPlanDocumentId;
    paramsDto._id = _id;
    paramsDto.isSettled = isSettled;
    paramsDto.target = target;
    return await executeOperationWithTransaction(async (session) => {
      const workPlanDocument =
        await this.documentsService.setSettledPropertyToWorkPlanActorDocument(
          paramsDto,
          session,
        );
      return { workPlanDocument: workPlanDocument.toJSON() };
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 TBM 문서에 이미지 추가 API.`,
    description: `협력사 TBM 문서에 이미지 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 TBM 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateTBMDefaultDocumentSuccessResponse'),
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
    name: `partnerCompanyUUID`,
    description: `TBM 문서에 이미지 추가 협력사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `이미지 추가될 TBM 문서 _id(ObjectId)`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([{ name: FILE_KEY_TBM_IMAGES, maxCount: 1 }]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(`:partnerCompanyUUID/tbm-assessments/:documentId/tbm-images`)
  async addPartnerCompanyImageToTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddPartnerCompanyTBMImageParamsDto,
    @Body()
    _body: AddTBMImageBodyDto,
    @UploadedFiles()
    files: {
      tbm_images?: Express.Multer.File[];
    },
  ) {
    const paramsDto = new AddTBMImageDto();
    if (files && files.tbm_images && files.tbm_images.length) {
      paramsDto.tbmImage = await this.multerService.uploadPrivateFile(
        new UploadSingleFileParamsDto({
          bucket: this.configService.get('S3BUCKET_PRIVATE'),
          file: files.tbm_images[0],
          prefix: PARTNER_COMPANY_PREFIX,
          resourceUUID: params.partnerCompanyUUID,
        }),
      );
    }
    paramsDto.documentId = params.documentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tbmDocument = await this.documentsService.addTBMImage(
          paramsDto,
          queryRunner,
          session,
        );
        return { tbmDocument: tbmDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 TBM 문서에 이미지 제거 API.`,
    description: `협력사 TBM 문서에 이미지 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `제거 성공. 제거된 TBM 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateTBMDefaultDocumentSuccessResponse'),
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
    name: `partnerCompanyUUID`,
    description: `TBM 문서에 이미지 제거 협력사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `이미지 제거될 TBM 문서 _id(ObjectId)`,
  })
  @ApiQuery({
    name: 'query',
    type: () => DeleteTBMImageQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(`:partnerCompanyUUID/tbm-assessments/:documentId/tbm-images`)
  async removePartnerCompanyImageFromTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyTBMImageParamsDto,
    @RequestQuery()
    query: DeleteTBMImageQueryDto,
  ) {
    const paramsDto = new AddTBMImageDto();
    paramsDto.documentId = params.documentId;
    paramsDto.tbmImage = query.tbmImage;
    const deleteFileParam = new DeleteSingleFileParamsDto();
    deleteFileParam.bucket = this.configService.get('S3BUCKET_PRIVATE');
    deleteFileParam.fileURL = paramsDto.tbmImage;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [tbmDocument] = await Promise.all([
          this.documentsService.removeTBMImage(paramsDto, queryRunner, session),
          this.multerService.deletePrivateFile(deleteFileParam),
        ]);
        return { tbmDocument: tbmDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 TBM 문서 수정(작업일,위험요인,개선대책,작업내용) API.`,
    description: `협력사 TBM 문서 수정(작업일,위험요인,개선대책,작업내용) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    당일 수정 허용되어있고 당일 수정인 경우 날짜 수정은 안됨.(파라미터로 보내도 무시함. 날짜 파라미터만 무시하고 나머지는 업데이트됨.).${lineBreakFromMD}
    날짜가 지난 TBM 은 이미 사용됨 에러 발생.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 TBM 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateTBMDefaultDocumentSuccessResponse'),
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
    name: `partnerCompanyUUID`,
    description: `TBM 문서 수정할 협력사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `수정될 TBM 문서 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(`:partnerCompanyUUID/tbm-assessments/:documentId`)
  async updatePartnerCompanyTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdatePartnerCompanyTBMDocumentParamsDto,
    @Body()
    body: UpdateTBMDocumentBodyDto,
  ) {
    const paramsDto = new UpdateTBMDocumentDto();
    paramsDto.documentId = params.documentId;
    paramsDto.workingDay = body.workingDay;
    paramsDto.taskDescription = body.taskDescription;
    paramsDto.safetyMeasure = body.safetyMeasure;
    paramsDto.riskFactor = body.riskFactor;
    paramsDto.etcDescription = body.etcDescription;
    const { tbmDocument } = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const existTBMDocument = await this.documentsService.findOneTBMDocument(
          params.documentId,
          session,
        );
        const tongPlaceEntity =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            existTBMDocument.tongPlace.uuid,
            {},
            queryRunner,
          );
        const tbmDocument = await this.documentsService.modifyTBMDocument(
          paramsDto,
          tongPlaceEntity,
          session,
        );
        return { tbmDocument: tbmDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
    return { tbmDocument };
  }

  @ApiOperation({
    summary: `협력사 작업 공종(대분류) 검색 API.`,
    description: `협력사 작업 공종(대분류) 검색 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.${lineBreakFromMD}
    단 Query 파라미터에 contractorUUID 세팅 시에는 시공사의 작업 공종 검색.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 시공사 혹은 협력사 대분류 리스트.`,
    type: SearchRiskMajorCategorySuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `작업 공종 검색할 협력사의 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `작업 공종 검색할 현장 uuid`,
  })
  @ApiQuery({
    type: () => GetRiskCategoryQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Get(':partnerCompanyUUID/tong-places/:tongPlaceUUID/risk-categories/major')
  async searchPartnerCompanyMajorRiskCategories(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchPartnerCompanyCategoryTypeParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetRiskCategoryQueryDto,
  ) {
    return await this.riskCategoriesService.searchPartnerCompanyMajorCategories(
      params,
      query,
    );
  }

  @ApiOperation({
    summary: `협력사 작업 공종(위험요인) 검색 API.`,
    description: `협력사 작업 공종(위험요인) 검색 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.${lineBreakFromMD}
    단 Query 파라미터에 contractorUUID 세팅 시에는 시공사의 작업 공종 검색.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 검색된 위험요인,개선대책리스트`,
    type: SearchRiskFactorCategorySuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `작업 공종 검색할 협력사의 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `작업 공종 검색할 현장 uuid`,
  })
  @ApiQuery({
    type: () => GetRiskCategoryQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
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
    ':partnerCompanyUUID/tong-places/:tongPlaceUUID/risk-categories/risk-factor',
  )
  async searchPartnerCompanyRiskFactorCategories(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchPartnerCompanyCategoryTypeParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetRiskCategoryQueryDto,
  ) {
    return await this.riskCategoriesService.searchPartnerCompanyRiskFactorCategories(
      params,
      query,
    );
  }

  @ApiOperation({
    summary: `협력사 문서 서명 API.`,
    description: `협력사 문서 서명 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `서명 여부.(토글)`,
    type: ApprovalItemDocumentBaseResponse,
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
    name: `documentId`,
    description: `서명 상태 토글 시킬 approval Item 이 포함되어 있는 문서의 ObjectId(_id)`,
  })
  @ApiParam({
    name: `partnerCompanyUUID`,
    description: `협력사 UUID`,
  })
  @ApiParam({
    name: `approvalItemId`,
    description: `서명 상태 토글 시킬 approval Item 의 ObjectId(_id)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER'],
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
    '/document/:documentId/partner-companies/:partnerCompanyUUID/approval-lines/approval-items/:approvalItemId',
  )
  async toggleApproveStateInDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdatePartnerCompanyApprovalItemParamsDto,
    @Req() req: Request,
  ) {
    const requesterProfileUUID = req.decodedToken.user.user.profile.uuid;
    const paramsDto = new UpdatePartnerCompanyApprovalItemDto();
    paramsDto.documentId = params.documentId;
    paramsDto.approvalItemId = params.approvalItemId;
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.profileUUID = requesterProfileUUID;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.toggleApproveState(paramsDto, session);
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 검토사항 추가 API.`,
    description: `협력사 위험성평가 검토사항 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
    name: `partnerCompanyUUID`,
    description: `검토사항 추가될 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `리뷰가 추가될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/risk-assessments/:riskAssessmentId/review-items`)
  async addPartnerCompanyReviewItem(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreatePartnerCompanyReviewItemParamsDto,
    @Body()
    body: CreateReviewItemBodyDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new CreateReviewItemDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.name = requester.profile.name;
    paramsDto.uuid = requester.uuid;
    paramsDto.text = body.text;
    paramsDto.constructionTypeId = body.constructionTypeId;
    paramsDto.majorCategoryId = body.majorCategoryId;
    paramsDto.subCategoryId = body.subCategoryId;
    findPartnerCompanyDto.partnerCompanyUUID = params.partnerCompanyUUID;
    let permissionProfile: HongTongPermissionProfileEntity;
    if (body.contractorUUID) {
      permissionProfile =
        await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
          new FindContractorPermissionProfileDto({
            userUUID: requester.uuid,
            contractorUUID: body.contractorUUID,
          }),
        );

      paramsDto.profileType = ContractorPermissionProfile.name;
    } else {
      permissionProfile =
        await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
          new FindPartnerCompanyPermissionProfileDto({
            userUUID: requester.uuid,
            partnerCompanyUUID: params.partnerCompanyUUID,
          }),
        );
      paramsDto.profileType = PartnerCompanyPermissionProfile.name;
    }
    if (!permissionProfile)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not permitted`,
      });
    paramsDto.permissionProfileUUID = permissionProfile.uuid;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    return await executeOperationWithTransaction(async (session) => {
      const partnerCompany =
        await this.partnerCompaniesService.findOnePartnerCompanyInMongo(
          findPartnerCompanyDto,
          session,
        );
      if (permissionProfile instanceof ContractorPermissionProfile) {
        paramsDto.affiliatedCompany = (
          permissionProfile.contractor as Contractor
        ).name;
        return await this.documentsService.addReviewItem(paramsDto, session);
      }
      paramsDto.affiliatedCompany = partnerCompany.name;
      return await this.documentsService.addReviewItem(paramsDto, session);
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 검토사항 삭제 API.`,
    description: `협력사 위험성평가 검토사항 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
  @ApiQuery({
    type: () => DeleteReviewItemQueryDto,
  })
  @ApiParam({
    name: `partnerCompanyUUID`,
    description: `리뷰가 삭제될 문서의 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `리뷰가 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(`:partnerCompanyUUID/risk-assessments/:riskAssessmentId/review-items`)
  async deletePartnerCompanyReviewItem(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteReviewItemFromPartnerCompanyDocumentParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: DeleteReviewItemQueryDto,
  ) {
    const paramsDto = new DeleteReviewItemFromPartnerCompanyDocumentDto({
      partnerCompanyUUID: params.partnerCompanyUUID,
      riskAssessmentId: params.riskAssessmentId,
      majorCategoryId: query.majorCategoryId,
      subCategoryId: query.subCategoryId,
      reviewId: query.reviewId,
    });
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.deleteReviewItem(paramsDto, session);
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 순회점검사항 추가 API.`,
    description: `협력사 위험성평가 순회점검사항 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
    name: `partnerCompanyUUID`,
    description: `검토사항 추가될 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `리뷰가 추가될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/optional-information/circuit-acceptable-points`,
  )
  async addPartnerCompanyCircuitAcceptablePoint(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddPartnerCompanyCircuitAcceptablePointItemParamsDto,
    @Body()
    body: AddCircuitAcceptablePointItemBodyDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new AddCircuitAcceptablePointItemDto();
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.text = body.text;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.addCircuitAcceptablePoint(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 순회점검사항 삭제 API.`,
    description: `협력사 위험성평가 순회점검사항 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
  @ApiQuery({
    type: () => DeleteCircuitAcceptablePointItemQueryDto,
  })
  @ApiParam({
    name: `partnerCompanyUUID`,
    description: `순회점검사항 삭제될 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `순회점검사항 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/optional-information/circuit-acceptable-points`,
  )
  async deletePartnerCompanyCircuitAcceptablePoint(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyCircuitAcceptablePointItemParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: DeleteCircuitAcceptablePointItemQueryDto,
  ) {
    const paramsDto = new DeleteCircuitAcceptablePointItemDto();
    paramsDto.circuitAcceptablePointId = query.circuitAcceptablePointId;
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.deleteCircuitAcceptablePoint(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 아차사고 추가 API.`,
    description: `협력사 위험성평가 아차사고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
    name: `partnerCompanyUUID`,
    description: `아차사고 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `아차사고 추가될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/optional-information/a-cha-accidents`,
  )
  async addPartnerCompanyAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddPartnerCompanyAChaAccidentItemParamsDto,
    @Body()
    body: AddAChaAccidentItemBodyDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new AddAChaAccidentItemDto();
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.text = body.text;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.addAChaAccident(paramsDto, session);
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 아차사고 삭제 API.`,
    description: `협력사 아차사고 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
  @ApiQuery({
    type: () => DeleteAChaAccidentItemQueryDto,
  })
  @ApiParam({
    name: `partnerCompanyUUID`,
    description: `아차사고 삭제될 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `아차사고 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/optional-information/a-cha-accidents`,
  )
  async deletePartnerCompanyAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyAChaAccidentItemParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: DeleteAChaAccidentItemQueryDto,
  ) {
    const paramsDto = new DeleteAChaAccidentItemDto();
    paramsDto.aChaAccidentId = query.aChaAccidentId;
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.deleteAChaAccident(paramsDto, session);
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 추가위험요인 추가 API.`,
    description: `협력사 위험성평가 추가위험요인 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
    name: `partnerCompanyUUID`,
    description: `추가위험요인 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `추가위험요인 추가될 문서의 _id(ObjectId)`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_ADDITIONAL_ACCIDENT_IMAGES, maxCount: 1 },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/additional-accidents`,
  )
  async addPartnerCompanyAdditionalAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddPartnerCompanyAdditionalRiskFactorItemParamsDto,
    @Body()
    body: AddAdditionalRiskFactorBodyDto,
    @UploadedFiles()
    files: {
      additional_accident_images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    findPartnerCompanyDto.partnerCompanyUUID = params.partnerCompanyUUID;
    const paramsDto = new AddAdditionalRiskFactorDto();
    if (
      files.additional_accident_images &&
      files.additional_accident_images.length
    ) {
      const additionalAccidentImgUploadParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.additional_accident_images[0],
        prefix: PARTNER_COMPANY_PREFIX,
        resourceUUID: params.partnerCompanyUUID,
      });
      const additionalAccidentImageUrl =
        await this.multerService.uploadPrivateFile(
          additionalAccidentImgUploadParam,
        );
      paramsDto.imgURL = additionalAccidentImageUrl;
    }
    let permissionProfile: HongTongPermissionProfileEntity;
    if (body.contractorUUID) {
      permissionProfile =
        await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
          new FindContractorPermissionProfileDto({
            userUUID: requester.uuid,
            contractorUUID: body.contractorUUID,
          }),
        );

      paramsDto.profileType = ContractorPermissionProfile.name;
    } else {
      permissionProfile =
        await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
          new FindPartnerCompanyPermissionProfileDto({
            userUUID: requester.uuid,
            partnerCompanyUUID: params.partnerCompanyUUID,
          }),
        );
      paramsDto.profileType = PartnerCompanyPermissionProfile.name;
    }
    if (!permissionProfile)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not permitted`,
      });
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.permissionProfileUUID = permissionProfile.uuid;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.text = body.text;
    paramsDto.name = permissionProfile.name;
    return await executeOperationWithTransaction(async (session) => {
      const partnerCompany =
        await this.partnerCompaniesService.findOnePartnerCompanyInMongo(
          findPartnerCompanyDto,
          session,
        );
      if (permissionProfile instanceof ContractorPermissionProfile) {
        paramsDto.affiliatedCompany = (
          permissionProfile.contractor as Contractor
        ).name;
        return await this.documentsService.addAdditionalRiskFactor(
          paramsDto,
          session,
        );
      }
      paramsDto.affiliatedCompany = partnerCompany.name;
      return await this.documentsService.addAdditionalRiskFactor(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 추가위험요인 삭제 API.`,
    description: `협력사 위험성평가 추가위험요인 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
  @ApiQuery({
    type: () => DeleteAdditionalRiskFactorQueryDto,
  })
  @ApiParam({
    name: `partnerCompanyUUID`,
    description: `추가위험요인 삭제될 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `추가위험요인 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/additional-risk-factors`,
  )
  async deletePartnerCompanyAdditionalRiskFactor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyAdditionalRiskFactorItemParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: DeleteAdditionalRiskFactorQueryDto,
  ) {
    const paramsDto = new DeleteAdditionalRiskFactorItemDto();
    paramsDto.additionalRiskFactorId = query.additionalRiskFactorId;
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.deleteAdditionalRiskFactor(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 추가위험요인 수정(이미지,텍스트) API.`,
    description: `협력사 위험성평가 추가위험요인 수정(이미지,텍스트) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
    name: `partnerCompanyUUID`,
    description: `추가위험요인 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `추가위험요인 수정될 문서의 _id(ObjectId)`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_ADDITIONAL_ACCIDENT_IMAGES, maxCount: 1 },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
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
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/additional-accidents`,
  )
  async modifyPartnerCompanyAdditionalAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ModifyPartnerCompanyAdditionalRiskFactorItemParamsDto,
    @Body()
    body: ModifyAdditionalRiskFactorBodyDto,
    @UploadedFiles()
    files: {
      additional_accident_images?: Express.Multer.File[];
    },
  ) {
    const paramsDto = new ModifyAdditionalRiskFactorItemDto();
    if (
      files.additional_accident_images &&
      files.additional_accident_images.length
    ) {
      const additionalAccidentImgUploadParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.additional_accident_images[0],
        prefix: PARTNER_COMPANY_PREFIX,
        resourceUUID: params.partnerCompanyUUID,
      });
      const additionalAccidentImageUrl =
        await this.multerService.uploadPrivateFile(
          additionalAccidentImgUploadParam,
        );
      paramsDto.imgURL = additionalAccidentImageUrl;
    }
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.additionalRiskFactorId = body.additionalRiskFactorId;
    if (body.text) paramsDto.text = body.text;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.modifyAdditionalRiskFactor(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 조치결과(이행확인) 추가 API.`,
    description: `협력사 위험성평가 조치결과(이행확인) 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
    name: `partnerCompanyUUID`,
    description: `위험성평가 조치결과(이행확인) 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `위험성평가 조치결과(이행확인) 추가될 문서의 _id(ObjectId)`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_TAKE_ACTION_RESULT_IMAGES, maxCount: 1 },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/take-action-results`,
  )
  async addPartnerCompanyTakeActionResult(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddPartnerCompanyTakeActionResultItemParamsDto,
    @Body()
    body: AddTakeActionResultBodyDto,
    @UploadedFiles()
    files: {
      take_action_result_images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    findPartnerCompanyDto.partnerCompanyUUID = params.partnerCompanyUUID;
    const paramsDto = new AddTakeActionResultItemDto();
    if (
      files.take_action_result_images &&
      files.take_action_result_images.length
    ) {
      const additionalAccidentImgUploadParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.take_action_result_images[0],
        prefix: PARTNER_COMPANY_PREFIX,
        resourceUUID: params.partnerCompanyUUID,
      });
      const additionalAccidentImageUrl =
        await this.multerService.uploadPrivateFile(
          additionalAccidentImgUploadParam,
        );
      paramsDto.imgURL = additionalAccidentImageUrl;
    }
    let permissionProfile: HongTongPermissionProfileEntity;
    if (body.contractorUUID) {
      permissionProfile =
        await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
          new FindContractorPermissionProfileDto({
            userUUID: requester.uuid,
            contractorUUID: body.contractorUUID,
          }),
        );

      paramsDto.profileType = ContractorPermissionProfile.name;
    } else {
      permissionProfile =
        await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
          new FindPartnerCompanyPermissionProfileDto({
            userUUID: requester.uuid,
            partnerCompanyUUID: params.partnerCompanyUUID,
          }),
        );
      paramsDto.profileType = PartnerCompanyPermissionProfile.name;
    }
    if (!permissionProfile)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not permitted`,
      });
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.permissionProfileUUID = permissionProfile.uuid;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.text = body.text;
    paramsDto.majorCategory = body.majorCategory;
    paramsDto.subCategory = body.subCategory;
    paramsDto.riskFactorCategory = body.riskFactorCategory;
    paramsDto.counterMeasureCategory = body.counterMeasureCategory;
    paramsDto.name = permissionProfile.name;
    return await executeOperationWithTransaction(async (session) => {
      const partnerCompany =
        await this.partnerCompaniesService.findOnePartnerCompanyInMongo(
          findPartnerCompanyDto,
          session,
        );
      if (permissionProfile instanceof ContractorPermissionProfile) {
        paramsDto.affiliatedCompany = (
          permissionProfile.contractor as Contractor
        ).name;
        return await this.documentsService.addTakeActionResultItem(
          paramsDto,
          session,
        );
      }
      paramsDto.affiliatedCompany = partnerCompany.name;
      return await this.documentsService.addTakeActionResultItem(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 조치결과(이행확인) 삭제 API.`,
    description: `협력사 위험성평가 조치결과(이행확인) 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
  @ApiQuery({
    type: () => DeleteTakeActionResultQueryDto,
  })
  @ApiParam({
    name: `partnerCompanyUUID`,
    description: `조치결과(이행확인) 삭제될 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `조치결과(이행확인) 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/take-action-results`,
  )
  async deletePartnerCompanyTakeActionResult(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyTakeActionResultItemParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: DeleteTakeActionResultQueryDto,
  ) {
    const paramsDto = new DeleteTakeActionResultItemDto();
    paramsDto.takeActionResultId = query.takeActionResultId;
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.deleteTakeActionResultItem(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가 조치결과(이행확인) 수정(이미지,텍스트) API.`,
    description: `협력사 위험성평가 조치결과(이행확인) 수정(이미지,텍스트) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 위험성평가 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
    name: `partnerCompanyUUID`,
    description: `조치결과(이행확인) 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `조치결과(이행확인) 수정될 문서의 _id(ObjectId)`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_TAKE_ACTION_RESULT_IMAGES, maxCount: 1 },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 1,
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
    `:partnerCompanyUUID/risk-assessments/:riskAssessmentId/take-action-results`,
  )
  async modifyContractorTakeActionResult(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ModifyPartnerCompanyTakeActionResultItemParamsDto,
    @Body()
    body: ModifyTakeActionResultItemBodyDto,
    @UploadedFiles()
    files: {
      take_action_result_images?: Express.Multer.File[];
    },
  ) {
    const paramsDto = new ModifyTakeActionResultItemDto();
    if (
      files.take_action_result_images &&
      files.take_action_result_images.length
    ) {
      const additionalAccidentImgUploadParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.take_action_result_images[0],
        prefix: PARTNER_COMPANY_PREFIX,
        resourceUUID: params.partnerCompanyUUID,
      });
      const additionalAccidentImageUrl =
        await this.multerService.uploadPrivateFile(
          additionalAccidentImgUploadParam,
        );
      paramsDto.imgURL = additionalAccidentImageUrl;
    }
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.takeActionResultId = body.takeActionResultId;
    if (body.text) paramsDto.text = body.text;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.modifyTakeActionResult(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성평가,tbm, 작업계획서 삭제(soft remove) API.`,
    description: `협력사 위험성평가,tbm, 작업계획서 삭제(soft remove) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 위험성평가, tbm,작업계획서 문서.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath('CreateTBMDefaultDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath('WorkPlanDocumentBaseResponse'),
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
    name: `partnerCompanyUUID`,
    description: `삭제될 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(`:partnerCompanyUUID/risk-assessments/:riskAssessmentId`)
  async softRemovePartnerCompanyDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyRiskAssessmentItemParamsDto,
  ) {
    const paramsDto = new DeleteRiskAssessmentItemDto();
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.softRemoveRiskAssessmentDocument(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사의 위험성 평가 문서 작업기간 수정 API.`,
    description: `협력사의 위험성 평가 문서 작업기간 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 문서데이터.`,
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
    name: `partnerCompanyUUID`,
    description: `위험성평가 문서 작업기간 수정될 협력사의 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `작업기간 수정될 위험성 평가 문서 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(`:partnerCompanyUUID/risk-assessments/:documentId/duration`)
  async modifyPartnerCompanyRiskAssessmentDocumentDuration(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdatePartnerCompanyDocumentDurationParamsDto,
    @Body() body: UpdateDocumentDurationBodyDto,
  ): Promise<{
    document: RiskAssessmentDocumentDocument;
  }> {
    const paramsDto = new UpdateDocumentDurationDto();
    paramsDto.documentId = params.documentId;
    paramsDto.startedAt = body.startedAt;
    paramsDto.endedAt = body.endedAt;
    return await executeOperationWithTransaction(async (session) => {
      const modifiedDocument =
        await this.documentsService.modifyOperatingDuration(paramsDto, session);
      return {
        document: modifiedDocument.toJSON(),
      };
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 TBM 아차사고 추가 API.`,
    description: `협력사 TBM 아차사고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 아차사고.`,
    type: AChaAccidentDocumentBaseResponse,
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
    name: `partnerCompanyUUID`,
    description: `아차사고 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `아차사고 추가될 TBM 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/tbm-documents/:documentId/a-cha-accidents`)
  async addPartnerCompanyTBMAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreatePartnerCompanyTBMAChaAccidentItemParamsDto,
    @Body()
    body: CreateTbmAChaAccidentBodyDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new CreateTbmAChaAccidentDto();
    paramsDto.documentId = params.documentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.text = body.text;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.documentsService.addTBMaChaAccidentItem(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 TBM 아차사고 추가 API.`,
    description: `협력사 TBM 아차사고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 아차사고.`,
    type: AChaAccidentDocumentBaseResponse,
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
    name: `partnerCompanyUUID`,
    description: `아차사고 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `아차사고 제거될 TBM 문서의 _id(ObjectId)`,
  })
  @ApiParam({
    name: `aChaAccidentId`,
    description: `제거될 아차사고의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:partnerCompanyUUID/tbm-documents/:documentId/a-cha-accidents/:aChaAccidentId`,
  )
  async deletePartnerCompanyTBMAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyTBMAChaAccidentItemParamsDto,
  ) {
    const paramsDto = new DeleteTbmAChaAccidentDto();
    paramsDto.documentId = params.documentId;
    paramsDto.aChaAccidentId = params.aChaAccidentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.documentsService.deleteTBMaChaAccidentItem(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 TBM 비고 추가 API.`,
    description: `협력사 TBM 비고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 비고.`,
    type: NoteDocumentBaseResponse,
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
    name: `partnerCompanyUUID`,
    description: `비고 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `비고 추가될 TBM 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:partnerCompanyUUID/tbm-documents/:documentId/notes`)
  async addPartnerCompanyTBMNote(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreatePartnerCompanyTBMNoteItemParamsDto,
    @Body()
    body: CreateTbmAChaNoteBodyDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new CreateTbmNoteDto();
    paramsDto.documentId = params.documentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.text = body.text;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.documentsService.addTBMNoteItem(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 TBM 비고 삭제 API.`,
    description: `협력사 TBM 비고 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 비고.`,
    type: NoteDocumentBaseResponse,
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
    name: `partnerCompanyUUID`,
    description: `비고 문서 소유한 협력사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `아차사고 제거될 TBM 문서의 _id(ObjectId)`,
  })
  @ApiParam({
    name: `noteId`,
    description: `제거될 비고의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(`:partnerCompanyUUID/tbm-documents/:documentId/notes/:noteId`)
  async deletePartnerCompanyTBMNote(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeletePartnerCompanyTBMNoteItemParamsDto,
  ) {
    const paramsDto = new DeleteTbmNoteDto();
    paramsDto.documentId = params.documentId;
    paramsDto.noteId = params.noteId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.documentsService.deleteTBMNoteItem(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `협력사 위험성 평가 문서 작업공종 수정(최초랑 정기만) API.`,
    description: `협력사 위험성 평가 문서 작업공종 수정(최초랑 정기만) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    
    기존 데이터에 덮어 씌우기 하는 형태로(Set) 수정 된다. 즉
    파라미터는 기존에 응답받은 문서 구조 그대로 유지 한채로 수정내용 적용된 데이터를 파라미터로 보내야 한다.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 문서데이터.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
        },
        {
          $ref: getSchemaPath(
            'CreateRegularRiskAssessmentDocumentSuccessResponse',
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
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(`:partnerCompanyUUID/risk-assessments/:documentId/construction-types`)
  async modifyPartnerCompanyRiskAssessmentDocumentConstructionTypes(
    @Param()
    params: ModifyFirstAndRegularRiskAssessmentDocumentByPartnerCompanyParamsDto,
    @Body() body: ModifyFirstAndRegularRiskAssessmentDocumentBodyDto,
  ): Promise<{
    document: RiskAssessmentDocumentDocument;
  }> {
    return await executeOperationWithTransaction(async (session) => {
      const resourceUUID = {
        partnerCompanyUUID: params.partnerCompanyUUID,
      };
      const updatedRiskAssessment =
        await this.documentsService.updateConstructionTypesFirstAndRegularDocument(
          params.documentId,
          resourceUUID,
          body,
          session,
        );
      return { document: updatedRiskAssessment };
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 위험성 평가 문서 작업공종 수정(수시만) API.`,
    description: `협력사 위험성 평가 문서 작업공종 수정(수시만) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    
    기존 데이터에 덮어 씌우기 하는 형태로(Set) 수정 된다. 즉
    파라미터는 기존에 응답받은 문서 구조 그대로 유지 한채로 수정내용 적용된 데이터를 파라미터로 보내야 한다.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 문서데이터.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath(
            'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
          ),
        },
        {
          $ref: getSchemaPath(
            'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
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
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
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
    `:partnerCompanyUUID/occasional-risk-assessments/:documentId/construction-types`,
  )
  async modifyPartnerCompanyOccasionalRiskAssessmentDocumentConstructionTypes(
    @Param()
    params: ModifyFirstAndRegularRiskAssessmentDocumentByPartnerCompanyParamsDto,
    @Body() body: ModifyOccasionalRiskAssessmentDocumentBodyDto,
  ): Promise<{
    document: OccasionalRiskAssessmentDocumentDocument;
  }> {
    return await executeOperationWithTransaction(async (session) => {
      const resourceUUID = {
        partnerCompanyUUID: params.partnerCompanyUUID,
      };
      const updatedRiskAssessment =
        await this.documentsService.updateConstructionTypesOccasionalDocument(
          params.documentId,
          resourceUUID,
          body,
          session,
        );
      return { document: updatedRiskAssessment };
    }, getSerializedErrorHandler(this.logger));
  }

  private async getResourceMetaDataFromMySQLAndMongoWhenIsContractor(
    findContractorDto: FindContractorDto,
    session: ClientSession,
    findTongPlaceDto: FindTongPlaceDto,
    findApprovalLineDto: FindApprovalLineDto,
    queryRunner: QueryRunner,
    findPartnerCompanyDto: FindPartnerCompanyDto,
  ) {
    const [
      contractor,
      tongPlace,
      tongPlaceEntity,
      approvalLine,
      partnerCompany,
    ] = await Promise.all([
      this.contractorsService.findOneContractorInMongo(
        findContractorDto,
        session,
      ),
      this.tongPlacesService.findOneTongPlaceInMongo(findTongPlaceDto, session),
      this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        findTongPlaceDto.tongPlaceUUID,
        {},
        queryRunner,
      ),
      this.approvalLinesService.findOneApprovalLineWithUserRelation(
        findApprovalLineDto,
        queryRunner,
      ),
      this.partnerCompaniesService.findOnePartnerCompanyInMongo(
        findPartnerCompanyDto,
        session,
      ),
    ]);
    return {
      contractor,
      tongPlace,
      tongPlaceEntity,
      approvalLine,
      partnerCompany,
    };
  }
}
