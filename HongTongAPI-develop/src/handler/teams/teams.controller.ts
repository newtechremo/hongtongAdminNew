import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  Post,
  Req,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { TeamsService } from './teams.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiGoneResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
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
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  CreateContractorTeamBodyDto,
  CreateContractorTeamDto,
} from '../contractor-teams/dto/create-contractor-team.dto';
import { CreateTeamBodyDto, CreateTeamDto } from './dto/create-team.dto';
import { Request } from 'express';
import { ContractorTeamsService } from '../contractor-teams/contractor-teams.service';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { DataSource } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG,
  FILE_KEY_LOGO_IMG,
} from '../../constants/FileMimeConstants';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ConfigService } from '@nestjs/config';
import { PermissionsService } from '../permissions/permissions.service';
import { CreateTeamPermissionDto } from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { RequestQuery } from '../../decorators/RequestQuery';
import {
  GetContractorTeamQueryDto,
  GetPartnerCompanyTeamQueryDto,
  GetTongPlaceTeamQueryDto,
} from './dto/getTeamByKeywordQuery.dto';
import {
  CreateTongPlaceTeamBodyDto,
  CreateTongPlaceTeamDto,
} from '../tong-place-teams/dto/create-tong-place-team.dto';
import { TongPlaceTeamsService } from '../tong-place-teams/tong-place-teams.service';
import { SearchResourceTeamSuccessResponse } from './responses/search-team.success.response';
import { PartnerCompanyTeamsService } from '../partner-company-teams/partner-company-teams.service';
import {
  CreatePartnerCompanyTeamBodyDto,
  CreatePartnerCompanyTeamDto,
} from '../partner-company-teams/dto/create-partner-company-team.dto';
import {
  UpdateContractorTeamInfoBodyDto,
  UpdatePartnerCompanyTeamInfoBodyDto,
  UpdateTeamDto,
  UpdateTongPlaceTeamInfoBodyDto,
} from './dto/update-team.dto';
import { UpdateAffiliationFromTeamToTeamPermissionProfileDto } from '../permissions/dto/update-permission-profile.dto';
import {
  UpdateContractorTeamInfoSuccessDefaultResponse,
  UpdatePartnerCompanyTeamInfoSuccessDefaultResponse,
  UpdateTongPlaceTeamInfoSuccessDefaultResponse,
} from './responses/update-team-info.success.response';
import { lineBreakFromMD } from '../../utils/MarkDownUtils';
import { RoleGuard } from '../../guard/RoleGuard';
import { RoleGuardDTOFactory } from '../../guard/dto/role-guard.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { Roles } from '../../decorators/roles.decorator';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TokenInterceptor } from '../../interceptors/tokenInterceptor';
import { CreateTeamWithTokenSuccessResponse } from '../../base/with-token.success.response';
import { CreateTeamPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { TEAM_MAXIMUM_SIZE } from './constants/team-constraint';
import { TooManyRequestException } from '../../exceptions/http/tooManyRequestException';
import { ErrorResponseStatusEnum } from '../../enums/ErrorResponseStatusEnum';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/teams'])
@Controller({ version: '1', path: RESOURCE_ENUM['/teams'] })
export class TeamsController {
  constructor(
    @Inject(DATA_SOURCE)
    private readonly dataSource: DataSource,
    private readonly teamsService: TeamsService,
    private readonly contractorTeamsService: ContractorTeamsService,
    private readonly partnerCompanyTeamsService: PartnerCompanyTeamsService,
    private readonly tongPlaceTeamsService: TongPlaceTeamsService,
    private readonly permissionsService: PermissionsService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `시공사 팀 생성 API. (user 토큰 재발급)`,
    description: `시공사 팀 생성 API.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공.`,
    type: CreateTeamWithTokenSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @UseInterceptors(TokenInterceptor)
  @Post('/contractor-team')
  @Roles([
    RoleGuardDTOFactory.build('body', 'contractorUUID', Contractor, {
      Contractor: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  async createContractorTeam(
    @Body() body: CreateContractorTeamBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const teamBody = new CreateTeamBodyDto(body);
        const teamParams = new CreateTeamDto();
        teamParams.body = teamBody;
        teamParams.ownerUUID = userUUID;
        const existContractorTeamCount =
          await this.contractorTeamsService.getTeamCount(
            body.contractorUUID,
            queryRunner,
          );
        if (existContractorTeamCount >= TEAM_MAXIMUM_SIZE)
          throw new TooManyRequestException({
            message: `${TOO_MANY_RESPONSE_MESSAGE} allowed Contractor Team size is ${TEAM_MAXIMUM_SIZE}`,
            type: ErrorResponseStatusEnum.EXCEEDED_LIMIT,
          });
        const team = await this.teamsService.createTeam(
          teamParams,
          queryRunner,
        );
        const createContractorTeamParams = new CreateContractorTeamDto();
        createContractorTeamParams.teamUUID = team.uuid;
        createContractorTeamParams.contractorUUID = body.contractorUUID;
        await this.contractorTeamsService.createContractorTeam(
          createContractorTeamParams,
          queryRunner,
        );

        const createTeamPermissionParams = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: userUUID,
          providerUUID: userUUID,
          teamUUID: team.uuid,
        });
        await this.permissionsService.teamPermissionAndPermissionProfile(
          createTeamPermissionParams,
          new CreateTeamPermissionProfileDto({
            ...createTeamPermissionParams,
            teamUUID: team.uuid,
          }),
          queryRunner,
        );

        return team;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 팀 생성 API. (user 토큰 재발급)`,
    description: `협력사 팀 생성 API.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공.`,
    type: CreateTeamWithTokenSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, RoleGuard)
  @UseInterceptors(TokenInterceptor)
  @Post('/partner-company-team')
  @Roles([
    RoleGuardDTOFactory.build('body', 'partnerCompanyUUID', PartnerCompany, {
      PartnerCompany: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  async createPartnerCompanyTeam(
    @Body() body: CreatePartnerCompanyTeamBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const teamBody = new CreateTeamBodyDto(body);
        const teamParams = new CreateTeamDto();
        const existPartnerTeamCount =
          await this.partnerCompanyTeamsService.getTeamCount(
            body.partnerCompanyUUID,
            queryRunner,
          );
        if (existPartnerTeamCount >= TEAM_MAXIMUM_SIZE)
          throw new TooManyRequestException({
            message: `${TOO_MANY_RESPONSE_MESSAGE} allowed Partner Company Team size is ${TEAM_MAXIMUM_SIZE}`,
            type: ErrorResponseStatusEnum.EXCEEDED_LIMIT,
          });
        teamParams.body = teamBody;
        teamParams.ownerUUID = userUUID;
        const team = await this.teamsService.createTeam(
          teamParams,
          queryRunner,
        );
        const createPartnerCompanyTeamParams =
          new CreatePartnerCompanyTeamDto();
        createPartnerCompanyTeamParams.teamUUID = team.uuid;
        createPartnerCompanyTeamParams.partnerCompanyUUID =
          body.partnerCompanyUUID;
        await this.partnerCompanyTeamsService.createPartnerCompanyTeam(
          createPartnerCompanyTeamParams,
          queryRunner,
        );

        const createTeamPermissionParams = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: userUUID,
          providerUUID: userUUID,
          teamUUID: team.uuid,
        });
        await this.permissionsService.teamPermissionAndPermissionProfile(
          createTeamPermissionParams,
          new CreateTeamPermissionProfileDto({
            ...createTeamPermissionParams,
            teamUUID: team.uuid,
          }),
          queryRunner,
        );

        return team;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `현장 팀 생성 API. (user 토큰 재발급)`,
    description: `현장 팀 생성 API.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공.`,
    type: CreateTeamWithTokenSuccessResponse,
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
  @UseGuards(
    HealthStatusCheckGuard,
    JWTUserGuard,
    EmergencySirenGuard,
    RoleGuard,
  )
  @UseInterceptors(TokenInterceptor)
  @Post('/tong-place-team')
  @Roles([
    RoleGuardDTOFactory.build('body', 'tongPlaceUUID', TongPlace, {
      TongPlace: {
        roles: ['OWNER', 'CO_OWNER', 'MANAGER'],
        hierarchyStrength: 0,
      },
    }),
  ])
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_LOGO_IMG, maxCount: 1 },
      { name: FILE_KEY_BUSINESS_REGISTER_NUMBER_IMG, maxCount: 1 },
    ]),
  )
  async createTongPlaceTeam(
    @Body() body: CreateTongPlaceTeamBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const teamBody = new CreateTeamBodyDto(body);
        const teamParams = new CreateTeamDto();
        teamParams.body = teamBody;
        teamParams.ownerUUID = userUUID;
        const existTongPlaceTeamCount =
          await this.tongPlaceTeamsService.getTeamCount(
            body.tongPlaceUUID,
            queryRunner,
          );
        if (existTongPlaceTeamCount >= TEAM_MAXIMUM_SIZE)
          throw new TooManyRequestException({
            message: `${TOO_MANY_RESPONSE_MESSAGE} allowed TongPlace Team size is ${TEAM_MAXIMUM_SIZE}`,
            type: ErrorResponseStatusEnum.EXCEEDED_LIMIT,
          });
        const team = await this.teamsService.createTeam(
          teamParams,
          queryRunner,
        );
        const createTongPlaceTeamParams = new CreateTongPlaceTeamDto();
        createTongPlaceTeamParams.teamUUID = team.uuid;
        createTongPlaceTeamParams.tongPlaceUUID = body.tongPlaceUUID;
        await this.tongPlaceTeamsService.createTongPlaceTeam(
          createTongPlaceTeamParams,
          queryRunner,
        );

        const createTeamPermissionParams = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: userUUID,
          providerUUID: userUUID,
          teamUUID: team.uuid,
        });
        await this.permissionsService.teamPermissionAndPermissionProfile(
          createTeamPermissionParams,
          new CreateTeamPermissionProfileDto({
            ...createTeamPermissionParams,
            teamUUID: team.uuid,
          }),
          queryRunner,
        );

        return team;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `시공사 팀 검색 API.`,
    description: `시공사 팀 검색 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 시공사의 팀.`,
    type: SearchResourceTeamSuccessResponse,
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
    type: GetContractorTeamQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/search-contractor-team')
  async getContractorTeam(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetContractorTeamQueryDto,
  ) {
    const result = await this.teamsService.getContractorTeam(query);
    return result;
  }

  @ApiOperation({
    summary: `협력사 팀 검색 API.`,
    description: `협력사 팀 검색 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 협력사의 팀.`,
    type: SearchResourceTeamSuccessResponse,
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
    type: GetPartnerCompanyTeamQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/search-partner-company-team')
  async getPartnerCompanyTeam(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetPartnerCompanyTeamQueryDto,
  ) {
    const result = await this.teamsService.getPartnerCompanyTeam(query);
    return result;
  }

  @ApiOperation({
    summary: `현장 팀 검색 API.`,
    description: `현장 팀 검색 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공. 조회된 시공사의 팀.`,
    type: SearchResourceTeamSuccessResponse,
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
    type: GetTongPlaceTeamQueryDto,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard, EmergencySirenGuard)
  @Get('/search-tong-place-team')
  async getTongPlaceTeam(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: GetTongPlaceTeamQueryDto,
  ) {
    const result = await this.teamsService.getTongPlaceTeam(query);
    return result;
  }

  @ApiOperation({
    summary: `시공사 팀 정보(이름) 수정 API.`,
    description: `시공사 팀 정보(이름) 수정 API.${lineBreakFromMD}
    팀 권한 프로필의 소속 텍스트도 같이 수정된다.`,
  })
  @ApiCreatedResponse({
    description: `이름 수정 성공.`,
    type: UpdateContractorTeamInfoSuccessDefaultResponse,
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
  @Patch('/contractor-team')
  async updateContractorTeamInfo(
    @Body() body: UpdateContractorTeamInfoBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const teamParams = new UpdateTeamDto();
        teamParams.body = body;
        teamParams.ownerUUID = userUUID;
        const team = await this.teamsService.updateTeamInfo(
          teamParams,
          queryRunner,
        );
        const updateAffiliationFromTeamToTeamPermissionProfileDto =
          new UpdateAffiliationFromTeamToTeamPermissionProfileDto();
        updateAffiliationFromTeamToTeamPermissionProfileDto.team = team.team;
        updateAffiliationFromTeamToTeamPermissionProfileDto.userUUID = userUUID;
        const { teamPermissionProfile } =
          await this.permissionsService.updateTeamPermissionProfileAffiliation(
            updateAffiliationFromTeamToTeamPermissionProfileDto,
          );

        return { team, teamPermissionProfile };
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `협력사 팀 정보(이름) 수정 API.`,
    description: `협력사 팀 정보(이름) 수정 API.${lineBreakFromMD}
    팀 권한 프로필의 소속 텍스트도 같이 수정된다.`,
  })
  @ApiCreatedResponse({
    description: `이름 수정 성공.`,
    type: UpdatePartnerCompanyTeamInfoSuccessDefaultResponse,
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
  @Patch('/partner-company-team')
  async updatePartnerCompanyTeamInfo(
    @Body() body: UpdatePartnerCompanyTeamInfoBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const teamParams = new UpdateTeamDto();
        teamParams.body = body;
        teamParams.ownerUUID = userUUID;
        const team = await this.teamsService.updateTeamInfo(
          teamParams,
          queryRunner,
        );
        const updateAffiliationFromTeamToTeamPermissionProfileDto =
          new UpdateAffiliationFromTeamToTeamPermissionProfileDto();
        updateAffiliationFromTeamToTeamPermissionProfileDto.team = team.team;
        updateAffiliationFromTeamToTeamPermissionProfileDto.userUUID = userUUID;
        const { teamPermissionProfile } =
          await this.permissionsService.updateTeamPermissionProfileAffiliation(
            updateAffiliationFromTeamToTeamPermissionProfileDto,
          );

        return { team, teamPermissionProfile };
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @ApiOperation({
    summary: `현장 팀 정보(이름) 수정 API.`,
    description: `현장 팀 정보(이름) 수정 API.${lineBreakFromMD}
    팀 권한 프로필의 소속 텍스트도 같이 수정된다.`,
  })
  @ApiCreatedResponse({
    description: `이름 수정 성공.`,
    type: UpdateTongPlaceTeamInfoSuccessDefaultResponse,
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
  @Patch('/tong-place-team')
  async updateTongPlaceTeamInfo(
    @Body() body: UpdateTongPlaceTeamInfoBodyDto,
    @Req() req: Request,
  ) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const teamParams = new UpdateTeamDto();
        teamParams.body = body;
        teamParams.ownerUUID = userUUID;
        const team = await this.teamsService.updateTeamInfo(
          teamParams,
          queryRunner,
        );
        const updateAffiliationFromTeamToTeamPermissionProfileDto =
          new UpdateAffiliationFromTeamToTeamPermissionProfileDto();
        updateAffiliationFromTeamToTeamPermissionProfileDto.team = team.team;
        updateAffiliationFromTeamToTeamPermissionProfileDto.userUUID = userUUID;
        const { teamPermissionProfile } =
          await this.permissionsService.updateTeamPermissionProfileAffiliation(
            updateAffiliationFromTeamToTeamPermissionProfileDto,
          );

        return { team, teamPermissionProfile };
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
}
