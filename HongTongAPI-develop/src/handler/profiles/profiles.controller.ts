import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Patch,
  Post,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiConsumes,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiOperation,
  ApiParam,
  ApiRequestTimeoutResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ServiceUnavailableResponse } from '../../baseResponse/ServiceUnavailableResponse';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { ConflictResponse } from '../../baseResponse/conflictResponse';
import { ForbiddenRequestResponse } from '../../baseResponse/forbiddenRequestResponse';
import { InternalServerRequestResponse } from '../../baseResponse/internalServerRequestResponse';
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
import { UpdateProfileSuccessResponse } from './responses/profile.success.response';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Request } from 'express';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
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
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TeamPermissionProfilesService } from '../team-permission-profiles/team-permission-profiles.service';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  FindPermissionProfileDto,
  FindTongPlacePermissionProfileDto,
} from '../permissions/dto/find-permission-profile.dto';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { ConfigService } from '@nestjs/config';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { USER_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import {
  updateProfileFileCheck,
  updateProfileParamEmergencyCheck,
} from './utils/update-profile-param-check';
import { FilesService } from '../files/files.service';
import { createOtherFile } from './utils/profile-files-create';
import { FindFileDto, FindFileShareDto } from '../files/dto/find-file.dto';
import {
  FILE_ENUM,
  getBasicSafetyAndHealthTrainingCertificateForDocumentation,
} from '../files/enum/file.enum';
import {
  CreateFileBodyDto,
  CreateFileDto,
  CreateFileShareDto,
} from '../files/dto/create-file.dto';
import { FileDefaultSuccessResponse } from '../files/responses/file.success.response';
import { FileShareTongPlacePermissionProfilesService } from '../file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { FileShareContractorPermissionProfilesService } from '../file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.service';
import { FileSharePartnerCompanyPermissionProfilesService } from '../file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.service';
import { RequestParam } from '../../decorators/RequestParam';
import { FindUserDto } from '../users/dto/find-user.dto';
import { FileShareOtherFileIntoTongPlaceDto } from './dto/file-share-other-tong-place.dto';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/profiles'])
@Controller({ version: '1', path: RESOURCE_ENUM['/profiles'] })
export class ProfilesController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly profilesService: ProfilesService,
    private readonly contractorPermissionProfilesService: ContractorPermissionProfilesService,
    private readonly partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly teamPermissionProfilesService: TeamPermissionProfilesService,
    private readonly filesService: FilesService,
    private readonly fileShareContractorPermissionsService: FileShareContractorPermissionProfilesService,
    private readonly fileSharePartnerCompanyPermissionsService: FileSharePartnerCompanyPermissionProfilesService,
    private readonly fileShareTongPlacePermissionsService: FileShareTongPlacePermissionProfilesService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `프로필 업데이트 API.`,
    description: `프로필 업데이트 API. 전달한 parameter만 수정된다.${lineBreakFromMD}
    프로필이나 서명 이미지를 수정할 경우, 썸네일 버전 param도 같이 보내주어야 한다.${lineBreakFromMD}
    기타 서류의 경우 배열로 받기 때문에 원본파일과 썸네일파일의 매칭을 정확하게 하기 위해 썸네일 파일 이미지는 원본 파일_thumbnail로 만들어 보내주어야 한다.${lineBreakFromMD}
    ex) 원본파일: document.png 썸네일: document_thumbnail.png 파일 확장자는 달라도 된다.${lineBreakFromMD}
    만약 썸네일 버전의 이미지가 없다면 BadRequestException throw.`,
  })
  @ApiCreatedResponse({
    description: `업데이트 성공. 업데이트된 프로필.`,
    type: UpdateProfileSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @Patch('/')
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
  async updateProfile(
    @Body() body: UpdateProfileDto,
    @UploadedFiles()
    files: {
      profileImg?: Express.Multer.File;
      profileImg_thumbnail?: Express.Multer.File;
      signature?: Express.Multer.File;
      signature_thumbnail?: Express.Multer.File;
      otherFiles?: Express.Multer.File[];
      otherFile_thumbnails?: Express.Multer.File[];
    },
    @Req() req: Request,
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
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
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
          const existFiles = await this.filesService.findAllFiles(
            new FindFileDto({
              userUUID: userUUID,
              type: FILE_ENUM.OTHER_FILE,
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
          await createOtherFile(
            files.otherFiles,
            files.otherFile_thumbnails,
            userUUID,
            this.multerService,
            this.filesService,
            this.configService,
            queryRunner,
          );
        }
        if (body.deleteFileUUIDList) {
          await Promise.all(
            Array.from({ length: body.deleteFileUUIDList.length }, (k, v) => {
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
        const profile = await this.profilesService.updateProfile(
          body,
          userUUID,
          queryRunner,
        );
        /**
         * 기본 프로필 업데이트시 다른 resource profile도 업데이트 되게 했었으나,
         * 현장 프로필이 분리되면서 기본 프로필만 업데이트 되도록 수정됨.
         */
        return profile;
      },
      getSerializedErrorHandler(this.logger),
    );
    const updatedProfile = await this.profilesService.findProfile(userUUID);
    if (updatedProfile.fileList.length !== 0) {
      updatedProfile.fileList = updatedProfile.fileList.filter(
        (item) =>
          item.type ===
            FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE ||
          item.type === FILE_ENUM.OTHER_FILE,
      );
    }
    return updatedProfile;
  }

  @ApiOperation({
    summary: `프로필 이미지 삭제 API.`,
    description: `프로필 이미지 삭제 API.`,
  })
  @ApiCreatedResponse({
    description: `업데이트 성공. 업데이트된 프로필.`,
    type: UpdateProfileSuccessResponse,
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
  @Delete('/remove-profile-img')
  async removeProfileImg(@Req() req: Request) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        // s3 이미지 삭제의 경우 현장 프로필에 공유된 프로필 이미지가 뜨지 않게 되어 그냥 프로필을 null처리만 한다.
        // const profile = await this.profilesService.findProfile(
        //   userUUID,
        //   queryRunner,
        // );
        // s3 delete
        // const deleteProfileImgParams = new DeleteMultipleFileParamsDto();
        // deleteProfileImgParams.bucket =
        //   this.configService.get('S3BUCKET_PUBLIC');
        // deleteProfileImgParams.fileURLList = [
        //   profile.profileImg,
        //   profile.profileImg_thumbnail,
        // ];
        // await this.multerService.deletePublicFile(deleteProfileImgParams);

        const updateParams = new UpdateProfileDto();
        updateParams.profileImg = null;
        updateParams.profileImg_thumbnail = null;
        const updatedProfile = await this.profilesService.updateProfile(
          updateParams,
          userUUID,
          queryRunner,
        );
        return updatedProfile;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `기초안전보건교육증 등록 API.`,
    description: `기초안전보건교육증 등록 API.${lineBreakFromMD}
    등록 가능 type은 아래 표와 같다.${lineBreakFromMD}
    ${getBasicSafetyAndHealthTrainingCertificateForDocumentation()}
    `,
  })
  @ApiCreatedResponse({
    description: `기초안전보건교육증 등록 성공. 등록된 기초안전보건교육증.`,
    type: FileDefaultSuccessResponse,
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
  @ApiConsumes('multipart/form-data')
  @Post('/basic-safety-and-health-training-certificate')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_URL, maxCount: 1 },
      { name: FILE_KEY_THUMBNAIL_URL, maxCount: 1 },
    ]),
  )
  async uploadBasicSafetyAndHealthTrainingCertificate(
    @Body() body: CreateFileBodyDto,
    @UploadedFiles()
    files: {
      url: Express.Multer.File;
      thumbnail_url?: Express.Multer.File;
    },
  ) {
    if (body.type !== FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} file type.`,
      });
    }
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const basicSafetyFile = await this.filesService.findAllFiles(
          new FindFileDto({
            userUUID: body.userUUID,
            type: FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
          }),
          queryRunner,
        );
        if (basicSafetyFile.length !== 0) {
          await this.filesService.removePrivateFile(
            new FindFileDto({
              fileUUID: basicSafetyFile[0].uuid,
            }),
            queryRunner,
          );
        }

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

        // create file share
        const findParams = new FindPermissionProfileDto({
          userUUID: body.userUUID,
        });
        const [
          contractorPermissionProfiles,
          partnerCompanyPermissionProfiles,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          this.contractorPermissionProfilesService.findAllUserContractorPermissionProfiles(
            findParams,
            queryRunner,
          ),
          this.partnerCompanyPermissionProfilesService.findAllUserPartnerCompanyPermissionProfiles(
            findParams,
            queryRunner,
          ),
          this.tongPlacePermissionProfilesService.findAllUserTongPlacePermissionProfiles(
            findParams,
            queryRunner,
          ),
        ]);
        await Promise.all([
          ...Array.from(
            { length: contractorPermissionProfiles.length },
            (k, v) => {
              const fileShareParams = new CreateFileShareDto({
                ...body,
                contractorPermissionProfileUUID:
                  contractorPermissionProfiles[v].uuid,
                userUUID: contractorPermissionProfiles[v].userUUID,
                fileUUID: file.uuid,
              });
              return this.fileShareContractorPermissionsService.createFileShareContractorPermissionProfile(
                fileShareParams,
                queryRunner,
              );
            },
          ),
          ...Array.from(
            { length: partnerCompanyPermissionProfiles.length },
            (k, v) => {
              const fileShareParams = new CreateFileShareDto({
                ...body,
                partnerCompanyPermissionProfileUUID:
                  partnerCompanyPermissionProfiles[v].uuid,
                userUUID: partnerCompanyPermissionProfiles[v].userUUID,
                fileUUID: file.uuid,
              });
              return this.fileSharePartnerCompanyPermissionsService.createFileSharePartnerCompanyPermissionProfile(
                fileShareParams,
                queryRunner,
              );
            },
          ),
          ...Array.from(
            { length: tongPlacePermissionProfiles.length },
            (k, v) => {
              const fileShareParams = new CreateFileShareDto({
                ...body,
                tongPlacePermissionProfileUUID:
                  tongPlacePermissionProfiles[v].uuid,
                userUUID: tongPlacePermissionProfiles[v].userUUID,
                fileUUID: file.uuid,
              });
              return this.fileShareTongPlacePermissionsService.createFileShareTongPlacePermissionProfile(
                fileShareParams,
                queryRunner,
              );
            },
          ),
        ]);

        delete file.user;
        delete file.profile;
        delete file.fileShareContractorPermissionProfileList;
        delete file.fileSharePartnerCompanyPermissionProfileList;
        delete file.fileShareTongPlacePermissionProfileList;
        return file;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `기초안전보건교육증 삭제 API.`,
    description: `기초안전보건교육증 삭제 API.`,
  })
  @ApiCreatedResponse({
    description: `삭제 성공. 삭제된 기초안전보건교육증.`,
    type: FileDefaultSuccessResponse,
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
  @ApiParam({
    name: 'userUUID',
    description: '기초안전보건교육증 삭제할 유저의 UUID',
  })
  @Delete('/remove-basic-safety-and-health-training-certificate/:userUUID')
  async removeBasicSafetyAndHealthTrainingCertificate(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindUserDto,
  ) {
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const basicSafetyFile = await this.filesService.findAllFiles(
          new FindFileDto({
            userUUID: params.userUUID,
            type: FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
          }),
          queryRunner,
        );
        if (basicSafetyFile.length !== 0) {
          const removedBasicSafetyFile =
            await this.filesService.removePrivateFile(
              new FindFileDto({
                fileUUID: basicSafetyFile[0].uuid,
              }),
              queryRunner,
            );
          return removedBasicSafetyFile;
        }
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `내 프로필 조회(파일리스트와 함께) API.`,
    description: `내 프로필 조회(파일리스트와 함께) API.`,
  })
  @ApiCreatedResponse({
    description: `조회 성공. 조회된 프로필.`,
    type: UpdateProfileSuccessResponse,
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
  @Get('/me')
  async findOneMyProfileDetail(@Req() req: Request) {
    const userUUID = req.decodedToken.user.user.uuid;
    const profile = await this.profilesService.findProfile(userUUID);
    if (profile.fileList.length !== 0) {
      profile.fileList = profile.fileList.filter(
        (item) =>
          item.type ===
            FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE ||
          item.type === FILE_ENUM.OTHER_FILE,
      );
    }
    return profile;
  }

  @ApiOperation({
    summary: `기본 프로필의 OTHER_FILE 현장 공유 API.`,
    description: `기본 프로필의 OTHER_FILE 현장 공유 API.`,
  })
  @ApiCreatedResponse({
    description: `공유 성공되면 true만 내려간다.`,
    // type:,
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
  @Patch('/file-share-other-file-into-tong-place')
  async fileShareOtherFileIntoTongPlace(
    @Body() body: FileShareOtherFileIntoTongPlaceDto,
  ) {
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        // 공유 tongPlaceList를 돌면서 먼저 shareFile이 있는지 체크
        // shareFile이 없으면 만드는데, 그 현장에 TONG_PLACE_OTHER_FILE이 10개 이상이면 불가능함
        for (const tongPlace of body.tongPlaceUUIDList) {
          const tongPlacePermissionProfile =
            await this.tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
              new FindTongPlacePermissionProfileDto({
                userUUID: body.userUUID,
                tongPlaceUUID: tongPlace,
              }),
              false,
              queryRunner,
            );
          if (!tongPlacePermissionProfile) {
            throw new NotFoundException({
              message: `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission profile.`,
            });
          }
          const fileShareTongPlacePermissionProfile =
            await this.fileShareTongPlacePermissionsService.findOneFileShareTongPlacePermissionProfile(
              new FindFileShareDto({
                fileUUID: body.fileUUID,
                userUUID: body.userUUID,
                tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
                type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
              }),
              queryRunner,
            );
          if (!fileShareTongPlacePermissionProfile) {
            const allTongPlaceOtherFile =
              await this.fileShareTongPlacePermissionsService.findAllFileShareTongPlacePermissionProfile(
                new FindFileShareDto({
                  userUUID: body.userUUID,
                  type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
                  tongPlacePermissionProfileUUID:
                    tongPlacePermissionProfile.uuid,
                }),
                queryRunner,
              );
            if (allTongPlaceOtherFile.length >= 10) {
              throw new BadRequestException({
                message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${tongPlace} other file max length is 10.`,
              });
            }
            const file = await this.filesService.findOneFile(
              new FindFileDto({
                fileUUID: body.fileUUID,
              }),
              queryRunner,
            );
            // create file share
            const createFileShareParams = new CreateFileShareDto({
              ...file,
              fileUUID: file.uuid,
              userUUID: body.userUUID,
              tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
              type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
            });
            await this.fileShareTongPlacePermissionsService.createFileShareTongPlacePermissionProfile(
              createFileShareParams,
              queryRunner,
            );
          }
        }
        return true;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
}
