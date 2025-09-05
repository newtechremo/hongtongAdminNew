import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  InternalServerErrorException,
  NotFoundException,
  Patch,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { ContractorsService } from './contractors.service';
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
import { PERMISSION_STATE, RESOURCE_ENUM } from '../../settings/QuotaManager';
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
  GONE_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { ContractorDefaultSuccessResponse } from './responses/contractor.success.response';
import {
  FindResourcePermissionsQueryDto,
  SearchResourcePermissionsWithKeywordQueryDto,
} from '../tong-places/dto/find-tong-place.dto';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RequestParam } from '../../decorators/RequestParam';
import { RequestQuery } from '../../decorators/RequestQuery';
import { Request } from 'express';
import {
  FindContractorPermissionDto,
  FindContractorPermissionListDto,
  FindContractorUsersParticipatedTongPlacePermission,
  FindOneContractorPermissionByUserUUIDDto,
  FindTongPlacePermissionFromUserUUIDAndTongPlaceUUIDDto,
  FindTongPlacePermissionListDto,
  FindTongPlacePermissionListWithRelationsDto,
  SearchContractorPermissionListDto,
} from '../permissions/dto/find-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { instanceToPlain } from 'class-transformer';
import {
  FindContractorDto,
  FindOneContractorPermissionParamDto,
  FindOwnerParticipatedTongPlacePermissionListParamDto,
} from './dto/find-contractor.dto';
import { ContractorPermissionsService } from '../contractor-permissions/contractor-permissions.service';
import {
  ConTractorFindOwnerAndCoOwnerSuccessResponse,
  ConTractorSearchOwnerAndCoOwnerSuccessResponse,
  SearchContractorParticipatedUsersSuccessResponse,
} from './responses/contractor-find-permissions.success.response';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory, TRole } from '../../guard/dto/role-guard.dto';
import { RoleGuard } from '../../guard/RoleGuard';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { FindOwnerParticipatedTongPlacePermissionListSuccessResponse } from './responses/find-owner-participated-tong-place-permission-list-success.response';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import {
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { PermissionsService } from '../permissions/permissions.service';
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import { User } from '../users/entities/user.entity';
import { Contractor } from './entities/contractor.entity';
import { GetTongPlaceQueryDto } from '../tong-places/dto/getTongPlaceByKeywordQuery.dto';
import { SearchContractorTongPlaceSuccessResponse } from './responses/search-contractor-tong-place.success.response';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { ConfigService } from '@nestjs/config';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  FILE_KEY_LOGO_IMG,
  FILE_KEY_REQUEST_BUSINESS_REGISTER_NUMBER_IMG,
} from '../../constants/FileMimeConstants';
import {
  ModifyLogoImageToContractorParamDto,
  ModifyRequestBusinessRegisterNumberImageToContractorParamDto,
  RemoveLogoImageToContractorBodyDto,
  RemoveLogoImageToContractorDto,
  SetRequestBusinessRegisterNumberImageToContractorDto,
  UploadLogoImageToContractorBodyDto,
  UploadLogoImageToContractorDto,
  UploadRequestBusinessRegisterNumberImageToContractorBodyDto,
} from './dto/upload-files-contractor.dto';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { CONTRACTOR_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import { DeleteSingleFileParamsDto } from '../../aws/multerStorageService/dto/delete-file-params.dto';
import { ContractorRequestSetBusinessRegisterNumberImgSuccessResponse } from './responses/contractor-request-img.success.response';
import { GetCognitoIdentityResponse } from '../users/responses/get-cognito-token.success.response';
import { GetCognitoTokenWithUUIDDto } from '../users/dto/get-cognito-token.dto';
import { GetOpenIdTokenForDeveloperIdentityCommand } from '@aws-sdk/client-cognito-identity';
import {
  generateTongPlaceStateJobOptions,
  TongPlaceStateJobItemType,
} from '../scehdule-queue/tong-place-state.processor';
import { JobsOptions, Queue } from 'bullmq';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { generateTongPlaceStateJobId } from '../../utils/UUIDUtils';
import { genTongPlaceStateJobName } from '../../utils/StringUtil';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { UpdateContractorDto } from './dto/update-contractor.dto';
import { TokenInterceptor } from '../../interceptors/tokenInterceptor';
import { ChangeExistingContractorTongPlaceAllowStateWithTokenSuccessResponse } from '../../base/with-token.success.response';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { ContractorPermissionDefaultSuccessResponse } from '../contractor-permissions/responses/contractor-manage-permissions.success.response';
import { CreateTongPlacePermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { FindTongPlaceOrContractorBackOfficeQueryDto } from '../tong-places/dto/find-tong-place-back-office.dto';
import { SearchContractorForBackOfficeSuccessResponse } from './responses/contractor-find-for-back-office.success.response';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { InjectTongPlaceStateQueue } from '../../decorators/inject-queue.decorator';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/contractors'])
@Controller({ version: '1', path: RESOURCE_ENUM['/contractors'] })
export class ContractorsController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    @InjectTongPlaceStateQueue() readonly tongPlaceStateQueue: Queue,
    private readonly contractorsService: ContractorsService,
    private readonly contractorPermissionsService: ContractorPermissionsService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly permissionsService: PermissionsService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}
  @ApiOperation({
    summary: '리모 백오피스 관리자용 시공사 검색 API',
    description: `백오피스에서 승인할 시공사를 검색하기 위한 API. 키워드 파라미터에 따라 검색하며 시공사의 이름, 전화번호 검색.
    그리고 승인 상태에 따른 필터 적용 가능.
    소유자 정보 같이 응답됨.`,
  })
  @ApiOkResponse({
    description: '검색성공. 검색된 시공사 리스트 및 카운트',
    type: SearchContractorForBackOfficeSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('/back-office/search/list')
  async searchContractorListForBackOfficeAdmin(
    @Query() query: FindTongPlaceOrContractorBackOfficeQueryDto,
  ) {
    const result =
      await this.contractorsService.findContractorListForBackOfficeAdmin(query);
    return result;
  }
  @ApiOperation({
    summary: `시공사 정보 조회 API.`,
    description: `시공사 정보 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 시공사 정보.`,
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
    type: () => FindContractorDto,
  })
  @Roles([
    RoleGuardDTOFactory.build('query', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/infos')
  async findContractor(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindContractorDto,
  ) {
    const result = await this.contractorsService.findContractor(query);
    return result;
  }
  @ApiOperation({
    summary: `시공사 로고 이미지 업로드 API.`,
    description: `시공사 로고 이미지 업로드 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `업로드 성공. 로고 이미지 수정된 시공사`,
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
  @ApiParam({
    name: `contractorUUID`,
    description: `로고 이미지 수정될 시공사의 uuid`,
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
  @UseInterceptors(
    FileFieldsInterceptor([{ name: FILE_KEY_LOGO_IMG, maxCount: 1 }]),
  )
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Post('/logo-img/:contractorUUID')
  async uploadLogoImageToContractor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ModifyLogoImageToContractorParamDto,
    @Body() body: UploadLogoImageToContractorBodyDto,
    @UploadedFiles()
    files: {
      logoImg?: Express.Multer.File;
    },
    @Req() req: Request,
  ) {
    if (!files)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid upload files`,
      });
    if (!files.logoImg)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid upload logoImg files`,
      });
    const logoImgUploadParam = new UploadSingleFileParamsDto({
      bucket: this.configService.get('S3BUCKET_PUBLIC'),
      file: files.logoImg[0],
      prefix: CONTRACTOR_PREFIX,
      resourceUUID: params.contractorUUID,
    });
    const logoImg = await this.multerService.uploadPublicFile(
      logoImgUploadParam,
    );
    const uploadLogoImageToContractorDto = new UploadLogoImageToContractorDto();
    uploadLogoImageToContractorDto.contractorUUID = params.contractorUUID;
    uploadLogoImageToContractorDto.logoImg = logoImg;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const contractor = await this.contractorsService.updateLogoImage(
          uploadLogoImageToContractorDto,
          queryRunner,
        );
        return contractor;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `시공사 로고 이미지 삭제 API.`,
    description: `시공사 로고 이미지 삭제 API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `로고이미지 삭제 성공. 로고 이미지 수정된 시공사`,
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
    description: `로고 이미지 수정될 시공사의 uuid`,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Delete('/logo-img/:contractorUUID')
  async removeLogoImageToContractor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ModifyLogoImageToContractorParamDto,
    @Body() body: RemoveLogoImageToContractorBodyDto,
    @Req() req: Request,
  ) {
    const uploadLogoImageToContractorDto = new RemoveLogoImageToContractorDto();
    uploadLogoImageToContractorDto.contractorUUID = params.contractorUUID;
    uploadLogoImageToContractorDto.logoImg = null;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const contractor = await this.contractorsService.updateLogoImage(
          uploadLogoImageToContractorDto,
          queryRunner,
        );
        const deleteSinglePublicFileParamsDto = new DeleteSingleFileParamsDto();
        deleteSinglePublicFileParamsDto.fileURL = body.logoImgURL;
        deleteSinglePublicFileParamsDto.bucket =
          this.configService.get('S3BUCKET_PUBLIC');
        await this.multerService.deletePublicFile(
          deleteSinglePublicFileParamsDto,
        );
        return contractor;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `시공사 사업자 등록증 이미지 등록 요청(가입때 사용하는것 아님) API.`,
    description: `시공사 사업자 등록증 이미지 등록 요청(등록 후 관리자의 승인이 필요함) API. ${USER_TYPE.OWNER},${USER_TYPE.CO_OWNER},${USER_TYPE.MANAGER} 호출가능.`,
  })
  @ApiOkResponse({
    description: `업로드 성공. 사업자 등록증 이미지 등록 요청된 시공사`,
    type: ContractorRequestSetBusinessRegisterNumberImgSuccessResponse,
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
  @ApiParam({
    name: `contractorUUID`,
    description: `사업자 등록증 이미지 등록 요청될 시공사의 uuid`,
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
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_REQUEST_BUSINESS_REGISTER_NUMBER_IMG, maxCount: 1 },
    ]),
  )
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Post('/business-register-number-img/:contractorUUID')
  async requestChangeBusinessRegisterNumberImageToContractor(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: ModifyRequestBusinessRegisterNumberImageToContractorParamDto,
    @Body() body: UploadRequestBusinessRegisterNumberImageToContractorBodyDto,
    @UploadedFiles()
    files: {
      requestBusinessRegisterNumberImg?: Express.Multer.File;
    },
    @Req() req: Request,
  ) {
    if (!files)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid upload files`,
      });
    if (!files.requestBusinessRegisterNumberImg)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid upload requestBusinessRegisterNumberImg files`,
      });
    const requestBusinessRegisterNumberImgUploadParam =
      new UploadSingleFileParamsDto({
        bucket: this.configService.get('S3BUCKET_PRIVATE'),
        file: files.requestBusinessRegisterNumberImg[0],
        prefix: CONTRACTOR_PREFIX,
        resourceUUID: params.contractorUUID,
      });
    const requestBusinessRegisterNumberImg =
      await this.multerService.uploadPrivateFile(
        requestBusinessRegisterNumberImgUploadParam,
      );
    const uploadBusinessRegisterNumberImageToContractorDto =
      new SetRequestBusinessRegisterNumberImageToContractorDto();
    uploadBusinessRegisterNumberImageToContractorDto.contractorUUID =
      params.contractorUUID;
    uploadBusinessRegisterNumberImageToContractorDto.requestBusinessRegisterNumberImg =
      requestBusinessRegisterNumberImg;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const contractor =
          await this.contractorsService.setRequestBusinessRegisterNumberImg(
            uploadBusinessRegisterNumberImageToContractorDto,
            queryRunner,
          );
        return contractor;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `시공사 정보 수정 API.`,
    description: `시공사 정보 수정 API. 승인된 시공사만 정보 수정이 가능하며 로고이미지와 사업자 등록증 이미지는 다른 API로 업데이트 한다.${lineBreakFromMD}
    승인되지 않은 시공사이거나 logoImg, businessRegisterNumberImg 파라미터가 있으면 BadRequestException.`,
  })
  @ApiOkResponse({
    description: `시공사 정보 수정 성공. 수정된 시공사.`,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Patch('/update-infos')
  async updateContractor(@Body() body: UpdateContractorDto) {
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const findContractorParams = new FindContractorDto();
        findContractorParams.contractorUUID = body.contractorUUID;
        const contractor = await this.contractorsService.findContractor(
          findContractorParams,
          queryRunner,
        );
        if (contractor.allowState !== PERMISSION_STATE.ALLOWED) {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} need allow.`,
          });
        }
        if (body.logoImg || body.businessRegisterNumberImg) {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} logoImg or businessRegisterNumberImg update is not supported.`,
          });
        }
        const result = await this.contractorsService.updateContractor(
          body,
          queryRunner,
          session,
        );
        return result;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `시공사에 소속된 전체 현장 조회 API.`,
    description: `시공사에 소속된 전체 현장 조회 API.${lineBreakFromMD}
    (전체 사용 현장/종료 현장 구분은 query의 state로 구분해서 요청)${lineBreakFromMD}
    승인 현장 리스트 조회는 allowState ALL로 조회하면 된다.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 시공사 현장 목록`,
    type: SearchContractorTongPlaceSuccessResponse,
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
    type: () => GetTongPlaceQueryDto,
  })
  @ApiParam({
    name: 'contractorUUID',
    description: '시공사 uuid',
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/search-tong-place/:contractorUUID')
  async searchContractorTongPlace(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetTongPlaceQueryDto,
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindContractorDto,
  ) {
    if (query.state) {
      query.state = Array.isArray(query.state) ? query.state : [query.state];
    }
    const contractor = await this.contractorsService.findContractor(params);
    const { tongPlace, count } =
      await this.tongPlacesService.searchTongPlaceWithOwner(
        query,
        params.contractorUUID,
      );
    if (count !== 0) {
      const ownerPermission = await Promise.all(
        Array.from({ length: tongPlace.length }, (k, v) => {
          return this.tongPlacePermissionsService.findOneTongPlaceOwnerPermission(
            { tongPlaceUUID: tongPlace[v].uuid },
          );
        }),
      );
      const tongPlaceWithInfo = tongPlace.map((item, idx) => {
        delete item.partnerCompanyJoinToTongPlaceList;
        const tongPlace = instanceToPlain(item, { excludePrefixes: ['__'] });
        const tongPlaceAddedOwnerInfo = Object.assign(
          tongPlace,
          ownerPermission[idx]
            ? {
                owner: {
                  name: (ownerPermission[idx].user as User).profile.name,
                  phone: (ownerPermission[idx].user as User).profile.phone,
                  jobTitle: ownerPermission[idx].jobTitle,
                },
              }
            : { owner: null },
        );
        return tongPlaceAddedOwnerInfo;
      });
      return { contractor, tongPlace: tongPlaceWithInfo, count };
    } else {
      return { contractor, tongPlace, count };
    }
  }

  @ApiOperation({
    summary: `시공사 관리자용 EXISTING_CONTRACTOR로 생성한 현장 승인 API. (user 토큰 재발급)`,
    description: `시공사 관리자용 EXISTING_CONTRACTOR로 생성한 현장 승인 API. 승인한 사람은 해당 현장의 CO_OWNER권한이 생성된다.${lineBreakFromMD}
    기존 시공사로 현장을 만들었을 때 생성되는 permission 정리${lineBreakFromMD}
    1. 만든 유저가 시공사에 대한 권한이 없을 때 -> 시공사 CO_OWNER, 현장 OWNER, 시공사 오너에 대한 현장 CO_OWNER: 3개 권한 생성${lineBreakFromMD}
    2-1. 만든 유저가 시공사에 대한 OWNER가 아닌 권한이 있을 때 -> 시공사 CO_OWNER로 업데이트, 현장 OWNER, 시공사 오너에 대한 현장 CO_OWNER: 1개 권한 변동, 2개 권한 생성${lineBreakFromMD}
    2-2. 만든 유저가 시공사에 대한 OWNER 권한이 있을 때 -> 현장 OWNER: 기존 권한 변경 없이 1개 권한 생성`,
  })
  @ApiOkResponse({
    description: `허용 상태 변경된 현장 정보.`,
    type: ChangeExistingContractorTongPlaceAllowStateWithTokenSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Roles([
    RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseInterceptors(TokenInterceptor)
  @Patch('/tong-places/allow-states')
  async changeExistingContractorTongPlaceAllowState(
    @Body() body: ChangeAllowStateBodyDto,
    @Req() req: Request,
  ) {
    if (!body.contractorUUID) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID is needed.`,
      });
    }
    /**
     * 현장 OWNER에 대한 tong place permission 승인
     * 현장 CO_OWNER에 대한 tong place permission 승인 (현장을 생성하면서 시공사 오너가 현장에 대한 CO_OWNER 권한이 생성되어있음)
     */
    const providerUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const findContractorParam = new FindContractorDto();
        findContractorParam.contractorUUID = body.contractorUUID;
        const contractor =
          await this.contractorsService.findContractorWithOwner(
            findContractorParam,
            queryRunner,
          );
        /**
         * 1. 현장 OWNER 권한을 찾아서 업데이트
         */
        const findTongPlacePermissionParams =
          new FindTongPlacePermissionListDto();
        findTongPlacePermissionParams.tongPlaceUUID = body.tongPlaceUUID;
        findTongPlacePermissionParams.roles = [USER_TYPE.OWNER];
        const [tongPlace, { tongPlacePermissions }] = await Promise.all([
          this.tongPlacesService.changeAllowState(body, queryRunner),
          this.tongPlacePermissionsService.findTongPlacePermissionList(
            findTongPlacePermissionParams,
            queryRunner,
          ),
        ]);
        if (!tongPlacePermissions.length) {
          throw new InternalServerErrorException({
            message: `Internal Server Error. Owner permission not exist`,
          });
        }
        await this.permissionsService.updateTongPlacePermissionAndPermissionProfile(
          tongPlacePermissions[0],
          new UpdatePermissionDto({
            state: body.allowState,
            providerUUID: providerUUID,
          }),
          body.contractorUUID,
          null,
          queryRunner,
        );

        /**
         * 2. 현장 CO_OWNER 권한을 찾아서 업데이트, 없으면 시공사 오너에 대한 현장 CO_OWNER권한 생성 (시공사 오너가 현장 오너가 아닐 때)
         * 만약 시공사 오너랑 현장 오너의 uuid가 같다면 이미 현장 오너 권한을 가지고 있으므로 CO_OWNER권한을 생성할 필요가 없다.
         */
        const findTongPlaceCoOwnerPermissionParams =
          new FindTongPlacePermissionListDto();
        findTongPlaceCoOwnerPermissionParams.tongPlaceUUID = body.tongPlaceUUID;
        findTongPlaceCoOwnerPermissionParams.roles = [USER_TYPE.CO_OWNER];
        const tongPlaceCoOwnerPermissionBefore =
          await this.tongPlacePermissionsService.findTongPlacePermissionList(
            findTongPlaceCoOwnerPermissionParams,
            queryRunner,
          );
        const tongPlaceCoOwnerPermission =
          tongPlaceCoOwnerPermissionBefore.tongPlacePermissions;
        if (tongPlaceCoOwnerPermission.length !== 0) {
          await Promise.all(
            Array.from(
              { length: tongPlaceCoOwnerPermission.length },
              (k, v) => {
                return this.permissionsService.updateTongPlacePermissionAndPermissionProfile(
                  tongPlaceCoOwnerPermission[v],
                  new UpdatePermissionDto({
                    state: body.allowState,
                    providerUUID: providerUUID,
                  }),
                  body.contractorUUID,
                  null,
                  queryRunner,
                );
              },
            ),
          );
        } else {
          if (
            (tongPlacePermissions[0].user as User).uuid !==
            contractor.owner.uuid
          ) {
            await this.permissionsService.tongPlacePermissionAndPermissionProfile(
              new CreateTongPlacePermissionDto({
                state: body.allowState,
                role: USER_TYPE.CO_OWNER,
                userUUID: contractor.owner.uuid,
                providerUUID: providerUUID,
                tongPlaceUUID: body.tongPlaceUUID,
              }),
              new CreateTongPlacePermissionProfileDto({
                state: body.allowState,
                affiliation: contractor.name,
                userUUID: contractor.owner.uuid,
                tongPlaceUUID: body.tongPlaceUUID,
                contractorUUID: body.contractorUUID,
                partnerCompanyUUID: null,
              }),
              queryRunner,
            );
          }
        }

        /**
         * 3. 시공사 CO_OWNER 권한 업데이트
         * 현장 오너 uuid와 시공사 오너 uuid가 같으면 OWNER가 다른 현장을 만든 것으로, 시공사 권한을 업데이트 할 필요 없다.(관리자에서 이미 승인됨)
         * 그리고 시공사 오너에 대한 새로운 현장 권한을 생성할 필요가 없다(현장을 새로 만드는 시점에서 현장 OWNER권한 생성) -> 생성된 OWNER권한을 업데이트 해주기만 하면 됨(1번에서 업데이트 함).
         * 현장 오너 uuid와 시공사 오너 uuid가 다르면 시공사 오너가 아닌 사람이 현장을 만든 경우로 시공사 CO_OWNER권한을 찾아 승인해주어야 한다.
         */
        if (
          (tongPlacePermissions[0].user as User).uuid !== contractor.owner.uuid
        ) {
          const findContractorPermissionParams =
            new FindContractorPermissionDto({
              userUUID: (tongPlacePermissions[0].user as User).uuid,
              role: USER_TYPE.CO_OWNER,
              state: PERMISSION_STATE.REQUESTED,
              contractorUUID: body.contractorUUID,
            });
          const contractorPermission =
            await this.contractorPermissionsService.findOneContractorPermission(
              findContractorPermissionParams,
              false,
              queryRunner,
            );
          if (contractorPermission) {
            await this.permissionsService.updateContractorPermissionAndPermissionProfile(
              contractorPermission,
              new UpdatePermissionDto({
                state: body.allowState,
                providerUUID: providerUUID,
              }),
              queryRunner,
            );
          }
        }

        /**
         * 4. provider의 현장 공동운영자 permission 생성
         */
        if (body.allowState === PERMISSION_STATE.ALLOWED) {
          if (providerUUID !== (tongPlacePermissions[0].user as User).uuid) {
            const createTongPlacePermissionParams =
              new CreateTongPlacePermissionDto({
                state: PERMISSION_STATE.ALLOWED,
                role: USER_TYPE.CO_OWNER,
                userUUID: providerUUID,
                providerUUID: providerUUID,
                tongPlaceUUID: body.tongPlaceUUID,
              });
            await this.permissionsService.tongPlacePermissionAndPermissionProfile(
              createTongPlacePermissionParams,
              new CreateTongPlacePermissionProfileDto({
                state: PERMISSION_STATE.ALLOWED,
                affiliation: contractor.name,
                userUUID: providerUUID,
                tongPlaceUUID: body.tongPlaceUUID,
                contractorUUID: body.contractorUUID,
                partnerCompanyUUID: null,
              }),
              queryRunner,
            );
          }
        }
        const stateSetTongPlace =
          await this.tongPlacesService.updateTongPlaceStateFromFindAPI(
            tongPlace,
            queryRunner,
          );
        return stateSetTongPlace;
      },
      getSerializedErrorHandler(this.logger),
    );
    // 등록된 job이 있다면 삭제
    const tongPlaceState = [
      TongPlaceStateEnum.NOT_STARTED,
      TongPlaceStateEnum.IN_OPERATION,
      TongPlaceStateEnum.STOPPED,
      TongPlaceStateEnum.COMPLETED,
    ];
    await Promise.all(
      Array.from({ length: tongPlaceState.length }, (k, v) =>
        generateTongPlaceStateJobId(result, tongPlaceState[v]),
      ).map((jobId) => this.tongPlaceStateQueue.remove(jobId)),
    );
    if (
      result.state === TongPlaceStateEnum.NOT_STARTED ||
      result.state === TongPlaceStateEnum.IN_OPERATION
    ) {
      // tong place state queue
      const now = new Date();
      const jobName = genTongPlaceStateJobName(result);
      const jobId = generateTongPlaceStateJobId(result, result.state);
      const jobData: TongPlaceStateJobItemType = {
        tongPlace: result,
        jobName: jobName,
      };
      const jobOptions: JobsOptions = generateTongPlaceStateJobOptions(
        jobId,
        result.state,
        new Date(result.constructionStartDate),
        new Date(result.constructionEndDate),
        now,
      );
      await this.tongPlaceStateQueue.add(jobName, jobData, jobOptions);
    }
    return result;
  }

  @ApiOperation({
    summary: `시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회 API (UUID 사용)`,
    description: `시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: ConTractorFindOwnerAndCoOwnerSuccessResponse,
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
    type: () => FindResourcePermissionsQueryDto,
  })
  @ApiParam({
    name: `contractorUUID`,
    description: `조회할 시공사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/owner-and-co-owner/:contractorUUID')
  async findContractorOwnerAndCoOwnerAndManager(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindContractorDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindResourcePermissionsQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new FindContractorPermissionListDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.roles = [USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const ownerParamsDto = new FindContractorPermissionListDto();
    ownerParamsDto.contractorUUID = params.contractorUUID;
    ownerParamsDto.roles = [USER_TYPE.OWNER];
    ownerParamsDto.withCount = true;
    const permissions =
      await this.contractorPermissionsService.findContractorPermissionList(
        paramsDto,
      );
    const ownerPermissions =
      await this.contractorPermissionsService.findContractorPermissionList(
        ownerParamsDto,
      );
    const plainPermissions = instanceToPlain(permissions);
    const plainOwnerPermissions = instanceToPlain(ownerPermissions);
    return {
      contractorPermissions: plainPermissions.contractorPermissions,
      ownerPermissions: plainOwnerPermissions.contractorPermissions,
      totalCount:
        plainPermissions.totalCount + plainOwnerPermissions.totalCount,
    };
  }

  @ApiOperation({
    summary: `시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 검색 API (UUID 사용)`,
    description: `시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 검색 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: ConTractorSearchOwnerAndCoOwnerSuccessResponse,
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
    type: () => SearchResourcePermissionsWithKeywordQueryDto,
  })
  @ApiParam({
    name: `contractorUUID`,
    description: `조회할 시공사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/owner-and-co-owner/:contractorUUID/search')
  async findContractorOwnerAndCoOwnerAndManagerSearch(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindContractorDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchResourcePermissionsWithKeywordQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new SearchContractorPermissionListDto();
    paramsDto.keyword = query.keyword ? query.keyword : '';
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const { contractorPermissions, contractorPermissionProfiles, totalCount } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          const result =
            await this.contractorPermissionsService.searchContractorPermissionList(
              paramsDto,
              queryRunner,
            );
          return result;
        },
        getSerializedErrorHandler(this.logger),
      );
    const plainPermissions = instanceToPlain(contractorPermissions);
    const plainPermissionProfiles = instanceToPlain(
      contractorPermissionProfiles,
    );
    const transformedPermissions = plainPermissions.map((permission: any) => {
      permission.permissionProfileUUID = plainPermissionProfiles.find(
        (permissionProfile: any) =>
          permission.user.uuid === permissionProfile.userUUID,
      );
      permission.profileType = ContractorPermissionProfile.name;
      return permission;
    });
    return { contractorPermissions: transformedPermissions, totalCount };
  }

  @ApiOperation({
    summary: `시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API (UUID 사용)`,
    description: `시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: ContractorPermissionDefaultSuccessResponse,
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
    type: () => FindResourcePermissionsQueryDto,
  })
  @ApiParam({
    name: `contractorUUID`,
    description: `조회할 시공사의 uuid`,
  })
  @ApiParam({
    name: `userUUID`,
    description: `조회할 User 의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/owner-and-co-owner/:contractorUUID/users/:userUUID')
  async findOneContractorOwnerAndCoOwnerAndManager(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindOneContractorPermissionParamDto,
    @Req() req: Request,
  ) {
    const paramsDto = new FindOneContractorPermissionByUserUUIDDto();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.userUUID = params.userUUID;
    paramsDto.roles = paramsDto.roles = [
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
    ];
    const permission =
      await this.contractorPermissionsService.findOneContractorPermissionByUserUUID(
        paramsDto,
      );
    if (!permission)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} permission is not exist`,
      });
    const plainPermission = instanceToPlain(permission);
    return plainPermission;
  }

  @ApiOperation({
    summary: `시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager)의 참여 현장 리스트 조회 API (UUID 사용)`,
    description: `시공사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager)의 참여 현장(모든 권한) 리스트 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: FindOwnerParticipatedTongPlacePermissionListSuccessResponse,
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
    type: () => FindResourcePermissionsQueryDto,
  })
  @ApiParam({
    name: `userUUID`,
    description: `조회할 User 의 uuid`,
  })
  @ApiParam({
    name: `contractorUUID`,
    description: `조회할 시공사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/owner-and-co-owner/participants/:userUUID/tong-places/:contractorUUID')
  async findOwnerParticipatedTongPlacePermissionList(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindOwnerParticipatedTongPlacePermissionListParamDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindResourcePermissionsQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new FindContractorUsersParticipatedTongPlacePermission();
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.userUUID = params.userUUID;
    paramsDto.roles = [
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
      USER_TYPE.VIEWER,
      USER_TYPE.COMMON_MEMBER,
    ];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const { permissionProfiles, tongPlacePermissions } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          const permissionProfiles =
            await this.tongPlacePermissionProfilesService.findContractorParticipantParticipatedTongPlacePermissionProfiles(
              paramsDto,
              queryRunner,
            );

          const findTongPlacePermissionListWithRelationsDto =
            new FindTongPlacePermissionListWithRelationsDto();
          findTongPlacePermissionListWithRelationsDto.list =
            permissionProfiles.tongPlacePermissionProfiles.map(
              (tongPlacePermissionProfile: TongPlacePermissionProfile) =>
                new FindTongPlacePermissionFromUserUUIDAndTongPlaceUUIDDto(
                  tongPlacePermissionProfile.userUUID,
                  (tongPlacePermissionProfile.tongPlace as TongPlace).uuid,
                ),
            );
          const { tongPlacePermissions } =
            await this.tongPlacePermissionsService.findTongPlacePermissionListWithRelationParams(
              findTongPlacePermissionListWithRelationsDto,
            );

          return { permissionProfiles, tongPlacePermissions };
        },
        getSerializedErrorHandler(this.logger),
      );
    const permissionsMap: Map<string, Array<TRole>> = new Map();
    tongPlacePermissions.forEach((tongPlacePermission) => {
      if (!permissionsMap.has(tongPlacePermission.tongPlace)) {
        permissionsMap.set(tongPlacePermission.tongPlace, [
          tongPlacePermission.role,
        ]);
        return;
      }
      const list = permissionsMap.get(tongPlacePermission.tongPlace);
      list.push(tongPlacePermission.role);
      permissionsMap.set(tongPlacePermission.tongPlace, list);
      return;
    });
    const plainPermissions = instanceToPlain(permissionProfiles);
    plainPermissions.tongPlacePermissionProfiles =
      plainPermissions.tongPlacePermissionProfiles.map(
        (permissionProfile: Record<any, any>) => {
          permissionProfile.roles = permissionsMap.get(
            permissionProfile.tongPlace.uuid,
          );
          return permissionProfile;
        },
      );
    return plainPermissions;
  }

  @ApiOperation({
    summary: `시공사에 소속된(출근한적이 있어서 Permission(권한)에 시공사 세팅된) 모든 유저 리스트 조회 API (UUID 사용)`,
    description: `시공사에 소속된(출근한적이 있어서 Permission(권한)에 시공사 세팅된) 모든 유저 리스트 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: SearchContractorParticipatedUsersSuccessResponse,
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
    type: () => SearchResourcePermissionsWithKeywordQueryDto,
  })
  @ApiParam({
    name: `contractorUUID`,
    description: `조회할 시공사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'contractorUUID', Contractor, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/:contractorUUID/participants')
  async searchParticipatedUsers(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindContractorDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchResourcePermissionsWithKeywordQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new SearchContractorPermissionListDto();
    paramsDto.keyword = query.keyword ? query.keyword : '';
    paramsDto.contractorUUID = params.contractorUUID;
    paramsDto.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const { tongPlacePermissionProfiles, contractor } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          const tongPlacePermissionProfiles =
            await this.tongPlacePermissionProfilesService.searchContractorPermissionList(
              paramsDto,
            );
          const contractor = await this.contractorsService.findContractor(
            { contractorUUID: params.contractorUUID },
            queryRunner,
          );
          return { tongPlacePermissionProfiles, contractor };
        },
        getSerializedErrorHandler(this.logger),
      );
    const plainPermissionProfiles = instanceToPlain(
      tongPlacePermissionProfiles,
    );
    plainPermissionProfiles.contractor = instanceToPlain(contractor);
    return plainPermissionProfiles;
  }

  @ApiOperation({
    summary:
      '시공사 Private File Resource 접근 토큰 발급(Cognito token) API. (사용자 Bearer authorization)',
    description: `시공사 Private File Resource 접근 토큰 발급(Cognito token). (사용자 Bearer authorization)`,
  })
  @ApiCreatedResponse({
    description: '발급 성공. 시공사의 Cognito token.',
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
  @ApiQuery({
    name: 'uuid',
    type: () => GetCognitoTokenWithUUIDDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'uuid', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/access-tokens/cognito')
  async getCognitoTokenForContractor(
    @RequestQuery() query: GetCognitoTokenWithUUIDDto,
  ) {
    const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
    const cognitoDevProviderName = this.configService.get(
      'COG_DEV_PROVIDER_NAME',
    );
    const Bucket = this.configService.get('S3BUCKET_PRIVATE');
    const Region = this.configService.get('S3BUCKET_REGION');
    const command = new GetOpenIdTokenForDeveloperIdentityCommand({
      IdentityPoolId,
      Logins: {
        [cognitoDevProviderName]: `${query.uuid}/${CONTRACTOR_PREFIX}`, // different value for each user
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
  @ApiOperation({
    summary:
      '시공사 Private File Resource 접근 토큰 발급(Cognito token) API. (사용자 Bearer authorization)',
    description: `시공사 Private File Resource 접근 토큰 발급(Cognito token). (사용자 Bearer authorization)`,
  })
  @ApiCreatedResponse({
    description: '발급 성공. 시공사의 Cognito token.',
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
  @ApiQuery({
    name: 'uuid',
    type: () => GetCognitoTokenWithUUIDDto,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'uuid', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('/back-office/access-tokens/cognito')
  async getCognitoTokenForContractorFromBackOffice(
    @RequestQuery() query: GetCognitoTokenWithUUIDDto,
  ) {
    const IdentityPoolId = this.configService.get('COG_IDENTITY_POOL_ID');
    const cognitoDevProviderName = this.configService.get(
      'COG_DEV_PROVIDER_NAME',
    );
    const Bucket = this.configService.get('S3BUCKET_PRIVATE');
    const Region = this.configService.get('S3BUCKET_REGION');
    const command = new GetOpenIdTokenForDeveloperIdentityCommand({
      IdentityPoolId,
      Logins: {
        [cognitoDevProviderName]: `${query.uuid}/${CONTRACTOR_PREFIX}`, // different value for each user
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
