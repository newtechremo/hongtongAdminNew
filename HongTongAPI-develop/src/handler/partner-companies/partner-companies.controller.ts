import {
  BadRequestException,
  Body,
  ConflictException,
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
import { PartnerCompaniesService } from './partner-companies.service';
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
import { PartnerCompanyDefaultSuccessResponse } from './responses/partner-company.success.response';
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
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from './dto/create-partner-company.dto';
import { Request } from 'express';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import {
  FindResourcePermissionsQueryDto,
  FindTongPlaceDto,
  SearchResourcePermissionsWithKeywordQueryDto,
} from '../tong-places/dto/find-tong-place.dto';
import { CreatePartnerCompanyJoinToTongPlaceDto } from '../partner-company-join-to-tong-place/dto/create-partner-company-join-to-tong-place.dto';
import {
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { DataSource } from 'typeorm';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  DATA_SOURCE,
  DEFAULT_TEAM_TEMPLATES,
} from '../../constants/ProvideConstants';
import { RemoLogger } from '../../logger/RemoLogger';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ConfigService } from '@nestjs/config';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG,
  FILE_KEY_LOGO_IMG,
} from '../../constants/FileMimeConstants';
import { PARTNER_COMPANY_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import { PermissionsService } from '../permissions/permissions.service';
import { CreatePartnerCompanyPermissionDto } from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { Roles } from '../../decorators/roles.decorator';
import { RoleGuardDTOFactory, TRole } from '../../guard/dto/role-guard.dto';
import { RoleGuard } from '../../guard/RoleGuard';
import { RequestParam } from '../../decorators/RequestParam';
import { RequestQuery } from '../../decorators/RequestQuery';
import {
  FindOnePartnerCompanyPermissionByUserUUIDDto,
  FindPartnerCompanyPermissionListDto,
  FindPartnerCompanyUsersParticipatedTongPlacePermission,
  FindTongPlacePermissionFromUserUUIDAndTongPlaceUUIDDto,
  FindTongPlacePermissionListWithRelationsDto,
  SearchPartnerCompanyPermissionListDto,
} from '../permissions/dto/find-permission.dto';
import { instanceToPlain } from 'class-transformer';
import { PartnerCompanyPermissionsService } from '../partner-company-permissions/partner-company-permissions.service';
import {
  PartnerCompanyFindOwnerAndCoOwnerSuccessResponse,
  PartnerCompanySearchOwnerAndCoOwnerSuccessResponse,
  SearchPartnerCompanyParticipatedUsersSuccessResponse,
} from './responses/partner-company-find-permissions.success.response';
import { FindOwnerParticipatedTongPlacePermissionListSuccessResponse } from '../contractors/responses/find-owner-participated-tong-place-permission-list-success.response';
import {
  FindOnePartnerCompanyPermissionParamDto,
  FindOwnerParticipatedTongPlacePermissionListParamDto,
  FindPartnerCompanyDto,
} from './dto/find-partner-company.dto';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { Team } from '../teams/entities/team.entity';
import { TeamsService } from '../teams/teams.service';
import { PartnerCompaniesRemoveDto } from './dto/partner-companies-remove.dto';
import { PartnerCompanyRemoveSuccessResponse } from './responses/partner-company-remove.success.response';
import { PartnerCompany } from './entities/partner-company.entity';
import {
  UpdatePartnerCompanyDto,
  UpdatePartnerCompanyNameBodyDto,
  UpdatePartnerCompanyNameDto,
} from './dto/update-partner-company.dto';
import { PartnerCompanyUpdateSuccessResponse } from './responses/partner-company-update.success.response';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { GetCognitoIdentityResponse } from '../users/responses/get-cognito-token.success.response';
import { GetCognitoTokenWithUUIDDto } from '../users/dto/get-cognito-token.dto';
import { GetOpenIdTokenForDeveloperIdentityCommand } from '@aws-sdk/client-cognito-identity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { GetTongPlaceQueryDto } from '../tong-places/dto/getTongPlaceByKeywordQuery.dto';
import { User } from '../users/entities/user.entity';
import { SearchPartnerCompanyTongPlaceSuccessResponse } from './responses/search-partner-company-tong-place.success.response';
import { PartnerCompanyPermissionAllRolesDefaultSuccessResponse } from '../partner-company-permissions/responses/partner-company-manage-permissions.success.response';
import { CreatePartnerCompanyPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/partner-companies'])
@Controller({ version: '1', path: RESOURCE_ENUM['/partner-companies'] })
export class PartnerCompaniesController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @Inject(DEFAULT_TEAM_TEMPLATES)
    private readonly defaultTeamTemplates: Array<Team>,
    private readonly teamsService: TeamsService,
    private readonly partnerCompaniesService: PartnerCompaniesService,
    private readonly permissionsService: PermissionsService,
    private readonly partnerCompanyPermissionsService: PartnerCompanyPermissionsService,
    private readonly partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly tongPlacePermissionsService: TongPlacePermissionsService,
    private readonly tongPlacePermissionProfilesService: TongPlacePermissionProfilesService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `협력사 생성 API.`,
    description: `협력사 생성 API. 협력사는 기본 팀 생성이 시공사, 현장과 다르게 협력사 이름, 무소속 두가지만 생성이 된다.${lineBreakFromMD}
    - 작성자: 김지운 2024-07-17 개별현장에서 협력사 현황에서 협력사 추가 시 중복 에러 제외하고 존재할 때 처리 추가에 따라 필터가 필요해짐 현장찾아 출근하기 에서도 마찬가지임.${lineBreakFromMD}
    * 협력사가 있는 경우 처리일 때는 팀을 다시 생성하지 않도록 한다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 협력사.`,
    type: PartnerCompanyDefaultSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @ApiConsumes('multipart/form-data')
  @Post('/')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_LOGO_IMG, maxCount: 1 },
      { name: FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG, maxCount: 1 },
    ]),
  )
  async createPartnerCompany(
    @Body() body: CreatePartnerCompanyBodyDto,
    @UploadedFiles()
    files: {
      logoImg?: Express.Multer.File;
      businessRegisterNumberImg?: Express.Multer.File;
    },
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        // 파일처리는 partner company를 만든 이후에 하기 떄문에 생성시에는 null로 입력하여 생성한다.
        body.logoImg = null;
        body.businessRegisterNumberImg = null;
        const param = new CreatePartnerCompanyDto();
        param.body = body;
        param.ownerUUID = userUUID;
        /**
         * kjw
         * 2024-07-17 개별현장에서 협력사 현황에서 협력사 추가 시 중복 에러 제외하고 존재할 때 처리 추가에 따라 필터가 필요해짐
         * 현장찾아 출근하기 에서도 마찬가지임.
         */
        let partnerCompany = null;
        let isExist = false;
        try {
          partnerCompany =
            await this.partnerCompaniesService.createPartnerCompany(
              param,
              queryRunner,
              session,
            );
        } catch (e) {
          if (e instanceof ConflictException) {
            isExist = true;
            const findPartnerCompanyParam = new FindPartnerCompanyDto();
            findPartnerCompanyParam.businessRegisterNumber =
              body.businessRegisterNumber;
            partnerCompany =
              await this.partnerCompaniesService.findPartnerCompany(
                findPartnerCompanyParam,
                queryRunner,
              );
          } else {
            throw e;
          }
        }
        // file update
        if (files) {
          const updatePartnerCompanyParams = new UpdatePartnerCompanyDto();
          updatePartnerCompanyParams.partnerCompanyUUID = partnerCompany.uuid;
          if (files && files.logoImg) {
            const logoImgUploadParam = new UploadSingleFileParamsDto({
              bucket: this.configService.get('S3BUCKET_PUBLIC'),
              file: files.logoImg[0],
              prefix: PARTNER_COMPANY_PREFIX,
              resourceUUID: partnerCompany.uuid,
            });
            updatePartnerCompanyParams.logoImg =
              await this.multerService.uploadPublicFile(logoImgUploadParam);
          }
          if (files && files.businessRegisterNumberImg) {
            const businessRegisterNumberImgParam =
              new UploadSingleFileParamsDto({
                bucket: this.configService.get('S3BUCKET_PRIVATE'),
                file: files.businessRegisterNumberImg[0],
                prefix: PARTNER_COMPANY_PREFIX,
                resourceUUID: partnerCompany.uuid,
              });
            updatePartnerCompanyParams.businessRegisterNumberImg =
              await this.multerService.uploadPrivateFile(
                businessRegisterNumberImgParam,
              );
          }
          partnerCompany =
            await this.partnerCompaniesService.updatePartnerCompany(
              updatePartnerCompanyParams,
              queryRunner,
              session,
            );
        }

        if (!isExist) {
          /**
           * kjw
           * 2024-07-17 개별현장에서 협력사 현황에서 협력사 추가 시 중복 에러 제외하고 존재할 때 처리 추가에 따라 필터가 필요해짐
           * 현장찾아 출근하기 에서도 마찬가지임.
           * 협력사가 있는 경우 처리일 때는 팀을 다시 생성하지 않도록 한다.
           */
          await this.permissionsService.partnerCompanyPermissionAndPermissionProfile(
            new CreatePartnerCompanyPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: param.ownerUUID,
              providerUUID: param.ownerUUID,
              role: USER_TYPE.OWNER,
              partnerCompanyUUID: partnerCompany.uuid,
            }),
            new CreatePartnerCompanyPermissionProfileDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: param.ownerUUID,
              partnerCompanyUUID: partnerCompany.uuid,
            }),
            queryRunner,
          );
          await this.teamsService.createPartnerCompanyDefaultTeam(
            partnerCompany,
            param.ownerUUID,
            queryRunner,
          );
        }
        const findTongPlaceParam = new FindTongPlaceDto();
        findTongPlaceParam.tongPlaceUUID = body.tongPlaceUUID;
        const tongPlace = await this.tongPlacesService.findTongPlace(
          findTongPlaceParam,
          queryRunner,
        );
        const createJoinParams = new CreatePartnerCompanyJoinToTongPlaceDto();
        createJoinParams.partnerCompanyUUID = partnerCompany.uuid;
        createJoinParams.tongPlaceUUID = tongPlace.uuid;
        await this.partnerCompanyJoinToTongPlacesService.createPartnerCompanyJoinToTongPlace(
          createJoinParams,
          queryRunner,
        );
        return partnerCompany;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 정보 조회 API.`,
    description: `협력사 정보 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 협력사 정보.`,
    type: PartnerCompanyDefaultSuccessResponse,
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
    type: () => FindPartnerCompanyDto,
  })
  @Roles([
    RoleGuardDTOFactory.build('query', 'partnerCompanyUUID', PartnerCompany, {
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
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/infos')
  async findPartnerCompany(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindPartnerCompanyDto,
  ) {
    const result = await this.partnerCompaniesService.findPartnerCompany(query);
    return result;
  }

  @ApiOperation({
    summary: `협력사 이름 수정 API.`,
    description: `협력사 이름 수정 API. 소속중인 시공사 및 대상 협력사의 운영자, 공동운영자, 관리자 사용.`,
  })
  @ApiCreatedResponse({
    description: `수정 성공. 수정된 협력사.`,
    type: PartnerCompanyUpdateSuccessResponse,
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
    description: '수정할 협력사 uuid',
    required: true,
    name: 'partnerCompanyUUID',
    type: () => String,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Patch('/partnerCompany/:partnerCompanyUUID/name')
  async updatePartnerCompanyName(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindPartnerCompanyDto,
    @Body() body: UpdatePartnerCompanyNameBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const paramsDto = new UpdatePartnerCompanyNameDto();
    paramsDto.body = body;
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.ownerUUID = userUUID;
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const updatedPartnerCompany =
          await this.partnerCompaniesService.updatePartnerCompanyName(
            paramsDto,
            queryRunner,
            session,
          );
        return updatedPartnerCompany;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 정보 수정 API.`,
    description: `협력사 정보 수정 API. 로고이미지와 사업자 등록증 이미지는 다른 API로 업데이트 한다.${lineBreakFromMD}
    logoImg, businessRegisterNumberImg 파라미터가 있으면 BadRequestException.${lineBreakFromMD}
    소속중인 시공사 및 대상 협력사의 운영자, 공동운영자, 관리자 사용.`,
  })
  @ApiCreatedResponse({
    description: `수정 성공. 수정된 협력사.`,
    type: PartnerCompanyDefaultSuccessResponse,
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
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 1,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Patch('/update-infos')
  async updatePartnerCompany(@Body() body: UpdatePartnerCompanyDto) {
    if (body.logoImg || body.businessRegisterNumberImg) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} logoImg or businessRegisterNumberImg update is not supported.`,
      });
    }
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const result = await this.partnerCompaniesService.updatePartnerCompany(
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
    summary: `협력사에 소속된 전체 현장 조회 API.`,
    description: `협력사에 소속된 전체 현장 조회 API.${lineBreakFromMD}
    (전체 사용 현장/종료 현장 구분은 query의 state로 구분해서 요청)${lineBreakFromMD}
    승인 현장 리스트 조회는 allowState ALL로 조회하면 된다.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 시공사 현장 목록`,
    type: SearchPartnerCompanyTongPlaceSuccessResponse,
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
    name: 'partnerCompanyUUID',
    description: '협력사 uuid',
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/search-tong-place/:partnerCompanyUUID')
  async searchPartnerCompanyTongPlace(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetTongPlaceQueryDto,
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindPartnerCompanyDto,
  ) {
    if (query.state) {
      query.state = Array.isArray(query.state) ? query.state : [query.state];
    }
    const partnerCompany =
      await this.partnerCompaniesService.findPartnerCompany(params);
    const { tongPlace, count } =
      await this.tongPlacesService.searchTongPlaceWithOwner(
        query,
        null,
        params.partnerCompanyUUID,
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
      return { partnerCompany, tongPlace: tongPlaceWithInfo, count };
    } else {
      return { partnerCompany, tongPlace, count };
    }
  }

  @ApiOperation({
    summary: `협력사 제거(Soft Remove) API.`,
    description: `협력사 제거(Soft Remove) API.`,
  })
  @ApiOkResponse({
    description: `제거 성공. 제거된 협력사.`,
    type: PartnerCompanyRemoveSuccessResponse,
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
  @Delete('/soft/:partnerCompanyUUID')
  async softRemovePartnerCompany(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindPartnerCompanyDto,
    @Req() req: Request,
  ) {
    const param = new PartnerCompaniesRemoveDto();
    param.ownerUUID = req.decodedToken.user.user.uuid;
    param.partnerCompanyUUID = params.partnerCompanyUUID;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const removeResult =
          await this.partnerCompaniesService.softRemovePartnerCompany(
            param,
            queryRunner,
          );
        return removeResult;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회 API (UUID 사용)`,
    description: `협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: PartnerCompanyFindOwnerAndCoOwnerSuccessResponse,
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
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/owner-and-co-owner/:partnerCompanyUUID')
  async findPartnerCompanyOwnerAndCoOwnerAndManager(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindPartnerCompanyDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindResourcePermissionsQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new FindPartnerCompanyPermissionListDto();
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const permissions =
      await this.partnerCompanyPermissionsService.findPartnerCompanyPermissionList(
        paramsDto,
      );
    const plainPermissions = instanceToPlain(permissions);
    return plainPermissions;
  }

  @ApiOperation({
    summary: `협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 검색 API (UUID 사용)`,
    description: `협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 리스트 검색 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: PartnerCompanySearchOwnerAndCoOwnerSuccessResponse,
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
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/owner-and-co-owner/:partnerCompanyUUID/search')
  async searchPartnerCompanyOwnerAndCoOwnerAndManager(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindPartnerCompanyDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchResourcePermissionsWithKeywordQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new SearchPartnerCompanyPermissionListDto();
    paramsDto.keyword = query.keyword ? query.keyword : '';
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const {
      partnerCompanyPermissions,
      partnerCompanyPermissionProfiles,
      totalCount,
    } = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const result =
          await this.partnerCompanyPermissionsService.searchPartnerCompanyPermissionList(
            paramsDto,
            queryRunner,
          );
        return result;
      },
      getSerializedErrorHandler(this.logger),
    );
    const plainPermissions = instanceToPlain(partnerCompanyPermissions);
    const plainPermissionProfiles = instanceToPlain(
      partnerCompanyPermissionProfiles,
    );
    const transformedPermissions = plainPermissions.map((permission: any) => {
      permission.permissionProfileUUID = plainPermissionProfiles.find(
        (permissionProfile: any) =>
          permission.user.uuid === permissionProfile.userUUID,
      );
      permission.profileType = PartnerCompanyPermissionProfile.name;
      return permission;
    });
    return { partnerCompanyPermissions: transformedPermissions, totalCount };
  }

  @ApiOperation({
    summary: `협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API (UUID 사용)`,
    description: `협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager) 중 특정 유저에 대한 단건 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: PartnerCompanyPermissionAllRolesDefaultSuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `조회할 협력사의 uuid`,
  })
  @ApiParam({
    name: `userUUID`,
    description: `조회할 User 의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/owner-and-co-owner/:partnerCompanyUUID/users/:userUUID')
  async findOnePartnerCompanyOwnerAndCoOwnerAndManager(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindOnePartnerCompanyPermissionParamDto,
    @Req() req: Request,
  ) {
    const paramsDto = new FindOnePartnerCompanyPermissionByUserUUIDDto();
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.userUUID = params.userUUID;
    paramsDto.roles = paramsDto.roles = [
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
      USER_TYPE.VIEWER,
    ];
    const permissions =
      await this.partnerCompanyPermissionsService.findPartnerCompanyPermissionByUserUUID(
        paramsDto,
      );
    if (!permissions.length)
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} permission is not exist`,
      });
    const plainPermissions = instanceToPlain(permissions);
    const response = plainPermissions[0];
    response.roles = [];
    plainPermissions.forEach((plainPermission) => {
      response.roles.push(plainPermission.role);
    });
    delete response.role;
    return response;
  }

  @ApiOperation({
    summary: `협력사의  운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager)의 참여 현장 리스트 조회 API (UUID 사용)`,
    description: `협력사의 운영 관리자(Owner), 공동 운영 관리자(CoOwner), 관리자(Manager)의 참여 현장 리스트 조회 API (UUID 사용)`,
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
    name: `partnerCompanyUUID`,
    description: `조회할 협력사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get(
    '/owner-and-co-owner/participants/:userUUID/tong-places/:partnerCompanyUUID',
  )
  async findOwnerParticipatedTongPlacePermissionList(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindOwnerParticipatedTongPlacePermissionListParamDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: FindResourcePermissionsQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto =
      new FindPartnerCompanyUsersParticipatedTongPlacePermission();
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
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
            await this.tongPlacePermissionProfilesService.findPartnerCompanyParticipantParticipatedTongPlacePermissionProfiles(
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
    summary: `협력사에 소속된(출근한적이 있어서 Permission(권한)에 협력사 세팅된) 모든 유저 리스트 조회 API (UUID 사용)`,
    description: `협력사에 소속된(출근한적이 있어서 Permission(권한)에 협력사 세팅된) 모든 유저 리스트 조회 API (UUID 사용)`,
  })
  @ApiOkResponse({
    description: `조회 성공.`,
    type: SearchPartnerCompanyParticipatedUsersSuccessResponse,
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
    name: `partnerCompanyUUID`,
    description: `조회할 협력사의 uuid`,
  })
  @ApiBearerAuth('authorization')
  @Roles([
    RoleGuardDTOFactory.build('params', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @Get('/:partnerCompanyUUID/participants')
  async searchParticipatedUsers(
    @RequestParam(new ValidationPipe({ validateCustomDecorators: true }))
    params: FindPartnerCompanyDto,
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: SearchResourcePermissionsWithKeywordQueryDto,
    @Req() req: Request,
  ) {
    const paramsDto = new SearchPartnerCompanyPermissionListDto();
    paramsDto.keyword = query.keyword ? query.keyword : '';
    paramsDto.partnerCompanyUUID = params.partnerCompanyUUID;
    paramsDto.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
    paramsDto.withCount = query.withCount ? query.withCount : false;
    paramsDto.page = query.page;
    paramsDto.count = query.count;
    const { tongPlacePermissionProfiles, partnerCompany } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          const tongPlacePermissionProfiles =
            await this.tongPlacePermissionProfilesService.searchPartnerCompanyPermissionList(
              paramsDto,
            );
          const partnerCompany =
            await this.partnerCompaniesService.findPartnerCompany(
              { partnerCompanyUUID: params.partnerCompanyUUID },
              queryRunner,
            );
          return { tongPlacePermissionProfiles, partnerCompany };
        },
        getSerializedErrorHandler(this.logger),
      );
    const plainPermissionProfiles = instanceToPlain(
      tongPlacePermissionProfiles,
    );
    plainPermissionProfiles.partnerCompany = instanceToPlain(partnerCompany);
    return plainPermissionProfiles;
  }

  @ApiOperation({
    summary:
      '협력사 Private File Resource 접근 토큰 발급(Cognito token) API. (사용자 Bearer authorization)',
    description: `협력사 Private File Resource 접근 토큰 발급(Cognito token). (사용자 Bearer authorization)`,
  })
  @ApiCreatedResponse({
    description: '발급 성공. 협력사의 Cognito token.',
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
    RoleGuardDTOFactory.build('params', 'uuid', PartnerCompany, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER', 'VIEWER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseGuards(JWTUserGuard, RoleGuard)
  @Get('/access-tokens/cognito')
  async getCognitoTokenForPartnerCompany(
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
        [cognitoDevProviderName]: `${query.uuid}/${PARTNER_COMPANY_PREFIX}`, // different value for each user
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
