import { TongPlacesService } from '../tong-places/tong-places.service';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Inject,
  NotFoundException,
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
import { TongPlacePermissionProfilesService } from './tong-place-permission-profiles.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiConsumes,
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
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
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
import { Roles } from '../../decorators/roles.decorator';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RoleGuard } from '../../guard/RoleGuard';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  GetWorkerTongPlacePermissionProfileQueryDto,
  GetWorkerTongPlacePermissionProfileWithFileQueryDto,
} from '../permissions/dto/getPermissionProfileByKeywordQuery.dto';
import { RequestQuery } from '../../decorators/RequestQuery';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { DataSource } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import {
  FindTongPlaceByTongPlaceUUIDParamsDto,
  FindTongPlaceDto,
} from '../tong-places/dto/find-tong-place.dto';
import { GetAttendanceInfoDefaultQueryDto } from '../attendances/dto/getAttendanceInfoByKeywordQuery.dto';
import { getWorkerTongPlacePermissionProfilesSuccessResponse } from './responses/tong-place-permission-profile-with-total-count.success.response';
import { transformWrapperControllerBoolean } from '../../utils/transformWrapper';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { TongPlacePermissionProfileWithAttendanceInfo } from './responses/tong-place-permission-profile.success.response';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ConflictResponse } from '../../baseResponse/conflictResponse';
import {
  FILE_KEY_OTHER_FILE_THUMBNAILS,
  FILE_KEY_OTHER_FILES,
  FILE_KEY_PROFILE_IMG,
  FILE_KEY_PROFILE_THUMBNAIL_IMG,
  FILE_KEY_SIGNATURE_IMG,
  FILE_KEY_SIGNATURE_THUMBNAIL_IMG,
  FILE_KEY_THUMBNAIL_URL,
  FILE_KEY_URL,
} from '../../constants/FileMimeConstants';
import {
  generateDevelopmentHistoryMarkdown,
  lineBreakFromMD,
} from '../../utils/MarkDownUtils';
import {
  CreateFileBodyDto,
  CreateFileDto,
  CreateFileShareDto,
} from '../files/dto/create-file.dto';
import {
  FILE_ENUM,
  getTongPlaceFilePurposeTableForDocumentation,
} from '../files/enum/file.enum';
import { RequestParam } from '../../decorators/RequestParam';
import { FilesService } from '../files/files.service';
import { FileShareTongPlacePermissionProfilesService } from '../file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { USER_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import { ConfigService } from '@nestjs/config';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { uploadTongPlacePermissionProfileFileBodyCheck } from '../files/utils/tong-place-permission-profile-file-param-check';
import {
  updateProfileFileCheck,
  updateProfileParamEmergencyCheck,
} from '../profiles/utils/update-profile-param-check';
import { FindFileDto, FindFileShareDto } from '../files/dto/find-file.dto';
import { createTongPlacePermissionProfileOtherFile } from './utils/tong-place-permission-profile-files-create';
import {
  UpdatePermissionProfileBodyDto,
  UpdatePermissionProfileDto,
} from '../permissions/dto/update-permission-profile.dto';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { FindTongPlaceAttendanceInfoDto } from '../attendances/dto/find-attendance-info.dto';
import { AgreementsService } from '../agreements/agreements.service';
import { sheetName } from '../agreements/templates/sheetName';
import { CreateAgreementDto } from '../agreements/dto/create-agreement.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { plainToInstance } from 'class-transformer';
import { AgreementTemplate } from '../agreements/dto/agreement-template.dto';
import { isMobilePhone, validate } from 'class-validator';
import { FindAgreementDto } from '../agreements/dto/find-agreement.dto';
import { AgreementDefaultSuccessResponse } from '../agreements/responses/agreement.success.response';
import { TongPlacePermissionProfileWithUserTeamJobTitleSelect } from './constants/tong-place-permission-profile.relation-select';
import {
  DEFAULT_PAGE_ITEM_COUNT,
  DEFAULT_PAGE_NO,
} from '../../base/pageNation';
import { getWorkerTongPlacePermissionProfilesWithFileSuccessResponse } from './responses/tong-place-permission-profile-with-file.success.response';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import { ContractorsService } from '../contractors/contractors.service';
import { PermissionsService } from '../permissions/permissions.service';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import {
  SynchronizationAllProfileDto,
  SynchronizationProfileScopeDto,
} from '../permissions/dto/synchronization-all-profile.dto';
import { GetIsTodayAttendanceDto } from '../tong-place-attendances/dto/get-is-today-attendance.dto';
import { ProfilesService } from '../profiles/profiles.service';
import { SynchronizationPermissionProfileSuccessResponse } from './responses/synchronization-permission-profile.success.response';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/tong-place-permission-profiles'])
@Controller({
  version: '1',
  path: RESOURCE_ENUM['/tong-place-permission-profiles'],
})
export class TongPlacePermissionProfilesController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly agreementsService: AgreementsService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlaceAttendancesService: TongPlaceAttendancesService,
    private readonly tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly contractorsService: ContractorsService,
    private readonly permissionsService: PermissionsService,
    private readonly profilesService: ProfilesService,
    private readonly filesService: FilesService,
    private readonly fileShareTongPlacePermissionProfilesService: FileShareTongPlacePermissionProfilesService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}
  @ApiOperation({
    summary: `백오피스 관리자용 근로자 조회 API. (근로자 관리-근로자 목록)`,
    description: `백오피스 관리자용 근로자 조회 API. (근로자 관리-근로자 목록)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: getWorkerTongPlacePermissionProfilesSuccessResponse,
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
  @ApiQuery({ type: () => GetWorkerTongPlacePermissionProfileQueryDto })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTBackOfficeAdminGuard)
  @Get('back-office/search/workers')
  async searchWorkerTongPlacePermissionProfileByAdmin(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetWorkerTongPlacePermissionProfileQueryDto,
  ) {
    query.underlyingDiseases = transformWrapperControllerBoolean(
      String(query.underlyingDiseases),
    );
    query.elderly = transformWrapperControllerBoolean(String(query.elderly));
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const { tongPlacePermissionProfile, count } =
          await this.tongPlacePermissionProfilesService.searchWorkerTongPlacePermissionProfile(
            query,
            true,
            TongPlacePermissionProfileWithUserTeamJobTitleSelect,
            queryRunner,
          );
        const findParams = new FindTongPlaceDto({
          tongPlaceUUID: query.tongPlaceUUID,
        });
        const tongPlace =
          await this.tongPlacesService.getTongPlaceWithContractorAndOwnersByUUID(
            findParams,
            queryRunner,
          );
        const contractor = await tongPlace.contractor;
        if (tongPlacePermissionProfile.length !== 0) {
          const userUUIDList = tongPlacePermissionProfile.map(
            (item) => item.userUUID,
          );
          const attendanceQuery = new GetAttendanceInfoDefaultQueryDto();
          attendanceQuery.startDate = tongPlace.constructionStartDate;
          attendanceQuery.endDate = tongPlace.constructionEndDate;

          const userAttendanceCount =
            await this.tongPlaceAttendancesService.getTongPlaceAttendanceCountInRangeWithUserUUIDList(
              userUUIDList,
              findParams,
              attendanceQuery,
              queryRunner,
            );

          tongPlacePermissionProfile.forEach((item) => {
            const attendanceCount = userAttendanceCount.filter(
              (countItem) => countItem.userUUID === item.userUUID,
            )[0];
            Object.assign(item, {
              attendanceCount: attendanceCount
                ? Number(attendanceCount.total)
                : 0,
            });
          });
        }
        return { tongPlacePermissionProfile, count, tongPlace, contractor };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `근로자 조회 API. (근로자 관리-근로자 목록)`,
    description: `근로자 조회 API. (근로자 관리-근로자 목록)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: getWorkerTongPlacePermissionProfilesSuccessResponse,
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
  @ApiQuery({ type: () => GetWorkerTongPlacePermissionProfileQueryDto })
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Roles([
    RoleGuardDTOFactory.build('query', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @Get('/search/workers')
  async searchWorkerTongPlacePermissionProfile(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetWorkerTongPlacePermissionProfileQueryDto,
  ) {
    query.underlyingDiseases = transformWrapperControllerBoolean(
      String(query.underlyingDiseases),
    );
    query.elderly = transformWrapperControllerBoolean(String(query.elderly));
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const { tongPlacePermissionProfile, count } =
          await this.tongPlacePermissionProfilesService.searchWorkerTongPlacePermissionProfile(
            query,
            true,
            TongPlacePermissionProfileWithUserTeamJobTitleSelect,
            queryRunner,
          );
        if (tongPlacePermissionProfile.length !== 0) {
          const userUUIDList = tongPlacePermissionProfile.map(
            (item) => item.userUUID,
          );
          const findParams = new FindTongPlaceDto({
            tongPlaceUUID: query.tongPlaceUUID,
          });
          const tongPlace = await this.tongPlacesService.findTongPlace(
            findParams,
            queryRunner,
          );
          const attendanceQuery = new GetAttendanceInfoDefaultQueryDto();
          attendanceQuery.startDate = tongPlace.constructionStartDate;
          attendanceQuery.endDate = tongPlace.constructionEndDate;

          const userAttendanceCount =
            await this.tongPlaceAttendancesService.getTongPlaceAttendanceCountInRangeWithUserUUIDList(
              userUUIDList,
              findParams,
              attendanceQuery,
              queryRunner,
            );

          tongPlacePermissionProfile.forEach((item) => {
            const attendanceCount = userAttendanceCount.filter(
              (countItem) => countItem.userUUID === item.userUUID,
            )[0];
            Object.assign(item, {
              attendanceCount: attendanceCount
                ? Number(attendanceCount.total)
                : 0,
            });
          });
        }
        return { tongPlacePermissionProfile, count };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `근로자 조회 API. (근로자 관리-근로자 서류 관리)`,
    description: `근로자 조회 API. (근로자 관리-근로자 서류 관리)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: getWorkerTongPlacePermissionProfilesWithFileSuccessResponse,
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
  @ApiQuery({ type: () => GetWorkerTongPlacePermissionProfileWithFileQueryDto })
  @ApiBearerAuth('authorization')
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @Roles([
    RoleGuardDTOFactory.build('query', 'tongPlaceUUID', TongPlace, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 1,
      },
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 2,
      },
    }),
  ])
  @Get('/search/workers-with-files')
  async searchWorkerTongPlacePermissionProfileWithFile(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetWorkerTongPlacePermissionProfileWithFileQueryDto,
  ) {
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const infoQuery = new GetAttendanceInfoDefaultQueryDto();
        infoQuery.count = query.count ? query.count : DEFAULT_PAGE_ITEM_COUNT;
        infoQuery.page = query.page ? query.page : DEFAULT_PAGE_NO;
        infoQuery.keyword = query.keyword ? query.keyword : null;
        infoQuery.firstAttendanceStartDate = query.firstAttendanceStartDate;
        infoQuery.firstAttendanceEndDate = query.firstAttendanceEndDate;
        const infoParams = new FindTongPlaceDto({
          tongPlaceUUID: query.tongPlaceUUID,
        });
        const { tongPlaceAttendanceInfo, count } =
          await this.tongPlaceAttendanceInfosService.getTongPlaceAttendanceInfos(
            infoParams,
            infoQuery,
            false,
            queryRunner,
          );

        const tongPlacePermissionProfile = await Promise.all(
          Array.from({ length: tongPlaceAttendanceInfo.length }, (_k, v) => {
            const params = new FindTongPlacePermissionProfileDto({
              userUUID: tongPlaceAttendanceInfo[v].userUUID,
              tongPlaceUUID: tongPlaceAttendanceInfo[v].tongPlaceUUID,
            });
            return this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfileWithFiles(
              params,
              true,
              queryRunner,
            );
          }),
        );
        return { tongPlacePermissionProfile, count };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `유저의 특정 현장 permission profile 조회 API.`,
    description: `유저의 특정 현장 permission profile 조회 API. tongPlacePermissionProfileUUID 없이 조회한다면 userUUID 와 tongPlaceUUID 가 있어야 한다.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 유저의 tongPlacePermissionProfile.`,
    type: TongPlacePermissionProfileWithAttendanceInfo,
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
    type: () => FindTongPlacePermissionProfileDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/get-user-permission-profile')
  async findOneTongPlacePermissionProfileWithFiles(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindTongPlacePermissionProfileDto,
  ) {
    if (!query.tongPlacePermissionProfileUUID) {
      if (!query.userUUID || !query.tongPlaceUUID) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} tongPlaceUUID and userUUID is required.`,
        });
      }
    }
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlacePermissionProfile =
          await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfileWithFiles(
            query,
            true,
            queryRunner,
          );
        if (!tongPlacePermissionProfile) {
          throw new NotFoundException({
            message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission profile.`,
          });
        }
        const tongPlaceAttendanceInfo =
          await this.tongPlaceAttendanceInfosService.findOneTongPlaceAttendanceInfo(
            new FindTongPlaceAttendanceInfoDto({
              userUUID: tongPlacePermissionProfile.userUUID,
              tongPlaceUUID: tongPlacePermissionProfile.tongPlaceUUID,
            }),
            true,
            queryRunner,
          );
        return { tongPlacePermissionProfile, tongPlaceAttendanceInfo };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `현장 프로필 업데이트 API.`,
    description: `현장 프로필 업데이트 API. 전달한 parameter 만 수정된다.${lineBreakFromMD}
    프로필이나 서명 이미지를 수정할 경우, 썸네일 버전 param 도 같이 보내주어야 한다.${lineBreakFromMD}
    기타 서류의 경우 배열로 받기 때문에 원본파일과 썸네일파일의 매칭을 정확하게 하기 위해 썸네일 파일 이미지는 원본 파일_thumbnail 로 만들어 보내주어야 한다.${lineBreakFromMD}
    ex) 원본파일: document.png 썸네일: document_thumbnail.png 파일 확장자는 달라도 된다.${lineBreakFromMD}
    만약 썸네일 버전의 이미지가 없다면 BadRequestException throw.`,
  })
  @ApiCreatedResponse({
    description: `업데이트 성공. 업데이트된 현장 프로필.`,
    type: TongPlacePermissionProfileWithAttendanceInfo,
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
    name: `tongPlacePermissionProfileUUID`,
    description: `현장 프로필 uuid`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @ApiConsumes('multipart/form-data')
  @Patch('/:tongPlacePermissionProfileUUID')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_PROFILE_IMG, maxCount: 1 },
      { name: FILE_KEY_PROFILE_THUMBNAIL_IMG, maxCount: 1 },
      { name: FILE_KEY_SIGNATURE_IMG, maxCount: 1 },
      { name: FILE_KEY_SIGNATURE_THUMBNAIL_IMG, maxCount: 1 },
      { name: FILE_KEY_OTHER_FILES },
      { name: FILE_KEY_OTHER_FILE_THUMBNAILS },
    ]),
  )
  async updateTongPlacePermissionProfile(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlacePermissionProfileDto,
    @Body() body: UpdatePermissionProfileBodyDto,
    @UploadedFiles()
    files: {
      profileImg?: Express.Multer.File;
      profileImg_thumbnail?: Express.Multer.File;
      signature?: Express.Multer.File;
      signature_thumbnail?: Express.Multer.File;
      otherFiles?: Express.Multer.File[];
      otherFile_thumbnails?: Express.Multer.File[];
    },
  ) {
    if (
      body.emergencyContactName ||
      body.emergencyContactGender ||
      body.emergencyContactRelation ||
      body.emergencyContactPhone ||
      body.emergencyContactLocale
    ) {
      updateProfileParamEmergencyCheck(body);
    }
    if (body.phone) {
      if (
        !isMobilePhone(body.phone.phone, body.phone.locale, {
          strictMode: false,
        })
      ) {
        throw new BadRequestException({
          message: `Bad request. phone(${body.phone.phone}) must be a valid mobile phone number from ${body.phone.locale}`,
        });
      }
    }
    await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlacePermissionProfile =
          await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
            new FindTongPlacePermissionProfileDto({
              tongPlacePermissionProfileUUID:
                params.tongPlacePermissionProfileUUID,
            }),
            false,
            queryRunner,
          );
        const userUUID = tongPlacePermissionProfile.userUUID;
        if (files) {
          await updateProfileFileCheck(files);
          if (files.profileImg && files.profileImg_thumbnail) {
            const profileImgUploadParam = new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PUBLIC'),
              file: files.profileImg[0],
              prefix: USER_PREFIX,
              resourceUUID: userUUID,
            });
            const profileImgThumbnailUploadParam =
              new UploadSingleFileParamsDto({
                bucket: this.configService.get('S3BUCKET_PUBLIC'),
                file: files.profileImg_thumbnail[0],
                prefix: USER_PREFIX,
                resourceUUID: userUUID,
              });
            body.profileImg = await this.multerService.uploadPublicFile(
              profileImgUploadParam,
            );
            body.profileImg_thumbnail =
              await this.multerService.uploadPublicFile(
                profileImgThumbnailUploadParam,
              );
          }
          if (files.signature && files.signature_thumbnail) {
            const signatureImgUploadParam = new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PRIVATE'),
              file: files.signature[0],
              prefix: USER_PREFIX,
              resourceUUID: userUUID,
            });
            const signatureThumbnailImgUploadParam =
              new UploadSingleFileParamsDto({
                bucket: this.configService.get('S3BUCKET_PRIVATE'),
                file: files.signature_thumbnail[0],
                prefix: USER_PREFIX,
                resourceUUID: userUUID,
              });
            body.signature = await this.multerService.uploadPrivateFile(
              signatureImgUploadParam,
            );
            body.signature_thumbnail =
              await this.multerService.uploadPrivateFile(
                signatureThumbnailImgUploadParam,
              );
          }
        }
        // 기타 파일 작업
        if (files.otherFiles && files.otherFile_thumbnails) {
          const existFiles =
            await this.fileShareTongPlacePermissionProfilesService.findAllFileShareTongPlacePermissionProfile(
              new FindFileShareDto({
                userUUID: userUUID,
                type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
                tongPlacePermissionProfileUUID:
                  params.tongPlacePermissionProfileUUID,
              }),
              queryRunner,
            );
          const deleteFileLength = body.deleteFileUUIDList
            ? body.deleteFileUUIDList.length
            : 0;
          const totalFileLength =
            existFiles.length + files.otherFiles.length - deleteFileLength;
          if (totalFileLength > 10) {
            throw new BadRequestException({
              message: `${BAD_REQUEST_RESPONSE_MESSAGE} other file max length is 10.`,
            });
          }
          await createTongPlacePermissionProfileOtherFile(
            files.otherFiles,
            files.otherFile_thumbnails,
            userUUID,
            this.multerService,
            this.filesService,
            this.configService,
            tongPlacePermissionProfile,
            this.fileShareTongPlacePermissionProfilesService,
            queryRunner,
          );
        }
        if (body.deleteFileUUIDList) {
          // file 이 삭제되면 fileShare 도 cascade 가 걸려있어 삭제되므로 따로 삭제하지 않아도 된다.
          await Promise.all(
            Array.from({ length: body.deleteFileUUIDList.length }, (_k, v) => {
              const findFileParams = new FindFileDto({
                fileUUID: body.deleteFileUUIDList[v],
              });
              return this.filesService.removePrivateFile(
                findFileParams,
                queryRunner,
              );
            }),
          );
        }
        delete body.otherFiles;
        delete body.otherFile_thumbnails;
        delete body.deleteFileUUIDList;

        const updatePermissionProfileParams = new UpdatePermissionProfileDto(
          body,
        );
        return await this.tongPlacePermissionProfilesService.updateTongPlacePermissionProfile(
          tongPlacePermissionProfile,
          updatePermissionProfileParams,
          tongPlacePermissionProfile.contractorUUID,
          tongPlacePermissionProfile.partnerCompanyUUID,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
    return await this.findOneTongPlacePermissionProfileWithFiles(
      new FindTongPlacePermissionProfileDto({
        tongPlacePermissionProfileUUID: params.tongPlacePermissionProfileUUID,
      }),
    );
  }

  @ApiOperation({
    summary: `현장등록서류 동의 폼 조회 API.`,
    description: `현장등록서류 동의 폼 조회 API. 조회 가능한 폼 종류는 아래와 같다${lineBreakFromMD}
    ${getTongPlaceFilePurposeTableForDocumentation()}`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 폼 내역${lineBreakFromMD}`,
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
    description: '파일타입',
    name: 'FILE_ENUM',
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/agreement-form')
  async getAgreementForm(@Query('FILE_ENUM') query: FILE_ENUM) {
    const result = await this.agreementsService.getAgreementForm();
    if (query === FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION) {
      return result[sheetName['ko-KR'].PERSONAL_INFORMATION];
    } else if (
      query ===
      FILE_ENUM.TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION
    ) {
      return result[
        sheetName['ko-KR'].TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT
      ];
    } else if (query === FILE_ENUM.SAFETY_MANAGEMENT_PLEDGE) {
      return result[sheetName['ko-KR'].SAFETY_MANAGEMENT_PLEDGE];
    } else if (query === FILE_ENUM.HEALTH_QUESTIONNAIRE) {
      return result[sheetName['ko-KR'].HEALTH_QUESTIONNAIRE];
    } else {
      return `${query} has not agreement form.`;
    }
  }

  @ApiOperation({
    summary: `현장서류 등록 API.`,
    description: `현장서류 등록 API.${lineBreakFromMD}
    현장서류 등록 가능 type 은 아래 표와 같다.${lineBreakFromMD}
    ${getTongPlaceFilePurposeTableForDocumentation()}`,
  })
  @ApiCreatedResponse({
    description: `현장서류 등록 성공. 서류 등록후 현장 프로필 정보.`,
    type: TongPlacePermissionProfileWithAttendanceInfo,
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
    name: `tongPlacePermissionProfileUUID`,
    description: `현장 프로필 uuid`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @ApiConsumes('multipart/form-data')
  @Post('/tong-place-file/:tongPlacePermissionProfileUUID')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_URL, maxCount: 1 },
      { name: FILE_KEY_THUMBNAIL_URL, maxCount: 1 },
    ]),
  )
  async uploadTongPlacePermissionProfileFile(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindTongPlacePermissionProfileDto,
    @Body() body: CreateFileBodyDto,
    @UploadedFiles()
    files: {
      url: Express.Multer.File;
      thumbnail_url?: Express.Multer.File;
    },
  ) {
    uploadTongPlacePermissionProfileFileBodyCheck(body);
    await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        // 기존에 등록된 타입의 서류가 있으면 삭제
        const existFile = await this.filesService.findAllFiles(
          new FindFileDto({
            userUUID: body.userUUID,
            type: body.type,
          }),
          queryRunner,
        );
        if (existFile.length !== 0) {
          await this.filesService.removePrivateFile(
            new FindFileDto({
              fileUUID: existFile[0].uuid,
            }),
            queryRunner,
          );
        }
        // file create
        const urlParams = new UploadSingleFileParamsDto({
          bucket: this.configService.get('S3BUCKET_PRIVATE'),
          file: files.url[0],
          prefix: USER_PREFIX,
          resourceUUID: body.userUUID,
        });
        body.url = await this.multerService.uploadPrivateFile(urlParams);
        if (body.thumbnail_url) {
          const thumbnailUrlParams = new UploadSingleFileParamsDto({
            bucket: this.configService.get('S3BUCKET_PRIVATE'),
            file: files.thumbnail_url[0],
            prefix: USER_PREFIX,
            resourceUUID: body.userUUID,
          });
          body.thumbnail_url = await this.multerService.uploadPrivateFile(
            thumbnailUrlParams,
          );
        }
        const createFileParams = new CreateFileDto(body);
        const file = await this.filesService.createFile(
          createFileParams,
          queryRunner,
        );

        // share file tong place permission profile create
        const fileShareParams = new CreateFileShareDto({
          ...body,
          tongPlacePermissionProfileUUID: params.tongPlacePermissionProfileUUID,
          fileUUID: file.uuid,
        });
        await this.fileShareTongPlacePermissionProfilesService.createFileShareTongPlacePermissionProfile(
          fileShareParams,
          queryRunner,
        );
        const agreementInstance = plainToInstance(
          AgreementTemplate,
          JSON.parse(body.agreementJson as any),
        );
        const isValidAgreement = await validate(agreementInstance);

        if (isValidAgreement.length)
          throw new BadRequestException(isValidAgreement);

        const agreementParams = new CreateAgreementDto({
          ...body,
          fileUUID: file.uuid,
          resource: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          resourcePermissionProfileUUID: params.tongPlacePermissionProfileUUID,
          agreementJson: agreementInstance,
        });
        await this.agreementsService.createAgreement(
          agreementParams,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
    return await this.findOneTongPlacePermissionProfileWithFiles(
      new FindTongPlacePermissionProfileDto({
        tongPlacePermissionProfileUUID: params.tongPlacePermissionProfileUUID,
      }),
    );
  }

  @ApiOperation({
    summary: `현장서류에 등록된 동의 항목 내용(agreementJson) 조회 API.`,
    description: `현장서류에 등록된 동의 항목 내용(agreementJson) 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 agreementJson`,
    type: AgreementDefaultSuccessResponse,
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
    description: 'fileUUID',
    name: 'fileUUID',
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/agreement/:fileUUID')
  async findAgreement(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindAgreementDto,
  ) {
    return await this.agreementsService.findOneAgreement(
      new FindAgreementDto({ fileUUID: params.fileUUID }),
    );
  }
  @ApiOperation({
    summary: `요청자 본인의 조직(출근한) 프로필과 유저 기본 프로필 동기화 요청 API.`,
    description: `요청자 본인의 조직(출근한) 프로필과 유저 기본 프로필 동기화 요청 API.${lineBreakFromMD}
    ${generateDevelopmentHistoryMarkdown([
      {
        date: '2025-04-28',
        description:
          '추후 프로필 동기화 승인 절차가(알림통해서) 추가될 예정. 히스토리 도 포함.',
      },
    ])}`,
  })
  @ApiOkResponse({
    description: `동기화 성공. 동기화 된 모든 정보.`,
    type: SynchronizationPermissionProfileSuccessResponse,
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
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Post(
    'organizations/permission-profiles/tong-places/:tongPlaceUUID/synchronization',
  )
  async synchronizationAllProfile(
    @Headers() headers: AuthorizationHeaderDTO,
    @Param() params: FindTongPlaceByTongPlaceUUIDParamsDto,
    @Req() req: Express.Request,
  ) {
    const requester = req.decodedToken.user.user;
    const { tongPlaceUUID } = params;
    const getIsTodayAttendanceDto = new GetIsTodayAttendanceDto({
      userUUID: requester.uuid,
      tongPlaceUUID,
    });
    const paramDto = new SynchronizationAllProfileDto({
      scopeParamList: [],
      tongPlaceUUID,
      userUUID: requester.uuid,
    });
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const tongPlaceAttendance =
          await this.tongPlaceAttendancesService.findOneTodayAttendanceWithOutRelation(
            getIsTodayAttendanceDto,
            queryRunner,
          );
        if (
          tongPlaceAttendance.affiliatedCompanyType ===
          ATTENDANCE_COMPANY_TYPE.CONTRACTOR
        ) {
          paramDto.scopeParamList.push(
            new SynchronizationProfileScopeDto({
              scope: 'ContractorPermissionProfile',
            }),
          );
        } else if (
          tongPlaceAttendance.affiliatedCompanyType ===
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY
        ) {
          paramDto.scopeParamList.push(
            new SynchronizationProfileScopeDto({
              scope: 'PartnerCompanyPermissionProfile',
            }),
          );
        } else {
          paramDto.scopeParamList.push(
            new SynchronizationProfileScopeDto({
              scope: 'TongPlacePermissionProfile',
            }),
          );
        }
        return await this.permissionsService.synchronizeProfilesByScopeForTodayAttendance(
          paramDto,
          tongPlaceAttendance,
          this.agreementsService,
          this.profilesService,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
}
