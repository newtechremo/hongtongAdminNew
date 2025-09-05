import {
  BadRequestException,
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
import { AnnouncementsService } from './announcements.service';

import {
  CreateAnnouncementBodyDto,
  CreateAnnouncementDto,
  CreateAnnouncementFromPartnerCompanyBodyDto,
  CreateAnnouncementFromPartnerCompanyParamsDto,
  CreateAnnouncementParamsDto,
} from './dto/create-announcement.dto';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { executeQueryAndOperationWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ConfigService } from '@nestjs/config';
import { PermissionsService } from '../permissions/permissions.service';
import { RemoLogger } from '../../logger/RemoLogger';
import { RequestParam } from '../../decorators/RequestParam';
import { Request } from 'express';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { ContractorPermissionsService } from '../contractor-permissions/contractor-permissions.service';
import { PartnerCompanyPermissionsService } from '../partner-company-permissions/partner-company-permissions.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { FindContractorDto } from '../contractors/dto/find-contractor.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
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
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  FILE_KEY_FILES,
  FILE_KEY_IMAGES,
} from '../../constants/FileMimeConstants';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RoleGuard } from '../../guard/RoleGuard';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import {
  ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH,
  ANNOUNCEMENT_IMAGES_LIST_LENGTH,
} from '../../constants/MongoConstraintConstants';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { CONTRACTOR_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import { CreateAnnouncementSuccessResponse } from './responses/create-announcement.success.response';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  SearchAnnouncementsByCursorDto,
  SearchAnnouncementsByCursorQueryDto,
  SearchAnnouncementsByPageNationDto,
  SearchAnnouncementsByPageNationQueryDto,
  SearchAnnouncementsParamsDto,
} from './dto/find-announcements.dto';
import { RequestQuery } from '../../decorators/RequestQuery';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import {
  SearchAnnouncementsByCursorSuccessResponse,
  SearchAnnouncementsByPageNationSuccessResponse,
} from './responses/search-announcements.success.response';
import {
  AnnouncementDocument,
  AnnouncementSchema,
} from './schemas/announcement.schema';
import {
  CreateAnnouncementCommentBodyDto,
  CreateAnnouncementCommentParamsDto,
  CreateAnnouncementReplyCommentDto,
  CreateAnnouncementRootCommentDto,
} from './dto/create-announcement-root-comment.dto';
import {
  FindContractorPermissionProfileDto,
  FindPartnerCompanyPermissionProfileDto,
} from '../permissions/dto/find-permission-profile.dto';
import { generateJobTitleStringWithPermissionProfile } from '../documents/utils/generate-job-title-string';
import {
  CreateAnnouncementReplyCommentBaseResponse,
  CreateAnnouncementRootCommentBaseResponse,
} from './responses/create-announcement-comment.success.response';
import {
  FindOneAnnouncementWithCommentsByCursorDto,
  FindOneAnnouncementWithCommentsByCursorQueryDto,
  FindOneAnnouncementWithCommentsByPageNationDto,
  FindOneAnnouncementWithCommentsByPageNationQueryDto,
  FindOneAnnouncementWithCommentsParamsDto,
} from './dto/find-one-announcement.dto';
import { FindOneAnnouncementWithCommentsByPageNationSuccessResponse } from './responses/find-one-announcement.success.response';
import {
  DeleteAnnouncementDto,
  DeleteAnnouncementParamsDto,
} from './dto/delete-announcement.dto';
import {
  DeleteAnnouncementCommentDto,
  DeleteAnnouncementCommentParamsDto,
  DeleteAnnouncementReplyCommentDto,
  DeleteAnnouncementReplyCommentParamsDto,
} from './dto/delete-announcement-comment.dto';
import {
  UpdateAnnouncementBodyDto,
  UpdateAnnouncementDto,
  UpdateAnnouncementParamsDto,
} from './dto/update-announcement.dto';
import {
  AddFileToAnnouncementBodyDto,
  AddFileToAnnouncementDto,
  AddFileToAnnouncementParamsDto,
} from './dto/add-file-to-announcement.dto';
import {
  RemoveFileFromAnnouncementDto,
  RemoveFileFromAnnouncementParamsDto,
  RemoveFileFromAnnouncementQueryDto,
} from './dto/remove-file-from-announcement.dto';
import { DeleteMultipleFileParamsDto } from '../../aws/multerStorageService/dto/delete-file-params.dto';
import {
  UpdateAnnouncementCommentBodyDto,
  UpdateAnnouncementCommentDto,
  UpdateAnnouncementCommentParamsDto,
  UpdateAnnouncementReplyCommentDto,
} from './dto/update-announcement-comment.dto';
import { AnnouncementCommentDocument } from './schemas/announcement-comment.schema';
import {
  FindAnnouncementReplyCommentByCursorDto,
  FindAnnouncementReplyCommentsByCursorQueryDto,
  FindAnnouncementReplyCommentsByPageNationDto,
  FindAnnouncementReplyCommentsByPageNationQueryDto,
  FindAnnouncementReplyCommentsParamsDto,
} from './dto/find-announcement-reply-comment.dto';
import {
  FindAnnouncementReplyCommentsByCursorSuccessResponse,
  FindAnnouncementReplyCommentsByPageNationSuccessResponse,
} from './responses/find-announcement-reply-comments.success.response';
import { FindPartnerCompanyDto } from '../partner-companies/dto/find-partner-company.dto';
import {
  FindMyAnnouncementsByCursorDto,
  FindMyAnnouncementsByCursorQueryDto,
  FindMyAnnouncementsByPageNationDto,
  FindMyAnnouncementsByPageNationQueryDto,
} from './dto/find-my-announcements.dto';
import {
  AddAnnouncementToUserAnnouncementListDto,
  AddContractorAnnouncementToTargetDto,
} from './dto/add-announcement-to-user-announcement-list.dto';
import { AnnouncementTypeEnum } from './enum/announcement-type.enum';
import { AttendancesService } from '../attendances/attendances.service';
import { FcmService } from '../emergency-sirens/fcm.service';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from '../emergency-sirens/dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { SendAnnouncementDto } from './dto/send-announcement.dto';
import { CreateFCMMessageTypeDto } from '../emergency-sirens/dto/create-fcm-notification.dto';
import { UsersService } from '../users/users.service';
import { FcmMessageTypeEnum } from '../emergency-sirens/enum/fcm-message.enum';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import {
  GetAllAnnouncementTargetUserUuidListDto,
  GetTongPlaceAnnouncementTargetUserUuidListDto,
} from './dto/get-all-announcement-target-user-uuid-list.dto';
import { Environment } from '../../utils/EnvValidator';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { isString } from 'class-validator';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiExtraModels(
  CreateAnnouncementRootCommentBaseResponse,
  CreateAnnouncementReplyCommentBaseResponse,
)
@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/announcements'])
@Controller({ version: '1', path: RESOURCE_ENUM['/announcements'] })
export class AnnouncementsController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly announcementsService: AnnouncementsService,
    private readonly contractorsService: ContractorsService,
    private readonly partnerCompaniesService: PartnerCompaniesService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly usersService: UsersService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly contractorPermissionsService: ContractorPermissionsService,
    private readonly partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly permissionsService: PermissionsService,
    private readonly attendancesService: AttendancesService,
    private readonly fcmService: FcmService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}
  @ApiOperation({
    summary: `시공사 페이지에서 전달사항 생성 API`,
    description: `시공사 페이지에서 전달사항 생성. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    OrganizationType 에 따라 현장 전달(TongPlace) 시공사 전달(Contractor) 이다. ${lineBreakFromMD}
    협력사에서 생성시에는 body 에 협력사 UUID 세팅하도록 한다.${lineBreakFromMD}
    eachAgencyParam 은 targetAudienceType 이 EACH_AGENCY 인 경우만 세팅하도록 한다. 
    announcementType 에 따라${lineBreakFromMD}
    ${AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT} 는 기본 전달사항${lineBreakFromMD}
    ${AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT} 는 현장 전달사항(현장 별 전달사항 리스트 상단 고정되는 전달사항)${lineBreakFromMD}
    ${AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT} 는 본사 전달사항 이다.${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 전달사항.`,
    type: CreateAnnouncementSuccessResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_IMAGES, maxCount: ANNOUNCEMENT_IMAGES_LIST_LENGTH },
      { name: FILE_KEY_FILES, maxCount: ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH },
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
  @Post('/contractors/:contractorUUID/tong-places/:tongPlaceUUID')
  async create(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateAnnouncementParamsDto,
    @Body() body: CreateAnnouncementBodyDto,
    @UploadedFiles()
    files: {
      files?: Express.Multer.File[];
      images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ): Promise<AnnouncementDocument> {
    const requester = req.decodedToken.user.user;
    const paramsDto = new CreateAnnouncementDto();
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    findContractorDto.contractorUUID = params.contractorUUID;
    findPartnerCompanyDto.partnerCompanyUUID = body.partnerCompanyUUID;
    findTongPlaceDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.title = body.title;
    paramsDto.description = body.description;
    paramsDto.authorName = requester.profile.name;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.isPublic = true;
    paramsDto.targetAudienceType = body.targetAudienceType;
    paramsDto.announcementType = body.announcementType;
    if (this.announcementsService.isTargetAudienceEachAgency(body)) {
      paramsDto.targetPermissions =
        this.announcementsService.getEachAgencyTargetPermissions(
          body.eachAgencyParam.targetAudienceType,
        );
      paramsDto.eachAgency = body.eachAgencyParam;
    } else {
      paramsDto.targetPermissions =
        this.announcementsService.getTargetPermissions(body.targetAudienceType);
    }
    if (files && files.files && files.files.length) {
      const urlList = await Promise.all(
        files.files.map((file) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
            }),
          ),
        ),
      );
      paramsDto.files = files.files.map((file, index) =>
        this.announcementsService.createDefaultFileDocument(
          file,
          urlList[index],
        ),
      );
    }
    if (files && files.images && files.images.length) {
      const urlList = await Promise.all(
        files.images.map((file) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
            }),
          ),
        ),
      );
      paramsDto.images = files.images.map((file, index) =>
        this.announcementsService.createDefaultFileDocument(
          file,
          urlList[index],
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
    if (permissionProfile) {
      paramsDto.jobTitle =
        generateJobTitleStringWithPermissionProfile(permissionProfile);
    }
    const { announcement, deliveryResult } =
      await executeQueryAndOperationWithTransaction(
        this.dataSource,
        async (queryRunner, session) => {
          if (findPartnerCompanyDto.partnerCompanyUUID) {
            const [
              contractorDocument,
              partnerCompanyDocument,
              tongPlaceDocument,
            ] = await Promise.all([
              this.contractorsService.findOneContractorInMongo(
                findContractorDto,
                session,
              ),
              this.partnerCompaniesService.findOnePartnerCompanyInMongo(
                findPartnerCompanyDto,
                session,
              ),
              this.tongPlacesService.findOneTongPlaceInMongo(
                findTongPlaceDto,
                session,
              ),
            ]);

            paramsDto.contractor = contractorDocument;
            paramsDto.partnerCompany = partnerCompanyDocument;
            paramsDto.tongPlace = tongPlaceDocument;
            const announcement =
              await this.announcementsService.createAnnouncement(
                paramsDto,
                queryRunner,
                session,
              );

            if (
              announcement.announcementType ===
              AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT
            ) {
              const myAnnouncementAddDto =
                new AddAnnouncementToUserAnnouncementListDto();
              myAnnouncementAddDto.announcement = announcement;
              myAnnouncementAddDto.ownerUUID = requester.uuid;
              await this.announcementsService.addAnnouncementToTargetUserAnnouncementList(
                myAnnouncementAddDto,
                queryRunner,
                session,
              );
              const addContractorAnnouncementToTargetDto =
                new AddContractorAnnouncementToTargetDto();
              addContractorAnnouncementToTargetDto.announcement = announcement;
              addContractorAnnouncementToTargetDto.attendancesService =
                this.attendancesService;
              addContractorAnnouncementToTargetDto.permissionsService =
                this.permissionsService;
              const deliveryResult =
                await this.announcementsService.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
                  addContractorAnnouncementToTargetDto,
                  queryRunner,
                  session,
                );
              return {
                announcement,
                deliveryResult,
              };
            } else if (
              announcement.announcementType ===
              AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT
            ) {
              /**
               * 본사 공지사항인 경우.
               */
              const getAllAnnouncementTargetUserUuidListDto =
                new GetAllAnnouncementTargetUserUuidListDto();
              getAllAnnouncementTargetUserUuidListDto.contractorUUID =
                contractorDocument.uuid;
              getAllAnnouncementTargetUserUuidListDto.attendancesService =
                this.attendancesService;
              const deliveryResult =
                await this.announcementsService.getAllAnnouncementTargetUserUUIDListByContractorUUID(
                  getAllAnnouncementTargetUserUuidListDto,
                  queryRunner,
                );
              return {
                announcement,
                deliveryResult,
              };
            }
            /**
             * 현장 공지사항인 경우.
             */
            const getTongPlaceAnnouncementTargetUserUuidListDto =
              new GetTongPlaceAnnouncementTargetUserUuidListDto();
            getTongPlaceAnnouncementTargetUserUuidListDto.tongPlaceUUID =
              tongPlaceDocument.uuid;
            getTongPlaceAnnouncementTargetUserUuidListDto.attendancesService =
              this.attendancesService;
            const deliveryResult =
              await this.announcementsService.getTongPlaceAnnouncementTargetUserUUIDListByTongPlaceUUID(
                getTongPlaceAnnouncementTargetUserUuidListDto,
                queryRunner,
              );
            return {
              announcement,
              deliveryResult,
            };
          }

          const [contractorDocument, tongPlaceDocument] = await Promise.all([
            this.contractorsService.findOneContractorInMongo(
              findContractorDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
          ]);
          paramsDto.contractor = contractorDocument;
          paramsDto.tongPlace = tongPlaceDocument;
          const announcement =
            await this.announcementsService.createAnnouncement(
              paramsDto,
              queryRunner,
              session,
            );

          if (
            announcement.announcementType ===
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT
          ) {
            const myAnnouncementAddDto =
              new AddAnnouncementToUserAnnouncementListDto();
            myAnnouncementAddDto.announcement = announcement;
            myAnnouncementAddDto.ownerUUID = requester.uuid;
            await this.announcementsService.addAnnouncementToTargetUserAnnouncementList(
              myAnnouncementAddDto,
              queryRunner,
              session,
            );
            const addContractorAnnouncementToTargetDto =
              new AddContractorAnnouncementToTargetDto();
            addContractorAnnouncementToTargetDto.announcement = announcement;
            addContractorAnnouncementToTargetDto.attendancesService =
              this.attendancesService;
            addContractorAnnouncementToTargetDto.permissionsService =
              this.permissionsService;
            const deliveryResult =
              await this.announcementsService.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
                addContractorAnnouncementToTargetDto,
                queryRunner,
                session,
              );
            return {
              announcement,
              deliveryResult,
            };
          } else if (
            announcement.announcementType ===
            AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT
          ) {
            /**
             * 본사 공지사항인 경우.
             */
            const getAllAnnouncementTargetUserUuidListDto =
              new GetAllAnnouncementTargetUserUuidListDto();
            getAllAnnouncementTargetUserUuidListDto.contractorUUID =
              contractorDocument.uuid;
            getAllAnnouncementTargetUserUuidListDto.attendancesService =
              this.attendancesService;
            const deliveryResult =
              await this.announcementsService.getAllAnnouncementTargetUserUUIDListByContractorUUID(
                getAllAnnouncementTargetUserUuidListDto,
                queryRunner,
              );
            return {
              announcement,
              deliveryResult,
            };
          }
          /**
           * 현장 공지사항인 경우.
           */
          const getTongPlaceAnnouncementTargetUserUuidListDto =
            new GetTongPlaceAnnouncementTargetUserUuidListDto();
          getTongPlaceAnnouncementTargetUserUuidListDto.tongPlaceUUID =
            tongPlaceDocument.uuid;
          getTongPlaceAnnouncementTargetUserUuidListDto.attendancesService =
            this.attendancesService;
          getTongPlaceAnnouncementTargetUserUuidListDto.permissionsService =
            this.permissionsService;
          const deliveryResult =
            await this.announcementsService.getTongPlaceAnnouncementTargetUserUUIDListByTongPlaceUUID(
              getTongPlaceAnnouncementTargetUserUuidListDto,
              queryRunner,
            );
          return {
            announcement,
            deliveryResult,
          };
        },
        getSerializedErrorHandler(this.logger),
      );
    const messageTypeDto = new CreateFCMMessageTypeDto();
    messageTypeDto.topic = AnnouncementSchema.getCollectionName();
    const announcementJson = JSON.parse(JSON.stringify(announcement.toJSON()));
    const messageParam = new CreateFCMMessageDto<AnnouncementDocument>();
    const dataPayloadDto = new SendAnnouncementDto({
      resourceType: announcement.announcementType,
      data: {
        _id: announcementJson._id,
        contractor: announcementJson.contractor,
        tongPlace: announcementJson.tongPlace,
        announcementType: announcementJson.announcementType,
      },
    });

    messageParam.notification = {
      title: `${announcement.title}.`,
      body: `${announcement.description}`,
    };
    messageParam.webpush = {
      notification: {
        title: `${announcement.title}.`,
        body: `${announcement.description}`,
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
            title: `${announcement.title}.`,
            body: `${announcement.description}`,
          },
          category: 'NEW_MESSAGE_CATEGORY',
        },
        data: dataPayloadDto,
      },
    };
    messageParam.android = {
      priority: AndroidMessagePriorityEnum.high,
      notification: {
        title: `${announcement.title}.`,
        body: `${announcement.description}`,
        priority: FCMNotificationPriorityEnum.max,
      },
      data: dataPayloadDto,
    };
    if (deliveryResult.targetUserUUIDList) {
      const nodeENV = this.configService.get('NODE_ENV');
      const dryRun =
        nodeENV === Environment.Local || nodeENV === Environment.Test;
      const userListData =
        await this.usersService.findUserTokenListForSendFCMByUserUUIDList(
          deliveryResult.targetUserUUIDList,
        );
      const androidDeviceToken = userListData
        .filter((user) => user.deviceToken)
        .map((user) => user.deviceToken);
      const appleDeviceToken = userListData
        .filter((user) => user.appleDeviceToken)
        .map((user) => user.appleDeviceToken);
      const webDeviceToken = userListData
        .filter((user) => user.webDeviceToken)
        .map((user) => user.webDeviceToken);
      messageTypeDto.tokens = [].concat(
        androidDeviceToken,
        appleDeviceToken,
        webDeviceToken,
      );
      if (!messageTypeDto.tokens.length) {
        /**
         * 전달할 대상들중 message 를 받을 준비 되어있는 대상이 없음.
         */
        return announcement;
      }
      const message = (await this.fcmService.generateFCMMessage(
        messageParam,
        messageTypeDto,
        FcmMessageTypeEnum.MULTICAST,
      )) as FCMMulticastMessage<AnnouncementDocument>;
      await this.fcmService.sendMulticastMessageList(
        [message],
        dryRun,
        null,
        0,
      );
    }
    /**
     * 전체 공지사항이 아니면서 대상 유저가 존재하지 않는 경우 알림 보내지 않는다.
     */
    return announcement;
  }
  @ApiOperation({
    summary: `협력사 페이지에서 전달사항 생성 API`,
    description: `협력사 페이지에서 전달사항 생성. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    OrganizationType 에 따라 전체 전달(TongPlace) 시공사 전달(Contractor) 이다. ${lineBreakFromMD}
    eachAgencyParam 은 targetAudienceType 이 EACH_AGENCY 인 경우만 세팅하도록 한다. `,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 전달사항.`,
    type: CreateAnnouncementSuccessResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_IMAGES, maxCount: ANNOUNCEMENT_IMAGES_LIST_LENGTH },
      { name: FILE_KEY_FILES, maxCount: ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH },
    ]),
  )
  @Roles([
    RoleGuardDTOFactory.build('body', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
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
    '/contractors/:contractorUUID/partner-companies/:partnerCompanyUUID/tong-places/:tongPlaceUUID',
  )
  async createFromPartnerCompany(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateAnnouncementFromPartnerCompanyParamsDto,
    @Body() body: CreateAnnouncementFromPartnerCompanyBodyDto,
    @UploadedFiles()
    files: {
      files?: Express.Multer.File[];
      images?: Express.Multer.File[];
    },
    @Req() req: Request,
  ): Promise<AnnouncementDocument> {
    const requester = req.decodedToken.user.user;
    const paramsDto = new CreateAnnouncementDto();
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    findContractorDto.contractorUUID = params.contractorUUID;
    findPartnerCompanyDto.partnerCompanyUUID = params.partnerCompanyUUID;
    findTongPlaceDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.title = body.title;
    paramsDto.description = body.description;
    paramsDto.authorName = requester.profile.name;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.isPublic = true;
    paramsDto.targetAudienceType = body.targetAudienceType;
    paramsDto.announcementType = body.announcementType;
    if (this.announcementsService.isTargetAudienceEachAgency(body)) {
      paramsDto.targetPermissions =
        this.announcementsService.getEachAgencyTargetPermissions(
          body.eachAgencyParam.targetAudienceType,
        );
      paramsDto.eachAgency = body.eachAgencyParam;
    } else {
      paramsDto.targetPermissions =
        this.announcementsService.getTargetPermissions(body.targetAudienceType);
    }
    if (files && files.files && files.files.length) {
      const urlList = await Promise.all(
        files.files.map((file) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
            }),
          ),
        ),
      );
      paramsDto.files = files.files.map((file, index) =>
        this.announcementsService.createDefaultFileDocument(
          file,
          urlList[index],
        ),
      );
    }
    if (files && files.images && files.images.length) {
      const urlList = await Promise.all(
        files.images.map((file) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
            }),
          ),
        ),
      );
      paramsDto.images = files.images.map((file, index) =>
        this.announcementsService.createDefaultFileDocument(
          file,
          urlList[index],
        ),
      );
    }
    // const contractorPermissionProfile =
    //   await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
    //     new FindContractorPermissionProfileDto({
    //       userUUID: requester.uuid,
    //       contractorUUID: params.contractorUUID,
    //     }),
    //   );
    const partnerCompanyPermissionProfile =
      await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
        new FindPartnerCompanyPermissionProfileDto({
          userUUID: requester.uuid,
          partnerCompanyUUID: params.partnerCompanyUUID,
        }),
      );
    if (partnerCompanyPermissionProfile) {
      paramsDto.jobTitle = generateJobTitleStringWithPermissionProfile(
        partnerCompanyPermissionProfile,
      );
    }
    const { announcement, deliveryResult } =
      await executeQueryAndOperationWithTransaction(
        this.dataSource,
        async (queryRunner, session) => {
          const [
            contractorDocument,
            partnerCompanyDocument,
            tongPlaceDocument,
          ] = await Promise.all([
            this.contractorsService.findOneContractorInMongo(
              findContractorDto,
              session,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
          ]);

          paramsDto.contractor = contractorDocument;
          paramsDto.partnerCompany = partnerCompanyDocument;
          paramsDto.tongPlace = tongPlaceDocument;
          const announcement =
            await this.announcementsService.createAnnouncement(
              paramsDto,
              queryRunner,
              session,
            );

          if (
            announcement.announcementType ===
              AnnouncementTypeEnum.HEAD_QUARTERS_ANNOUNCEMENT ||
            announcement.announcementType ===
              AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT
          ) {
            /**
             * 본사 공지사항인 경우.
             */
            throw new BadRequestException({
              message: `${BAD_REQUEST_RESPONSE_MESSAGE} unsupported announcement type. You can create this type announcement when if you are a Contractor Owner with other API`,
            });
          }
          const myAnnouncementAddDto =
            new AddAnnouncementToUserAnnouncementListDto();
          myAnnouncementAddDto.announcement = announcement;
          myAnnouncementAddDto.ownerUUID = requester.uuid;
          await this.announcementsService.addAnnouncementToTargetUserAnnouncementList(
            myAnnouncementAddDto,
            queryRunner,
            session,
          );
          const addContractorAnnouncementToTargetDto =
            new AddContractorAnnouncementToTargetDto();
          addContractorAnnouncementToTargetDto.announcement = announcement;
          addContractorAnnouncementToTargetDto.attendancesService =
            this.attendancesService;
          addContractorAnnouncementToTargetDto.permissionsService =
            this.permissionsService;
          const deliveryResult =
            await this.announcementsService.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
              addContractorAnnouncementToTargetDto,
              queryRunner,
              session,
            );
          return {
            announcement,
            deliveryResult,
          };
        },
        getSerializedErrorHandler(this.logger),
      );
    if (!deliveryResult) return announcement;
    if (deliveryResult.targetUserUUIDList) {
      const nodeENV = this.configService.get('NODE_ENV');
      const dryRun =
        nodeENV === Environment.Local || nodeENV === Environment.Test;
      const userListData =
        await this.usersService.findUserTokenListForSendFCMByUserUUIDList(
          deliveryResult.targetUserUUIDList,
        );
      const messageTypeDto = new CreateFCMMessageTypeDto();
      const androidDeviceToken = userListData
        .filter((user) => user.deviceToken)
        .map((user) => user.deviceToken);
      const appleDeviceToken = userListData
        .filter((user) => user.appleDeviceToken)
        .map((user) => user.appleDeviceToken);
      const webDeviceToken = userListData
        .filter((user) => user.webDeviceToken)
        .map((user) => user.webDeviceToken);
      messageTypeDto.tokens = [].concat(
        androidDeviceToken,
        appleDeviceToken,
        webDeviceToken,
      );
      if (!messageTypeDto.tokens.length) {
        /**
         * 전달할 대상들중 message 를 받을 준비 되어있는 대상이 없음.
         */
        return announcement;
      }
      const announcementJson = JSON.parse(
        JSON.stringify(announcement.toJSON()),
      );
      const messageParam = new CreateFCMMessageDto<AnnouncementDocument>();
      const dataPayloadDto = new SendAnnouncementDto({
        resourceType: announcement.announcementType,
        data: {
          _id: announcementJson._id,
          contractor: announcementJson.contractor,
          tongPlace: announcementJson.tongPlace,
          announcementType: announcementJson.announcementType,
        },
      });
      messageParam.notification = {
        title: `${announcement.title}.`,
        body: `${announcement.description}`,
      };
      messageParam.webpush = {
        notification: {
          title: `${announcement.title}.`,
          body: `${announcement.description}`,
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
              title: `${announcement.title}.`,
              body: `${announcement.description}`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
          },
          data: dataPayloadDto,
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `${announcement.title}.`,
          body: `${announcement.description}`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      const message = (await this.fcmService.generateFCMMessage(
        messageParam,
        messageTypeDto,
        FcmMessageTypeEnum.MULTICAST,
      )) as FCMMulticastMessage<AnnouncementDocument>;
      await this.fcmService.sendMulticastMessageList(
        [message],
        dryRun,
        null,
        0,
      );
    }
    return announcement;
  }

  @ApiOperation({
    summary: `전달사항 댓글 생성 API`,
    description: `전달사항 댓글 생성. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    Path Parameter 의 rootComment 파라미터에 따라 댓글, 대댓글 로 처리되므로 여기선 rootComment 를 세팅하지 않도록 한다.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 댓글`,
    type: () => CreateAnnouncementRootCommentBaseResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `announcement`,
    description: `댓글 달릴 전달사항 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Post(
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/announcements/:announcement/comments',
  )
  async addCommentToAnnouncement(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateAnnouncementCommentParamsDto,
    @Body() body: CreateAnnouncementCommentBodyDto,
    @Req() req: Request,
  ): Promise<AnnouncementDocument> {
    const requester = req.decodedToken.user.user;
    const paramsDto = params.rootComment
      ? new CreateAnnouncementReplyCommentDto()
      : new CreateAnnouncementRootCommentDto();
    if (paramsDto instanceof CreateAnnouncementReplyCommentDto) {
      paramsDto.rootComment = params.rootComment;
    }
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    findContractorDto.contractorUUID = params.contractorUUID;
    findPartnerCompanyDto.partnerCompanyUUID = body.partnerCompanyUUID;
    findTongPlaceDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.announcement = params.announcement;
    paramsDto.authorName = requester.profile.name;
    paramsDto.authorUUID = requester.uuid;
    const permissionProfile = await this.getPermissionProfile(
      requester.uuid,
      findContractorDto,
      findPartnerCompanyDto,
    );
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.text = body.text;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (findPartnerCompanyDto.partnerCompanyUUID) {
          const [
            contractorDocument,
            partnerCompanyDocument,
            tongPlaceDocument,
          ] = await Promise.all([
            this.contractorsService.findOneContractorInMongo(
              findContractorDto,
              session,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
          ]);
          paramsDto.contractor = contractorDocument;
          paramsDto.partnerCompany = partnerCompanyDocument;
          paramsDto.tongPlace = tongPlaceDocument;

          return await this.announcementsService.addCommentToAnnouncement(
            paramsDto,
            queryRunner,
            session,
          );
        }
        const [contractorDocument, tongPlaceDocument] = await Promise.all([
          this.contractorsService.findOneContractorInMongo(
            findContractorDto,
            session,
          ),
          this.tongPlacesService.findOneTongPlaceInMongo(
            findTongPlaceDto,
            session,
          ),
        ]);
        paramsDto.contractor = contractorDocument;
        paramsDto.tongPlace = tongPlaceDocument;

        return await this.announcementsService.addCommentToAnnouncement(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `전달사항 대댓글 생성 API`,
    description: `전달사항 대댓글 생성. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    Path Parameter 의 rootComment 파라미터에 따라 댓글, 대댓글 로 처리되므로 여기선 rootComment 를 세팅하도록 한다.
    2024-07-22 RoleGuard 를 걸어야 하나 RoleGuard 의 중요 규칙(출근시 시공사 UUID 세팅)이 없어져서 RoleGuard 수정이 필요하나 연관된 협력사를 찾을 방법이 잘 안보임. 이후 수정 하도록 한다.`,
  })
  @ApiOkResponse({
    description: `생성 성공. 생성된 대댓글`,
    type: () => CreateAnnouncementReplyCommentBaseResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `announcement`,
    description: `댓글 달릴 전달사항 _id(ObjectId)`,
  })
  @ApiParam({
    name: `rootComment`,
    description: `대댓글 달릴 댓글 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Post(
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/announcements/:announcement/comments/:rootComment',
  )
  async addReplyCommentToAnnouncement(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: CreateAnnouncementCommentParamsDto,
    @Body() body: CreateAnnouncementCommentBodyDto,
    @Req() req: Request,
  ): Promise<AnnouncementDocument> {
    const requester = req.decodedToken.user.user;
    const paramsDto = params.rootComment
      ? new CreateAnnouncementReplyCommentDto()
      : new CreateAnnouncementRootCommentDto();
    if (paramsDto instanceof CreateAnnouncementReplyCommentDto) {
      paramsDto.rootComment = params.rootComment;
    }
    const findContractorDto = new FindContractorDto();
    const findPartnerCompanyDto = new FindPartnerCompanyDto();
    const findTongPlaceDto = new FindTongPlaceDto();
    findContractorDto.contractorUUID = params.contractorUUID;
    findPartnerCompanyDto.partnerCompanyUUID = body.partnerCompanyUUID;
    findTongPlaceDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.announcement = params.announcement;
    paramsDto.authorName = requester.profile.name;
    paramsDto.authorUUID = requester.uuid;
    const permissionProfile = await this.getPermissionProfile(
      requester.uuid,
      findContractorDto,
      findPartnerCompanyDto,
    );
    paramsDto.jobTitle =
      generateJobTitleStringWithPermissionProfile(permissionProfile);
    paramsDto.text = body.text;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        if (findPartnerCompanyDto.partnerCompanyUUID) {
          const [
            contractorDocument,
            partnerCompanyDocument,
            tongPlaceDocument,
          ] = await Promise.all([
            this.contractorsService.findOneContractorInMongo(
              findContractorDto,
              session,
            ),
            this.partnerCompaniesService.findOnePartnerCompanyInMongo(
              findPartnerCompanyDto,
              session,
            ),
            this.tongPlacesService.findOneTongPlaceInMongo(
              findTongPlaceDto,
              session,
            ),
          ]);
          paramsDto.contractor = contractorDocument;
          paramsDto.partnerCompany = partnerCompanyDocument;
          paramsDto.tongPlace = tongPlaceDocument;

          return await this.announcementsService.addCommentToAnnouncement(
            paramsDto,
            queryRunner,
            session,
          );
        }
        const [contractorDocument, tongPlaceDocument] = await Promise.all([
          this.contractorsService.findOneContractorInMongo(
            findContractorDto,
            session,
          ),
          this.tongPlacesService.findOneTongPlaceInMongo(
            findTongPlaceDto,
            session,
          ),
        ]);
        paramsDto.contractor = contractorDocument;
        paramsDto.tongPlace = tongPlaceDocument;

        return await this.announcementsService.addCommentToAnnouncement(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `전달사항 리스트 검색 API(PageNation)`,
    description: `전달사항 리스트 검색 API ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    현장 UUID(tongPlaceUUID) 는 해당 현장 전달 사항 검색시에만 세팅하도록 한다.${lineBreakFromMD}
    검색어는 미세팅이거나 빈문자열일 경우 전체 검색을 수행한다.
    2024-07-22 RoleGuard 를 걸어야 하나 RoleGuard 의 중요 규칙(출근시 시공사 UUID 세팅)이 없어져서 RoleGuard 수정이 필요하나 연관된 협력사를 찾을 방법이 잘 안보임. 이후 수정 하도록 한다.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 검색된 전달사항 리스트 및 갯수데이터`,
    type: SearchAnnouncementsByPageNationSuccessResponse,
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
    description: `문서데이터 검색할 시공사 UUID`,
    required: true,
  })
  @ApiQuery({
    type: () => SearchAnnouncementsByPageNationQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/contractors/:contractorUUID/search/page')
  async searchAnnouncementsByPageNation(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchAnnouncementsParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchAnnouncementsByPageNationQueryDto,
  ) {
    const paramsDto = new SearchAnnouncementsByPageNationDto();
    paramsDto.contractorUUID = params.contractorUUID;
    if (query.tongPlaceUUID) paramsDto.tongPlaceUUID = query.tongPlaceUUID;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    paramsDto.keyword = query.keyword
      ? isString(query.keyword)
        ? query.keyword
        : ''
      : '';
    if (query.announcementType)
      paramsDto.announcementType = query.announcementType;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { announcements, totalCount } =
          await this.announcementsService.searchAnnouncementsByPageNation(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          announcements: announcements.map((item) => item.toJSON()),
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `전달사항 리스트 검색 API(Cursor)`,
    description: `전달사항 리스트 검색 API ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    현장 UUID(tongPlaceUUID) 는 해당 현장 전달 사항 검색시에만 세팅하도록 한다.${lineBreakFromMD}
    검색어는 미세팅이거나 빈문자열일 경우 전체 검색을 수행한다.
    2024-07-22 RoleGuard 를 걸어야 하나 RoleGuard 의 중요 규칙(출근시 시공사 UUID 세팅)이 없어져서 RoleGuard 수정이 필요하나 연관된 협력사를 찾을 방법이 잘 안보임. 이후 수정 하도록 한다.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 검색된 전달사항 리스트 및 갯수데이터`,
    type: SearchAnnouncementsByCursorSuccessResponse,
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
    description: `문서데이터 검색할 시공사 UUID`,
    required: true,
  })
  @ApiQuery({
    type: () => SearchAnnouncementsByCursorQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/contractors/:contractorUUID/search/cursor')
  async searchAnnouncementsByCursor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: SearchAnnouncementsParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchAnnouncementsByCursorQueryDto,
  ) {
    const paramsDto = new SearchAnnouncementsByCursorDto();
    paramsDto.contractorUUID = params.contractorUUID;
    if (query.tongPlaceUUID) paramsDto.tongPlaceUUID = query.tongPlaceUUID;
    if (query.cursor) paramsDto.cursor = query.cursor;
    paramsDto.count = query.count;
    paramsDto.keyword = query.keyword
      ? isString(query.keyword)
        ? query.keyword
        : ''
      : '';
    if (query.announcementType)
      paramsDto.announcementType = query.announcementType;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { announcements, totalCount } =
          await this.announcementsService.searchAnnouncementsByCursor(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          announcements: announcements.map((item) => item.toJSON()),
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `전달사항 단건 상세 조회(커서로 페이지네이션된 댓글 리스트와 함께) API(PageNation)`,
    description: `전달사항 단건 상세 조회(커서로 페이지네이션된 댓글 리스트와 함께) ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    2024-07-22 RoleGuard 를 걸어야 하나 RoleGuard 의 중요 규칙(출근시 시공사 UUID 세팅)이 없어져서 RoleGuard 수정이 필요하나 연관된 협력사를 찾을 방법이 잘 안보임. 이후 수정 하도록 한다.`,
  })
  @ApiOkResponse({
    description: `조회성공. 커서로 페이지네이션된 댓글리스트 포함한 전달사항과 댓글 갯수데이터`,
    type: FindOneAnnouncementWithCommentsByPageNationSuccessResponse,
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
    description: `문서데이터 검색할 시공사 UUID`,
    required: true,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
    required: true,
  })
  @ApiQuery({
    type: () => FindOneAnnouncementWithCommentsByPageNationQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/contractors/:contractorUUID/announcements/:announcementId/page')
  async findOneAnnouncementWitCommentsByPageNation(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindOneAnnouncementWithCommentsParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindOneAnnouncementWithCommentsByPageNationQueryDto,
  ) {
    const paramsDto = new FindOneAnnouncementWithCommentsByPageNationDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.announcementId = params.announcementId;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { announcement, totalCount } =
          await this.announcementsService.findOneForDetailWithCommentsByPageNation(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          announcement,
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `전달사항 단건 상세 조회(페이지네이션된 댓글 리스트와 함께) API(PageNation)`,
    description: `전달사항 단건 상세 조회(페이지네이션된 댓글 리스트와 함께) ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    2024-07-22 RoleGuard 를 걸어야 하나 RoleGuard 의 중요 규칙(출근시 시공사 UUID 세팅)이 없어져서 RoleGuard 수정이 필요하나 연관된 협력사를 찾을 방법이 잘 안보임. 이후 수정 하도록 한다.`,
  })
  @ApiOkResponse({
    description: `조회성공. 페이지네이션된 댓글리스트 포함한 전달사항과 댓글 갯수데이터`,
    type: FindOneAnnouncementWithCommentsByPageNationSuccessResponse,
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
    description: `문서데이터 검색할 시공사 UUID`,
    required: true,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
    required: true,
  })
  @ApiQuery({
    type: () => FindOneAnnouncementWithCommentsByCursorQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/contractors/:contractorUUID/announcements/:announcementId/cursor')
  async findOneAnnouncementWitCommentsByCursor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindOneAnnouncementWithCommentsParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindOneAnnouncementWithCommentsByCursorQueryDto,
  ) {
    const paramsDto = new FindOneAnnouncementWithCommentsByCursorDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.announcementId = params.announcementId;
    paramsDto.count = query.count;
    if (query.commentId) paramsDto.commentId = query.commentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { announcement, totalCount } =
          await this.announcementsService.findOneForDetailWithCommentsByCursor(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          announcement,
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `전달사항 삭제(soft delete) API(PageNation)`,
    description: `전달사항 삭제(soft delete) ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 전달사항.`,
    type: CreateAnnouncementSuccessResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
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
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/announcements/:announcementId',
  )
  async softDeleteAnnouncement(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteAnnouncementParamsDto,
    @Req() req: Request,
  ): Promise<AnnouncementDocument> {
    const requester = req.decodedToken.user.user;
    const paramsDto = new DeleteAnnouncementDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.announcementId = params.announcementId;
    paramsDto.authorUUID = requester.uuid;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.announcementsService.softDeleteById(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `전달사항 댓글 삭제(soft delete) API(PageNation)`,
    description: `전달사항 댓글 삭제(soft delete) ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 댓글.`,
    type: CreateAnnouncementRootCommentBaseResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
  })
  @ApiParam({
    name: `commentId`,
    description: `댓글 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Delete(
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/announcements/:announcementId/comments/:commentId',
  )
  async softDeleteAnnouncementComment(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteAnnouncementCommentParamsDto,
    @Req() req: Request,
  ): Promise<AnnouncementDocument> {
    const requester = req.decodedToken.user.user;
    const paramsDto = new DeleteAnnouncementCommentDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.announcementId = params.announcementId;
    paramsDto.commentId = params.commentId;
    paramsDto.authorUUID = requester.uuid;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.announcementsService.softDeleteRootComment(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `전달사항 대댓글 삭제(soft delete) API(PageNation)`,
    description: `전달사항 대댓글 삭제(soft delete) ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: `삭제 성공. 삭제된 대댓글.`,
    type: CreateAnnouncementReplyCommentBaseResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
  })
  @ApiParam({
    name: `commentId`,
    description: `댓글 _id(ObjectId)`,
  })
  @ApiParam({
    name: `replyCommentId`,
    description: `대댓글 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Delete(
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/announcements/:announcementId/comments/:commentId/reply-comments/:replyCommentId',
  )
  async softDeleteAnnouncementReplyComment(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: DeleteAnnouncementReplyCommentParamsDto,
    @Req() req: Request,
  ): Promise<AnnouncementDocument> {
    const requester = req.decodedToken.user.user;
    const paramsDto = new DeleteAnnouncementReplyCommentDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    paramsDto.announcementId = params.announcementId;
    paramsDto.commentId = params.commentId;
    paramsDto.replyCommentId = params.replyCommentId;
    paramsDto.authorUUID = requester.uuid;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.announcementsService.softDeleteReplyComment(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `전달사항 수정(기능 제거됨) API`,
    description: `전달사항 수정(기능 제거됨 2024-06-04). ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}`,
    deprecated: true,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 전달사항.`,
    type: CreateAnnouncementSuccessResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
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
  @Patch(
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/announcements/:announcementId',
  )
  async updateAnnouncement(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateAnnouncementParamsDto,
    @Body() body: UpdateAnnouncementBodyDto,
  ): Promise<AnnouncementDocument> {
    const paramsDto = new UpdateAnnouncementDto();
    paramsDto.announcementId = params.announcementId;
    paramsDto.title = body.title;
    paramsDto.description = body.description;
    paramsDto.isPublic = true;
    paramsDto.targetAudienceType = body.targetAudienceType;
    paramsDto.announcementType = body.announcementType;
    if (this.announcementsService.isTargetAudienceEachAgency(body)) {
      paramsDto.targetPermissions =
        this.announcementsService.getEachAgencyTargetPermissions(
          body.eachAgencyParam.targetAudienceType,
        );
      paramsDto.eachAgencyParam = body.eachAgencyParam;
    } else {
      paramsDto.targetPermissions =
        this.announcementsService.getTargetPermissions(body.targetAudienceType);
    }
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.announcementsService.updateAnnouncement(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `전달사항에 파일 추가 API`,
    description: `전달사항에 파일 추가. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: `파일 업로드 성공. 업로드된 파일 추가된 전달사항.`,
    type: CreateAnnouncementSuccessResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('authorization')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_IMAGES, maxCount: ANNOUNCEMENT_IMAGES_LIST_LENGTH },
      { name: FILE_KEY_FILES, maxCount: ANNOUNCEMENT_ADDITIONAL_FILES_LENGTH },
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
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/announcements/:announcementId/files',
  )
  async addFileToAnnouncement(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: AddFileToAnnouncementParamsDto,
    @Body() _body: AddFileToAnnouncementBodyDto,
    @UploadedFiles()
    files: {
      files?: Express.Multer.File[];
      images?: Express.Multer.File[];
    },
  ): Promise<AnnouncementDocument> {
    const paramsDto = new AddFileToAnnouncementDto();
    paramsDto.announcementId = params.announcementId;
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;
    if (files && files.files && files.files.length) {
      const urlList = await Promise.all(
        files.files.map((file) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
            }),
          ),
        ),
      );
      paramsDto.files = files.files.map((file, index) =>
        this.announcementsService.createDefaultFileDocument(
          file,
          urlList[index],
        ),
      );
    }
    if (files && files.images && files.images.length) {
      const urlList = await Promise.all(
        files.images.map((file) =>
          this.multerService.uploadPrivateFile(
            new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file,
              prefix: CONTRACTOR_PREFIX,
              resourceUUID: params.contractorUUID,
            }),
          ),
        ),
      );
      paramsDto.images = files.images.map((file, index) =>
        this.announcementsService.createDefaultFileDocument(
          file,
          urlList[index],
        ),
      );
    }
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.announcementsService.addFilesToAnnouncement(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `전달사항에 파일 제거 API`,
    description: `전달사항에 제거. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: `파일 삭제 성공. 삭제된 파일 반영된 전달사항.`,
    type: CreateAnnouncementSuccessResponse,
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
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
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/announcements/:announcementId/files',
  )
  async removeFileToAnnouncement(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: RemoveFileFromAnnouncementParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: RemoveFileFromAnnouncementQueryDto,
  ): Promise<AnnouncementDocument> {
    const paramsDto = new RemoveFileFromAnnouncementDto();
    paramsDto.announcementId = params.announcementId;
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.tongPlaceUUID = params.tongPlaceUUID;

    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const deleteMultipleFileParam = new DeleteMultipleFileParamsDto();
        deleteMultipleFileParam.bucket =
          this.configService.get('S3BUCKET_PRIVATE');

        if (query.files && query.files.length) {
          deleteMultipleFileParam.fileURLList =
            deleteMultipleFileParam.fileURLList.concat(query.files);
        }
        if (query.images && query.images.length) {
          deleteMultipleFileParam.fileURLList =
            deleteMultipleFileParam.fileURLList.concat(query.images);
        }
        await this.multerService.deletePrivateFile(deleteMultipleFileParam);
        return await this.announcementsService.removeFilesToAnnouncement(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `전달사항에 달린 댓글 수정 API`,
    description: `전달사항에 달린 댓글 수정. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 댓글 혹은 대댓글.`,
    schema: {
      oneOf: [
        {
          $ref: getSchemaPath('CreateAnnouncementRootCommentBaseResponse'),
        },
        {
          $ref: getSchemaPath('CreateAnnouncementReplyCommentBaseResponse'),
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
    description: `전달사항 소유한 시공사 uuid`,
  })
  @ApiParam({
    name: `tongPlaceUUID`,
    description: `전달사항 소유한 현장 uuid`,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
  })
  @ApiParam({
    name: `commentId`,
    description: `수정할 댓글 혹은 대댓글 _id(ObjectId)`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Patch(
    '/contractors/:contractorUUID/tong-places/:tongPlaceUUID/announcements/:announcementId/comments/:commentId',
  )
  async updateAnnouncementComment(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: UpdateAnnouncementCommentParamsDto,
    @Body() body: UpdateAnnouncementCommentBodyDto,
    @Req() req: Request,
  ): Promise<AnnouncementCommentDocument> {
    const requester = req.decodedToken.user.user;
    const paramsDto = body.isReplyComment
      ? new UpdateAnnouncementReplyCommentDto()
      : new UpdateAnnouncementCommentDto();
    paramsDto.commentId = params.commentId;
    paramsDto.authorUUID = requester.uuid;
    paramsDto.text = body.text;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        return await this.announcementsService.updateComment(
          paramsDto,
          queryRunner,
          session,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `댓글에 달린 대댓글 리스트 조회 API(PageNation)`,
    description: `댓글에 달린 대댓글 리스트 조회 ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    2024-07-22 RoleGuard 를 걸어야 하나 RoleGuard 의 중요 규칙(출근시 시공사 UUID 세팅)이 없어져서 RoleGuard 수정이 필요하나 연관된 협력사를 찾을 방법이 잘 안보임. 이후 수정 하도록 한다.`,
  })
  @ApiOkResponse({
    description: `조회성공. 페이지네이션된 대댓글 리스트`,
    type: FindAnnouncementReplyCommentsByPageNationSuccessResponse,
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
    description: `문서데이터 검색할 시공사 UUID`,
    required: true,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
    required: true,
  })
  @ApiParam({
    name: `commentId`,
    description: `대댓글 리스트 조회할 댓글 _id(ObjectID)`,
    required: true,
  })
  @ApiQuery({
    type: () => FindOneAnnouncementWithCommentsByPageNationQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get(
    '/contractors/:contractorUUID/announcements/:announcementId/comments/:commentId/replies/page',
  )
  async findAnnouncementReplyCommentsByPageNation(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindAnnouncementReplyCommentsParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindAnnouncementReplyCommentsByPageNationQueryDto,
  ) {
    const paramsDto = new FindAnnouncementReplyCommentsByPageNationDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.commentId = params.commentId;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { replies, totalCount } =
          await this.announcementsService.findReplyCommentsWithRootCommentIdByPageNation(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          replies,
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `댓글에 달린 대댓글 리스트 조회 API(Cursor)`,
    description: `댓글에 달린 대댓글 리스트 조회(Cursor) ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}
    2024-07-22 RoleGuard 를 걸어야 하나 RoleGuard 의 중요 규칙(출근시 시공사 UUID 세팅)이 없어져서 RoleGuard 수정이 필요하나 연관된 협력사를 찾을 방법이 잘 안보임. 이후 수정 하도록 한다.`,
  })
  @ApiOkResponse({
    description: `조회성공. 커서로 페이지네이션된 대댓글 리스트`,
    type: FindAnnouncementReplyCommentsByCursorSuccessResponse,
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
    description: `문서데이터 검색할 시공사 UUID`,
    required: true,
  })
  @ApiParam({
    name: `announcementId`,
    description: `전달사항 _id(ObjectId)`,
    required: true,
  })
  @ApiParam({
    name: `commentId`,
    description: `대댓글 리스트 조회할 댓글 _id(ObjectID)`,
    required: true,
  })
  @ApiQuery({
    type: () => FindOneAnnouncementWithCommentsByPageNationQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get(
    '/contractors/:contractorUUID/announcements/:announcementId/comments/:commentId/replies/cursor',
  )
  async findAnnouncementReplyCommentsByCursor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindAnnouncementReplyCommentsParamsDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindAnnouncementReplyCommentsByCursorQueryDto,
  ) {
    const paramsDto = new FindAnnouncementReplyCommentByCursorDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.commentId = params.commentId;
    paramsDto.count = query.count;
    if (query.replyCommentId) paramsDto.replyCommentId = query.replyCommentId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { replies, totalCount } =
          await this.announcementsService.findReplyCommentsWithRootCommentIdByCursor(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          replies,
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `내가 전달 받아야하거나 전달받은 전달사항 리스트 조회.(커서)`,
    description: `내가 전달 받아야하거나 전달받은 전달사항 리스트 조회. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: `조회성공. 커서로 페이지네이션된 내 전달사항 리스트`,
    type: SearchAnnouncementsByCursorSuccessResponse,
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
    type: () => FindMyAnnouncementsByCursorQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/me/cursor')
  async getProvidedMyAnnouncementsByCursor(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindMyAnnouncementsByCursorQueryDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new FindMyAnnouncementsByCursorDto();
    paramsDto.count = query.count;
    paramsDto.keyword = query.keyword
      ? isString(query.keyword)
        ? query.keyword
        : ''
      : '';
    paramsDto.ownerUUID = requester.uuid;
    if (query.announcementId) paramsDto.announcementId = query.announcementId;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { announcements, totalCount } =
          await this.announcementsService.getMyAnnouncementsByCursor(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          announcements,
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `내가 전달 받아야하거나 전달받은 전달사항 리스트 조회.(페이지네이션)`,
    description: `내가 전달 받아야하거나 전달받은 전달사항 리스트 조회. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER},${USER_TYPE.COMMON_MEMBER},${USER_TYPE.VIEWER} 호출가능.${lineBreakFromMD}`,
  })
  @ApiOkResponse({
    description: `조회성공. 페이지네이션된 내 전달사항 리스트`,
    type: SearchAnnouncementsByCursorSuccessResponse,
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
    type: () => FindMyAnnouncementsByPageNationQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/me/page')
  async getProvidedMyAnnouncementsByPageNation(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindMyAnnouncementsByPageNationQueryDto,
    @Req() req: Request,
  ) {
    const requester = req.decodedToken.user.user;
    const paramsDto = new FindMyAnnouncementsByPageNationDto();
    paramsDto.count = query.count;
    paramsDto.page = query.page;
    paramsDto.keyword = query.keyword
      ? isString(query.keyword)
        ? query.keyword
        : ''
      : '';
    paramsDto.ownerUUID = requester.uuid;
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const { announcements, totalCount } =
          await this.announcementsService.getMyAnnouncementsByPageNation(
            paramsDto,
            queryRunner,
            session,
          );
        return {
          announcements,
          totalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  async getPermissionProfile(
    userUUID: string,
    contractorParam: FindContractorDto,
    partnerCompanyParam: FindPartnerCompanyDto,
  ) {
    if (partnerCompanyParam.partnerCompanyUUID) {
      const permissionProfile =
        await this.partnerCompanyPermissionProfilesService.findOnePartnerCompanyPermissionProfile(
          new FindPartnerCompanyPermissionProfileDto({
            userUUID: userUUID,
            partnerCompanyUUID: partnerCompanyParam.partnerCompanyUUID,
          }),
        );
      if (!permissionProfile)
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found partner company permission profile`,
        });
      return permissionProfile;
    }
    const permissionProfile =
      await this.contractorPermissionProfilesService.findOneContractorPermissionProfile(
        new FindContractorPermissionProfileDto({
          userUUID: userUUID,
          contractorUUID: contractorParam.contractorUUID,
        }),
      );
    if (!permissionProfile)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Not found contractor permission profile`,
      });
    return permissionProfile;
  }
}
