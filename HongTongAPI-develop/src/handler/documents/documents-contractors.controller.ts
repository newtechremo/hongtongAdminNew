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
import { plainToInstance } from 'class-transformer';
import { isArray, isDateString } from 'class-validator';
import { Request } from 'express';
import { ClientSession } from 'mongoose';
import { DataSource, QueryRunner } from 'typeorm';
import {
  CONTRACTOR_PREFIX,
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
import {
  FindContractorTongPlaceAttendanceForInitConfirmListDto,
  FindPartnerCompanyTongPlaceAttendanceForInitConfirmListDto,
} from '../attendances/dto/find-attendance-for-init-confirm-list.dto';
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
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { FindContractorPermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { Profile } from '../profiles/entities/profile.entity';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UsersService } from '../users/users.service';
import { CheckDocumentsService } from './check-documents.service';
import { DocumentsFcmService } from './documents-fcm.service';
import { DocumentsService } from './documents.service';
import {
  AddAdditionalRiskFactorBodyDto,
  AddAdditionalRiskFactorDto,
  AddContractorAdditionalRiskFactorItemParamsDto,
} from './dto/create-additional-risk-factor.dto';
import { CreateDefaultFileDto } from './dto/create-default-file.dto';
import {
  CreateContractorDocumentParamsDto,
  CreateContractorFirstRiskAssessmentDocumentBodyDto,
  CreateContractorFirstRiskAssessmentDocumentDto,
  CreateContractorRiskAssessmentMeetingRecordDocumentBodyDto,
  CreateContractorTBMDocumentBodyDto,
  CreateContractorWorkPlanForVehicleDocumentBodyDto,
  CreateRiskAssessmentMeetingRecordDocumentDto,
  CreateTBMDocumentDto,
} from './dto/create-document.dto';
import {
  CreateContractorOccasionalRiskFrequencyAssessmentDocumentBodyDto,
  CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto,
  CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
} from './dto/create-occasional-risk-frequency-assessment.dto';
import {
  CreateContractorOccasionalRiskLevelAssessmentDocumentBodyDto,
  CreateContractorOccasionalRiskLevelAssessmentDocumentDto,
  CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
} from './dto/create-occasional-risk-level-assessment.dto';
import {
  AddAChaAccidentItemBodyDto,
  AddAChaAccidentItemDto,
  AddCircuitAcceptablePointItemBodyDto,
  AddCircuitAcceptablePointItemDto,
  AddContractorAChaAccidentItemParamsDto,
  AddContractorCircuitAcceptablePointItemParamsDto,
  CreateAChaAccidentItemDto,
  CreateNoteItemDto,
  CreateNoteItemMongoDto,
} from './dto/create-optional-information.dto';
import {
  CreateContractorReviewItemParamsDto,
  CreateReviewItemBodyDto,
  CreateReviewItemDto,
} from './dto/create-review-item.dto';
import { CreateRiskAssessmentConfirmListDto } from './dto/create-risk-assessment-confirm-list.dto';
import {
  CreateContractorRiskMajorCategoryDto,
  CreateContractorRiskSubCategoryBodyDto,
  CreateContractorRiskSubCategoryDto,
  CreateContractorRiskSubCategoryParamsDto,
  CreateRiskMajorCategoryBodyDto,
} from './dto/create-risk-category.dto';
import {
  AddContractorTakeActionResultItemParamsDto,
  AddTakeActionResultBodyDto,
  AddTakeActionResultItemDto,
} from './dto/create-take-action-result.dto';
import {
  CreateContractorTBMAChaAccidentItemParamsDto,
  CreateTbmAChaAccidentBodyDto,
  CreateTbmAChaAccidentDto,
} from './dto/create-tbm-acha-accident.dto';
import {
  AddContractorTBMImageParamsDto,
  AddTBMImageBodyDto,
  AddTBMImageDto,
} from './dto/create-tbm-image.dto';
import {
  CreateContractorTBMNoteItemParamsDto,
  CreateTbmAChaNoteBodyDto,
  CreateTbmNoteDto,
} from './dto/create-tbm-note.dto';
import { CreateWorkPlanForVehicleOperationDocumentDto } from './dto/create-work-plan-document.dto';
import {
  DeleteAdditionalRiskFactorItemDto,
  DeleteAdditionalRiskFactorQueryDto,
  DeleteContractorAdditionalRiskFactorItemParamsDto,
} from './dto/delete-additional-risk-factor.dto';
import {
  DeleteAChaAccidentItemDto,
  DeleteAChaAccidentItemQueryDto,
  DeleteCircuitAcceptablePointItemDto,
  DeleteCircuitAcceptablePointItemQueryDto,
  DeleteContractorAChaAccidentItemParamsDto,
  DeleteContractorCircuitAcceptablePointItemParamsDto,
} from './dto/delete-optional-information.dto';
import {
  DeleteReviewItemFromContractorDocumentDto,
  DeleteReviewItemFromContractorDocumentParamsDto,
  DeleteReviewItemQueryDto,
} from './dto/delete-review-item.dto';
import {
  DeleteContractorRiskAssessmentItemParamsDto,
  DeleteRiskAssessmentItemDto,
} from './dto/delete-risk-assessment.dto';
import {
  DeleteContractorRiskMajorCategoryDto,
  DeleteContractorRiskMajorCategoryParamsDto,
  DeleteContractorRiskSubCategoryDto,
  DeleteContractorRiskSubCategoryParamsDto,
} from './dto/delete-risk-category.dto';
import {
  DeleteContractorTakeActionResultItemParamsDto,
  DeleteTakeActionResultItemDto,
  DeleteTakeActionResultQueryDto,
} from './dto/delete-take-action-result.dto';
import {
  DeleteContractorTBMAChaAccidentItemParamsDto,
  DeleteTbmAChaAccidentDto,
} from './dto/delete-tbm-acha-accident.dto';
import {
  DeleteContractorTBMAImageParamsDto,
  DeleteTBMImageQueryDto,
} from './dto/delete-tbm-image.dto';
import {
  DeleteContractorTBMNoteItemParamsDto,
  DeleteTbmNoteDto,
} from './dto/delete-tbm-note.dto';
import { CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto } from './dto/init-confirm-list-with-attendance-history.dto';
import {
  NotifyDocumentToApproversDTO,
  NotifyDocumentToUnConfirmUsersDTO,
} from './dto/notify-document.dto';
import {
  GetRiskCategoryQueryDto,
  SearchContractorCategoryTypeParamsDto,
} from './dto/search-risk-category.dto';
import { SendTBMDocumentDto } from './dto/send-tbm-document.dto';
import {
  ModifyAdditionalRiskFactorBodyDto,
  ModifyAdditionalRiskFactorItemDto,
  ModifyContractorAdditionalRiskFactorItemParamsDto,
} from './dto/update-additional-risk-factor.dto';
import {
  UpdateContractorApprovalItemDto,
  UpdateContractorApprovalItemParamsDto,
} from './dto/update-approval-line.dto';
import {
  ModifyFirstAndRegularRiskAssessmentDocumentBodyDto,
  ModifyFirstAndRegularRiskAssessmentDocumentByContractorQueryDto,
  ModifyFirstAndRegularRiskAssessmentDocumentParamsDto,
  UpdateContractorDocumentDurationParamsDto,
  UpdateDocumentDurationBodyDto,
  UpdateDocumentDurationDto,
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
  UpdateContractorRiskAssessmentRecordMeetingDocumentParamsDto,
  UpdateRiskAssessmentRecordMeetingDocumentBodyDto,
} from './dto/update-risk-assessment-record-meeting-document.dto';
import {
  ModifyContractorTakeActionResultItemParamsDto,
  ModifyTakeActionResultItemBodyDto,
  ModifyTakeActionResultItemDto,
} from './dto/update-take-action-result.dto';
import {
  UpdateContractorTBMDocumentParamsDto,
  UpdateTBMDocumentBodyDto,
  UpdateTBMDocumentDto,
} from './dto/update-tbm-document.dto';
import {
  UpdateContractorWorkPlanDocumentParamsDto,
  UpdateWorkPlanActorSettledBodyDto,
  UpdateWorkPlanActorSettledDto,
  UpdateWorkPlanForVehicleDocumentBodyDto,
} from './dto/update-work-plan-document.dto';
import {
  ApprovalItemDocumentBaseResponse,
  CreateFirstAssessmentDocumentSuccessResponse,
  CreateOccasionalFrequencyAssessmentDocumentSuccessResponse,
  CreateOccasionalLevelAssessmentDocumentSuccessResponse,
  CreateRegularRiskAssessmentDocumentSuccessResponse,
} from './responses/create-first-assessment-document.success.response';
import { CreateRiskAssessmentMeetingRecordDocumentSuccessResponse } from './responses/create-risk-assessment-meeting-record-document.success.response';
import {
  CreateContractorRiskMajorCategorySuccessResponse,
  CreateRiskSubCategorySuccessResponse,
} from './responses/create-risk-category.success.response';
import { AChaAccidentDocumentBaseResponse } from './responses/create-simple-text.success.response';
import {
  CreateTBMDefaultDocumentSuccessResponse,
  NoteDocumentBaseResponse,
} from './responses/create-tbm-document.success.response';
import {
  CreateWorkPlanDocumentSuccessResponse,
  WorkPlanDocumentBaseResponse,
} from './responses/create-work-plan-document.success.response';
import {
  DeleteContractorRiskMajorCategorySuccessResponse,
  DeleteContractorRiskSubCategorySuccessResponse,
} from './responses/delete-risk-category.success.response';
import { FindOneDetailAssessmentDocumentsSuccessResponse } from './responses/find-assessment-document.success.response';
import {
  SearchRiskFactorCategorySuccessResponse,
  SearchRiskMajorCategorySuccessResponse,
} from './responses/search-risk-category.success.response';
import { FirstRiskAssessmentDocumentDocument } from './schemas/first-risk-assessment-document.schema';
import { OccasionalRiskAssessmentDocumentDocument } from './schemas/occasional-risk-assessment-document.schema';
import { RegularRiskAssessmentDocumentDocument } from './schemas/regular-risk-assessment-document.schema';
import { RiskAssessmentDocumentDocument } from './schemas/risk-assessment-document.schema';
import { RiskAssessmentMeetingRecordDocumentSchema } from './schemas/risk-assessment-meeting-record.schema';
import { TBMDocument, TBMDocumentSchema } from './schemas/tbm-document.schema';
import { WorkPlanForVehicleOperationsDocumentSchema } from './schemas/work-plan-for-vehicle-operation-document.schema';
import { dateTransformToTongPlaceTimeZoneStartOf } from './utils/date-transform';
import { generateJobTitleStringWithPermissionProfile } from './utils/generate-job-title-string';

@ApiExtraModels(
  CreateOccasionalLevelAssessmentDocumentSuccessResponse,
  CreateOccasionalFrequencyAssessmentDocumentSuccessResponse,
  CreateTBMDefaultDocumentSuccessResponse,
  WorkPlanDocumentBaseResponse,
)
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/documents/contractors'])
@Controller({ version: '1', path: RESOURCE_ENUM['/documents/contractors'] })
export class DocumentsContractorsController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly documentsService: DocumentsService,
    private readonly checkDocumentsService: CheckDocumentsService,
    private readonly riskCategoriesService: RiskCategoriesService,
    private readonly approvalLinesService: ApprovalLinesService,
    private readonly contractorsService: ContractorsService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompaniesService: PartnerCompaniesService,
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
    summary: `시공사 최초 위험성 평가 문서 생성 API.`,
    description: `시공사 최초 위험성 평가 문서 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `최초 위험성평가 문서 생성될 시공사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID`)
  async createContractorFirstAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorDocumentParamsDto,
    @Body() body: CreateContractorFirstRiskAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    firstAssessmentDocument: FirstRiskAssessmentDocumentDocument;
  }> {
    const paramsDto = new CreateContractorFirstRiskAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { contractorUUID } = params;
    const {
      tongPlaceUUID,
      partnerCompanyUUID,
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
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (partnerCompanyUUID) {
          findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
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
        const [contractor, tongPlace, tongPlaceEntity, approvalLine] =
          await Promise.all([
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
          ]);
        paramsDto.tongPlace = tongPlace;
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
    summary: `시공사 정기 위험성 평가 문서 생성 API.`,
    description: `시공사 정기 위험성 평가 문서 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `최초 위험성평가 문서 생성될 시공사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID/regular-risk-assessments`)
  async createContractorRegularRiskAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorDocumentParamsDto,
    @Body() body: CreateContractorFirstRiskAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    regularRiskAssessmentDocument: RegularRiskAssessmentDocumentDocument;
  }> {
    const paramsDto = new CreateContractorFirstRiskAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { contractorUUID } = params;
    const {
      tongPlaceUUID,
      partnerCompanyUUID,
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
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (partnerCompanyUUID) {
          findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
          const {
            contractor,
            tongPlace,
            approvalLine,
            partnerCompany,
            tongPlaceEntity,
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
        const [contractor, tongPlace, tongPlaceEntity, approvalLine] =
          await Promise.all([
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
          ]);
        paramsDto.tongPlace = tongPlace;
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
                  new FindContractorTongPlaceAttendanceForInitConfirmListDto({
                    contractorUUID,
                    tongPlaceEntity,
                  }),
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
    summary: `시공사 수시 위험성 평가 문서(위험강도) 생성 API.`,
    description: `시공사 수시 위험성 평가 문서(위험강도) 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `수시 위험성평가 문서 생성될 시공사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID/occasional-risk-assessments/risk-level`)
  async createContractorOccasionalRiskLevelAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorDocumentParamsDto,
    @Body() body: CreateContractorOccasionalRiskLevelAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    occasionalAssessmentDocument: OccasionalRiskAssessmentDocumentDocument;
  }> {
    const paramsDto =
      new CreateContractorOccasionalRiskLevelAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { contractorUUID } = params;
    const {
      tongPlaceUUID,
      partnerCompanyUUID,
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
    findContractorDto.contractorUUID = contractorUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const findContractorPermissionProfileParam =
      new FindContractorPermissionProfileDto({
        userUUID: req.decodedToken.user.user.uuid,
        contractorUUID: contractorUUID,
      });
    const permissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        findContractorPermissionProfileParam,
      );
    paramsDto.constructionTypes = plainToInstance(
      CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
      constructionTypes,
    );
    paramsDto.constructionTypes.forEach((constructionType) => {
      constructionType.majorCategory.subCategories.forEach((subCategory) => {
        if (subCategory.reviewItems) {
          subCategory.reviewItems.forEach((itemDto) => {
            itemDto.uuid = req.decodedToken.user.user.uuid;
            itemDto.permissionProfileUUID = permissionProfile.uuid;
            itemDto.profileType = ContractorPermissionProfile.name;
            itemDto.name = req.decodedToken.user.user.profile.name;
            itemDto.contractorName = (
              permissionProfile.contractor as Contractor
            ).name;
            itemDto.affiliatedCompany = (
              permissionProfile.contractor as Contractor
            ).name;
            itemDto.jobTitle =
              generateJobTitleStringWithPermissionProfile(permissionProfile);
          });
        }
      });
    });
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (partnerCompanyUUID) {
          findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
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
        const [contractor, tongPlace, tongPlaceEntity, approvalLine] =
          await Promise.all([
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
          ]);
        paramsDto.tongPlace = tongPlace;
        paramsDto.contractor = contractor;
        paramsDto.approvalLine = approvalLine;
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
                  new FindContractorTongPlaceAttendanceForInitConfirmListDto({
                    contractorUUID,
                    tongPlaceEntity,
                  }),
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
    summary: `시공사 수시 위험성 평가 문서(위험빈도) 생성 API.`,
    description: `시공사 수시 위험성 평가 문서(위험빈도) 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `수시 위험성평가 문서 생성될 시공사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID/occasional-risk-assessments/risk-frequency`)
  async createContractorOccasionalRiskFrequencyAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorDocumentParamsDto,
    @Body()
    body: CreateContractorOccasionalRiskFrequencyAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    occasionalAssessmentDocument: OccasionalRiskAssessmentDocumentDocument;
  }> {
    const paramsDto =
      new CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { contractorUUID } = params;
    const {
      tongPlaceUUID,
      partnerCompanyUUID,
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
    findContractorDto.contractorUUID = contractorUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const findContractorPermissionProfileParam =
      new FindContractorPermissionProfileDto({
        userUUID: req.decodedToken.user.user.uuid,
        contractorUUID: contractorUUID,
      });
    const permissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        findContractorPermissionProfileParam,
      );
    paramsDto.constructionTypes = plainToInstance(
      CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
      constructionTypes,
    );
    paramsDto.constructionTypes.forEach((constructionType) => {
      constructionType.majorCategory.subCategories.forEach((subCategory) => {
        if (subCategory.reviewItems) {
          subCategory.reviewItems.forEach((itemDto) => {
            itemDto.uuid = req.decodedToken.user.user.uuid;
            itemDto.permissionProfileUUID = permissionProfile.uuid;
            itemDto.profileType = ContractorPermissionProfile.name;
            itemDto.name = req.decodedToken.user.user.profile.name;
            itemDto.contractorName = (
              permissionProfile.contractor as Contractor
            ).name;
            itemDto.affiliatedCompany = (
              permissionProfile.contractor as Contractor
            ).name;
            itemDto.jobTitle =
              generateJobTitleStringWithPermissionProfile(permissionProfile);
          });
        }
      });
    });
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (partnerCompanyUUID) {
          findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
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
          paramsDto.authorName = req.decodedToken.user.user.profile.name;
          paramsDto.tongPlace = tongPlace;
          paramsDto.partnerCompany = partnerCompany;
          paramsDto.contractor = contractor;
          paramsDto.approvalLine = approvalLine;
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
        const [contractor, tongPlace, tongPlaceEntity, approvalLine] =
          await Promise.all([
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
          ]);
        paramsDto.tongPlace = tongPlace;
        paramsDto.contractor = contractor;
        paramsDto.approvalLine = approvalLine;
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
                  new FindContractorTongPlaceAttendanceForInitConfirmListDto({
                    contractorUUID,
                    tongPlaceEntity,
                  }),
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
    summary: `시공사 TBM 문서 생성 API.`,
    description: `시공사 TBM 문서 생성 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `TBM 문서 생설할 시공사 uuid`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([{ name: FILE_KEY_TBM_IMAGES, maxCount: 10 }]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
  @Post(`:contractorUUID/tbm-assessments`)
  async createContractorTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorDocumentParamsDto,
    @Body()
    body: CreateContractorTBMDocumentBodyDto,
    @UploadedFiles()
    files: {
      tbm_images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { contractorUUID } = params;
    const { partnerCompanyUUID, tongPlaceUUID, approveLineUUID } = body;
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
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
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
            }),
          ),
        ),
      );
    }
    const permissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        new FindContractorPermissionProfileDto({
          userUUID: requester.uuid,
          contractorUUID: params.contractorUUID,
        }),
      );
    paramsDto.riskAssessmentDocumentId = body.riskAssessmentDocumentId;
    paramsDto.authorName = requester.profile.name;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.riskLevelMode = parseInt(body.riskLevelMode.toString(), 10);
    if (body.taskDescription) paramsDto.taskDescription = body.taskDescription;
    if (body.safetyMeasure) paramsDto.safetyMeasure = body.safetyMeasure;
    if (body.riskFactor) paramsDto.riskFactor = body.riskFactor;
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
          if (partnerCompanyUUID) {
            findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
            const {
              contractor,
              tongPlace,
              approvalLine,
              partnerCompany,
              tongPlaceEntity,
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
          }
          const [contractor, tongPlace, tongPlaceEntity, approvalLine] =
            await Promise.all([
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
            ]);
          paramsDto.tongPlace = tongPlace;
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
                    new FindContractorTongPlaceAttendanceForInitConfirmListDto({
                      contractorUUID,
                      tongPlaceEntity,
                    }),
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
    summary: `시공사 차량 운행 작업계획서 생성 API.`,
    description: `시공사 차량 운행 작업계획서 생성 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
      { name: ATTACHMENTS, maxCount: DOCUMENT_ATTACHMENT_MAX_LENGTH },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
  @Post(`:contractorUUID/work-plan-documents/vehicle-operation`)
  async createContractorWorkPlanForVehicleOperationDocument(
    @Param()
    params: CreateContractorDocumentParamsDto,
    @Body()
    body: CreateContractorWorkPlanForVehicleDocumentBodyDto,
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
    const { contractorUUID } = params;
    const { tongPlaceUUID, approveLineUUID, partnerCompanyUUID } = body;
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    const paramsDto = new CreateWorkPlanForVehicleOperationDocumentDto();
    findContractorDto.contractorUUID = contractorUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    if (partnerCompanyUUID)
      findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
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
    const uploadFileMap = new Map<string, DefaultFilePropsType[]>();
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
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        new FindContractorPermissionProfileDto({
          userUUID: requester.uuid,
          contractorUUID: params.contractorUUID,
        }),
      );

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
          partnerCompanyUUID
            ? this.partnerCompaniesService.findOnePartnerCompanyInMongo(
                findPartnerCompanyDto,
                session,
              )
            : undefined,
        ]);
        paramsDto.contractor = contractor;
        if (partnerCompany) paramsDto.partnerCompany = partnerCompany;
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
    summary: `시공사 위험성 평가 회의록 생성 API.`,
    description: `시공사 위험성 평가 회의록 생성 API. 시공사 ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID/risk-assessment-meeting-record-documents`)
  async createContractorRiskAssessmentMeetingRecordDocument(
    @Param()
    params: CreateContractorDocumentParamsDto,
    @Body()
    body: CreateContractorRiskAssessmentMeetingRecordDocumentBodyDto,
    @UploadedFiles()
    files: {
      files?: Express.Multer.File[];
      attachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { contractorUUID } = params;
    const { tongPlaceUUID, approveLineUUID, partnerCompanyUUID } = body;
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findContractorDto.contractorUUID = contractorUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    if (partnerCompanyUUID)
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
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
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
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
            }),
          ),
        ),
      );
    }
    const permissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        new FindContractorPermissionProfileDto({
          userUUID: requester.uuid,
          contractorUUID: params.contractorUUID,
        }),
      );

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
          partnerCompanyUUID
            ? this.partnerCompaniesService.findOnePartnerCompanyInMongo(
                findPartnerCompanyDto,
                session,
              )
            : undefined,
        ]);
        paramsDto.contractor = contractor;
        if (partnerCompany) paramsDto.partnerCompany = partnerCompany;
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
    summary: `시공사 차량 운행 작업계획서 수정 API.`,
    description: `시공사 차량 운행 작업계획서 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
    `:contractorUUID/work-plan-documents/vehicle-operation/:workPlanDocumentId`,
  )
  async updateContractorWorkPlanForVehicleOperationDocument(
    @Param()
    params: UpdateContractorWorkPlanDocumentParamsDto,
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
    const { contractorUUID } = params;
    const { approveLineUUID, tongPlaceUUID } = body;
    const findApprovalLineDto = new FindApprovalLineDto();
    const paramsDto = new CreateWorkPlanForVehicleOperationDocumentDto();
    paramsDto.attachments = body.attachments;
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
    const uploadFileMap = new Map<string, DefaultFilePropsType[]>();
    const uploadResult =
      await this.multerService.uploadFilesInCreateWorkPlanDocument(
        TONG_PLACE_PREFIX,
        tongPlaceUUID,
        [ADDITIONAL_ATTACHMENTS],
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
    summary: `시공사 위험성 평가 회의록 수정 API.`,
    description: `시공사 위험성 평가 회의록 수정 API. 시공사 ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
    `:contractorUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId`,
  )
  async updateContractorRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdateContractorRiskAssessmentRecordMeetingDocumentParamsDto,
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
    const { contractorUUID } = params;
    const findContractorDto = new FindContractorDto();
    findContractorDto.contractorUUID = contractorUUID;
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
      ATTACHMENTS,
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
              resourceUUID: params.contractorUUID,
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
              resourceUUID: params.contractorUUID,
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
    summary: `시공사 위험성평가 회의록 문서에 파일 추가 API.`,
    description: `시공사 위험성평가 회의록 문서에 파일 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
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
    `:contractorUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/files`,
  )
  async addContractorImageToRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdateContractorRiskAssessmentRecordMeetingDocumentParamsDto,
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
            prefix: CONTRACTOR_PREFIX,
            resourceUUID: params.contractorUUID,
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
    summary: `시공사 위험성평가 회의록 문서에 첨부파일(attachements) 추가 API.`,
    description: `시공사 위험성평가 회의록 문서에 첨부파일(attachements) 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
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
    `:contractorUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/attachments`,
  )
  async addContractorAttachmentToRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdateContractorRiskAssessmentRecordMeetingDocumentParamsDto,
    @Body()
    _body: AddAttachmentToRiskAssessmentRecordMeetingDocumentBodyDto,
    @UploadedFiles()
    files: {
      attachments?: Express.Multer.File[];
    },
  ) {
    const paramsDto = new AddFileToRiskAssessmentRecordMeetingDocumentDto();
    paramsDto.riskAssessmentRecordMeetingDocumentId =
      params.riskAssessmentRecordMeetingDocumentId;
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
            prefix: CONTRACTOR_PREFIX,
            resourceUUID: params.contractorUUID,
          }),
        );
    }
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
    summary: `시공사 위험성평가 회의록 문서에 파일 제거 API.`,
    description: `시공사 위험성평가 회의록 문서에 파일 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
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
  @Delete(
    `:contractorUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/files`,
  )
  async removeContractorImageFromRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdateContractorRiskAssessmentRecordMeetingDocumentParamsDto,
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
    summary: `시공사 위험성평가 회의록 문서에 첨부파일(attachments) 제거 API.`,
    description: `시공사 위험성평가 회의록 문서에 첨부파일(attachments) 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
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
  @Delete(
    `:contractorUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/attachments`,
  )
  async removeContractorAttachmentFromRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdateContractorRiskAssessmentRecordMeetingDocumentParamsDto,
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
    summary: `시공사 위험성평가 회의록 문서에 비고 추가 API.`,
    description: `시공사 위험성평가 회의록 문서에 비고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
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
    `:contractorUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/notes`,
  )
  async addContractorNoteToRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdateContractorRiskAssessmentRecordMeetingDocumentParamsDto,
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
    summary: `시공사 위험성평가 회의록 문서에 비고 제거 API.`,
    description: `시공사 위험성평가 회의록 문서에 비고 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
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
  @Delete(
    `:contractorUUID/risk-assessment-meeting-record-documents/:riskAssessmentRecordMeetingDocumentId/notes`,
  )
  async removeContractorNoteFromRiskAssessmentMeetingRecordDocument(
    @Param()
    params: UpdateContractorRiskAssessmentRecordMeetingDocumentParamsDto,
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
    summary: `시공사 차량 운행 작업계획서 운전수, 신호수 확정 여부 토글 API.`,
    description: `시공사 차량 운행 작업계획서 운전수, 신호수 확정 여부 토글 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
    `:contractorUUID/work-plan-documents/vehicle-operation/:workPlanDocumentId/work-plan-actors`,
  )
  async updateWorkPlanActorSettled(
    @Param()
    params: UpdateContractorWorkPlanDocumentParamsDto,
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
    summary: `시공사 TBM 문서에 이미지 추가 API.`,
    description: `시공사 TBM 문서에 이미지 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `TBM 문서에 이미지 추가 시공사 uuid`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
  @Patch(`:contractorUUID/tbm-assessments/:documentId/tbm-images`)
  async addContractorImageToTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddContractorTBMImageParamsDto,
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
          prefix: CONTRACTOR_PREFIX,
          resourceUUID: params.contractorUUID,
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
    summary: `시공사 TBM 문서에 이미지 제거 API.`,
    description: `시공사 TBM 문서에 이미지 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `TBM 문서에 이미지 제거 시공사 uuid`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
  @Delete(`:contractorUUID/tbm-assessments/:documentId/tbm-images`)
  async removeContractorImageFromTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorTBMAImageParamsDto,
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
    summary: `시공사 TBM 문서 수정(작업일,위험요인,개선대책,작업내용) API.`,
    description: `시공사 TBM 문서 수정(작업일,위험요인,개선대책,작업내용) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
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
    name: `contractorUUID`,
    description: `TBM 문서 생설할 시공사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `수정될 TBM 문서 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
  @Patch(`:contractorUUID/tbm-assessments/:documentId`)
  async updateContractorTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateContractorTBMDocumentParamsDto,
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
    summary: `시공사 작업공종 대분류 생성 API.`,
    description: `시공사 작업공종 대분류 생성 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 시공사 작업공종 대분류.`,
    type: CreateContractorRiskMajorCategorySuccessResponse,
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
    name: `contractorUUID`,
    description: `작업공종 대분류 생성될 시공사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID/risk-categories/major`)
  async createContractorMajorRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorDocumentParamsDto,
    @Body() body: CreateRiskMajorCategoryBodyDto,
  ) {
    const paramsDto = new CreateContractorRiskMajorCategoryDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.text = body.text;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.saveContractorRiskMajorCategory(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `시공사 작업공종 대분류 삭제(포함된 소분류, 위험요인,개선대책 까지) API.`,
    description: `시공사 작업공종 대분류 삭제(포함된 소분류, 위험요인,개선대책 까지) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 시공사 작업공종 대분류.`,
    type: DeleteContractorRiskMajorCategorySuccessResponse,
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
    name: `contractorUUID`,
    description: `작업공종 대분류 생성될 시공사의 uuid`,
  })
  @ApiParam({
    name: `majorCategoryUUID`,
    description: `삭제될 대분류 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Delete(`:contractorUUID/risk-categories/major/:majorCategoryUUID`)
  async deleteContractorMajorRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorRiskMajorCategoryParamsDto,
  ) {
    const paramsDto = new DeleteContractorRiskMajorCategoryDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.majorCategoryUUID = params.majorCategoryUUID;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.deleteContractorRiskMajorCategory(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `시공사 작업공종 소분류 생성 API.`,
    description: `시공사 작업공종 소분류 생성 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 시공사 작업공종 소분류.`,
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
    name: `contractorUUID`,
    description: `작업공종 소분류 생성될 시공사의 uuid`,
  })
  @ApiParam({
    name: `majorCategoryUUID`,
    description: `작업공종 서분류 생성될 대분류의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID/risk-categories/major/:majorCategoryUUID/sub`)
  async createContractorSubRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorRiskSubCategoryParamsDto,
    @Body() body: CreateContractorRiskSubCategoryBodyDto,
  ) {
    const paramsDto = new CreateContractorRiskSubCategoryDto();
    paramsDto.majorCategoryUUID = params.majorCategoryUUID;
    paramsDto.text = body.text;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.saveContractorRiskSubCategory(
          paramsDto,
          params.contractorUUID,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `시공사 작업공종 대분류 삭제(포함된 소분류, 위험요인,개선대책 까지) API.`,
    description: `시공사 작업공종 대분류 삭제(포함된 소분류, 위험요인,개선대책 까지) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 시공사 작업공종 소분류.`,
    type: DeleteContractorRiskSubCategorySuccessResponse,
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
    name: `contractorUUID`,
    description: `작업공종 대분류 생성될 시공사의 uuid`,
  })
  @ApiParam({
    name: `majorCategoryUUID`,
    description: `삭제될 소분류가 포함된 대분류 uuid`,
  })
  @ApiParam({
    name: `subCategoryUUID`,
    description: `삭제될 소분류 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Delete(
    `:contractorUUID/risk-categories/major/:majorCategoryUUID/sub/:subCategoryUUID`,
  )
  async deleteContractorSubRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorRiskSubCategoryParamsDto,
  ) {
    const paramsDto = new DeleteContractorRiskSubCategoryDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.majorCategoryUUID = params.majorCategoryUUID;
    paramsDto.subCategoryUUID = params.subCategoryUUID;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.deleteContractorRiskSubCategory(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `시공사 작업 공종(대분류) 검색 API.`,
    description: `시공사 작업 공종(대분류) 검색 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 시공사 대분류 리스트.`,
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
    name: `contractorUUID`,
    description: `작업 공종 검색할 시공사의 uuid`,
  })
  @ApiQuery({
    type: () => GetRiskCategoryQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Get(':contractorUUID/risk-categories/major')
  async searchContractorMajorRiskCategories(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchContractorCategoryTypeParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetRiskCategoryQueryDto,
  ) {
    return await this.riskCategoriesService.searchContractorMajorCategories(
      params,
      query,
    );
  }

  @ApiOperation({
    summary: `시공사 작업 공종(위험요인) 검색 API.`,
    description: `시공사 작업 공종(위험요인) 검색 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `작업 공종 검색할 시공사의 uuid`,
  })
  @ApiQuery({
    type: () => GetRiskCategoryQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Get(':contractorUUID/risk-categories/risk-factor')
  async searchContractorRiskFactorCategories(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchContractorCategoryTypeParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetRiskCategoryQueryDto,
  ) {
    return await this.riskCategoriesService.searchContractorRiskFactorCategories(
      params,
      query,
    );
  }

  @ApiOperation({
    summary: `시공사 문서 서명 API.`,
    description: `시공사 문서 서명 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `시공사 UUID`,
  })
  @ApiParam({
    name: `approvalItemId`,
    description: `서명 상태 토글 시킬 approval Item 의 ObjectId(_id)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
    '/document/:documentId/contractors/:contractorUUID/approval-lines/approval-items/:approvalItemId',
  )
  async toggleApproveStateInDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateContractorApprovalItemParamsDto,
    @Req() req: Request,
  ) {
    const requesterProfileUUID = req.decodedToken.user.user.profile.uuid;
    const paramsDto = new UpdateContractorApprovalItemDto();
    paramsDto.documentId = params.documentId;
    paramsDto.approvalItemId = params.approvalItemId;
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.profileUUID = requesterProfileUUID;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.toggleApproveState(paramsDto, session);
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `시공사 위험성평가 검토사항 추가 API.`,
    description: `시공사 위험성평가 검토사항 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `검토사항 추가될 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `리뷰가 추가될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID/risk-assessments/:riskAssessmentId/review-items`)
  async addContractorReviewItem(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorReviewItemParamsDto,
    @Body()
    body: CreateReviewItemBodyDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new CreateReviewItemDto();
    const findContractorDto = new FindContractorDto();
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.name = requester.profile.name;
    paramsDto.uuid = requester.uuid;
    paramsDto.text = body.text;
    paramsDto.constructionTypeId = body.constructionTypeId;
    paramsDto.majorCategoryId = body.majorCategoryId;
    paramsDto.subCategoryId = body.subCategoryId;
    findContractorDto.contractorUUID = params.contractorUUID;
    const permissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        new FindContractorPermissionProfileDto({
          userUUID: requester.uuid,
          contractorUUID: params.contractorUUID,
        }),
      );
    paramsDto.permissionProfileUUID = permissionProfile.uuid;
    paramsDto.profileType = ContractorPermissionProfile.name;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    return await executeOperationWithTransaction(async (session) => {
      const contractor = await this.contractorsService.findOneContractorInMongo(
        findContractorDto,
        session,
      );
      paramsDto.contractorName = contractor.name;
      paramsDto.affiliatedCompany = contractor.name;
      return await this.documentsService.addReviewItem(paramsDto, session);
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `시공사 위험성평가 검토사항 삭제 API.`,
    description: `시공사 위험성평가 검토사항 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `검토사항 삭제될 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `리뷰가 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Delete(`:contractorUUID/risk-assessments/:riskAssessmentId/review-items`)
  async deleteContractorReviewItem(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteReviewItemFromContractorDocumentParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: DeleteReviewItemQueryDto,
  ) {
    const paramsDto = new DeleteReviewItemFromContractorDocumentDto({
      contractorUUID: params.contractorUUID,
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
    summary: `시공사 위험성평가 순회점검사항 추가 API.`,
    description: `시공사 위험성평가 순회점검사항 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `순회점검사항 추가될 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `순회점검사항 추가될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(
    `:contractorUUID/risk-assessments/:riskAssessmentId/optional-information/circuit-acceptable-points`,
  )
  async addContractorCircuitAcceptablePoint(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddContractorCircuitAcceptablePointItemParamsDto,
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
    summary: `시공사 위험성평가 순회점검사항 삭제 API.`,
    description: `시공사 위험성평가 순회점검사항 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `순회점검사항 삭제될 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `순회점검사항 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Delete(
    `:contractorUUID/risk-assessments/:riskAssessmentId/optional-information/circuit-acceptable-points`,
  )
  async deleteContractorCircuitAcceptablePoint(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorCircuitAcceptablePointItemParamsDto,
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
    summary: `시공사 위험성평가 아차사고 추가 API.`,
    description: `시공사 위험성평가 아차사고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `아차사고 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `아차사고 추가될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(
    `:contractorUUID/risk-assessments/:riskAssessmentId/optional-information/a-cha-accidents`,
  )
  async addContractorAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddContractorAChaAccidentItemParamsDto,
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
    summary: `시공사 TBM 아차사고 추가 API.`,
    description: `시공사 TBM 아차사고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `아차사고 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `아차사고 추가될 TBM 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID/tbm-documents/:documentId/a-cha-accidents`)
  async addContractorTBMAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorTBMAChaAccidentItemParamsDto,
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
    summary: `시공사 TBM 비고 추가 API.`,
    description: `시공사 TBM 비고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `비고 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `비고 추가될 TBM 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Post(`:contractorUUID/tbm-documents/:documentId/notes`)
  async addContractorTBMNote(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateContractorTBMNoteItemParamsDto,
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
    summary: `시공사 TBM 아차사고 삭제 API.`,
    description: `시공사 TBM 아차사고 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `아차사고 문서 소유한 시공사 uuid`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Delete(
    `:contractorUUID/tbm-documents/:documentId/a-cha-accidents/:aChaAccidentId`,
  )
  async deleteContractorTBMAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorTBMAChaAccidentItemParamsDto,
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
    summary: `시공사 TBM 비고 삭제 API.`,
    description: `시공사 TBM 비고 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `비고 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `비고 제거될 TBM 문서의 _id(ObjectId)`,
  })
  @ApiParam({
    name: `noteId`,
    description: `제거될 비고의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Delete(`:contractorUUID/tbm-documents/:documentId/notes/:noteId`)
  async deleteContractorTBMNote(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorTBMNoteItemParamsDto,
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
    summary: `시공사 위험성평가 아차사고 삭제 API.`,
    description: `시공사 위험성평가 아차사고 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `아차사고 삭제될 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `아차사고 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Delete(
    `:contractorUUID/risk-assessments/:riskAssessmentId/optional-information/a-cha-accidents`,
  )
  async deleteContractorAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorAChaAccidentItemParamsDto,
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
    summary: `시공사 위험성평가 추가위험요인 추가 API.`,
    description: `시공사 위험성평가 추가위험요인 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `추가위험요인 문서 소유한 시공사 uuid`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
  @Post(
    `:contractorUUID/risk-assessments/:riskAssessmentId/additional-accidents`,
  )
  async addContractorAdditionalAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddContractorAdditionalRiskFactorItemParamsDto,
    @Body()
    body: AddAdditionalRiskFactorBodyDto,
    @UploadedFiles()
    files: {
      additional_accident_images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const findContractorDto = new FindContractorDto();
    findContractorDto.contractorUUID = params.contractorUUID;
    const paramsDto = new AddAdditionalRiskFactorDto();
    if (
      files.additional_accident_images &&
      files.additional_accident_images.length
    ) {
      const additionalAccidentImgUploadParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.additional_accident_images[0],
        prefix: CONTRACTOR_PREFIX,
        resourceUUID: params.contractorUUID,
      });
      const additionalAccidentImageUrl =
        await this.multerService.uploadPrivateFile(
          additionalAccidentImgUploadParam,
        );
      paramsDto.imgURL = additionalAccidentImageUrl;
    }
    const permissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        new FindContractorPermissionProfileDto({
          userUUID: requester.uuid,
          contractorUUID: params.contractorUUID,
        }),
      );
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.permissionProfileUUID = permissionProfile.uuid;
    paramsDto.profileType = ContractorPermissionProfile.name;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.text = body.text;
    paramsDto.name = permissionProfile.name;
    return await executeOperationWithTransaction(async (session) => {
      const contractor = await this.contractorsService.findOneContractorInMongo(
        findContractorDto,
        session,
      );
      paramsDto.contractorName = contractor.name;
      paramsDto.affiliatedCompany = contractor.name;
      return await this.documentsService.addAdditionalRiskFactor(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `시공사 위험성평가 추가위험요인 삭제 API.`,
    description: `시공사 위험성평가 추가위험요인 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `추가위험요인 삭제될 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `추가위험요인 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
  @Delete(
    `:contractorUUID/risk-assessments/:riskAssessmentId/additional-risk-factors`,
  )
  async deleteContractorAdditionalRiskFactor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorAdditionalRiskFactorItemParamsDto,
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
    summary: `시공사 위험성평가 추가위험요인 수정(이미지,텍스트) API.`,
    description: `시공사 위험성평가 추가위험요인 수정(이미지,텍스트) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `추가위험요인 문서 소유한 시공사 uuid`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
    `:contractorUUID/risk-assessments/:riskAssessmentId/additional-accidents`,
  )
  async modifyContractorAdditionalAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ModifyContractorAdditionalRiskFactorItemParamsDto,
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
        prefix: CONTRACTOR_PREFIX,
        resourceUUID: params.contractorUUID,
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
    summary: `시공사 위험성평가 조치결과(이행확인) 추가 API.`,
    description: `시공사 위험성평가 조치결과(이행확인) 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `위험성평가 이행확인 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `위험성평가 이행확인 추가될 문서의 _id(ObjectId)`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_TAKE_ACTION_RESULT_IMAGES, maxCount: 1 },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
  @Post(
    `:contractorUUID/risk-assessments/:riskAssessmentId/take-action-results`,
  )
  async addContractorTakeActionResult(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddContractorTakeActionResultItemParamsDto,
    @Body()
    body: AddTakeActionResultBodyDto,
    @UploadedFiles()
    files: {
      take_action_result_images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const findContractorDto = new FindContractorDto();
    findContractorDto.contractorUUID = params.contractorUUID;
    const paramsDto = new AddTakeActionResultItemDto();
    if (
      files.take_action_result_images &&
      files.take_action_result_images.length
    ) {
      const additionalAccidentImgUploadParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.take_action_result_images[0],
        prefix: CONTRACTOR_PREFIX,
        resourceUUID: params.contractorUUID,
      });
      const additionalAccidentImageUrl =
        await this.multerService.uploadPrivateFile(
          additionalAccidentImgUploadParam,
        );
      paramsDto.imgURL = additionalAccidentImageUrl;
    }
    const permissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        new FindContractorPermissionProfileDto({
          userUUID: requester.uuid,
          contractorUUID: params.contractorUUID,
        }),
      );
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.permissionProfileUUID = permissionProfile.uuid;
    paramsDto.profileType = ContractorPermissionProfile.name;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.text = body.text;
    paramsDto.majorCategory = body.majorCategory;
    paramsDto.subCategory = body.subCategory;
    paramsDto.riskFactorCategory = body.riskFactorCategory;
    paramsDto.counterMeasureCategory = body.counterMeasureCategory;
    paramsDto.name = permissionProfile.name;
    return await executeOperationWithTransaction(async (session) => {
      const contractor = await this.contractorsService.findOneContractorInMongo(
        findContractorDto,
        session,
      );
      paramsDto.contractorName = contractor.name;
      paramsDto.affiliatedCompany = contractor.name;
      return await this.documentsService.addTakeActionResultItem(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `시공사 위험성평가 조치결과(이행확인) 삭제 API.`,
    description: `시공사 위험성평가 조치결과(이행확인) 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `조치결과(이행확인) 삭제될 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `조치결과(이행확인) 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
  @Delete(
    `:contractorUUID/risk-assessments/:riskAssessmentId/take-action-results`,
  )
  async deleteContractorTakeActionResult(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorTakeActionResultItemParamsDto,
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
    summary: `시공사 위험성평가 조치결과(이행확인) 수정(이미지,텍스트) API.`,
    description: `시공사 위험성평가 조치결과(이행확인) 수정(이미지,텍스트) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `조치결과(이행확인) 문서 소유한 시공사 uuid`,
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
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
    `:contractorUUID/risk-assessments/:riskAssessmentId/take-action-results`,
  )
  async modifyContractorTakeActionResult(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ModifyContractorTakeActionResultItemParamsDto,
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
        prefix: CONTRACTOR_PREFIX,
        resourceUUID: params.contractorUUID,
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
    summary: `시공사 위험성평가, tbm, 작업계획서 삭제(soft remove) API.`,
    description: `시공사 위험성평가, tbm, 작업계획서 삭제(soft remove) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 위험성평가,tbm,작업계획서 문서.`,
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
    name: `contractorUUID`,
    description: `삭제될 문서 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Delete(`:contractorUUID/risk-assessments/:riskAssessmentId`)
  async softRemoveContractorDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteContractorRiskAssessmentItemParamsDto,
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
    summary: `시공사 위험성 평가 문서 작업기간 수정 API.`,
    description: `시공사 위험성 평가 문서 작업기간 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `contractorUUID`,
    description: `위험성평가 문서 작업기간 수정될 시공사의 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `작업기간 수정될 위험성 평가 문서 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Patch(`:contractorUUID/risk-assessments/:documentId/duration`)
  async modifyContractorRiskAssessmentDocumentDuration(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateContractorDocumentDurationParamsDto,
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
    summary: `시공사 위험성 평가 문서 작업공종 수정(최초랑 정기만) API.`,
    description: `시공사 위험성 평가 문서 작업공종 수정(최초랑 정기만) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
  @Patch(`:contractorUUID/risk-assessments/:documentId/construction-types`)
  async modifyContractorRiskAssessmentDocumentConstructionTypes(
    @Param() params: ModifyFirstAndRegularRiskAssessmentDocumentParamsDto,
    @Query()
    query: ModifyFirstAndRegularRiskAssessmentDocumentByContractorQueryDto,
    @Body() body: ModifyFirstAndRegularRiskAssessmentDocumentBodyDto,
  ): Promise<{
    document: RiskAssessmentDocumentDocument;
  }> {
    return await executeOperationWithTransaction(async (session) => {
      const resourceUUID = query.partnerCompanyUUID
        ? {
            partnerCompanyUUID: query.partnerCompanyUUID,
          }
        : {
            contractorUUID: params.contractorUUID,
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
    summary: `시공사 위험성 평가 문서 작업공종 수정(수시만) API.`,
    description: `시공사 위험성 평가 문서 작업공종 수정(수시만) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    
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
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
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
    `:contractorUUID/occasional-risk-assessments/:documentId/construction-types`,
  )
  async modifyContractorOccasionalRiskAssessmentDocumentConstructionTypes(
    @Param() params: ModifyFirstAndRegularRiskAssessmentDocumentParamsDto,
    @Query()
    query: ModifyFirstAndRegularRiskAssessmentDocumentByContractorQueryDto,
    @Body() body: ModifyOccasionalRiskAssessmentDocumentBodyDto,
  ): Promise<{
    document: OccasionalRiskAssessmentDocumentDocument;
  }> {
    return await executeOperationWithTransaction(async (session) => {
      const resourceUUID = query.partnerCompanyUUID
        ? {
            partnerCompanyUUID: query.partnerCompanyUUID,
          }
        : {
            contractorUUID: params.contractorUUID,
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
