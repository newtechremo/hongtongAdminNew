import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Patch,
  Post,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { DocumentsService } from './documents.service';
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
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';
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
import {
  executeOperationWithTransaction,
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { DataSource } from 'typeorm';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { RemoLogger } from '../../logger/RemoLogger';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { RequestQuery } from '../../decorators/RequestQuery';
import {
  GetRiskCategoryQueryDto,
  SearchTongPlaceCategoryTypeParamsDto,
} from './dto/search-risk-category.dto';
import {
  SearchRiskFactorCategorySuccessResponse,
  SearchRiskMajorCategorySuccessResponse,
} from './responses/search-risk-category.success.response';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  CreateTongPlaceRiskMajorCategoryBodyDto,
  CreateTongPlaceRiskMajorCategoryDto,
  CreateTongPLaceRiskMajorCategoryParamsDto,
  CreateTongPlaceRiskSubCategoryBodyDto,
  CreateTongPlaceRiskSubCategoryDto,
  CreateTongPlaceRiskSubCategoryParamsDto,
} from './dto/create-risk-category.dto';
import {
  CreateRiskSubCategorySuccessResponse,
  CreateTongPlaceRiskMajorCategorySuccessResponse,
} from './responses/create-risk-category.success.response';
import {
  DeleteTongPlaceRiskMajorCategoryDto,
  DeleteTongPlaceRiskMajorCategoryParamsDto,
  DeleteTongPlaceRiskSubCategoryDto,
  DeleteTongPlaceRiskSubCategoryParamsDto,
} from './dto/delete-risk-category.dto';
import {
  DeletePartnerCompanyRiskMajorCategorySuccessResponse,
  DeleteTongPlaceRiskSubCategorySuccessResponse,
} from './responses/delete-risk-category.success.response';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import {
  ApprovalItemDocumentBaseResponse,
  CreateFirstAssessmentDocumentSuccessResponse,
  CreateRegularRiskAssessmentDocumentSuccessResponse,
} from './responses/create-first-assessment-document.success.response';
import {
  CreateContractorFirstRiskAssessmentDocumentDto,
  CreateTBMDocumentDto,
  CreateTongPlaceDocumentParamsDto,
  CreateTongPlaceFirstRiskAssessmentDocumentBodyDto,
  CreateTongPlaceTBMDocumentBodyDto,
} from './dto/create-document.dto';
import { FirstRiskAssessmentDocumentDocument } from './schemas/first-risk-assessment-document.schema';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { FindApprovalLineDto } from '../approval-lines/dto/find-approval-line.dto';
import {
  CreateContractorOccasionalRiskLevelAssessmentDocumentDto,
  CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
  CreateTongPlaceOccasionalRiskLevelAssessmentDocumentBodyDto,
} from './dto/create-occasional-risk-level-assessment.dto';
import { OccasionalRiskAssessmentDocumentDocument } from './schemas/occasional-risk-assessment-document.schema';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { plainToInstance } from 'class-transformer';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import {
  CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto,
  CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
  CreateTongPlaceOccasionalRiskFrequencyAssessmentDocumentBodyDto,
} from './dto/create-occasional-risk-frequency-assessment.dto';
import {
  UpdateTongPlaceApprovalItemDto,
  UpdateTongPlaceApprovalItemParamsDto,
} from './dto/update-approval-line.dto';
import {
  DeleteReviewItemFromTongPlaceDocumentDto,
  DeleteReviewItemFromTongPlaceDocumentParamsDto,
  DeleteReviewItemQueryDto,
} from './dto/delete-review-item.dto';
import {
  CreateReviewItemBodyDto,
  CreateReviewItemDto,
  CreateTongPlaceReviewItemParamsDto,
} from './dto/create-review-item.dto';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import {
  AddAChaAccidentItemBodyDto,
  AddAChaAccidentItemDto,
  AddCircuitAcceptablePointItemBodyDto,
  AddCircuitAcceptablePointItemDto,
  AddTongPlaceAChaAccidentItemParamsDto,
  AddTongPlaceCircuitAcceptablePointItemParamsDto,
  CreateAChaAccidentItemDto,
  CreateNoteItemDto,
} from './dto/create-optional-information.dto';
import {
  DeleteAChaAccidentItemDto,
  DeleteAChaAccidentItemQueryDto,
  DeleteCircuitAcceptablePointItemDto,
  DeleteCircuitAcceptablePointItemQueryDto,
  DeleteTongPlaceAChaAccidentItemParamsDto,
  DeleteTongPlaceCircuitAcceptablePointItemParamsDto,
} from './dto/delete-optional-information.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  FILE_KEY_ADDITIONAL_ACCIDENT_IMAGES,
  FILE_KEY_TAKE_ACTION_RESULT_IMAGES,
  FILE_KEY_TBM_IMAGES,
} from '../../constants/FileMimeConstants';
import {
  AddAdditionalRiskFactorBodyDto,
  AddAdditionalRiskFactorDto,
  AddTongPlaceAdditionalRiskFactorItemParamsDto,
} from './dto/create-additional-risk-factor.dto';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { TONG_PLACE_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ConfigService } from '@nestjs/config';
import {
  DeleteAdditionalRiskFactorItemDto,
  DeleteAdditionalRiskFactorQueryDto,
  DeleteTongPlaceAdditionalRiskFactorItemParamsDto,
} from './dto/delete-additional-risk-factor.dto';
import { generateJobTitleStringWithPermissionProfile } from './utils/generate-job-title-string';
import {
  ModifyAdditionalRiskFactorBodyDto,
  ModifyAdditionalRiskFactorItemDto,
  ModifyTongPlaceAdditionalRiskFactorItemParamsDto,
} from './dto/update-additional-risk-factor.dto';
import {
  AddTakeActionResultBodyDto,
  AddTakeActionResultItemDto,
  AddTongPlaceTakeActionResultItemParamsDto,
} from './dto/create-take-action-result.dto';
import {
  DeleteTakeActionResultItemDto,
  DeleteTakeActionResultQueryDto,
  DeleteTongPlaceTakeActionResultItemParamsDto,
} from './dto/delete-take-action-result.dto';
import {
  ModifyTakeActionResultItemBodyDto,
  ModifyTakeActionResultItemDto,
  ModifyTongPlaceTakeActionResultItemParamsDto,
} from './dto/update-take-action-result.dto';
import {
  DeleteRiskAssessmentItemDto,
  DeleteTongPlaceRiskAssessmentItemParamsDto,
} from './dto/delete-risk-assessment.dto';
import { RegularRiskAssessmentDocumentDocument } from './schemas/regular-risk-assessment-document.schema';
import { FindOneDetailAssessmentDocumentsSuccessResponse } from './responses/find-assessment-document.success.response';
import {
  UpdateDocumentDurationBodyDto,
  UpdateDocumentDurationDto,
  UpdateTongPlaceDocumentDurationParamsDto,
} from './dto/update-document.dto';
import { RiskAssessmentDocumentDocument } from './schemas/risk-assessment-document.schema';
import { AChaAccidentDocumentBaseResponse } from './responses/create-simple-text.success.response';
import {
  CreateTbmAChaAccidentBodyDto,
  CreateTbmAChaAccidentDto,
  CreateTongPlaceTBMAChaAccidentItemParamsDto,
} from './dto/create-tbm-acha-accident.dto';
import {
  DeleteTbmAChaAccidentDto,
  DeleteTongPlaceTBMAChaAccidentItemParamsDto,
} from './dto/delete-tbm-acha-accident.dto';
import { NoteDocumentBaseResponse } from './responses/create-tbm-document.success.response';
import {
  CreateTbmAChaNoteBodyDto,
  CreateTbmNoteDto,
  CreateTongPlaceTBMNoteItemParamsDto,
} from './dto/create-tbm-note.dto';
import {
  DeleteTbmNoteDto,
  DeleteTongPlaceTBMNoteItemParamsDto,
} from './dto/delete-tbm-note.dto';
import {
  UpdateTBMDocumentBodyDto,
  UpdateTBMDocumentDto,
  UpdateTongPlaceTBMDocumentParamsDto,
} from './dto/update-tbm-document.dto';
import {
  AddTBMImageBodyDto,
  AddTBMImageDto,
  AddTongPlaceTBMImageParamsDto,
} from './dto/create-tbm-image.dto';
import {
  DeleteTBMImageQueryDto,
  DeleteTongPlaceTBMImageParamsDto,
} from './dto/delete-tbm-image.dto';
import { DeleteSingleFileParamsDto } from '../../aws/multerStorageService/dto/delete-file-params.dto';
import { Profile } from '../profiles/entities/profile.entity';
import { CreateFCMMessageDto } from '../emergency-sirens/dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { FcmService } from '../emergency-sirens/fcm.service';
import { Environment } from '../../utils/EnvValidator';
import { TBMDocument, TBMDocumentSchema } from './schemas/tbm-document.schema';
import { SendTBMDocumentDto } from './dto/send-tbm-document.dto';
import { ApprovalItem } from '../approval-items/entities/approval-item.entity';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { AttendancesService } from '../attendances/attendances.service';
import { FindTongPlaceAttendanceForInitConfirmListDto } from '../attendances/dto/find-attendance-for-init-confirm-list.dto';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { CheckDocumentsService } from './check-documents.service';
import { CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto } from './dto/init-confirm-list-with-attendance-history.dto';
import { DocumentsFcmService } from './documents-fcm.service';
import { UsersService } from '../users/users.service';
import {
  NotifyDocumentToApproversDTO,
  NotifyDocumentToUnConfirmUsersDTO,
} from './dto/notify-document.dto';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';
import { dateTransformToTongPlaceTimeZoneStartOf } from './utils/date-transform';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/documents/tong-places'])
@Controller({ version: '1', path: RESOURCE_ENUM['/documents/tong-places'] })
export class DocumentsTongPlacesController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly documentsService: DocumentsService,
    private readonly checkDocumentsService: CheckDocumentsService,
    private readonly riskCategoriesService: RiskCategoriesService,
    private readonly approvalLinesService: ApprovalLinesService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly attendancesService: AttendancesService,
    private readonly documentsFCMService: DocumentsFcmService,
    private readonly usersService: UsersService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly fcmService: FcmService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `단독현장 최초 위험성 평가 문서 생성 API.`,
    description: `단독현장 최초 위험성 평가 문서 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `최초 위험성평가 문서 생성될 단독현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Post(`:tongPlaceUUID`)
  async createTongPlaceFirstAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPlaceDocumentParamsDto,
    @Body() body: CreateTongPlaceFirstRiskAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    firstAssessmentDocument: FirstRiskAssessmentDocumentDocument;
  }> {
    const paramsDto = new CreateContractorFirstRiskAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { tongPlaceUUID } = params;
    const { approveLineUUID, startDate, endDate, constructionTypes } = body;
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [tongPlace, tongPlaceEntity, approvalLine] = await Promise.all([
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
        paramsDto.approvalLine = approvalLine;
        paramsDto.constructionTypes = constructionTypes;
        paramsDto.isSingleTongPlaceDocument = true;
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
    summary: `단독현장 정기 위험성 평가 문서 생성 API.`,
    description: `단독현장 정기 위험성 평가 문서 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `최초 위험성평가 문서 생성될 단독현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Post(`:tongPlaceUUID/regular-risk-assessments`)
  async createTongPlaceRegularRiskAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPlaceDocumentParamsDto,
    @Body() body: CreateTongPlaceFirstRiskAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    regularRiskAssessmentDocument: RegularRiskAssessmentDocumentDocument;
  }> {
    const paramsDto = new CreateContractorFirstRiskAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { tongPlaceUUID } = params;
    const { approveLineUUID, startDate, endDate, constructionTypes } = body;
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [tongPlace, tongPlaceEntity, approvalLine] = await Promise.all([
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
        paramsDto.approvalLine = approvalLine;
        paramsDto.constructionTypes = constructionTypes;
        paramsDto.isSingleTongPlaceDocument = true;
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
                  new FindTongPlaceAttendanceForInitConfirmListDto({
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
    summary: `단독현장 수시 위험성 평가 문서 (위험강도) 생성 API.`,
    description: `단독현장 수시 위험성 평가 문서 (위험강도) 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `수시 위험성평가 문서 생성될 단독현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Post(`:tongPlaceUUID/occasional-risk-assessments/risk-level`)
  async createTongPlaceOccasionalRiskLevelAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPlaceDocumentParamsDto,
    @Body() body: CreateTongPlaceOccasionalRiskLevelAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    occasionalAssessmentDocument: OccasionalRiskAssessmentDocumentDocument;
  }> {
    const paramsDto =
      new CreateContractorOccasionalRiskLevelAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { tongPlaceUUID } = params;
    const {
      approveLineUUID,
      startDate,
      endDate,
      constructionTypes,
      isUseOptionalInformationInput,
      optionalInformation,
    } = body;
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const findTongPlacePermissionProfileDto =
      new FindTongPlacePermissionProfileDto({
        userUUID: req.decodedToken.user.user.uuid,
        tongPlaceUUID: tongPlaceUUID,
      });
    const permissionProfile =
      await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
        findTongPlacePermissionProfileDto,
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
            itemDto.affiliatedCompany = (
              permissionProfile.tongPlace as TongPlace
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
        const [tongPlace, tongPlaceEntity, approvalLine] = await Promise.all([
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
        paramsDto.approvalLine = approvalLine;
        paramsDto.isSingleTongPlaceDocument = true;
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
                  new FindTongPlaceAttendanceForInitConfirmListDto({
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
    summary: `단독현장 수시 위험성 평가 문서 (위험빈도) 생성 API.`,
    description: `단독현장 수시 위험성 평가 문서 (위험빈도) 생성 API API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `수시 위험성평가 문서 생성될 단독현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Post(`:tongPlaceUUID/occasional-risk-assessments/risk-frequency`)
  async createTongPlaceOccasionalRiskFrequencyAssessmentDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPlaceDocumentParamsDto,
    @Body()
    body: CreateTongPlaceOccasionalRiskFrequencyAssessmentDocumentBodyDto,
    @Req() req: Request,
  ): Promise<{
    occasionalAssessmentDocument: OccasionalRiskAssessmentDocumentDocument;
  }> {
    const paramsDto =
      new CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto();
    paramsDto.authorName = req.decodedToken.user.user.profile.name;
    const { tongPlaceUUID } = params;
    const {
      approveLineUUID,
      startDate,
      endDate,
      constructionTypes,
      isUseOptionalInformationInput,
      optionalInformation,
    } = body;
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const findTongPlacePermissionProfileDto =
      new FindTongPlacePermissionProfileDto({
        userUUID: req.decodedToken.user.user.uuid,
        tongPlaceUUID: tongPlaceUUID,
      });
    const permissionProfile =
      await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
        findTongPlacePermissionProfileDto,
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
            itemDto.affiliatedCompany = (
              permissionProfile.tongPlace as TongPlace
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
        const [tongPlace, tongPlaceEntity, approvalLine] = await Promise.all([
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
        paramsDto.approvalLine = approvalLine;
        paramsDto.isSingleTongPlaceDocument = true;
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
                  new FindTongPlaceAttendanceForInitConfirmListDto({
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
    summary: `현장 TBM 문서 생성 API.`,
    description: `현장 TBM 문서 생성 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `TBM 문서 생설할 현장 uuid`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([{ name: FILE_KEY_TBM_IMAGES, maxCount: 10 }]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Post(`:tongPlaceUUID/tbm-assessments`)
  async createTongPlaceTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPlaceDocumentParamsDto,
    @Body()
    body: CreateTongPlaceTBMDocumentBodyDto,
    @UploadedFiles()
    files: {
      tbm_images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { tongPlaceUUID } = params;
    const { approveLineUUID } = body;
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const findTongPlacePermissionProfileDto =
      new FindTongPlacePermissionProfileDto({
        userUUID: req.decodedToken.user.user.uuid,
        tongPlaceUUID: tongPlaceUUID,
      });
    const paramsDto = new CreateTBMDocumentDto();
    if (files && files.tbm_images && files.tbm_images.length) {
      paramsDto.tbmImages = await Promise.all(
        files.tbm_images.map((tbmImage) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: tbmImage,
              prefix: TONG_PLACE_PREFIX,
              resourceUUID: params.tongPlaceUUID,
            }),
          ),
        ),
      );
    }
    const permissionProfile =
      await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
        findTongPlacePermissionProfileDto,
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
          const [tongPlace, tongPlaceEntity, approvalLine] = await Promise.all([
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
          // if (
          //   moment
          //     .tz(
          //       moment
          //         .tz(new Date(), tongPlaceEntity.timeZoneLocale)
          //         .startOf('day')
          //         .toDate(),
          //       tongPlaceEntity.timeZoneLocale,
          //     )
          //     .isSame(new Date(tbmDocument.workingDay), 'day')
          // ) {
          //   const { tongPlaceAttendances, tongPlaceAttendanceInfos } =
          //     await this.attendancesService.findTongPlaceAttendanceForInitRiskAssessmentConfirmAndUnConfirmList(
          //       new FindTongPlaceAttendanceForInitConfirmListDto({
          //         tongPlaceEntity,
          //       }),
          //       queryRunner,
          //     );
          //   const { riskAssessmentUnConfirmedList } =
          //     await this.documentsService.initRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistory(
          //       new InitRiskAssessmentConfirmListWithAttendanceHistoryDto({
          //         document: tbmDocument,
          //         tongPlace: tongPlaceEntity,
          //         attendances: tongPlaceAttendances,
          //         attendanceInfos: tongPlaceAttendanceInfos,
          //       }),
          //       session,
          //     );
          //   return {
          //     tbmDocument: tbmDocument.toJSON(),
          //     approvalLine,
          //     riskAssessmentUnConfirmedList,
          //   };
          // }
          const initResult =
            await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
              new CallInitRiskAssessmentConfirmAndUnConfirmListWithAttendanceHistoryDto(
                {
                  attendancesService: this.attendancesService,
                  documentsService: this.documentsService,
                  document: tbmDocument,
                  tongPlaceEntity,
                  findAttendanceForInitConfirmListDto:
                    new FindTongPlaceAttendanceForInitConfirmListDto({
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
          return { tbmDocument: tbmDocument.toJSON(), approvalLine };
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
    summary: `현장 TBM 문서에 이미지 추가 API.`,
    description: `현장 TBM 문서에 이미지 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `TBM 문서에 이미지 추가 현장 uuid`,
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
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Patch(`:tongPlaceUUID/tbm-assessments/:documentId/tbm-images`)
  async addTongPlaceImageToTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddTongPlaceTBMImageParamsDto,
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
          prefix: TONG_PLACE_PREFIX,
          resourceUUID: params.tongPlaceUUID,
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
    summary: `현장 TBM 문서에 이미지 제거 API.`,
    description: `현장 TBM 문서에 이미지 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `TBM 문서에 이미지 제거 현장 uuid`,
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
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Delete(`:tongPlaceUUID/tbm-assessments/:documentId/tbm-images`)
  async removeTongPlaceImageFromTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceTBMImageParamsDto,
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
    summary: `현장 TBM 문서 수정(작업일,위험요인,개선대책,작업내용) API.`,
    description: `현장 TBM 문서 생성(작업일,위험요인,개선대책,작업내용) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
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
    name: `tongPlaceUUID`,
    description: `TBM 문서 수정할 현장 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `수정될 TBM 문서 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(`:tongPlaceUUID/tbm-assessments/:documentId`)
  async updateTongPlaceTBMDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateTongPlaceTBMDocumentParamsDto,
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
        const tongPlaceEntity =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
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
    summary: `단독현장 작업공종 대분류 생성 API.`,
    description: `단독현장 작업공종 대분류 생성 API.(현장에 생성됨) ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 단독현장(현장) 작업공종 대분류.`,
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
    name: `tongPlaceUUID`,
    description: `작업공종 대분류 생성될 단독현장의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Post(`:tongPlaceUUID/risk-categories/major`)
  async createTongPlaceMajorRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPLaceRiskMajorCategoryParamsDto,
    @Body() body: CreateTongPlaceRiskMajorCategoryBodyDto,
  ) {
    const paramsDto = new CreateTongPlaceRiskMajorCategoryDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.text = body.text;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.saveTongPlaceRiskMajorCategory(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `현장 작업공종 대분류 삭제(포함된 소분류, 위험요인,개선대책 까지) API.`,
    description: `현장 작업공종 대분류 삭제(포함된 소분류, 위험요인,개선대책 까지) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 현장 작업공종 대분류.`,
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
    name: `tongPlaceUUID`,
    description: `작업공종 대분류 삭제할 현장의 uuid`,
  })
  @ApiParam({
    name: `majorCategoryUUID`,
    description: `삭제할 작업공종 대분류 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Delete(`:tongPlaceUUID/risk-categories/major/:majorCategoryUUID`)
  async deleteTongPlaceMajorRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceRiskMajorCategoryParamsDto,
  ) {
    const paramsDto = new DeleteTongPlaceRiskMajorCategoryDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.majorCategoryUUID = params.majorCategoryUUID;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.deleteTongPlaceRiskMajorCategory(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `단독현장 작업공종 소분류 생성 API.`,
    description: `단독현장 작업공종 소분류 생성 API(현장에 생성됨). ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 단독현장 작업공종 소분류.`,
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
    name: `tongPlaceUUID`,
    description: `작업공종 소분류 생성될 단독현장의 uuid`,
  })
  @ApiParam({
    name: `majorCategoryUUID`,
    description: `현장 작업공종 대분류 UUID`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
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
  @Post(`:tongPlaceUUID/risk-categories/major/:majorCategoryUUID/sub`)
  async createTongPlaceSubRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPlaceRiskSubCategoryParamsDto,
    @Body() body: CreateTongPlaceRiskSubCategoryBodyDto,
  ) {
    const paramsDto = new CreateTongPlaceRiskSubCategoryDto();
    paramsDto.majorCategoryUUID = body.majorCategoryUUID;
    paramsDto.text = body.text;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.saveTongPlaceRiskSubCategory(
          paramsDto,
          params.tongPlaceUUID,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `현장 작업공종 소분류 삭제(포함된 위험요인,개선대책 까지) API.`,
    description: `현장 작업공종 소분류 삭제(포함된 위험요인,개선대책 까지) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 현장 작업공종 소분류.`,
    type: DeleteTongPlaceRiskSubCategorySuccessResponse,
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
    description: `작업공종 소분류 삭제할 현장의 uuid`,
  })
  @ApiParam({
    name: `majorCategoryUUID`,
    description: `삭제할 소분류가 포함된 작업공종 대분류 uuid`,
  })
  @ApiParam({
    name: `subCategoryUUID`,
    description: `삭제할 작업공종 소분류 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
    `:tongPlaceUUID/risk-categories/major/:majorCategoryUUID/sub/:subCategoryUUID`,
  )
  async deleteTongPlaceSubRiskCategory(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceRiskSubCategoryParamsDto,
  ) {
    const paramsDto = new DeleteTongPlaceRiskSubCategoryDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.majorCategoryUUID = params.majorCategoryUUID;
    paramsDto.subCategoryUUID = params.subCategoryUUID;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.riskCategoriesService.deleteTongPlaceRiskSubCategory(
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `단독현장 작업 공종(대분류) 검색 API.`,
    description: `단독현장 작업 공종(대분류) 검색 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 단독현장 대분류 리스트.`,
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
    name: `tongPlaceUUID`,
    description: `작업 공종 검색할 현장 uuid`,
  })
  @ApiQuery({
    type: () => GetRiskCategoryQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Get(':tongPlaceUUID/risk-categories/major')
  async searchTongPlaceMajorRiskCategories(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchTongPlaceCategoryTypeParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetRiskCategoryQueryDto,
  ) {
    return await this.riskCategoriesService.searchTongPlaceMajorCategories(
      params,
      query,
    );
  }

  @ApiOperation({
    summary: `단독현장 작업 공종(위험요인) 검색 API.`,
    description: `단독현장 작업 공종(위험요인) 검색 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `작업 공종 검색할 단독현장 uuid`,
  })
  @ApiQuery({
    type: () => GetRiskCategoryQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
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
  @Get(':tongPlaceUUID/risk-categories/risk-factor')
  async searchTongPlaceRiskFactorCategories(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchTongPlaceCategoryTypeParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetRiskCategoryQueryDto,
  ) {
    return await this.riskCategoriesService.searchTongPlaceRiskFactorCategories(
      params,
      query,
    );
  }

  @ApiOperation({
    summary: `현장 문서 서명 API.`,
    description: `현장 문서 서명 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `현장 UUID`,
  })
  @ApiParam({
    name: `approvalItemId`,
    description: `서명 상태 토글 시킬 approval Item 의 ObjectId(_id)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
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
    '/document/:documentId/tong-places/:tongPlaceUUID/approval-lines/approval-items/:approvalItemId',
  )
  async toggleApproveStateInDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateTongPlaceApprovalItemParamsDto,
    @Req() req: Request,
  ) {
    const requesterProfileUUID = req.decodedToken.user.user.profile.uuid;
    const paramsDto = new UpdateTongPlaceApprovalItemDto();
    paramsDto.documentId = params.documentId;
    paramsDto.approvalItemId = params.approvalItemId;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.profileUUID = requesterProfileUUID;
    return await executeOperationWithTransaction(async (session) => {
      return await this.documentsService.toggleApproveState(paramsDto, session);
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `현장 위험성평가 검토사항 추가 API.`,
    description: `현장 위험성평가 검토사항 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `검토사항 추가될 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `리뷰가 추가될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:tongPlaceUUID/risk-assessments/:riskAssessmentId/review-items`)
  async addTongPlaceReviewItem(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPlaceReviewItemParamsDto,
    @Body()
    body: CreateReviewItemBodyDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new CreateReviewItemDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.name = requester.profile.name;
    paramsDto.uuid = requester.uuid;
    paramsDto.text = body.text;
    paramsDto.constructionTypeId = body.constructionTypeId;
    paramsDto.majorCategoryId = body.majorCategoryId;
    paramsDto.subCategoryId = body.subCategoryId;
    findTongPlaceDto.tongPlaceUUID = params.tongPlaceUUID;
    const permissionProfile =
      await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
        new FindTongPlacePermissionProfileDto({
          userUUID: requester.uuid,
          tongPlaceUUID: params.tongPlaceUUID,
        }),
      );
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.permissionProfileUUID = permissionProfile.uuid;
    paramsDto.profileType = TongPlacePermissionProfile.name;
    return await executeOperationWithTransaction(async (session) => {
      const tongPlace = await this.tongPlacesService.findOneTongPlaceInMongo(
        findTongPlaceDto,
        session,
      );
      paramsDto.affiliatedCompany = tongPlace.name;
      return await this.documentsService.addReviewItem(paramsDto, session);
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `현장 위험성평가 검토사항 삭제 API.`,
    description: `현장 위험성평가 검토사항 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `리뷰가 삭제될 문서의 현장 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `리뷰가 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(`:tongPlaceUUID/risk-assessments/:riskAssessmentId/review-items`)
  async deleteTongPlaceReviewItem(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteReviewItemFromTongPlaceDocumentParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: DeleteReviewItemQueryDto,
  ) {
    const paramsDto = new DeleteReviewItemFromTongPlaceDocumentDto({
      tongPlaceUUID: params.tongPlaceUUID,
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
    summary: `현장 위험성평가 순회점검사항 추가 API.`,
    description: `현장 위험성평가 순회점검사항 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `검토사항 추가될 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `리뷰가 추가될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(
    `:tongPlaceUUID/risk-assessments/:riskAssessmentId/optional-information/circuit-acceptable-points`,
  )
  async addTongPlaceCircuitAcceptablePoint(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddTongPlaceCircuitAcceptablePointItemParamsDto,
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
    summary: `현장 위험성평가 순회점검사항 삭제 API.`,
    description: `현장 위험성평가 순회점검사항 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `순회점검사항 삭제될 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `순회점검사항 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:tongPlaceUUID/risk-assessments/:riskAssessmentId/optional-information/circuit-acceptable-points`,
  )
  async deleteTongPlaceCircuitAcceptablePoint(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceCircuitAcceptablePointItemParamsDto,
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
    summary: `현장 위험성평가 아차사고 추가 API.`,
    description: `현장 위험성평가 아차사고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `아차사고 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `아차사고 추가될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(
    `:tongPlaceUUID/risk-assessments/:riskAssessmentId/optional-information/a-cha-accidents`,
  )
  async addTongPlaceAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddTongPlaceAChaAccidentItemParamsDto,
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
    summary: `현장 아차사고 삭제 API.`,
    description: `현장 아차사고 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `아차사고 삭제될 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `아차사고 삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(
    `:tongPlaceUUID/risk-assessments/:riskAssessmentId/optional-information/a-cha-accidents`,
  )
  async deleteTongPlaceAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceAChaAccidentItemParamsDto,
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
    summary: `현장 위험성평가 추가위험요인 추가 API.`,
    description: `현장 위험성평가 추가위험요인 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `추가위험요인 문서 소유한 현장 uuid`,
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
  @Post(
    `:tongPlaceUUID/risk-assessments/:riskAssessmentId/additional-accidents`,
  )
  async addTongPlaceAdditionalAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddTongPlaceAdditionalRiskFactorItemParamsDto,
    @Body()
    body: AddAdditionalRiskFactorBodyDto,
    @UploadedFiles()
    files: {
      additional_accident_images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const findTongPlaceDto = new FindTongPlaceDto();
    findTongPlaceDto.tongPlaceUUID = params.tongPlaceUUID;
    const paramsDto = new AddAdditionalRiskFactorDto();
    if (
      files.additional_accident_images &&
      files.additional_accident_images.length
    ) {
      const additionalAccidentImgUploadParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.additional_accident_images[0],
        prefix: TONG_PLACE_PREFIX,
        resourceUUID: params.tongPlaceUUID,
      });
      const additionalAccidentImageUrl =
        await this.multerService.uploadPrivateFile(
          additionalAccidentImgUploadParam,
        );
      paramsDto.imgURL = additionalAccidentImageUrl;
    }
    const permissionProfile =
      await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
        new FindTongPlacePermissionProfileDto({
          userUUID: requester.uuid,
          tongPlaceUUID: params.tongPlaceUUID,
        }),
      );
    paramsDto.riskAssessmentId = params.riskAssessmentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.permissionProfileUUID = permissionProfile.uuid;
    paramsDto.profileType = TongPlacePermissionProfile.name;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.text = body.text;
    paramsDto.name = permissionProfile.name;
    return await executeOperationWithTransaction(async (session) => {
      const tongPlace = await this.tongPlacesService.findOneTongPlaceInMongo(
        findTongPlaceDto,
        session,
      );
      paramsDto.affiliatedCompany = tongPlace.name;
      return await this.documentsService.addAdditionalRiskFactor(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `현장 위험성평가 추가위험요인 삭제 API.`,
    description: `현장 위험성평가 추가위험요인 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `추가위험요인 삭제될 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `추가위험요인 삭제될 문서의 _id(ObjectId)`,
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
  @Delete(
    `:tongPlaceUUID/risk-assessments/:riskAssessmentId/additional-risk-factors`,
  )
  async deleteTongPlaceAdditionalRiskFactor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceAdditionalRiskFactorItemParamsDto,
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
    summary: `현장 위험성평가 추가위험요인 수정(이미지,텍스트) API.`,
    description: `현장 위험성평가 추가위험요인 수정(이미지,텍스트) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `추가위험요인 문서 소유한 현장 uuid`,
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
    `:tongPlaceUUID/risk-assessments/:riskAssessmentId/additional-accidents`,
  )
  async modifyTongPlaceAdditionalAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ModifyTongPlaceAdditionalRiskFactorItemParamsDto,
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
        prefix: TONG_PLACE_PREFIX,
        resourceUUID: params.tongPlaceUUID,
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
    summary: `현장 위험성평가 조치결과(이행확인) 추가 API.`,
    description: `현장 위험성평가 조치결과(이행확인) 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `위험성평가 조치결과(이행확인) 문서 소유한 현장 uuid`,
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
  @Post(`:tongPlaceUUID/risk-assessments/:riskAssessmentId/take-action-results`)
  async addTongPlaceTakeActionResult(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddTongPlaceTakeActionResultItemParamsDto,
    @Body()
    body: AddTakeActionResultBodyDto,
    @UploadedFiles()
    files: {
      take_action_result_images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const findTongPlaceDto = new FindTongPlaceDto();
    findTongPlaceDto.tongPlaceUUID = params.tongPlaceUUID;
    const paramsDto = new AddTakeActionResultItemDto();
    if (
      files.take_action_result_images &&
      files.take_action_result_images.length
    ) {
      const additionalAccidentImgUploadParam = new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.take_action_result_images[0],
        prefix: TONG_PLACE_PREFIX,
        resourceUUID: params.tongPlaceUUID,
      });
      const additionalAccidentImageUrl =
        await this.multerService.uploadPrivateFile(
          additionalAccidentImgUploadParam,
        );
      paramsDto.imgURL = additionalAccidentImageUrl;
    }
    const permissionProfile =
      await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
        new FindTongPlacePermissionProfileDto({
          userUUID: requester.uuid,
          tongPlaceUUID: params.tongPlaceUUID,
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
      const tongPlace = await this.tongPlacesService.findOneTongPlaceInMongo(
        findTongPlaceDto,
        session,
      );
      paramsDto.affiliatedCompany = tongPlace.name;
      return await this.documentsService.addTakeActionResultItem(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `현장 위험성평가 조치결과(이행확인) 삭제 API.`,
    description: `현장 위험성평가 조치결과(이행확인) 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    description: `조치결과(이행확인) 삭제될 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `조치결과(이행확인) 삭제될 문서의 _id(ObjectId)`,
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
  @Delete(
    `:tongPlaceUUID/risk-assessments/:riskAssessmentId/take-action-results`,
  )
  async deleteTongPlaceTakeActionResult(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceTakeActionResultItemParamsDto,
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
    summary: `현장 위험성평가 조치결과(이행확인) 수정(이미지,텍스트) API.`,
    description: `현장 위험성평가 조치결과(이행확인) 수정(이미지,텍스트) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `조치결과(이행확인) 문서 소유한 현장 uuid`,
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
    `:tongPlaceUUID/risk-assessments/:riskAssessmentId/take-action-results`,
  )
  async modifyContractorTakeActionResult(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ModifyTongPlaceTakeActionResultItemParamsDto,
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
        prefix: TONG_PLACE_PREFIX,
        resourceUUID: params.tongPlaceUUID,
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
    summary: `현장 위험성평가,tbm 삭제(soft remove) API.`,
    description: `현장 위험성평가,tbm 삭제(soft remove) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 위험성평가,tbm 문서.`,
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
    name: `tongPlaceUUID`,
    description: `삭제될 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `riskAssessmentId`,
    description: `삭제될 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Delete(`:tongPlaceUUID/risk-assessments/:riskAssessmentId`)
  async softRemoveTongPlaceDocument(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceRiskAssessmentItemParamsDto,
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
    summary: `현장의 위험성 평가 문서 작업기간 수정 API.`,
    description: `현장의 위험성 평가 문서 작업기간 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `위험성평가 문서 작업기간 수정될 현장 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `작업기간 수정될 위험성 평가 문서 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Patch(`:tongPlaceUUID/risk-assessments/:documentId/duration`)
  async modifyPartnerCompanyRiskAssessmentDocumentDuration(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateTongPlaceDocumentDurationParamsDto,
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
    summary: `현장 TBM 아차사고 추가 API.`,
    description: `현장 TBM 아차사고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `아차사고 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `아차사고 추가될 TBM 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents`)
  async addTongPlaceTBMAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPlaceTBMAChaAccidentItemParamsDto,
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
    summary: `현장 TBM 아차사고 추가 API.`,
    description: `현장 TBM 아차사고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `아차사고 문서 소유한 현장 uuid`,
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
    `:tongPlaceUUID/tbm-documents/:documentId/a-cha-accidents/:aChaAccidentId`,
  )
  async deleteTongPlaceTBMAChaAccident(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceTBMAChaAccidentItemParamsDto,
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
    summary: `현장 TBM 비고 추가 API.`,
    description: `현장 TBM 비고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `비고 문서 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `비고 추가될 TBM 문서의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Post(`:tongPlaceUUID/tbm-documents/:documentId/notes`)
  async addTongPlaceTBMNote(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateTongPlaceTBMNoteItemParamsDto,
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
    summary: `현장 TBM 비고 삭제 API.`,
    description: `현장 TBM 비고 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    name: `tongPlaceUUID`,
    description: `비고 문서 소유한 현장 uuid`,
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
  @Delete(`:tongPlaceUUID/tbm-documents/:documentId/notes/:noteId`)
  async deleteTongPlaceTBMNote(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteTongPlaceTBMNoteItemParamsDto,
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
}
