import {
  BadRequestException,
  Body,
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
import { plainToInstance } from 'class-transformer';
import { isDateString, isString } from 'class-validator';
import { Request } from 'express';
import * as moment from 'moment-timezone';
import { DataSource } from 'typeorm';
import {
  CONTRACTOR_PREFIX,
  PARTNER_COMPANY_PREFIX,
} from '../../aws/multerStorageService/constants/prefix-constant';
import { DeleteSingleFileParamsDto } from '../../aws/multerStorageService/dto/delete-file-params.dto';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import {
  fileFilterByFieldsSize,
  validateFileCountsAndSizes,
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
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  ADDITIONAL_ATTACHMENTS,
  ATTACHMENTS,
  ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
  FILE_KEY_ADDITIONAL_SAFETY_EDUCATION_IMAGES,
  FILE_KEY_SAFETY_EDUCATION_IMAGES,
} from '../../constants/FileMimeConstants';
import { DOCUMENT_ATTACHMENT_MAX_LENGTH } from '../../constants/MongoConstraintConstants';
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
} from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { ApprovalItem } from '../approval-items/entities/approval-item.entity';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { FindApprovalLineDto } from '../approval-lines/dto/find-approval-line.dto';
import { AttendancesService } from '../attendances/attendances.service';
import { FindAttendancesForSafetyEducationInitConfirmListDto } from '../attendances/dto/find-attendance-for-init-confirm-list.dto';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { ContractorsService } from '../contractors/contractors.service';
import { FindContractorDto } from '../contractors/dto/find-contractor.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { CheckDocumentsService } from '../documents/check-documents.service';
import { DocumentsService } from '../documents/documents.service';
import { ChangeConfirmStateDto } from '../documents/dto/change-confirm-state.dto';
import { CreateDefaultFileDto } from '../documents/dto/create-default-file.dto';
import { AddAChaAccidentItemBodyDto } from '../documents/dto/create-optional-information.dto';
import {
  FindMappedSafetyEducationUnConfirmedAndConfirmedCountItemDto,
  FindMappedSafetyEducationUnConfirmedAndConfirmedCountListDto,
} from '../documents/dto/find-risk-assessment-confirm-list.dto';
import {
  UpdateTongPlaceApprovalItemDto,
  UpdateTongPlaceApprovalItemParamsDto,
} from '../documents/dto/update-approval-line.dto';
import { ConfirmAssessmentDocumentSuccessResponse } from '../documents/responses/confirm-assessment-document.success.response';
import { ApprovalItemDocumentBaseResponse } from '../documents/responses/create-first-assessment-document.success.response';
import { NoteDocumentBaseResponse } from '../documents/responses/create-simple-text.success.response';
import { RiskAssessmentConfirmedListDocument } from '../documents/schemas/risk-assessment-confirmed-list.schema';
import { RiskAssessmentUnConfirmedListDocument } from '../documents/schemas/risk-assessment-unconfirmed-list.schema';
import {
  dateTransformToTongPlaceTimeZoneStartOf,
  getTransformToTimezoneEducationTimeNotKeepLocalTimeCallbackFunction,
} from '../documents/utils/date-transform';
import { generateJobTitleStringWithPermissionProfile } from '../documents/utils/generate-job-title-string';
import { CreateFCMMessageDto } from '../emergency-sirens/dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { FcmService } from '../emergency-sirens/fcm.service';
import { FindPartnerCompanyDto } from '../partner-companies/dto/find-partner-company.dto';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { FindPartnerCompanyJoinToTongPlaceDto } from '../partner-company-join-to-tong-place/dto/find-partner-company-join-to-tong-place.dto';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import {
  FindContractorPermissionProfileDto,
  FindPartnerCompanyPermissionProfileDto,
  FindTongPlacePermissionProfileDto,
} from '../permissions/dto/find-permission-profile.dto';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { User } from '../users/entities/user.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  AddSafetyEducationAttachmentBodyDto,
  AddSafetyEducationAttachmentByPartnerCompanyBodyDto,
  AddSafetyEducationAttachmentByPartnerCompanyDto,
  AddSafetyEducationAttachmentDto,
  AddSafetyEducationImageBodyDto,
  AddSafetyEducationImageByPartnerCompanyBodyDto,
  AddSafetyEducationImageByPartnerCompanyDto,
  AddSafetyEducationImageByPartnerCompanyParamsDto,
  AddSafetyEducationImageDto,
  AddSafetyEducationImageParamsDto,
} from './dto/add-safety-education-image.dto';
import { AddNoteItemDto, AddNoteItemParamsDto } from './dto/create-note.dto';
import { CreateSafetyEducationLatestConfirmDto } from './dto/create-safety-education-latest-confirm.dto';
import {
  CreateContractorSafetyEducationParamsDto,
  CreatePartnerCompanySafetyEducationParamsDto,
  CreateSafetyEducationBodyDto,
  CreateSafetyEducationDto,
  CreateSafetyEducationReviewDto,
} from './dto/create-safety-education.dto';
import {
  DeleteNoteItemDto,
  DeleteNoteItemParamsDto,
} from './dto/delete-note.dto';
import {
  DeleteSafetyEducationAttachmentByPartnerCompanyDto,
  DeleteSafetyEducationAttachmentByPartnerCompanyQueryDto,
  DeleteSafetyEducationAttachmentDto,
  DeleteSafetyEducationAttachmentQueryDto,
  DeleteSafetyEducationImageByPartnerCompanyDto,
  DeleteSafetyEducationImageByPartnerCompanyQueryDto,
  DeleteSafetyEducationImageDto,
  DeleteSafetyEducationImageParamsByPartnerCompanyDto,
  DeleteSafetyEducationImageParamsDto,
  DeleteSafetyEducationImageQueryDto,
} from './dto/delete-safety-education-image.dto';
import {
  FindSafetyEducationLatestConfirmParamsDto,
  GetOverMonthSafetyEducationLatestConfirmDto,
  GetOverMonthSafetyEducationLatestConfirmQueryDto,
} from './dto/find-safety-education-latest-confirm.dto';
import {
  FindLatestOneSafetyEducationByEducationCategoryDto,
  FindLatestOneSafetyEducationByEducationCategoryForPartnerCompanyDto,
  FindLatestOneSafetyEducationByEducationCategoryForPartnerCompanyParamsDto,
  FindLatestOneSafetyEducationByEducationCategoryQueryDto,
  GetAllSafetyEducationDto,
  GetAllSafetyEducationParamsDto,
  GetAllSafetyEducationQueryDto,
  GetOneDetailSafetyEducationDto,
  GetOneDetailSafetyEducationParamsDto,
} from './dto/find-safety-education.dto';
import {
  RemoveSafetyEducationByPartnerCompanyDto,
  RemoveSafetyEducationByPartnerCompanyParamsDto,
  RemoveSafetyEducationDto,
  RemoveSafetyEducationParamsDto,
} from './dto/remove-safety-education.dto';
import { SendSafetyEducationDocumentDto } from './dto/send-safety-education-document.dto';
import {
  UpdateSafetyEducationAllPropertiesBodyDto,
  UpdateSafetyEducationAllPropertiesByPartnerCompanyParamsDto,
  UpdateSafetyEducationAllPropertiesDto,
  UpdateSafetyEducationAllPropertiesParamsDto,
  UpdateSafetyEducationAttachmentItemDto,
} from './dto/update-safety-education-all-properties.dto';
import { UpdateSafetyEducationLatestConfirmDto } from './dto/update-safety-education-latest-confirm';
import {
  ConfirmPartnerCompanySafetyEducationParamsDto,
  ConfirmSafetyEducationBodyDto,
  ConfirmSafetyEducationParamsDto,
  UpdateSafetyEducationBodyDto,
  UpdateSafetyEducationDayByPartnerCompanyDto,
  UpdateSafetyEducationDayByPartnerCompanyParamsDto,
  UpdateSafetyEducationDayDto,
  UpdateSafetyEducationDayParamsDto,
  UpdateSafetyEducationTimeBodyDto,
  UpdateSafetyEducationTimeByPartnerCompanyParamsDto,
  UpdateSafetyEducationTimeDto,
  UpdateSafetyEducationTimeParamsDto,
} from './dto/update-safety-education.dto';
import { SAFETY_EDUCATION_CATEGORY } from './enum/safety-education-category.enum';
import {
  CreateSafetyEducationSuccessBaseResponse,
  SafetyEducationSuccessBaseResponse,
} from './responses/create-safety-education.success.response';
import { GetOverMonthSafetyEducationLatestConfirmSuccessResponse } from './responses/find-safety-education-latest-confirm.success.response';
import { FindSafetyEducationMetaDataSuccessResponse } from './responses/find-safety-education-meta-data.success.response';
import {
  FindOneSafetyEducationDocumentSuccessResponse,
  FindSafetyEducationDocumentsSuccessResponse,
} from './responses/find-safety-education.success.response';
import { SafetyEducationsService } from './safety-educations.service';
import { SafetyEducationLatestConfirmDocument } from './schemas/safety-education-latest-confirm.schema';
import {
  SafetyEducationDocument,
  SafetyEducationSchema,
} from './schemas/safety-education.schema';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/safety-educations'])
@Controller({ version: '1', path: RESOURCE_ENUM['/safety-educations'] })
export class SafetyEducationsController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly safetyEducationsService: SafetyEducationsService,
    private readonly documentsService: DocumentsService,
    private readonly checkDocumentsService: CheckDocumentsService,
    private readonly attendancesService: AttendancesService,
    private readonly approvalLinesService: ApprovalLinesService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly contractorsService: ContractorsService,
    private readonly partnerCompaniesService: PartnerCompaniesService,
    private readonly partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly fcmService: FcmService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `안전교육 교육 구분 및 교육내용 템플릿 데이터 조회 API.`,
    description: `안전교육 교육 구분 및 교육내용 템플릿 데이터 조회.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 안전교육 교육 구분 및 교육내용 템플릿 데이터`,
    type: FindSafetyEducationMetaDataSuccessResponse,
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
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get()
  async getSafetyEducationMetaData() {
    const specialSafetyEducationMetaData =
      this.safetyEducationsService.getSpecialSafetyEducationMetaData();
    const normalSafetyEducationMetaData =
      this.safetyEducationsService.getNormalSafetyEducationMetaDataList();
    return { specialSafetyEducationMetaData, normalSafetyEducationMetaData };
  }

  @ApiOperation({
    summary: `시공사 안전교육 생성 API.`,
    description: `시공사 안전교육 생성 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
    description: `안전교육 생설할 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `안전교육 생설할 현장 uuid`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: FILE_KEY_SAFETY_EDUCATION_IMAGES, maxCount: 10 },
        { name: ATTACHMENTS, maxCount: DOCUMENT_ATTACHMENT_MAX_LENGTH },
      ],
      {
        fileFilter: (
          req: Express.Request,
          file: Express.Multer.File,
          callback: (error: Error | null, acceptFile: boolean) => void,
        ) => {
          if (file.fieldname !== ATTACHMENTS) return callback(null, true);
          const { error, acceptFile } = fileFilterByFieldsSize(
            {
              fieldName: ATTACHMENTS,
              fileSizeLimitBytes: ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
            },
            req,
            file,
          );
          return callback(error, acceptFile);
        },
      },
    ),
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
  @Post(`/contractors/:contractorUUID/tong-places/:tongPlaceUUID`)
  async createContractorSafetyEducationDocument(
    @Param()
    params: CreateContractorSafetyEducationParamsDto,
    @Body()
    body: CreateSafetyEducationBodyDto,
    @UploadedFiles()
    files: {
      safetyEducationImages?: Express.Multer.File[];
      attachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { contractorUUID, tongPlaceUUID } = params;
    const { approveLineUUID } = body;
    const findContractorDto = new FindContractorDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findContractorDto.contractorUUID = contractorUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const paramsDto = new CreateSafetyEducationDto();
    paramsDto.educationCategory = body.educationCategory;
    paramsDto.educationTarget = body.educationTarget;
    paramsDto.safetyEducationMetaData =
      this.safetyEducationsService.getSafetyEducationMetaDataListWithUUIDList(
        body.safetyEducationMetaDataUUIDList,
      );
    paramsDto.educationDate = body.educationDate;
    paramsDto.educationCategorySub = body.educationCategorySub
      ? body.educationCategorySub
      : paramsDto.safetyEducationMetaData
          .map((data) => `${data.sortingIndex}.` + data.title)
          .join('\n');
    if (isString(body.userInputEducationCategory))
      paramsDto.userInputEducationCategory = body.userInputEducationCategory;
    paramsDto.educationContent = body.educationContent;
    paramsDto.educationInstructor = body.educationInstructor;
    paramsDto.targetTypeOfWork = body.targetTypeOfWork;
    paramsDto.educationTarget = body.educationTarget;
    paramsDto.educationalMethods = body.educationalMethod;
    paramsDto.placeOfEducation = body.placeOfEducation;
    validateFileCountsAndSizes(
      files,
      ATTACHMENTS,
      'safety education',
      DOCUMENT_ATTACHMENT_MAX_LENGTH,
      ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
      'all',
    );
    if (
      files &&
      files.safetyEducationImages &&
      files.safetyEducationImages.length
    ) {
      paramsDto.safetyEducationImages = await Promise.all(
        files.safetyEducationImages.map((safetyEducationImage) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: safetyEducationImage,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
            }),
          ),
        ),
      );
    }
    if (files && files.attachments && files.attachments.length) {
      paramsDto.attachments = await Promise.all(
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
    paramsDto.authorName = requester.profile.name;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    if (body.notes) {
      paramsDto.notes = body.notes.map((item) => {
        const dto = new CreateSafetyEducationReviewDto();
        dto.text = item.text;
        dto.authorUUID = requester.uuid;
        return dto;
      });
    }
    const { safetyEducation, approvalLine } =
      await executeQueryAndOperationWithTransaction(
        this.dataSource,
        async (queryRunner, session) => {
          const [
            contractor,
            tongPlaceDocument,
            approvalLine,
            tongPlaceEntity,
            partnerCompanyJoinToTongPlaces,
          ] = await Promise.all([
            this.contractorsService.findOneContractorInMongo(
              findContractorDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
            this.approvalLinesService.findOneApprovalLineWithUserRelation(
              findApprovalLineDto,
              queryRunner,
            ),
            this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
              findTongPlaceDto.tongPlaceUUID,
              {},
              queryRunner,
            ),
            this.partnerCompanyJoinToTongPlacesService.findRelatedPartnerCompanyJoinByTongPlaceUUID(
              new FindPartnerCompanyJoinToTongPlaceDto({
                tongPlaceUUID: findTongPlaceDto.tongPlaceUUID,
              }),
              undefined,
              queryRunner,
            ),
          ]);
          paramsDto.tongPlace = tongPlaceDocument;
          paramsDto.contractor = contractor;
          paramsDto.approvalLine = approvalLine;
          paramsDto.tongPlaceEntity = tongPlaceEntity;
          const targetTimeZone = body.timeZone
            ? body.timeZone
            : tongPlaceEntity.timeZoneLocale;
          paramsDto.educationDate = dateTransformToTongPlaceTimeZoneStartOf(
            tongPlaceEntity,
            isDateString(paramsDto.educationDate)
              ? new Date(paramsDto.educationDate)
              : paramsDto.educationDate,
            targetTimeZone,
          );
          paramsDto.educationTimes = body.educationTimes.map(
            getTransformToTimezoneEducationTimeNotKeepLocalTimeCallbackFunction(
              targetTimeZone,
            ),
          );
          const safetyEducationDocument =
            await this.safetyEducationsService.createSafetyEducation(
              paramsDto,
              queryRunner,
              session,
            );
          const initResult =
            await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
              {
                attendancesService: this.attendancesService,
                documentsService: this.documentsService,
                document: safetyEducationDocument,
                tongPlaceEntity,
                findAttendanceForInitConfirmListDto:
                  new FindAttendancesForSafetyEducationInitConfirmListDto({
                    contractorUUID,
                    partnerCompanyUUIDList: partnerCompanyJoinToTongPlaces.map(
                      (joinData) => joinData.partnerCompany.toString(),
                    ),
                    tongPlaceEntity,
                  }),
              },
              queryRunner,
              session,
            );
          if (initResult) {
            const { riskAssessmentUnConfirmedList } = initResult;
            return {
              safetyEducation: safetyEducationDocument.toJSON(),
              approvalLine,
              riskAssessmentUnConfirmedList,
            };
          }
          return {
            safetyEducation: safetyEducationDocument.toJSON(),
            approvalLine,
          };
        },
        getSerializedErrorHandler(this.logger),
      );
    const nodeENV = this.configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageParam = new CreateFCMMessageDto<SafetyEducationDocument>();
    const dataPayloadDto = new SendSafetyEducationDocumentDto({
      resourceType: SafetyEducationSchema.getCollectionName(),
      data: JSON.parse(
        JSON.stringify({
          _id: safetyEducation._id,
          contractor: safetyEducation.contractor,
          tongPlace: safetyEducation.tongPlace,
        }),
      ),
    });
    messageParam.notification = {
      title: `안전교육`,
      body: `${safetyEducation.educationContent}`,
    };
    messageParam.webpush = {
      notification: {
        title: `안전교육`,
        body: `${safetyEducation.educationContent}`,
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
            title: `안전교육`,
            body: `${safetyEducation.educationContent}`,
          },
          category: 'NEW_MESSAGE_CATEGORY',
        },
        data: dataPayloadDto,
      },
    };
    messageParam.android = {
      priority: AndroidMessagePriorityEnum.high,
      notification: {
        title: `안전교육`,
        body: `${safetyEducation.educationContent}`,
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
    return { safetyEducation };
  }

  @ApiOperation({
    summary: `[작업중]협력사 안전교육 생성 API.`,
    description: `[작업중]협력사 안전교육 생성 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
    FileFieldsInterceptor(
      [
        { name: FILE_KEY_SAFETY_EDUCATION_IMAGES, maxCount: 10 },
        { name: ATTACHMENTS, maxCount: DOCUMENT_ATTACHMENT_MAX_LENGTH },
      ],
      {
        fileFilter: (
          req: Express.Request,
          file: Express.Multer.File,
          callback: (error: Error | null, acceptFile: boolean) => void,
        ) => {
          if (file.fieldname !== ATTACHMENTS) return callback(null, true);
          const { error, acceptFile } = fileFilterByFieldsSize(
            {
              fieldName: ATTACHMENTS,
              fileSizeLimitBytes: ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
            },
            req,
            file,
          );
          return callback(error, acceptFile);
        },
      },
    ),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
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
  @Post(`/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID`)
  async createPartnerCompanySafetyEducationDocument(
    @Param() params: CreatePartnerCompanySafetyEducationParamsDto,
    @Body()
    body: CreateSafetyEducationBodyDto,
    @UploadedFiles()
    files: {
      safetyEducationImages?: Express.Multer.File[];
      attachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { partnerCompanyUUID, tongPlaceUUID } = params;
    const { approveLineUUID } = body;
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    const findApprovalLineDto = new FindApprovalLineDto();
    findPartnerCompanyDto.partnerCompanyUUID = partnerCompanyUUID;
    findTongPlaceDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.tongPlaceUUID = tongPlaceUUID;
    findApprovalLineDto.approvalLineUUID = approveLineUUID;
    const paramsDto = new CreateSafetyEducationDto();
    paramsDto.educationCategory = body.educationCategory;
    paramsDto.educationTarget = body.educationTarget;
    paramsDto.safetyEducationMetaData =
      this.safetyEducationsService.getSafetyEducationMetaDataListWithUUIDList(
        body.safetyEducationMetaDataUUIDList,
      );
    paramsDto.educationDate = body.educationDate;
    paramsDto.educationCategorySub = body.educationCategorySub
      ? body.educationCategorySub
      : paramsDto.safetyEducationMetaData
          .map((data) => `${data.sortingIndex}.` + data.title)
          .join('\n');
    if (isString(body.userInputEducationCategory))
      paramsDto.userInputEducationCategory = body.userInputEducationCategory;
    paramsDto.educationContent = body.educationContent;
    paramsDto.educationInstructor = body.educationInstructor;
    paramsDto.targetTypeOfWork = body.targetTypeOfWork;
    paramsDto.educationTarget = body.educationTarget;
    paramsDto.educationalMethods = body.educationalMethod;
    paramsDto.placeOfEducation = body.placeOfEducation;
    validateFileCountsAndSizes(
      files,
      ATTACHMENTS,
      'safety education',
      DOCUMENT_ATTACHMENT_MAX_LENGTH,
      ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
      'all',
    );
    if (
      files &&
      files.safetyEducationImages &&
      files.safetyEducationImages.length
    ) {
      paramsDto.safetyEducationImages = await Promise.all(
        files.safetyEducationImages.map((safetyEducationImage) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: safetyEducationImage,
              prefix: PARTNER_COMPANY_PREFIX,
              resourceUUID: params.partnerCompanyUUID,
            }),
          ),
        ),
      );
    }

    if (files && files.attachments && files.attachments.length) {
      paramsDto.attachments = await Promise.all(
        files.attachments.map((attachment) =>
          this.multerService.uploadExtensionNotLimitedWithOriginalNamePrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: attachment,
              prefix: PARTNER_COMPANY_PREFIX,
              resourceUUID: params.partnerCompanyUUID,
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
    paramsDto.authorName = requester.profile.name;
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    if (body.notes) {
      paramsDto.notes = body.notes.map((item) => {
        const dto = new CreateSafetyEducationReviewDto();
        dto.text = item.text;
        dto.authorUUID = requester.uuid;
        return dto;
      });
    }

    const { safetyEducation, approvalLine } =
      await executeQueryAndOperationWithTransaction(
        this.dataSource,
        async (queryRunner, session) => {
          const [
            partnerCompany,
            tongPlaceDocument,
            approvalLine,
            tongPlaceEntity,
            partnerCompanyJoinToTongPlaces,
          ] = await Promise.all([
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
            this.approvalLinesService.findOneApprovalLineWithUserRelation(
              findApprovalLineDto,
              queryRunner,
            ),
            this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
              findTongPlaceDto.tongPlaceUUID,
              {},
              queryRunner,
            ),
            this.partnerCompanyJoinToTongPlacesService.findRelatedPartnerCompanyJoinByTongPlaceUUID(
              new FindPartnerCompanyJoinToTongPlaceDto({
                tongPlaceUUID: findTongPlaceDto.tongPlaceUUID,
              }),
              undefined,
              queryRunner,
            ),
          ]);

          paramsDto.tongPlace = tongPlaceDocument;
          paramsDto.partnerCompany = partnerCompany;
          paramsDto.approvalLine = approvalLine;
          paramsDto.tongPlaceEntity = tongPlaceEntity;
          const contractor = await tongPlaceEntity.contractor;

          const targetTimeZone = body.timeZone
            ? body.timeZone
            : tongPlaceEntity.timeZoneLocale;
          paramsDto.educationDate = dateTransformToTongPlaceTimeZoneStartOf(
            tongPlaceEntity,
            isDateString(paramsDto.educationDate)
              ? new Date(paramsDto.educationDate)
              : paramsDto.educationDate,
            targetTimeZone,
          );
          paramsDto.educationTimes = body.educationTimes.map(
            getTransformToTimezoneEducationTimeNotKeepLocalTimeCallbackFunction(
              targetTimeZone,
            ),
          );
          const safetyEducationDocument =
            await this.safetyEducationsService.createSafetyEducation(
              paramsDto,
              queryRunner,
              session,
            );

          const initResult =
            await this.checkDocumentsService.initDocumentConfirmAndUnConfirmListWithHistory(
              {
                attendancesService: this.attendancesService,
                documentsService: this.documentsService,
                document: safetyEducationDocument,
                tongPlaceEntity,
                findAttendanceForInitConfirmListDto:
                  new FindAttendancesForSafetyEducationInitConfirmListDto({
                    contractorUUID: contractor.uuid,
                    partnerCompanyUUIDList: partnerCompanyJoinToTongPlaces.map(
                      (joinData) => joinData.partnerCompany.toString(),
                    ),
                    tongPlaceEntity,
                  }),
              },
              queryRunner,
              session,
            );
          if (initResult) {
            const { riskAssessmentUnConfirmedList } = initResult;
            return {
              safetyEducation: safetyEducationDocument.toJSON(),
              approvalLine,
              riskAssessmentUnConfirmedList,
            };
          }
          return {
            safetyEducation: safetyEducationDocument.toJSON(),
            approvalLine,
          };
        },
        getSerializedErrorHandler(this.logger),
      );

    const nodeENV = this.configService.get('NODE_ENV');
    const dryRun =
      nodeENV === Environment.Local || nodeENV === Environment.Test;
    const messageParam = new CreateFCMMessageDto<SafetyEducationDocument>();
    const dataPayloadDto = new SendSafetyEducationDocumentDto({
      resourceType: SafetyEducationSchema.getCollectionName(),
      data: JSON.parse(
        JSON.stringify({
          _id: safetyEducation._id,
          partnerCompany: safetyEducation.partnerCompany,
          tongPlace: safetyEducation.tongPlace,
        }),
      ),
    });
    messageParam.notification = {
      title: `안전교육`,
      body: `${safetyEducation.educationContent}`,
    };
    messageParam.webpush = {
      notification: {
        title: `안전교육`,
        body: `${safetyEducation.educationContent}`,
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
            title: `안전교육`,
            body: `${safetyEducation.educationContent}`,
          },
          category: 'NEW_MESSAGE_CATEGORY',
        },
        data: dataPayloadDto,
      },
    };
    messageParam.android = {
      priority: AndroidMessagePriorityEnum.high,
      notification: {
        title: `안전교육`,
        body: `${safetyEducation.educationContent}`,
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
    return { safetyEducation };
  }

  @ApiOperation({
    summary: `안전교육 교육 사진 추가 API.`,
    description: `안전교육 교육 사진 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 교육사진 업데이트된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
    description: `안전교육 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `safetyEducationId`,
    description: `교육 이미지 추가될 안전교육의 _id(ObjectId)`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_SAFETY_EDUCATION_IMAGES, maxCount: 10 },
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
    `/document/:safetyEducationId/tong-places/:tongPlaceUUID/safety-education-images`,
  )
  async addSafetyEducationImages(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddSafetyEducationImageParamsDto,
    @Body()
    body: AddSafetyEducationImageBodyDto,
    @UploadedFiles()
    files: {
      safetyEducationImages?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const paramsDto = new AddSafetyEducationImageDto();
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.contractorUUID = body.contractorUUID;
    if (
      !files ||
      !files.safetyEducationImages ||
      !files.safetyEducationImages.length
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be provided safety education images`,
      });
    if (
      files &&
      files.safetyEducationImages &&
      files.safetyEducationImages.length
    ) {
      paramsDto.safetyEducationImages = await Promise.all(
        files.safetyEducationImages.map((safetyEducationImage) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: safetyEducationImage,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: body.contractorUUID,
            }),
          ),
        ),
      );
    }
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducationDocument =
          await this.safetyEducationsService.addSafetyEducationImages(
            paramsDto,
            queryRunner,
            session,
          );
        return { safetyEducation: safetyEducationDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사용 안전교육 교육 사진 추가 API.`,
    description: `협력사용 안전교육 교육 사진 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 교육사진 업데이트된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
      { name: FILE_KEY_SAFETY_EDUCATION_IMAGES, maxCount: 10 },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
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
    `/document/:safetyEducationId/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/safety-education-images`,
  )
  async addSafetyEducationImagesByPartnerCompany(
    @Param()
    params: AddSafetyEducationImageByPartnerCompanyParamsDto,
    @Body()
    body: AddSafetyEducationImageByPartnerCompanyBodyDto,
    @UploadedFiles()
    files: {
      safetyEducationImages?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const paramsDto = new AddSafetyEducationImageByPartnerCompanyDto();
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    if (
      !files ||
      !files.safetyEducationImages ||
      !files.safetyEducationImages.length
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be provided safety education images`,
      });
    if (
      files &&
      files.safetyEducationImages &&
      files.safetyEducationImages.length
    ) {
      paramsDto.safetyEducationImages = await Promise.all(
        files.safetyEducationImages.map((safetyEducationImage) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: safetyEducationImage,
              prefix: PARTNER_COMPANY_PREFIX,
              resourceUUID: params.partnerCompanyUUID,
            }),
          ),
        ),
      );
    }
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducationDocument =
          await this.safetyEducationsService.addSafetyEducationImages(
            paramsDto,
            queryRunner,
            session,
          );
        return { safetyEducation: safetyEducationDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 첨부파일 추가 API.`,
    description: `안전교육 첨부파일 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    
    최대 5개 20MB 제한`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 첨부파일 업데이트된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
    FileFieldsInterceptor(
      [{ name: ATTACHMENTS, maxCount: DOCUMENT_ATTACHMENT_MAX_LENGTH }],
      {
        fileFilter: (
          req: Express.Request,
          file: Express.Multer.File,
          callback: (error: Error | null, acceptFile: boolean) => void,
        ) => {
          if (file.fieldname !== ATTACHMENTS) return callback(null, true);
          const { error, acceptFile } = fileFilterByFieldsSize(
            {
              fieldName: ATTACHMENTS,
              fileSizeLimitBytes: ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
            },
            req,
            file,
          );
          return callback(error, acceptFile);
        },
      },
    ),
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
  @Post(`/document/:safetyEducationId/tong-places/:tongPlaceUUID/attachments`)
  async addSafetyEducationAttachments(
    @Param()
    params: AddSafetyEducationImageParamsDto,
    @Body()
    body: AddSafetyEducationAttachmentBodyDto,
    @UploadedFiles()
    files: {
      attachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const paramsDto = new AddSafetyEducationAttachmentDto();
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.contractorUUID = body.contractorUUID;
    if (!files || !files.attachments || !files.attachments.length)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be provided safety education attachments`,
      });
    if (files && files.attachments && files.attachments.length) {
      const attachments = await Promise.all(
        files.attachments.map((attachment) =>
          this.multerService.uploadExtensionNotLimitedWithOriginalNamePrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: attachment,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: body.contractorUUID,
            }),
          ),
        ),
      );
      paramsDto.attachments = plainToInstance(
        CreateDefaultFileDto,
        attachments,
      );
    }
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducationDocument =
          await this.safetyEducationsService.addSafetyEducationAttachments(
            paramsDto,
            queryRunner,
            session,
          );
        return { safetyEducation: safetyEducationDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사용 안전교육 첨부파일 추가 API.`,
    description: `협력사용 안전교육 첨부파일 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    
    최대 5개 20MB 제한`,
  })
  @ApiOkResponse({
    description: `추가 성공. 추가된 첨부파일 업데이트된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
    FileFieldsInterceptor(
      [{ name: ATTACHMENTS, maxCount: DOCUMENT_ATTACHMENT_MAX_LENGTH }],
      {
        fileFilter: (
          req: Express.Request,
          file: Express.Multer.File,
          callback: (error: Error | null, acceptFile: boolean) => void,
        ) => {
          if (file.fieldname !== ATTACHMENTS) return callback(null, true);
          const { error, acceptFile } = fileFilterByFieldsSize(
            {
              fieldName: ATTACHMENTS,
              fileSizeLimitBytes: ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
            },
            req,
            file,
          );
          return callback(error, acceptFile);
        },
      },
    ),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER', 'COMMON_MEMBER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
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
    `/document/:safetyEducationId/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/attachments`,
  )
  async addSafetyEducationAttachmentsByPartnerCompany(
    @Param()
    params: AddSafetyEducationImageByPartnerCompanyParamsDto,
    @Body()
    body: AddSafetyEducationAttachmentByPartnerCompanyBodyDto,
    @UploadedFiles()
    files: {
      attachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const paramsDto = new AddSafetyEducationAttachmentByPartnerCompanyDto();
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    if (!files || !files.attachments || !files.attachments.length)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} must be provided safety education attachments`,
      });
    if (files && files.attachments && files.attachments.length) {
      const attachments = await Promise.all(
        files.attachments.map((attachment) =>
          this.multerService.uploadExtensionNotLimitedWithOriginalNamePrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: attachment,
              prefix: PARTNER_COMPANY_PREFIX,
              resourceUUID: params.partnerCompanyUUID,
            }),
          ),
        ),
      );
      paramsDto.attachments = plainToInstance(
        CreateDefaultFileDto,
        attachments,
      );
    }
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducationDocument =
          await this.safetyEducationsService.addSafetyEducationAttachments(
            paramsDto,
            queryRunner,
            session,
          );
        return { safetyEducation: safetyEducationDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 교육 사진 제거 API.`,
    description: `안전교육 교육 사진 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `제거 성공. 제거된 교육사진 업데이트된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
    description: `안전교육 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `safetyEducationId`,
    description: `교육 이미지 제거될 안전교육의 _id(ObjectId)`,
  })
  @ApiQuery({
    name: `safetyEducationId`,
    type: () => DeleteSafetyEducationImageQueryDto,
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
    `/document/:safetyEducationId/tong-places/:tongPlaceUUID/safety-education-images`,
  )
  async deleteSafetyEducationImages(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteSafetyEducationImageParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: DeleteSafetyEducationImageQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new DeleteSafetyEducationImageDto();
    const deleteFileParam = new DeleteSingleFileParamsDto();
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.contractorUUID = query.contractorUUID;
    paramsDto.safetyEducationImageURL = query.safetyEducationImageURL;
    deleteFileParam.bucket = this.configService.get('S3BUCKET_PRIVATE');
    deleteFileParam.fileURL = query.safetyEducationImageURL;
    await this.multerService.deletePrivateFile(deleteFileParam);
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducationDocument =
          await this.safetyEducationsService.deleteSafetyEducationImage(
            paramsDto,
            queryRunner,
            session,
          );
        return { safetyEducation: safetyEducationDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사용 안전교육 교육 사진 제거 API.`,
    description: `협력사용 안전교육 교육 사진 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `제거 성공. 제거된 교육사진 업데이트된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
    `/document/:safetyEducationId/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/safety-education-images`,
  )
  async deleteSafetyEducationImagesByPartnerCompany(
    @Param()
    params: DeleteSafetyEducationImageParamsByPartnerCompanyDto,
    @Query()
    query: DeleteSafetyEducationImageByPartnerCompanyQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new DeleteSafetyEducationImageByPartnerCompanyDto();
    const deleteFileParam = new DeleteSingleFileParamsDto();
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.safetyEducationImageURL = query.safetyEducationImageURL;
    deleteFileParam.bucket = this.configService.get('S3BUCKET_PRIVATE');
    deleteFileParam.fileURL = query.safetyEducationImageURL;
    await this.multerService.deletePrivateFile(deleteFileParam);
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducationDocument =
          await this.safetyEducationsService.deleteSafetyEducationImage(
            paramsDto,
            queryRunner,
            session,
          );
        return { safetyEducation: safetyEducationDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 첨부파일 제거 API.`,
    description: `안전교육 첨부파일 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `제거 성공. 제거된 첨부파일 업데이트된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
  @Delete(`/document/:safetyEducationId/tong-places/:tongPlaceUUID/attachments`)
  async deleteSafetyEducationAttachments(
    @Param()
    params: DeleteSafetyEducationImageParamsDto,
    @Query()
    query: DeleteSafetyEducationAttachmentQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new DeleteSafetyEducationAttachmentDto();
    const deleteFileParam = new DeleteSingleFileParamsDto();
    deleteFileParam.bucket = this.configService.get('S3BUCKET_PRIVATE');
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.contractorUUID = query.contractorUUID;
    paramsDto.attachmentId = query.attachmentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { safetyEducationDocument, attachment } =
          await this.safetyEducationsService.deleteSafetyEducationAttachment(
            paramsDto,
            queryRunner,
            session,
          );
        deleteFileParam.fileURL = attachment.url;
        await this.multerService.deletePrivateFile(deleteFileParam);
        return { safetyEducation: safetyEducationDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사용 안전교육 첨부파일 제거 API.`,
    description: `협력사용 안전교육 첨부파일 제거 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `제거 성공. 제거된 첨부파일 업데이트된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
    name: `safetyEducationId`,
    type: () => DeleteSafetyEducationImageQueryDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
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
    `/document/:safetyEducationId/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/attachments`,
  )
  async deleteSafetyEducationAttachmentsByPartnerCompany(
    @Param()
    params: DeleteSafetyEducationImageParamsByPartnerCompanyDto,
    @Query()
    query: DeleteSafetyEducationAttachmentByPartnerCompanyQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new DeleteSafetyEducationAttachmentByPartnerCompanyDto();
    const deleteFileParam = new DeleteSingleFileParamsDto();
    deleteFileParam.bucket = this.configService.get('S3BUCKET_PRIVATE');
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.attachmentId = query.attachmentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { safetyEducationDocument, attachment } =
          await this.safetyEducationsService.deleteSafetyEducationAttachment(
            paramsDto,
            queryRunner,
            session,
          );
        deleteFileParam.fileURL = attachment.url;
        await this.multerService.deletePrivateFile(deleteFileParam);
        return { safetyEducation: safetyEducationDocument.toJSON() };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 서명 API.`,
    description: `안전교육 서명 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    description: `서명 상태 토글 시킬 approval Item 이 포함되어 있는 안전교육의 ObjectId(_id)`,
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
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'COMMON_MEMBER', 'VIEWER'],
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
      return await this.safetyEducationsService.toggleApproveState(
        paramsDto,
        session,
      );
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `안전교육 리스트 조회 API.`,
    description: `안전교육 리스트 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.
    관리자 페이지에서 각 관리자(시공사,협력사)에 따라서 파라미터 contractorUUID, partnerCompanyUUID 를 보내도록한다.
    단 앱 같은 경우는 tongPlaceUUID 만 보내고 있으므로 앱 처리를 위해서 이 경우는 tongPlaceUUID 에만 필터를 걸어 놨다.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조호된 문서리스트 데이터.`,
    type: FindSafetyEducationDocumentsSuccessResponse,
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
  @Get('/list/:tongPlaceUUID')
  async getAllSafetyEducation(
    @Param()
    params: GetAllSafetyEducationParamsDto,
    @Query() query: GetAllSafetyEducationQueryDto,
    @Req() req: Request,
  ): Promise<{
    documents: SafetyEducationDocument[];
    totalCount: number;
  }> {
    if (query.contractorUUID && query.partnerCompanyUUID)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid Request Query parameter`,
      });
    const isContractorManager = !!query.contractorUUID;
    const isPartnerCompanyManager = !!query.partnerCompanyUUID;
    const paramsDto = new GetAllSafetyEducationDto();
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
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
    if (query.educationCategory)
      paramsDto.educationCategory = query.educationCategory;
    paramsDto.count = query.count;
    paramsDto.page = query.page;
    paramsDto.educationDate = query.educationDate;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            paramsDto.tongPlaceUUID,
            {},
            queryRunner,
          );
        const { documents, totalCount } =
          await this.safetyEducationsService.findSafetyEducations(
            paramsDto,
            tongPlace,
            queryRunner,
            session,
          );
        const findMappedSafetyEducationUnConfirmedAndConfirmedCountListDto =
          new FindMappedSafetyEducationUnConfirmedAndConfirmedCountListDto({
            findDtoList: documents.map((item: SafetyEducationDocument) => {
              return new FindMappedSafetyEducationUnConfirmedAndConfirmedCountItemDto(
                {
                  document: item._id.toHexString(),
                  checkWorkingDate: moment
                    .tz(item.educationDate, tongPlace.timeZoneLocale)
                    .startOf('day')
                    .toDate(),
                },
              );
            }),
          });
        const mapped =
          await this.checkDocumentsService.findMappedSafetyEducationUnConfirmedAndConfirmedCountList(
            findMappedSafetyEducationUnConfirmedAndConfirmedCountListDto,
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
    summary: `안전교육 상세 조회 API.`,
    description: `안전교육 상세 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER}호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 안전교육 상세 데이터.`,
    type: FindOneSafetyEducationDocumentSuccessResponse,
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
    description: `안전교육 조회할 현장의 uuid`,
  })
  @ApiParam({
    name: `documentId`,
    description: `안전교육 조회할 현장의 uuid`,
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
  @Get('/tong-places/:tongPlaceUUID/detail/:documentId')
  async getOneSafetyEducationForDetail(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: GetOneDetailSafetyEducationParamsDto,
    @Req() req: Request,
  ): Promise<{
    document: SafetyEducationDocument;
    safetyEducationUnConfirmedList: RiskAssessmentConfirmedListDocument;
    safetyEducationConfirmedList: RiskAssessmentUnConfirmedListDocument;
  }> {
    const paramsDto = new GetOneDetailSafetyEducationDto();
    paramsDto.documentId = params.documentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
            queryRunner,
          );
        const {
          document,
          safetyEducationUnConfirmedList,
          safetyEducationConfirmedList,
        } = await this.safetyEducationsService.findOneSafetyEducation(
          paramsDto,
          tongPlace,
          queryRunner,
          session,
        );
        return {
          document,
          safetyEducationUnConfirmedList,
          safetyEducationConfirmedList,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 카테고리별 교육일 기준 최신 안전교육 단건 상세 조회 API.`,
    description: `안전교육 카테고리별 교육일 기준 최신 안전교육 단건 상세 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER}호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 안전교육 상세 데이터.`,
    type: FindOneSafetyEducationDocumentSuccessResponse,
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
  @Get('/tong-places/:tongPlaceUUID/latest/one')
  async findLatestOneSafetyEducationByEducationCategory(
    @Query()
    query: FindLatestOneSafetyEducationByEducationCategoryQueryDto,
    @Param()
    params: GetAllSafetyEducationParamsDto,
    @Req() req: Request,
  ): Promise<{
    document: SafetyEducationDocument;
    safetyEducationUnConfirmedList: RiskAssessmentConfirmedListDocument;
    safetyEducationConfirmedList: RiskAssessmentUnConfirmedListDocument;
  }> {
    const paramsDto = new FindLatestOneSafetyEducationByEducationCategoryDto();
    paramsDto.educationCategory = query.educationCategory;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            paramsDto.tongPlaceUUID,
            {},
            queryRunner,
          );
        const {
          document,
          safetyEducationUnConfirmedList,
          safetyEducationConfirmedList,
        } =
          await this.safetyEducationsService.findLatestOneSafetyEducationByEducationCategory(
            paramsDto,
            tongPlace,
            session,
          );
        return {
          document,
          safetyEducationUnConfirmedList,
          safetyEducationConfirmedList,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 안전교육 카테고리별 교육일 기준 최신 안전교육 단건 상세 조회 API.`,
    description: `협력사 안전교육 카테고리별 교육일 기준 최신 안전교육 단건 상세 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER}호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 안전교육 상세 데이터.`,
    type: FindOneSafetyEducationDocumentSuccessResponse,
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
    'partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/latest/one',
  )
  async findLatestOneSafetyEducationByEducationCategoryForPartnerCompany(
    @Query()
    query: FindLatestOneSafetyEducationByEducationCategoryQueryDto,
    @Param()
    params: FindLatestOneSafetyEducationByEducationCategoryForPartnerCompanyParamsDto,
    @Req() req: Request,
  ): Promise<{
    document: SafetyEducationDocument;
    safetyEducationUnConfirmedList: RiskAssessmentConfirmedListDocument;
    safetyEducationConfirmedList: RiskAssessmentUnConfirmedListDocument;
  }> {
    const paramsDto =
      new FindLatestOneSafetyEducationByEducationCategoryForPartnerCompanyDto({
        educationCategory: query.educationCategory,
        tongPlaceUUID: params.tongPlaceUUID,
        partnerCompanyUUID: params.partnerCompanyUUID,
      });
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const tongPlace =
          await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            paramsDto.tongPlaceUUID,
            {},
            queryRunner,
          );
        const {
          document,
          safetyEducationUnConfirmedList,
          safetyEducationConfirmedList,
        } =
          await this.safetyEducationsService.findLatestOneSafetyEducationByEducationCategory(
            paramsDto,
            tongPlace,
            session,
          );
        return {
          document,
          safetyEducationUnConfirmedList,
          safetyEducationConfirmedList,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 비고 추가 API.`,
    description: `안전교육 비고 추가 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `추가 성공. 수정된 안전교육.`,
    type: SafetyEducationSuccessBaseResponse,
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
    description: `안전교육 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `safetyEducationId`,
    description: `비고 추가될 안전교육의 _id(ObjectId)`,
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
  @Post(`/document/:safetyEducationId/tong-places/:tongPlaceUUID/notes`)
  async addNote(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddNoteItemParamsDto,
    @Body()
    body: AddAChaAccidentItemBodyDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new AddNoteItemDto();
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.text = body.text;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const document = await this.safetyEducationsService.addNote(
          paramsDto,
          session,
        );
        return document.toJSON();
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 비고 삭제 API.`,
    description: `안전교육 비고 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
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
    description: `안전교육 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `safetyEducationId`,
    description: `비고 제거될 안전교육의 _id(ObjectId)`,
  })
  @ApiParam({
    name: `noteId`,
    description: `제거될 비고의 _id(ObjectId)`,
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
    `/document/:safetyEducationId/tong-places/:tongPlaceUUID/notes/:noteId`,
  )
  async deleteNote(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteNoteItemParamsDto,
    @Req() req: Request,
  ) {
    const paramsDto = new DeleteNoteItemDto();
    paramsDto.safetyEducationId = params.safetyEducationId;
    paramsDto.noteId = params.noteId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const note = await this.safetyEducationsService.deleteNote(
          paramsDto,
          queryRunner,
          session,
        );
        return note;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 교육시간 수정 API.`,
    description: `안전교육 교육시간 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `안전교육 교육시간 수정 성공. 수정된 안전교육.`,
    type: SafetyEducationSuccessBaseResponse,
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
    description: `안전교육 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `safetyEducationId`,
    description: `안전교육 시간 수정할 안전교육의 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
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
    '/document/:safetyEducationId/tong-places/:tongPlaceUUID/education-times',
  )
  async modifyEducationTimes(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateSafetyEducationTimeParamsDto,
    @Body() body: UpdateSafetyEducationTimeBodyDto,
    @Req() req: Request,
  ) {
    const paramsDto = new UpdateSafetyEducationTimeDto();
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        params.tongPlaceUUID,
        {},
      );
    const timeZone = tongPlace.timeZoneLocale;
    paramsDto.tongPlace = tongPlace;
    paramsDto.safetyEducationId = params.safetyEducationId;
    const transformedEducationTimeBodyDto =
      new UpdateSafetyEducationTimeBodyDto();
    transformedEducationTimeBodyDto.insertEducationTimes =
      body.insertEducationTimes.map(
        getTransformToTimezoneEducationTimeNotKeepLocalTimeCallbackFunction(
          timeZone,
        ),
      );
    transformedEducationTimeBodyDto.removeEducationTimes =
      body.removeEducationTimes;
    paramsDto.educationTimesParams = transformedEducationTimeBodyDto;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducation =
          await this.safetyEducationsService.modifyEducationTimes(
            paramsDto,
            queryRunner,
            session,
          );
        return safetyEducation.toJSON();
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사용 안전교육 교육시간 수정 API.`,
    description: `협력사용 안전교육 교육시간 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `안전교육 교육시간 수정 성공. 수정된 안전교육.`,
    type: SafetyEducationSuccessBaseResponse,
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
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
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
    '/document/:safetyEducationId/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/education-times',
  )
  async modifyEducationTimesByPartnerCompany(
    @Param()
    params: UpdateSafetyEducationTimeByPartnerCompanyParamsDto,
    @Body() body: UpdateSafetyEducationTimeBodyDto,
    @Req() req: Request,
  ) {
    const paramsDto = new UpdateSafetyEducationTimeDto();
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        params.tongPlaceUUID,
        {},
      );
    const timeZone = tongPlace.timeZoneLocale;
    paramsDto.tongPlace = tongPlace;
    paramsDto.safetyEducationId = params.safetyEducationId;
    const transformedEducationTimeBodyDto =
      new UpdateSafetyEducationTimeBodyDto();
    transformedEducationTimeBodyDto.insertEducationTimes =
      body.insertEducationTimes.map(
        getTransformToTimezoneEducationTimeNotKeepLocalTimeCallbackFunction(
          timeZone,
        ),
      );
    transformedEducationTimeBodyDto.removeEducationTimes =
      body.removeEducationTimes;
    paramsDto.educationTimesParams = transformedEducationTimeBodyDto;

    const getOneDetailSafetyEducationDto = new GetOneDetailSafetyEducationDto();
    getOneDetailSafetyEducationDto.documentId = params.safetyEducationId;
    const { document } =
      await this.safetyEducationsService.findOneInternalSafetyEducation(
        getOneDetailSafetyEducationDto,
      );
    if (!document.partnerCompany)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} not permitted modify to other resource safety education`,
      });
    if (document.partnerCompany.uuid !== params.partnerCompanyUUID)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} not permitted modify to other partner company safety education`,
      });
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducation =
          await this.safetyEducationsService.modifyEducationTimes(
            paramsDto,
            queryRunner,
            session,
          );
        return safetyEducation.toJSON();
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 교육일 수정 API.`,
    description: `안전교육 교육일 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `안전교육 교육일 수정 성공. 수정된 안전교육.`,
    type: SafetyEducationSuccessBaseResponse,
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
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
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
    '/document/:safetyEducationId/tong-places/:tongPlaceUUID/education-date',
  )
  async modifyEducationDay(
    @Param()
    params: UpdateSafetyEducationDayParamsDto,
    @Body() body: UpdateSafetyEducationBodyDto,
    @Req() req: Request,
  ) {
    const paramsDto = new UpdateSafetyEducationDayDto();
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        params.tongPlaceUUID,
        {},
      );
    paramsDto.tongPlace = tongPlace;
    paramsDto.safetyEducationId = params.safetyEducationId;
    // paramsDto.educationDate = moment
    //   .tz(new Date(body.educationDate), tongPlace.timeZoneLocale)
    //   .startOf('day')
    //   .toDate();
    paramsDto.educationDate = dateTransformToTongPlaceTimeZoneStartOf(
      tongPlace,
      isDateString(body.educationDate)
        ? new Date(body.educationDate)
        : body.educationDate,
      body.timeZone ? body.timeZone : tongPlace.timeZoneLocale,
    );
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducation =
          await this.safetyEducationsService.modifyEducationDayByContractor(
            paramsDto,
            queryRunner,
            session,
          );
        return safetyEducation.toJSON();
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사용 안전교육 교육일 수정 API.`,
    description: `협력사용 안전교육 교육일 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `안전교육 교육일 수정 성공. 수정된 안전교육.`,
    type: SafetyEducationSuccessBaseResponse,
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
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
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
    '/document/:safetyEducationId/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/education-date',
  )
  async modifyEducationDayByPartnerCompany(
    @Param()
    params: UpdateSafetyEducationDayByPartnerCompanyParamsDto,
    @Body() body: UpdateSafetyEducationBodyDto,
    @Req() req: Request,
  ) {
    const paramsDto = new UpdateSafetyEducationDayByPartnerCompanyDto();
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        params.tongPlaceUUID,
        {},
      );
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.tongPlace = tongPlace;
    paramsDto.safetyEducationId = params.safetyEducationId;
    // paramsDto.educationDate = moment
    //   .tz(new Date(body.educationDate), tongPlace.timeZoneLocale)
    //   .startOf('day')
    //   .toDate();
    paramsDto.educationDate = dateTransformToTongPlaceTimeZoneStartOf(
      tongPlace,
      isDateString(body.educationDate)
        ? new Date(body.educationDate)
        : body.educationDate,
      body.timeZone ? body.timeZone : tongPlace.timeZoneLocale,
    );
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducation =
          await this.safetyEducationsService.modifyEducationDayByPartnerCompany(
            paramsDto,
            queryRunner,
            session,
          );
        return safetyEducation.toJSON();
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 전체 데이터 수정 API.`,
    description: `안전교육 전체 데이터 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.${lineBreakFromMD}
    안전교육 Form 형태로 전체 수정 시 사용하는 API.${lineBreakFromMD}
    단 교육일자의 경우는 교육일자 수정 API 와 동일한 제약조건(당일 제외한 과거로 수정불가, 확인,미확인 리스트 초기화 된 후에는 수정 불가)를 가진다.${lineBreakFromMD}
    파라미터로 받은 값을 Set 하는 형태로 업데이트 한다.`,
  })
  @ApiOkResponse({
    description: `안전교육 수정 성공. 수정된 안전교육.`,
    type: SafetyEducationSuccessBaseResponse,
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
    FileFieldsInterceptor(
      [
        { name: FILE_KEY_ADDITIONAL_SAFETY_EDUCATION_IMAGES, maxCount: 10 },
        {
          name: ADDITIONAL_ATTACHMENTS,
          maxCount: DOCUMENT_ATTACHMENT_MAX_LENGTH,
        },
      ],
      {
        fileFilter: (
          req: Express.Request,
          file: Express.Multer.File,
          callback: (error: Error | null, acceptFile: boolean) => void,
        ) => {
          if (file.fieldname !== ADDITIONAL_ATTACHMENTS)
            return callback(null, true);
          const { error, acceptFile } = fileFilterByFieldsSize(
            {
              fieldName: ADDITIONAL_ATTACHMENTS,
              fileSizeLimitBytes: ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
            },
            req,
            file,
          );
          return callback(error, acceptFile);
        },
      },
    ),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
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
    '/document/:safetyEducationId/tong-places/:tongPlaceUUID/all-properties',
  )
  async modifyEducationAllProperties(
    @Param()
    params: UpdateSafetyEducationAllPropertiesParamsDto,
    @Body()
    body: UpdateSafetyEducationAllPropertiesBodyDto,
    @UploadedFiles()
    files: {
      additionalSafetyEducationImages?: Express.Multer.File[];
      additionalAttachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new UpdateSafetyEducationAllPropertiesDto({ ...body });
    if (paramsDto.notes) {
      paramsDto.notes = paramsDto.notes.map((item) => {
        if (item.authorUUID) return item;
        item.authorUUID = requester.uuid;
        return item;
      });
    }
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        params.tongPlaceUUID,
        {},
      );
    paramsDto.educationDate = dateTransformToTongPlaceTimeZoneStartOf(
      tongPlace,
      isDateString(body.educationDate)
        ? new Date(body.educationDate)
        : body.educationDate,
      body.timeZone ? body.timeZone : tongPlace.timeZoneLocale,
    );
    if (body.safetyEducationMetaDataUUIDList) {
      const safetyEducationMetaData =
        this.safetyEducationsService.getSafetyEducationMetaDataListWithUUIDList(
          body.safetyEducationMetaDataUUIDList,
        );
      paramsDto.educationCategorySub = body.educationCategorySub
        ? body.educationCategorySub
        : safetyEducationMetaData
            .map((data) => `${data.sortingIndex}.` + data.title)
            .join('\n');
    } else {
      paramsDto.educationCategorySub = body.educationCategorySub;
    }
    if (isString(body.userInputEducationCategory))
      paramsDto.userInputEducationCategory = body.userInputEducationCategory;
    const getOneDetailSafetyEducationDto = new GetOneDetailSafetyEducationDto();
    getOneDetailSafetyEducationDto.documentId = params.safetyEducationId;
    const { document } =
      await this.safetyEducationsService.findOneInternalSafetyEducation(
        getOneDetailSafetyEducationDto,
      );
    const existImagesLength = document.safetyEducationImages
      ? document.safetyEducationImages.length
      : 0;
    const existAttachmentsLength = document.attachments
      ? document.attachments.length
      : 0;

    if (!paramsDto.attachments) paramsDto.attachments = [];
    if (!paramsDto.safetyEducationImages) paramsDto.safetyEducationImages = [];

    this.safetyEducationsService.validateFileCountsAndSizesInModifyEducationAllProperties(
      files,
      document,
    );
    if (
      files &&
      files.additionalSafetyEducationImages &&
      files.additionalSafetyEducationImages.length
    ) {
      const safetyEducationImages = await Promise.all(
        files.additionalSafetyEducationImages.map((safetyEducationImage) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: safetyEducationImage,
              prefix: document.partnerCompany
                ? PARTNER_COMPANY_PREFIX
                : CONTRACTOR_PREFIX,
              resourceUUID: document.partnerCompany
                ? document.partnerCompany.uuid
                : document.contractor.uuid,
            }),
          ),
        ),
      );
      if (!paramsDto.safetyEducationImages) {
        paramsDto.safetyEducationImages = [];
      }
      paramsDto.safetyEducationImages.push(...safetyEducationImages);
    }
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
              prefix: document.partnerCompany
                ? PARTNER_COMPANY_PREFIX
                : CONTRACTOR_PREFIX,
              resourceUUID: document.partnerCompany
                ? document.partnerCompany.uuid
                : document.contractor.uuid,
            }),
          ),
        ),
      );
      if (!paramsDto.attachments) {
        paramsDto.attachments = [];
      }
      paramsDto.attachments.push(
        ...plainToInstance(UpdateSafetyEducationAttachmentItemDto, attachments),
      );
    }
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducation =
          await this.safetyEducationsService.modifySafetyEducationAllProperties(
            params.safetyEducationId,
            tongPlace,
            paramsDto,
            queryRunner,
            session,
          );
        return safetyEducation.toJSON();
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사용 안전교육 전체 데이터 수정 API.`,
    description: `협력사용 안전교육 전체 데이터 수정 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.${lineBreakFromMD}
    안전교육 Form 형태로 전체 수정 시 사용하는 API.${lineBreakFromMD}
    단 교육일자의 경우는 교육일자 수정 API 와 동일한 제약조건(당일 제외한 과거로 수정불가, 확인,미확인 리스트 초기화 된 후에는 수정 불가)를 가진다.${lineBreakFromMD}
    파라미터로 받은 값을 Set 하는 형태로 업데이트 한다.`,
  })
  @ApiOkResponse({
    description: `안전교육 수정 성공. 수정된 안전교육.`,
    type: SafetyEducationSuccessBaseResponse,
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
    FileFieldsInterceptor(
      [
        { name: FILE_KEY_ADDITIONAL_SAFETY_EDUCATION_IMAGES, maxCount: 10 },
        { name: ADDITIONAL_ATTACHMENTS, maxCount: 5 },
      ],
      {
        fileFilter: (
          req: Express.Request,
          file: Express.Multer.File,
          callback: (error: Error | null, acceptFile: boolean) => void,
        ) => {
          if (file.fieldname !== ADDITIONAL_ATTACHMENTS)
            return callback(null, true);
          const { error, acceptFile } = fileFilterByFieldsSize(
            {
              fieldName: ADDITIONAL_ATTACHMENTS,
              fileSizeLimitBytes: ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT,
            },
            req,
            file,
          );
          return callback(error, acceptFile);
        },
      },
    ),
  )
  @Roles([
    RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
      TongPlace: {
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
    '/document/:safetyEducationId/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/all-properties',
  )
  async modifyEducationAllPropertiesByPartnerCompany(
    @Param()
    params: UpdateSafetyEducationAllPropertiesByPartnerCompanyParamsDto,
    @Body()
    body: UpdateSafetyEducationAllPropertiesBodyDto,
    @UploadedFiles()
    files: {
      additionalSafetyEducationImages?: Express.Multer.File[];
      additionalAttachments?: Express.Multer.File[];
    },
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new UpdateSafetyEducationAllPropertiesDto({ ...body });
    if (paramsDto.notes) {
      paramsDto.notes = paramsDto.notes.map((item) => {
        if (item.authorUUID) return item;
        item.authorUUID = requester.uuid;
        return item;
      });
    }
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
        params.tongPlaceUUID,
        {},
      );
    // paramsDto.educationDate = moment
    //   .tz(new Date(body.educationDate), tongPlace.timeZoneLocale)
    //   .startOf('day')
    //   .toDate();
    paramsDto.educationDate = dateTransformToTongPlaceTimeZoneStartOf(
      tongPlace,
      isDateString(body.educationDate)
        ? new Date(body.educationDate)
        : body.educationDate,
      body.timeZone ? body.timeZone : tongPlace.timeZoneLocale,
    );
    if (body.safetyEducationMetaDataUUIDList) {
      const safetyEducationMetaData =
        this.safetyEducationsService.getSafetyEducationMetaDataListWithUUIDList(
          body.safetyEducationMetaDataUUIDList,
        );
      paramsDto.educationCategorySub = body.educationCategorySub
        ? body.educationCategorySub
        : safetyEducationMetaData
            .map((data) => `${data.sortingIndex}.` + data.title)
            .join('\n');
    } else {
      paramsDto.educationCategorySub = body.educationCategorySub;
    }
    if (isString(body.userInputEducationCategory))
      paramsDto.userInputEducationCategory = body.userInputEducationCategory;
    const getOneDetailSafetyEducationDto = new GetOneDetailSafetyEducationDto();
    getOneDetailSafetyEducationDto.documentId = params.safetyEducationId;
    const { document } =
      await this.safetyEducationsService.findOneInternalSafetyEducation(
        getOneDetailSafetyEducationDto,
      );
    const existImagesLength = document.safetyEducationImages
      ? document.safetyEducationImages.length
      : 0;

    const existAttachmentsLength = document.attachments
      ? document.attachments.length
      : 0;

    if (!paramsDto.attachments) paramsDto.attachments = [];
    if (!paramsDto.safetyEducationImages) paramsDto.safetyEducationImages = [];

    if (!document.partnerCompany)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} not permitted modify to other resource safety education`,
      });
    if (document.partnerCompany.uuid !== params.partnerCompanyUUID)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} not permitted modify to other partner company safety education`,
      });
    this.safetyEducationsService.validateFileCountsAndSizesInModifyEducationAllProperties(
      files,
      document,
    );
    if (
      files &&
      files.additionalSafetyEducationImages &&
      files.additionalSafetyEducationImages.length
    ) {
      const safetyEducationImages = await Promise.all(
        files.additionalSafetyEducationImages.map((safetyEducationImage) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: safetyEducationImage,
              prefix: document.partnerCompany
                ? PARTNER_COMPANY_PREFIX
                : CONTRACTOR_PREFIX,
              resourceUUID: document.partnerCompany
                ? document.partnerCompany.uuid
                : document.contractor.uuid,
            }),
          ),
        ),
      );
      if (!paramsDto.safetyEducationImages) {
        paramsDto.safetyEducationImages = [];
      }
      paramsDto.safetyEducationImages.push(...safetyEducationImages);
    }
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
              prefix: document.partnerCompany
                ? PARTNER_COMPANY_PREFIX
                : CONTRACTOR_PREFIX,
              resourceUUID: document.partnerCompany
                ? document.partnerCompany.uuid
                : document.contractor.uuid,
            }),
          ),
        ),
      );
      if (!paramsDto.attachments) {
        paramsDto.attachments = [];
      }
      paramsDto.attachments.push(
        ...plainToInstance(UpdateSafetyEducationAttachmentItemDto, attachments),
      );
    }
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const safetyEducation =
          await this.safetyEducationsService.modifySafetyEducationAllProperties(
            params.safetyEducationId,
            tongPlace,
            paramsDto,
            queryRunner,
            session,
          );
        return safetyEducation.toJSON();
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육 확인 API.`,
    description: `안전교육 확인 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    ${lineBreakFromMD}
    
    요청의 Body 파라미터에 userUUID 는 세팅되면 요청자가 아닌 해당 userUUID 의 user 의 확인 여부를 세팅하게 된다.
    userUUID 세팅 안된 경우는 요청자의 확인 여부 세팅.`,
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
    name: `contractorUUID`,
    description: `안전교육 소유한 시공사의 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `안전교육 소유한 현장의 uuid`,
  })
  @ApiParam({
    name: `safetyEducationId`,
    description: `참석할 안전교육의 _id(ObjectId)`,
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
    `/document/:safetyEducationId/contractors/:contractorUUID/tong-places/:tongPlaceUUID/confirm-list`,
  )
  async ConfirmSafetyEducation(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ConfirmSafetyEducationParamsDto,
    @Body() body: ConfirmSafetyEducationBodyDto,
    @Req() req: Request,
  ): Promise<{
    riskAssessmentConfirmedList: RiskAssessmentConfirmedListDocument;
    riskAssessmentUnConfirmedList: RiskAssessmentUnConfirmedListDocument;
    safetyEducationLatestConfirm: SafetyEducationLatestConfirmDocument;
  }> {
    const requester = req.decodedToken.user.user;
    const paramsDto = new ChangeConfirmStateDto();
    const getOneDetailSafetyEducationDto = new GetOneDetailSafetyEducationDto();
    const findContractorDto = new FindContractorDto();
    findContractorDto.contractorUUID = params.contractorUUID;
    getOneDetailSafetyEducationDto.documentId = params.safetyEducationId;
    paramsDto.document = params.safetyEducationId;
    paramsDto.userUUID = body.userUUID ? body.userUUID : requester.uuid;
    // paramsDto.checkWorkingDate = body.checkWorkingDate;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [
          tongPlace,
          tongPlaceDocument,
          contractorDocument,
          tongPlacePermissionProfile,
        ] = await Promise.all([
          this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
          ),
          this.tongPlacesService.findOneTongPlaceInMongo(
            new FindTongPlaceDto({ tongPlaceUUID: params.tongPlaceUUID }),
            session,
          ),
          this.contractorsService.findOneContractorInMongo(
            findContractorDto,
            session,
          ),
          this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
            new FindTongPlacePermissionProfileDto({
              userUUID: paramsDto.userUUID,
              tongPlaceUUID: params.tongPlaceUUID,
            }),
          ),
        ]);
        if (!tongPlacePermissionProfile)
          throw new ForbiddenException({
            message: `${FORBIDDEN_RESPONSE_MESSAGE} not permitted`,
          });
        paramsDto.checkWorkingDate = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlace,
          isDateString(body.checkWorkingDate)
            ? new Date(body.checkWorkingDate)
            : body.checkWorkingDate,
          body.timeZone ? body.timeZone : tongPlace.timeZoneLocale,
        );
        paramsDto.tongPlace = tongPlace;
        const [
          { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList },
          { document },
        ] = await Promise.all([
          this.safetyEducationsService.changeSafeEducationConfirmState(
            paramsDto,
            queryRunner,
            session,
          ),
          this.safetyEducationsService.findOneInternalSafetyEducation(
            getOneDetailSafetyEducationDto,
            session,
          ),
        ]);
        const createSafetyEducationLatestConfirmDto =
          new CreateSafetyEducationLatestConfirmDto({
            contractor: contractorDocument,
            tongPlace: tongPlaceDocument,
            permissionProfile: tongPlacePermissionProfile,
            user: tongPlacePermissionProfile.user as User,
            safetyEducation: document,
          });
        const safetyLatestConfirmDocument =
          await this.safetyEducationsService.upsertLatestSafetyEducationConfirm(
            createSafetyEducationLatestConfirmDto,
            queryRunner,
            session,
          );
        const updateSafetyEducationLatestConfirmDto =
          new UpdateSafetyEducationLatestConfirmDto({
            confirmId: safetyLatestConfirmDocument._id,
            userUUID: paramsDto.userUUID,
            safetyEducation: document,
          });
        const safetyEducationLatestConfirm =
          await this.safetyEducationsService.setLatestParticipation(
            updateSafetyEducationLatestConfirmDto,
            queryRunner,
            session,
          );
        return {
          riskAssessmentConfirmedList,
          riskAssessmentUnConfirmedList,
          safetyEducationLatestConfirm,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `협력사 안전교육 확인 API.`,
    description: `협력사 안전교육 확인 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.
    ${lineBreakFromMD}
    
    요청의 Body 파라미터에 userUUID 는 세팅되면 요청자가 아닌 해당 userUUID 의 user 의 확인 여부를 세팅하게 된다.
    userUUID 세팅 안된 경우는 요청자의 확인 여부 세팅.`,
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
    name: `contractorUUID`,
    description: `안전교육 소유한 시공사의 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `안전교육 소유한 현장의 uuid`,
  })
  @ApiParam({
    name: `safetyEducationId`,
    description: `참석할 안전교육의 _id(ObjectId)`,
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
    `/document/:safetyEducationId/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/confirm-list`,
  )
  async ConfirmPartnerCompanySafetyEducation(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ConfirmPartnerCompanySafetyEducationParamsDto,
    @Body() body: ConfirmSafetyEducationBodyDto,
    @Req() req: Request,
  ): Promise<{
    riskAssessmentConfirmedList: RiskAssessmentConfirmedListDocument;
    riskAssessmentUnConfirmedList: RiskAssessmentUnConfirmedListDocument;
    safetyEducationLatestConfirm: SafetyEducationLatestConfirmDocument;
  }> {
    const requester = req.decodedToken.user.user;
    const paramsDto = new ChangeConfirmStateDto();
    const getOneDetailSafetyEducationDto = new GetOneDetailSafetyEducationDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    findPartnerCompanyDto.partnerCompanyUUID = params.partnerCompanyUUID;
    getOneDetailSafetyEducationDto.documentId = params.safetyEducationId;
    paramsDto.document = params.safetyEducationId;
    paramsDto.userUUID = body.userUUID ? body.userUUID : requester.uuid;
    // paramsDto.checkWorkingDate = body.checkWorkingDate;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const [
          tongPlace,
          tongPlaceDocument,
          partnerCompanyDocument,
          tongPlacePermissionProfile,
        ] = await Promise.all([
          this.tongPlacesService.findOneTongPlaceByTongPlaceUUID(
            params.tongPlaceUUID,
            {},
          ),
          this.tongPlacesService.findOneTongPlaceInMongo(
            new FindTongPlaceDto({ tongPlaceUUID: params.tongPlaceUUID }),
            session,
          ),
          this.partnerCompaniesService.findOnePartnerCompanyInMongo(
            findPartnerCompanyDto,
            session,
          ),
          this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
            new FindTongPlacePermissionProfileDto({
              userUUID: paramsDto.userUUID,
              tongPlaceUUID: params.tongPlaceUUID,
            }),
          ),
        ]);
        if (!tongPlacePermissionProfile)
          throw new ForbiddenException({
            message: `${FORBIDDEN_RESPONSE_MESSAGE} not permitted`,
          });
        paramsDto.checkWorkingDate = dateTransformToTongPlaceTimeZoneStartOf(
          tongPlace,
          isDateString(body.checkWorkingDate)
            ? new Date(body.checkWorkingDate)
            : body.checkWorkingDate,
          body.timeZone ? body.timeZone : tongPlace.timeZoneLocale,
        );
        paramsDto.tongPlace = tongPlace;
        const [
          { riskAssessmentConfirmedList, riskAssessmentUnConfirmedList },
          { document },
        ] = await Promise.all([
          this.safetyEducationsService.changeSafeEducationConfirmState(
            paramsDto,
            queryRunner,
            session,
          ),
          this.safetyEducationsService.findOneInternalSafetyEducation(
            getOneDetailSafetyEducationDto,
            session,
          ),
        ]);
        const createSafetyEducationLatestConfirmDto =
          new CreateSafetyEducationLatestConfirmDto({
            partnerCompany: partnerCompanyDocument,
            tongPlace: tongPlaceDocument,
            permissionProfile: tongPlacePermissionProfile,
            user: tongPlacePermissionProfile.user as User,
            safetyEducation: document,
          });
        const safetyLatestConfirmDocument =
          await this.safetyEducationsService.upsertLatestSafetyEducationConfirm(
            createSafetyEducationLatestConfirmDto,
            queryRunner,
            session,
          );
        const updateSafetyEducationLatestConfirmDto =
          new UpdateSafetyEducationLatestConfirmDto({
            confirmId: safetyLatestConfirmDocument._id,
            userUUID: paramsDto.userUUID,
            safetyEducation: document,
          });
        const safetyEducationLatestConfirm =
          await this.safetyEducationsService.setLatestParticipation(
            updateSafetyEducationLatestConfirmDto,
            queryRunner,
            session,
          );
        return {
          riskAssessmentConfirmedList,
          riskAssessmentUnConfirmedList,
          safetyEducationLatestConfirm,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `안전교육(정기교육) 1개월 초과자 리스트 조회 API.`,
    description: `안전교육(정기교육) 1개월 초과자 리스트 조회 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조호된 문서리스트 데이터.`,
    type: GetOverMonthSafetyEducationLatestConfirmSuccessResponse,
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
    name: `monthCount`,
    description: `조횡에 사용할 넘어간 월 수. 1 ~ 12 까지`,
  })
  @ApiQuery({
    type: () => GetAllSafetyEducationQueryDto,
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
  @Get('/over-month/:monthCount/list/:tongPlaceUUID')
  async getOverMonthSafetyEducationLatestConfirm(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindSafetyEducationLatestConfirmParamsDto,
    @RequestQuery() query: GetOverMonthSafetyEducationLatestConfirmQueryDto,
    @Req() req: Request,
  ): Promise<{
    documents: SafetyEducationLatestConfirmDocument[];
    totalCount: number;
  }> {
    const paramsDto = new GetOverMonthSafetyEducationLatestConfirmDto();
    paramsDto.educationCategory = SAFETY_EDUCATION_CATEGORY.REGULAR_EDUCATION;
    if (query.withDeleted) paramsDto.withDeleted = query.withDeleted;
    paramsDto.count = query.count;
    paramsDto.page = query.page;
    paramsDto.confirmedAt = new Date(Date.now());
    paramsDto.monthCount = parseInt(params.monthCount.toString(), 10);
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
        const { safetyEducationLatestConfirm, totalCount } =
          await this.safetyEducationsService.getOverMonthSafetyEducationLatestConfirmList(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          documents: safetyEducationLatestConfirm.map((document) =>
            document.toJSON(),
          ),
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `시공사 안전교육 삭제 API.`,
    description: `시공사 안전교육 삭제 API. 시공사의 ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
  @Delete(
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/documents/:safetyEducationId',
  )
  async removeSafetyEducationDocument(
    @Param() params: RemoveSafetyEducationParamsDto,
  ) {
    const paramsDto = new RemoveSafetyEducationDto(params);
    return await executeOperationWithTransaction(async (session) => {
      const safetyEducation =
        await this.safetyEducationsService.removeSafetyEducationByContractor(
          paramsDto,
          this.documentsService,
          session,
        );
      return safetyEducation.toJSON();
    }, getSerializedErrorHandler(this.logger));
  }

  @ApiOperation({
    summary: `협력사 안전교육 삭제 API.`,
    description: `협력사 안전교육 삭제 API. 협력사 ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 안전교육.`,
    type: CreateSafetyEducationSuccessBaseResponse,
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
      PartnerCompany: {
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
    '/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID/documents/:safetyEducationId',
  )
  async removeSafetyEducationDocumentByPartnerCompany(
    @Param() params: RemoveSafetyEducationByPartnerCompanyParamsDto,
  ) {
    const paramsDto = new RemoveSafetyEducationByPartnerCompanyDto(params);
    return await executeOperationWithTransaction(async (session) => {
      const safetyEducation =
        await this.safetyEducationsService.removeSafetyEducationByPartnerCompany(
          paramsDto,
          this.documentsService,
          session,
        );
      return safetyEducation.toJSON();
    }, getSerializedErrorHandler(this.logger));
  }
}
