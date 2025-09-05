import { GetOpenIdTokenForDeveloperIdentityCommand } from '@aws-sdk/client-cognito-identity';
import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Headers,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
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
import { HttpStatusCode } from 'axios';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { isMobilePhone } from 'class-validator';
import { Request, Response } from 'express';
import { JwtPayload } from 'jsonwebtoken';
import { CountryCode, parsePhoneNumber } from 'libphonenumber-js';
import { DataSource } from 'typeorm';
import {
  GenerateMailTemplateWelcomeDto,
  GenerateSalesManagerCheckEmailOwnerShipBodyDto,
  GenerateSalesManagerCheckEmailOwnerShipDto,
  GenerateSalesManagerCheckEmailOwnerShipQueryDto,
  GenerateSalesManagerResetTemporaryPasswordDto,
} from '../../aws/dto/generate-mail-template-welcome.dto';
import { USER_PREFIX } from '../../aws/multerStorageService/constants/prefix-constant';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { SendRawEmailCommandOutputSuccessResponse } from '../../aws/responses/sendRawEmailCommandOutput.success.response';
import { SESService } from '../../aws/ses.service';
import {
  AdminAccessTokenHeaderDTO,
  IgnoreKeyHeaderDTO,
  SalesManagerAccessTokenHeaderDTO,
} from '../../base/refresh-token.dto';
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
  GONE_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  FILE_KEY_SIGNATURE_IMG,
  FILE_KEY_SIGNATURE_THUMBNAIL_IMG,
} from '../../constants/FileMimeConstants';
import { magicBusinessRegisterNumberRecord } from '../../constants/MagicBusinessRegisterNumberConstants';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { RequestQuery } from '../../decorators/RequestQuery';
import { TemporaryTokenExpiresInEnum } from '../../enums/accessTokenExpiresInEnum';
import { AccessTokenSubjectEnum } from '../../enums/accessTokenSubjectEnum';
import { TooManyRequestException } from '../../exceptions/http/tooManyRequestException';
import { EmergencySirenGuard } from '../../guard/EmergencySirenGuard';
import { HealthStatusCheckGuard } from '../../guard/HealthStatusCheckGuard';
import { InternalAuthGuard } from '../../guard/InternalAuthGuard';
import { verifyJWTAuthGuard } from '../../guard/JWTAuthGuardUtiles';
import { JWTBackOfficeAdminGuard } from '../../guard/JWTBackOfficeAdminGuard';
import { JWTSalesManagerGuard } from '../../guard/JWTSalesManagerGuard';
import { JWTUserGuard } from '../../guard/JWTUserGuard';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { PERMISSION_STATE, RESOURCE_ENUM } from '../../settings/QuotaManager';
import { decrypt, encrypt } from '../../utils/EncryptDecryptUtils';
import { getKenAndValueArrayFromEnum } from '../../utils/EnumUtil';
import {
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { signJWT, verifyJWTIgnoreExpired } from '../../utils/JWTUtil';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../utils/MarkDownUtils';
import {
  generateRandomNumberString,
  generateRandomPassword,
} from '../../utils/PasswordUtil';
import { removeBearerStringFromAuthorization } from '../../utils/StringUtil';
import { AdminProfilesService } from '../admin-profiles/admin-profiles.service';
import { CreateAdminProfileDto } from '../admin-profiles/dto/create-admin-profile.dto';
import { GetSalesManagerProfileParamsDto } from '../admin-profiles/dto/get-admin-profile.dto';
import {
  UpdateAdminProfileDto,
  UpdateSalesManagerProfileBodyDto,
} from '../admin-profiles/dto/update-admin-profile.dto';
import { AdminProfileEntity } from '../admin-profiles/entities/admin-profile.entity';
import { AnnouncementsService } from '../announcements/announcements.service';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import { AuthTemporaryAuthorizationCodeService } from '../auth-temporary-authorization-code/auth-temporary-authorization-code.service';
import { RootGateway } from '../message-gate-way/root.gateway';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTeamPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTeamPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import { FindMyTongPlacePermissionProfileDto } from '../permissions/dto/find-my-permission.dto';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { PermissionsService } from '../permissions/permissions.service';
import { ProfileInitializeDto } from '../profiles/dto/profile-initialize.dto';
import { SignatureInitializeDto } from '../profiles/dto/signature-initialize.dto';
import { ProfilesService } from '../profiles/profiles.service';
import { ReferralCodeEntity } from '../referral-codes/entities/referral-code.entity';
import { ReferralCodesRegisterContractorService } from '../referral-codes/referral-codes-register-contractor.service';
import { ReferralCodesRegisterTongPlaceService } from '../referral-codes/referral-codes-register-tong-place.service';
import { ReferralCodesService } from '../referral-codes/referral-codes.service';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { CreateShortLinkUserErrorStateEnum } from './constants/user.errors-state';
import { UserWithProfileWithOutPasswordSelect } from './constants/user.relation-select';
import {
  CreateAccountDto,
  CreateBackOfficeAdminAccountDto,
  CreateBackOfficeSalesManagerAccountDto,
} from './dto/create-account.dto';
import { CreateTemporaryAccessTokenDto } from './dto/create-temporary-access-token.dto';
import {
  CreateShortUrlBodyDto,
  CreateUserWithShortURL,
  CreateUserWithShortURLQuery,
} from './dto/create-user-with-short-url.dto';
import {
  FindUserDto,
  SearchUserListByKeyWordDto,
  SearchUserListByKeyWordQueryDto,
  UserUUIDQueryDto,
} from './dto/find-user.dto';
import { GetCognitoTokenWithUUIDDto } from './dto/get-cognito-token.dto';
import { RecoverUserDto } from './dto/recover-user.dto';
import { RefreshAccessTokenBodyDTO } from './dto/refresh-token.dto';
import { RemoveUserDto } from './dto/remove-user.dto';
import {
  ResetPasswordDto,
  ResetSalesManagerPasswordBodyDto,
  ResetSalesManagerPasswordDto,
} from './dto/reset-password.dto';
import { SetPasswordDto } from './dto/set-password.dto';
import {
  SignInBackOfficeAdminDto,
  SignInUserDto,
} from './dto/sign-in-user.dto';
import { SignOutUserDto, SignOutUserParamsDto } from './dto/sign-out-user.dto';
import { SignUpUserDto } from './dto/sign-up-user.dto';
import { TermsOfServiceAgreementDto } from './dto/terms-of-service-agreement.dto';
import { UpdateDeviceTokenDto } from './dto/update-device-token.dto';
import {
  UpdateUserHasPermissionAndPermissionProfileByAdminDto,
  UpdateUserHasPermissionByAdminDto,
  UpdateUserHasPermissionProfileByAdminDto,
} from './dto/update-user-has-permission-info.dto';
import { User } from './entities/user.entity';
import { USER_STATE_SWAGGER } from './enum/user-state.enum';
import { USER_TYPE } from './enum/user-type.enum';
import { GetAllMergedPermissionsAndPermissionProfilesSuccessResponse } from './responses/get-all-permissions-and-permission-profiles.success.response';
import { GetCognitoIdentityResponse } from './responses/get-cognito-token.success.response';
import { GetSalesManagerDetailProfileSuccessResponse } from './responses/get-sales-manager-profile.success.response';
import {
  SearchSalesManagersSuccessResponse,
  SearchUsersSuccessResponse,
} from './responses/search-users.success.response';
import { UpdatePermissionRoleStateByAdminSuccessResponse } from './responses/update-permission-role-state-by-admin.success.response';
import { UpdateSalesManagerDetailProfileSuccessResponse } from './responses/update-sales-manager-profile.success.response';
import { UserSignOutSuccessResponse } from './responses/user-sign-out.success.response';
import { ConflictCreateShortLinkResponse } from './responses/user.conflict.response';
import {
  TemporaryAccessTokenSuccessResponse,
  UserDefaultSuccessResponse,
  UserPermissionSuccessResponse,
  UserSignInSuccessResponse,
  UserSignInWithPermissionSuccessResponse,
  UserWithAttendanceParamsSuccessResponse,
  UserWithProfileFileListSuccessResponse,
  UserWithProfileSuccessResponse,
} from './responses/user.success.response';
import { RefreshAccessTokenSuccessResponse } from './responses/users-token.success.response';
import { UsersService } from './users.service';

function getUserStateTableForDocumentation() {
  return generateGFMTable([
    ['USER STATE', '내용'],
    ...getKenAndValueArrayFromEnum(USER_STATE_SWAGGER),
  ]);
}

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/users'])
@Controller({ version: '1', path: RESOURCE_ENUM['/users'] })
export class UsersController {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly sesService: SESService,
    private readonly rootGateway: RootGateway,
    private readonly authTemporaryAuthorizationCodeService: AuthTemporaryAuthorizationCodeService,
    private readonly usersService: UsersService,
    private readonly tongPlacesService: TongPlacesService,
    private readonly profilesService: ProfilesService,
    private readonly referralCodesService: ReferralCodesService,
    private readonly referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService,
    private readonly referralCodesRegisterContractorService: ReferralCodesRegisterContractorService,
    private readonly redisService: RedisService,
    private readonly multerService: MulterService,
    private readonly configService: ConfigService,
    private readonly permissionsService: PermissionsService,
    private readonly announcementsService: AnnouncementsService,
    private readonly adminProfilesService: AdminProfilesService,
    private readonly httpService: HttpService,
    private readonly logger: RemoLogger,
  ) {}

  @ApiOperation({
    summary: `유저 임시 토큰 생성 API. 회원가입시에만 사용한다. S3에 이미지를 저장하는 param(프로필 이미지, 서명)을 포함한 API 는 해당 토큰을 발급받아 Guard 에 사용한다.`,
    description: `유저 임시 토큰 생성 API. S3에 이미지를 저장하는 param(프로필 이미지, 서명)을 포함한 API 는 해당 토큰을 발급받아 Guard 에 사용한다.${lineBreakFromMD}
    회원가입 과정에서만 사용하며 가입이 완료되어 state 가 'SIGNATURE_INITIALIZED_AND_COMPLETED'인 user 는 해당 API 를 사용할 일이 없다.${lineBreakFromMD}
    유저 서명 초기화 API 에 사용.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 유저 임시 토큰.`,
    type: TemporaryAccessTokenSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Post('/create-temporary-access-token')
  async createTemporaryAccessToken(
    @Body() body: CreateTemporaryAccessTokenDto,
  ) {
    return await this.usersService.createTemporaryAccessToken(body);
  }
  @ApiOperation({
    summary: `백오피스용 관리자 계정생성 API. (핸드폰 번호로만 가입되며 추후 앱 사용 승인 + 비밀번호 셋팅이 필요하다.)`,
    description: `백오피스용 관리자 계정생성 API. GUARD_IGNORE_KEY 를 authorization 에 보내도록 한다.`,
  })
  @ApiBearerAuth('authorization')
  @UseGuards(HealthStatusCheckGuard, InternalAuthGuard)
  @Post('/back-office/admins/create-account')
  async createRemoAdminAccount(
    @Body() body: CreateBackOfficeAdminAccountDto,
    @Headers()
    headers: IgnoreKeyHeaderDTO,
    @Req() req: Request,
  ) {
    if (!isMobilePhone(body.phone, body.locale, { strictMode: false })) {
      throw new BadRequestException({
        message: `Bad request. phone(${body.phone}) must be a valid mobile phone number from ${body.locale}`,
      });
    }
    const adminSecretKey = this.configService.get('ADMIN_SECRET_KEY');
    if (body.adminSecretKey !== adminSecretKey)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} invalid admin secret key`,
      });
    const result = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const user = await this.usersService.createAdminAccount(
          body,
          adminSecretKey,
          false,
          queryRunner,
        );
        await this.adminProfilesService.createAdminProfile(
          new CreateAdminProfileDto({
            userUUID: user.uuid,
            phone: body.phone,
            locale: body.locale,
            name: '관리자',
            isAdmin: true,
            isSalesManger: false,
          }),
          queryRunner,
        );
        await this.announcementsService.createAnnouncementToTargetUserAnnouncementList(
          { ownerUUID: user.uuid },
          queryRunner,
          session,
        );
        return user;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
  @ApiOperation({
    summary: `백오피스용 세일즈 매니저 계정 생성 API.`,
    description: `백오피스용 세일즈 매니저 계정 생성 API. 리모 백오피스 관리자만 호출 가능하다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성한 유저 정보.`,
    type: SearchUsersSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Post('/back-office/admins/sales-managers/create-account')
  async createRemoSalesManagerAccount(
    @Headers() headers: AdminAccessTokenHeaderDTO,
    @Body() body: CreateBackOfficeSalesManagerAccountDto,
    @Req() req: Request,
  ) {
    if (!isMobilePhone(body.phone, body.locale, { strictMode: false })) {
      throw new BadRequestException({
        message: `Bad request. phone(${body.phone}) must be a valid mobile phone number from ${body.locale}`,
      });
    }
    const { user, profile } = await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const user = await this.usersService.createAdminAccount(
          body,
          body.password,
          true,
          queryRunner,
        );
        const profile = await this.adminProfilesService.createAdminProfile(
          new CreateAdminProfileDto({
            userUUID: user.uuid,
            ...body,
            isAdmin: false,
            isSalesManger: true,
          }),
          queryRunner,
        );
        await this.announcementsService.createAnnouncementToTargetUserAnnouncementList(
          { ownerUUID: user.uuid },
          queryRunner,
          session,
        );
        return { user, profile };
      },
      getSerializedErrorHandler(this.logger),
    );
    const salesManagerHost = this.configService.get('SALES_MANAGER_HOST');
    const tongContactEmail = this.configService.get(
      'TONG_PEOPLE_CONTACT_EMAIL',
    );
    const tongContactPhone = this.configService.get(
      'TONG_PEOPLE_CONTACT_PHONE',
    );
    const tongContactPhoneNumberInstance = parsePhoneNumber(
      tongContactPhone,
      'KR',
    );
    const salesManagerPhoneNumberInstance = parsePhoneNumber(
      user.phone,
      user.locale.split('-')[1] as CountryCode,
    );
    await this.sesService.sendWelcomeSalesPartnerEmail(
      new GenerateMailTemplateWelcomeDto({
        accessSiteURL: `https://${salesManagerHost}`,
        contactEmailAddress: tongContactEmail,
        contactPhone: tongContactPhoneNumberInstance.formatInternational(),
        salesPartnerEmail: profile.email,
        phone: salesManagerPhoneNumberInstance.formatInternational(),
        password: body.password,
        salesPartnerCompanyName: profile.salesPartnerCompanyName,
      }),
      this.configService,
    );
    return user;
  }
  @ApiOperation({
    summary: `백오피스용 관리자 계정 로그인 API.`,
    description: `백오피스용 관리자 계정 로그인 API.`,
  })
  @ApiCreatedResponse({
    description: `로그인 성공. 관리자 유저와 accessToken, refreshToken 정보.`,
    type: UserSignInSuccessResponse,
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
  @Post('/back-office/admins/sign-in')
  async signInRemoAdminAccount(@Body() body: SignInBackOfficeAdminDto) {
    return await this.usersService.signInBackOfficeAdminAccount(body, false);
  }
  @ApiOperation({
    summary: `세일즈 매니저 페이지에서 세일즈 매니저 계정 로그인 API.`,
    description: `세일즈 매니저 페이지에서 세일즈 매니저 로그인 API.`,
  })
  @ApiCreatedResponse({
    description: `로그인 성공. 관리자 유저와 accessToken, refreshToken 정보.`,
    type: UserSignInSuccessResponse,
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
  @Post('/back-office/sales-managers/sign-in')
  async signInRemoSalesManagerAccount(@Body() body: SignInBackOfficeAdminDto) {
    return await this.usersService.signInBackOfficeAdminAccount(body, true);
  }

  @ApiOperation({
    summary: `백오피스 에서 세일즈 매니저 프로필 상세 조회 API.`,
    description: `백오피스에서 세일즈 매니저 프로필 상세 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공.  세일즈 매니저 프로필의 상세 정보.`,
    type: GetSalesManagerDetailProfileSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('/back-office/admins/sales-managers/:salesManagerUUID/profiles/detail')
  async getSalesManagerProfileByAdmin(
    @Headers() headers: AdminAccessTokenHeaderDTO,
    @Param() params: GetSalesManagerProfileParamsDto,
    @Req() req: Request,
  ) {
    const { salesManagerUUID } = params;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const { userProfile } =
          await this.adminProfilesService.findOneSalesManagerProfileByUUID(
            salesManagerUUID,
            queryRunner,
          );
        if (!userProfile)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found sales manager profile`,
          });
        const referralCode = await this.referralCodesService.findOneByOwnerUUID(
          salesManagerUUID,
          queryRunner,
        );
        if (referralCode) {
          const [registerContractorTotalCount, registerTongPlaceTotalCount] =
            await this.referralCodesService.getRegisterCodeCountByReferralCodeUUID(
              referralCode.uuid,
              this.referralCodesRegisterContractorService,
              this.referralCodesRegisterTongPlaceService,
              queryRunner,
            );
          return {
            userProfile,
            referralCode,
            registerContractorTotalCount,
            registerTongPlaceTotalCount,
          };
        }
        return {
          userProfile,
          referralCode,
          registerContractorTotalCount: 0,
          registerTongPlaceTotalCount: 0,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }
  @ApiOperation({
    summary: `백오피스에서 세일즈 매니저 프로필 수정(비밀번호제외) API.`,
    description: `백오피스에서 세일즈 매니저 프로필 수정(비밀번호제외) API.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 세일즈 매니저 프로필의 정보.`,
    type: UpdateSalesManagerDetailProfileSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Patch('/back-office/admins/:salesManagerUUID/sales-managers/profiles')
  async updateSalesManagerProfileByAdmin(
    @Headers() headers: SalesManagerAccessTokenHeaderDTO,
    @Param() params: GetSalesManagerProfileParamsDto,
    @Body() body: UpdateSalesManagerProfileBodyDto,
    @Req() req: Request,
  ) {
    const { salesManagerUUID } = params;
    const paramsDto = new UpdateAdminProfileDto({
      ...body,
      userUUID: salesManagerUUID,
    });
    const userProfile = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.adminProfilesService.updateAdminProfile(
          paramsDto,
          true,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
    return { userProfile };
  }

  @ApiOperation({
    summary: `세일즈 매니저 페이지에서 세일즈 매니저 프로필 상세 조회 API.`,
    description: `세일즈 매니저 페이지에서 세일즈 매니저 프로필 상세 조회 API.`,
  })
  @ApiOkResponse({
    description: `조회 성공.  세일즈 매니저 프로필의 상세 정보.`,
    type: GetSalesManagerDetailProfileSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTSalesManagerGuard)
  @Get('/back-office/sales-managers/profiles/detail')
  async getSalesManagerProfileByRequesterUUID(
    @Headers() headers: SalesManagerAccessTokenHeaderDTO,
    @Req() req: Request,
  ) {
    const salesManagerUUID = req.decodedToken.user.user.uuid;
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const { userProfile } =
          await this.adminProfilesService.findOneSalesManagerProfileByUUID(
            salesManagerUUID,
            queryRunner,
          );
        if (!userProfile)
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} not found sales manager profile`,
          });
        const referralCode = await this.referralCodesService.findOneByOwnerUUID(
          salesManagerUUID,
          queryRunner,
        );
        const [registerContractorTotalCount, registerTongPlaceTotalCount] =
          await this.referralCodesService.getRegisterCodeCountByReferralCodeUUID(
            referralCode.uuid,
            this.referralCodesRegisterContractorService,
            this.referralCodesRegisterTongPlaceService,
            queryRunner,
          );
        return {
          userProfile,
          referralCode,
          registerContractorTotalCount,
          registerTongPlaceTotalCount,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `세일즈 매니저 페이지에서 세일즈 매니저 프로필 수정(비밀번호제외) API.`,
    description: `세일즈 매니저 페이지에서 세일즈 매니저 프로필 수정(비밀번호제외) API.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 세일즈 매니저 프로필의 정보.`,
    type: UpdateSalesManagerDetailProfileSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTSalesManagerGuard)
  @Patch('/back-office/sales-managers/profiles')
  async updateSalesManagerProfileByRequesterUUID(
    @Headers() headers: SalesManagerAccessTokenHeaderDTO,
    @Body() body: UpdateSalesManagerProfileBodyDto,
    @Req() req: Request,
  ) {
    const salesManagerUUID = req.decodedToken.user.user.uuid;
    const paramsDto = new UpdateAdminProfileDto({
      ...body,
      userUUID: salesManagerUUID,
    });
    const userProfile = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.adminProfilesService.updateAdminProfile(
          paramsDto,
          true,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
    return { userProfile };
  }

  @ApiOperation({
    summary: `세일즈 매니저 페이지에서 세일즈 매니저 본인 패스워드 수정 API.`,
    description: `세일즈 매니저 페이지에서 세일즈 매니저 본인 패스워드 수정 API.`,
  })
  @ApiOkResponse({
    description: `수정 성공. 수정된 세일즈 매니저 User 정보.`,
    type: UserDefaultSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTSalesManagerGuard)
  @Patch('/back-office/sales-managers/password')
  async updateSalesManagerPasswordByRequesterUUID(
    @Headers() headers: SalesManagerAccessTokenHeaderDTO,
    @Body() body: ResetSalesManagerPasswordBodyDto,
    @Req() req: Request,
  ) {
    const salesManagerUUID = req.decodedToken.user.user.uuid;
    const paramsDto = new ResetSalesManagerPasswordDto({
      ...body,
    });
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.usersService.resetSalesManagerPassword(
          salesManagerUUID,
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `세일즈 매니저 페이지에서 세일즈 매니저 본인 패스워드 찾기 전 인증코드 email 전송 요청 API.`,
    description: `세일즈 매니저 페이지에서 세일즈 매니저 본인 패스워드 찾기 전 인증코드 email 전송 요청 API.`,
  })
  @ApiOkResponse({
    description: `이메일 전송 성공 여부 및 전송 작업에 관련한 데이터`,
    type: SendRawEmailCommandOutputSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Post('/back-office/sales-managers/reset-password/email')
  async sendSalesManagerEmailOwnerShipCheckEmail(
    @Body() body: GenerateSalesManagerCheckEmailOwnerShipBodyDto,
    @Req() req: Request,
  ) {
    const { email } = body;
    const jwtSecret = this.configService.get('JWT_SECRET');
    const issuer = this.configService.get('HOST');
    const algorithm = this.configService.get('JWT_ALG');
    const historyRedisKey =
      this.authTemporaryAuthorizationCodeService.generateSalesManagerCheckEmailOwnerShipHistoryRedisKey(
        email,
      );
    const history = await this.redisService.getData(historyRedisKey);
    if (history) {
      const parsed = JSON.parse(history);
      throw new TooManyRequestException({
        message: `${TOO_MANY_RESPONSE_MESSAGE} please retry after some minutes. already send ${parsed.salesPartnerEmail}`,
      });
    }
    const { userProfile, temporaryToken, payload } =
      await executeQueryWithTransaction(
        this.dataSource,
        async (queryRunner) => {
          const { userProfile } =
            await this.adminProfilesService.findOneSalesManagerByEmail(
              email,
              queryRunner,
            );
          const payload = {
            salesPartnerCompanyName: userProfile.salesPartnerCompanyName,
            salesPartnerEmail: userProfile.email,
            salesManagerUUID: userProfile.userUUID,
          };
          const temporaryToken = signJWT(payload, jwtSecret, {
            issuer,
            subject: AccessTokenSubjectEnum.SALES_MANAGER_RESET_PASSWORD,
            algorithm,
            expiresIn: TemporaryTokenExpiresInEnum.SALES_MANAGER_RESET_PASSWORD,
          });
          return { userProfile, temporaryToken, payload };
        },
        getSerializedErrorHandler(this.logger),
      );
    const sendResponse =
      await this.sesService.sendEmailOwnerShipCheckEmailToSalesManagerForResetPassword(
        new GenerateSalesManagerCheckEmailOwnerShipDto({
          temporaryToken,
          salesPartnerEmail: userProfile.email,
        }),
        this.configService,
      );
    if (sendResponse.$metadata.httpStatusCode === HttpStatusCode.Ok) {
      await this.redisService.setex(
        historyRedisKey,
        300,
        JSON.stringify(payload),
      );
    }
    return sendResponse;
  }
  @ApiOperation({
    summary: `세일즈 매니저 페이지에서 세일즈 매니저 본인 패스워드 찾기(sms, email 로 신규 임의 비밀번호 전송) API.`,
    description: `세일즈 매니저 페이지에서 세일즈 매니저 본인 패스워드 찾기((sms, email 로 신규 임의 비밀번호 전송)) API.
    동일한 path 에 Post method API 로 이메일 소유권 인증메일 전달 받은 후 메일의 링크를 누를 시 실행되는 API`,
  })
  @ApiOkResponse({
    description: `수정 성공. 세일즈 매니저 페이지로 redirect`,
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
  @UseGuards(HealthStatusCheckGuard)
  @Get('/back-office/sales-managers/reset-password/email')
  async sendSalesManagerNewTemporaryPasswordEmail(
    @Query() query: GenerateSalesManagerCheckEmailOwnerShipQueryDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const { temporaryToken } = query;
    const verified =
      await this.authTemporaryAuthorizationCodeService.verifyEmailOwnerShipToken(
        temporaryToken,
      );
    const SALES_MANAGER_HOST = this.configService.get('SALES_MANAGER_HOST');
    const generatedRandomPassword = await generateRandomPassword({
      minLength: 8,
      minUppercase: 1,
      minLowercase: 1,
      minNumbers: 1,
      minSymbols: 1,
    });
    const paramsDto = new ResetSalesManagerPasswordDto({
      ...verified,
      password: generatedRandomPassword.password,
    });
    await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.usersService.resetSalesManagerPassword(
          verified.salesManagerUUID,
          paramsDto,
          queryRunner,
        );
      },
      getSerializedErrorHandler(this.logger),
    );

    await this.sesService.sendResetTemporaryPasswordEmailToSalesManager(
      new GenerateSalesManagerResetTemporaryPasswordDto({
        salesPartnerEmail: verified.salesPartnerEmail,
        salesPartnerCompanyName: verified.salesPartnerCompanyName,
        password: generatedRandomPassword.password,
      }),
      this.configService,
    );
    res.redirect(`https://${SALES_MANAGER_HOST}`);
  }

  @ApiOperation({
    summary: `백오피스용 유저 검색 API.`,
    description: `백오피스용 유저 검색 API. 유저의 프로필에 있는 이름, 전화번호로 검색하며 페이지네이션한다.`,
  })
  @ApiCreatedResponse({
    description: `검색 성공. 검색한 유저 정보.`,
    type: SearchUsersSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('/back-office/admins/users/search')
  async searchUserListByKeyWord(
    @Query() query: SearchUserListByKeyWordQueryDto,
  ) {
    const { keyword, count, page } = query;
    const { userProfiles, totalCount } =
      await this.profilesService.searchUsersFromBackOffice(
        new SearchUserListByKeyWordDto({ keyword, count, page }),
      );
    return { userProfiles, totalCount };
  }

  @ApiOperation({
    summary: `백오피스용 Sales Manager 검색 API.`,
    description: `백오피스용 Sales Manager 검색 API. Sales Manager 프로필에 있는 이름, 전화번호로 검색하며 페이지네이션한다.`,
  })
  @ApiOkResponse({
    description: `검색 성공. 검색한 Sales Manager 정보.`,
    type: SearchSalesManagersSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('/back-office/admins/sales-managers/search')
  async searchSalesManagerListByKeyWord(
    @Query() query: SearchUserListByKeyWordQueryDto,
  ) {
    const { keyword, count, page } = query;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const { userProfiles, totalCount } =
          await this.adminProfilesService.searchUsersFromBackOffice(
            new SearchUserListByKeyWordDto({ keyword, count, page }),
          );
        if (userProfiles.length === 0)
          return { userProfiles, referralCodes: [], totalCount };

        const ownerUUIDList = userProfiles.map((profile) => profile.owner.uuid);
        const referralCodes =
          await this.referralCodesService.findCodesByOwnerUUIDList(
            ownerUUIDList,
            queryRunner,
          );
        return { userProfiles, referralCodes, totalCount };
      },
      getSerializedErrorHandler(this.logger),
    );
    const userProfiles = result.userProfiles.map(
      (profile: AdminProfileEntity) => {
        const existReferralCode = result.referralCodes.find(
          (code: ReferralCodeEntity) => code.ownerUUID === profile.owner.uuid,
        );
        const plainProfile = instanceToPlain(profile);
        plainProfile.referralCode = existReferralCode
          ? existReferralCode
          : null;
        return plainProfile;
      },
    );
    return { userProfiles, totalCount: result.totalCount };
  }
  @ApiOperation({
    summary: `백오피스용 특정유저의 모든 권한, 권한 프로필 조회 API.`,
    description: `백오피스용 특정유저의 모든 권한, 권한 프로필 조회 API`,
  })
  @ApiOkResponse({
    description: `유저의 모든 권한 및 권한 프로필.`,
    type: GetAllMergedPermissionsAndPermissionProfilesSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Get('/back-office/admins/users/search/permissions')
  async getAllPermissionsAndPermissionProfilesByUserUUID(
    @Headers() headers: AdminAccessTokenHeaderDTO,
    @Query() query: UserUUIDQueryDto,
  ) {
    const { userUUID } = query;
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const list =
          await this.permissionsService.getAllMergedPermissionsWithProfiles(
            userUUID,
            queryRunner,
          );
        return {
          list,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
  @ApiOperation({
    summary: `백오피스용 특정유저의 특정 권한과 승인상태 수정 API.`,
    description: `백오피스용 특정유저의 특정 권한과 승인상태 수정 API API. 백오피스 페이지 관리자가 수동으로 권한 수정시에만 사용.`,
  })
  @ApiOkResponse({
    description: `수정된 데이터.`,
    type: UpdatePermissionRoleStateByAdminSuccessResponse,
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
  @UseGuards(JWTBackOfficeAdminGuard)
  @Patch('/back-office/admins/users/permissions')
  async updateUserPermissionAndPermissionProfilesByAdmin(
    @Headers() headers: AdminAccessTokenHeaderDTO,
    @Body() body: UpdateUserHasPermissionAndPermissionProfileByAdminDto,
  ) {
    if (
      body.permissionDto.role === USER_TYPE.ADMIN ||
      body.permissionDto.role === USER_TYPE.SALES_MANAGER
    )
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not permitted update to ${USER_TYPE.ADMIN},${USER_TYPE.SALES_MANAGER}`,
      });
    const permissionDto = new UpdateUserHasPermissionByAdminDto({
      ...body.permissionDto,
    });
    const permissionProfileDto = new UpdateUserHasPermissionProfileByAdminDto({
      ...body.permissionProfileDto,
    });
    const paramsDto = new UpdateUserHasPermissionAndPermissionProfileByAdminDto(
      { permissionDto, permissionProfileDto },
    );
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        /**
         * @TODO 승인 상태 변경할 권한에 매칭되는 권한 프로필 승인 여부도 같이 업데이트 되도록 수정 작업필요.
         * 2025-06-26 작업예정
         */
        const updatePermission =
          await this.permissionsService.updatePermissionRoleAndStateByAdmin(
            paramsDto,
            queryRunner,
          );
        return {
          permission: updatePermission,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }
  @ApiOperation({
    summary: `유저 계정생성 API. (핸드폰 번호로만 가입되며 추후 앱 사용 승인 + 비밀번호 셋팅이 필요하다.)`,
    description: `유저 계정생성 API. (핸드폰 번호로만 가입되며 추후 앱 사용 승인 + 비밀번호 셋팅이 필요하다.)${lineBreakFromMD}
    이미 비밀번호 세팅이 된 폰번호라면 ConflictException 발생.${lineBreakFromMD}
    유저 계정 생성 상태는 아래와 같으며 request 성공시 user 의 state 는 'NEED_APP_USE_APPROVE' 가 된다.${lineBreakFromMD}
    ${getUserStateTableForDocumentation()}${lineBreakFromMD}
    회원가입 로직은 링크 참고. ${generateLink(
      '회원가입 로직 draw.io',
      'https://github.com/remo-web-dev/DrawIo/blob/develop/tong/240109.%20%ED%98%84%EC%9E%A5%ED%86%B5%20%ED%9A%8C%EC%9B%90%EA%B0%80%EC%9E%85.drawio',
    )}`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 유저.`,
    type: UserDefaultSuccessResponse,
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
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
  })
  @UseGuards(HealthStatusCheckGuard)
  @Post('/create-account')
  async createAccount(@Body() body: CreateAccountDto) {
    if (!isMobilePhone(body.phone, body.locale, { strictMode: false })) {
      throw new BadRequestException({
        message: `Bad request. phone(${body.phone}) must be a valid mobile phone number from ${body.locale}`,
      });
    }
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const result = await this.usersService.createAccount(body);

        await this.announcementsService.createAnnouncementToTargetUserAnnouncementList(
          { ownerUUID: result.uuid },
          queryRunner,
          session,
        );
        return result;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `유저 비밀번호 업데이트 API.`,
    description: `유저 비밀번호 업데이트 API.${lineBreakFromMD}
    앱 사용 동의가 되어있지 않은 상태라면 ForbiddenException 발생.${lineBreakFromMD}
    유저 계정 생성 상태는 아래와 같으며 request 성공시 user 의 state 는 'ACCOUNT_INITIALIZED' 가 된다.${lineBreakFromMD}
    ${getUserStateTableForDocumentation()}`,
  })
  @ApiCreatedResponse({
    description: `업데이트 성공. 비밀번호를 업데이트 한 유저 정보.`,
    type: UserDefaultSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Patch('/set-password')
  async setPassword(@Body() body: SetPasswordDto) {
    return await this.usersService.setPassword(body);
  }

  @ApiOperation({
    summary: `유저 프로필 생성 API.`,
    description: `유저 생성 초기화 API. 계정 초기화 (핸드폰 인증 및 비밀번호 업데이트를 한 상태로 user 의 state 가 'ACCOUNT_INITIALIZED' 여야 한다.) 이후 진행 가능하다.${lineBreakFromMD}
    유저 계정 생성 상태는 아래와 같으며 request 성공시 user 의 state 는 'PROFILE_SETTING_INITIALIZED' 가 된다.${lineBreakFromMD}
    locale 의 경우 parameter 에 없으면 user 의 locale 값을 따라간다.
    만약 프로필 초기화 이후 뒤로가기를 통해 다시 프로필을 입력하는 경우, 이 단계에서는 유저를 uuid 가 아니라 phone 으로 찾기 때문에 다른 전화번호를 입력하면 NotFoundException 발생. 따라서 전화번호는 가입했던 번호를 입력해야만 한다.
    ${getUserStateTableForDocumentation()}`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 유저와 생성된 프로필 정보.`,
    type: UserWithProfileSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Post('/profile-initialize')
  async profileInitialize(@Body() body: ProfileInitializeDto) {
    if (!isMobilePhone(body.phone, body.locale, { strictMode: false })) {
      throw new BadRequestException({
        message: `Bad request. phone(${body.phone}) must be a valid mobile phone number from ${body.locale}`,
      });
    }
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        return await this.profilesService.profileInitialize(body, queryRunner);
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `유저 이용약관 동의여부 변경 API.`,
    description: `유저 이용약관 동의여부 변경 API.${lineBreakFromMD}
    유저 계정 생성 상태는 아래와 같으며 request 성공시 user 의 state 는 'TERMS_OF_SERVICE_AGREEMENT' 가 된다.${lineBreakFromMD}
    ${getUserStateTableForDocumentation()}`,
  })
  @ApiCreatedResponse({
    description: `이용약관 동의여부 변경 성공. 동의여부를 변경한 유저 정보.`,
    type: UserDefaultSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Patch('/terms-of-service-agreement')
  async termsOfServiceAgreement(@Body() body: TermsOfServiceAgreementDto) {
    return await this.usersService.termsOfServiceAgreement(body);
  }

  @ApiOperation({
    summary: `유저 서명 초기화 API. (유저 임시 토큰 Bearer authorization)`,
    description: `유저 서명 초기화 API. ${lineBreakFromMD}
    유저 계정 생성 상태는 아래와 같으며 request 성공시 user 의 state 는 'SIGNATURE_INITIALIZED_AND_COMPLETED' 가 된다.${lineBreakFromMD}
    ${getUserStateTableForDocumentation()}`,
  })
  @ApiCreatedResponse({
    description: `서명 초기화 성공. 유저와 유저 프로필 정보.`,
    type: UserWithProfileSuccessResponse,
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
  @Patch('/signature-initialize')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: FILE_KEY_SIGNATURE_IMG, maxCount: 1 },
      { name: FILE_KEY_SIGNATURE_THUMBNAIL_IMG, maxCount: 1 },
    ]),
  )
  async signatureInitialize(
    @Body() body: SignatureInitializeDto,
    @UploadedFiles()
    files: {
      signature: Express.Multer.File;
      signature_thumbnail: Express.Multer.File;
    },
    @Req() req: Request,
  ): Promise<User> {
    const userUUID = req.decodedToken.user.user.uuid;
    if (!files.signature || !files.signature_thumbnail) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} signature and signature thumbnail is required.`,
      });
    }
    const signatureImgUploadParam = new UploadSingleFileParamsDto({
      bucket: this.configService.get('S3BUCKET_PRIVATE'),
      file: files.signature[0],
      prefix: USER_PREFIX,
      resourceUUID: userUUID,
    });
    const signatureThumbnailImgUploadParam = new UploadSingleFileParamsDto({
      bucket: this.configService.get('S3BUCKET_PRIVATE'),
      file: files.signature_thumbnail[0],
      prefix: USER_PREFIX,
      resourceUUID: userUUID,
    });
    body.signature = await this.multerService.uploadPrivateFile(
      signatureImgUploadParam,
    );
    body.signature_thumbnail = await this.multerService.uploadPrivateFile(
      signatureThumbnailImgUploadParam,
    );
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const signatureInitialize =
          await this.profilesService.signatureInitialize(body, queryRunner);
        if (body.deviceToken) {
          const deviceTokenParams = new UpdateDeviceTokenDto();
          deviceTokenParams.phone = body.phone;
          deviceTokenParams.deviceToken = body.deviceToken;
          const updatedDeviceToken = await this.usersService.updateDeviceToken(
            deviceTokenParams,
            queryRunner,
          );
          delete updatedDeviceToken.fileList;
          return updatedDeviceToken;
        } else if (body.appleDeviceToken) {
          const deviceTokenParams = new UpdateDeviceTokenDto();
          deviceTokenParams.phone = body.phone;
          deviceTokenParams.appleDeviceToken = body.appleDeviceToken;
          const updatedDeviceToken = await this.usersService.updateDeviceToken(
            deviceTokenParams,
            queryRunner,
          );
          delete updatedDeviceToken.fileList;
          return updatedDeviceToken;
        } else if (body.webDeviceToken) {
          const deviceTokenParams = new UpdateDeviceTokenDto();
          deviceTokenParams.phone = body.phone;
          deviceTokenParams.webDeviceToken = body.webDeviceToken;
          const updatedDeviceToken = await this.usersService.updateDeviceToken(
            deviceTokenParams,
            queryRunner,
          );
          delete updatedDeviceToken.fileList;
          return updatedDeviceToken;
        }
        return signatureInitialize;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `유저 웹사이트 회원가입 API. (위 과정들 하나로 합친 API.) -> 단계별로 진행하기로.`,
    description: `유저 웹사이트 회원가입 API. (위 과정들 하나로 합친 API.)${lineBreakFromMD}
    create-account, set-password, profile-initialize, terms-of-service-agreement, app-use-approve 순서로 진행.${lineBreakFromMD}
    추후 signature initialize 해주어야 한다.`,
    deprecated: true,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 유저와 프로필 정보.`,
    type: UserWithProfileSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Post('/sign-up/web')
  async signUpUser(@Body() body: SignUpUserDto) {
    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const createParams = new CreateAccountDto();
        createParams.locale = body.locale;
        createParams.phone = body.phone;
        await this.usersService.createAccount(createParams, queryRunner);

        const accountInitializeParam = new SetPasswordDto();
        accountInitializeParam.phone = body.phone;
        accountInitializeParam.password = body.password;
        await this.usersService.setPassword(
          accountInitializeParam,
          queryRunner,
        );

        const profileInitializeParam = new ProfileInitializeDto();
        Object.entries(body).forEach(([key, value]) => {
          if (
            key === 'password' ||
            key === 'approveState' ||
            key === 'service' ||
            key === 'privacy' ||
            key === 'location'
          )
            return;
          profileInitializeParam[key] = value;
        });
        await this.profilesService.profileInitialize(
          profileInitializeParam,
          queryRunner,
        );

        const termsOfServiceAgreementParam = new TermsOfServiceAgreementDto();
        termsOfServiceAgreementParam.phone = body.phone;
        termsOfServiceAgreementParam.location = body.location;
        termsOfServiceAgreementParam.privacy = body.privacy;
        termsOfServiceAgreementParam.service = body.service;
        await this.usersService.termsOfServiceAgreement(
          termsOfServiceAgreementParam,
          queryRunner,
        );

        const user = await queryRunner.manager.findOne<User>(User, {
          select: UserWithProfileWithOutPasswordSelect,
          where: {
            phone: body.phone,
          },
          relations: {
            profile: true,
          },
        });
        await this.announcementsService.createAnnouncementToTargetUserAnnouncementList(
          { ownerUUID: user.uuid },
          queryRunner,
          session,
        );
        return user;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `유저 로그인 API.`,
    description: `유저 로그인 API.`,
    deprecated: true,
  })
  @ApiCreatedResponse({
    description: `로그인 성공. 유저와 accessToken, refreshToken 정보.`,
    type: UserSignInSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Post('/sign-in-default')
  async signInUser(@Body() body: SignInUserDto): Promise<{
    user: User;
    accessToken: string | null;
    refreshToken: string | null;
  }> {
    return await this.usersService.signInUser(body);
  }

  @ApiOperation({
    summary: `유저 로그인 API. (권한 확인 위한 permission 추가)`,
    description: `유저 로그인 API. (권한 확인 위한 permission 추가)`,
  })
  @ApiCreatedResponse({
    description: `로그인 성공. 유저와 permission, accessToken, refreshToken 정보.`,
    type: UserSignInWithPermissionSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Post('/sign-in')
  async signInUserWithPermission(@Body() body: SignInUserDto) {
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const signInUser = await this.usersService.signInUser(
          body,
          queryRunner,
        );
        const permission = await this.usersService.userTokenPayload(
          signInUser.user.uuid,
          queryRunner,
        );
        return Object.assign(signInUser, { permission });
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary:
      '사용자 Private File Resource 접근 토큰 발급(Cognito token) API. (사용자 Bearer authorization)',
    description: `사용자 Private File Resource 접근 토큰 발급(Cognito token). (사용자 Bearer authorization)`,
  })
  @ApiCreatedResponse({
    description: '발급 성공. 사용자의 Cognito token.',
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/access-tokens/cognito')
  async getCognitoTokenForUser(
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
        [cognitoDevProviderName]: `${query.uuid}/${USER_PREFIX}`, // different value for each user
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
    summary: `비밀번호 reset API.`,
    description: `비밀번호 reset API.`,
  })
  @ApiCreatedResponse({
    description: `비밀번호 reset 성공. 비밀번호를 업데이트 한 유저.`,
    type: UserDefaultSuccessResponse,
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
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
  })
  @UseGuards(HealthStatusCheckGuard)
  @Patch('/reset-password')
  async resetPassword(@Body() body: ResetPasswordDto) {
    return await this.usersService.resetPassword(body);
  }

  @ApiOperation({
    summary: `관리자 페이지 사이드바 설정용 유저 권한 확인 API. (사용자 Bearer authorization)`,
    description: `관리자 페이지 사이드바 설정용 유저 권한 확인 API. (사용자 Bearer authorization)`,
  })
  @ApiOkResponse({
    description: `유저의 권한.`,
    type: UserPermissionSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard, JWTUserGuard)
  @Get('/permission')
  async userPermission(@Req() req: Request) {
    const userUUID = req.decodedToken.user.user.uuid;
    const result = await this.usersService.userTokenPayload(userUUID);
    return { permission: result };
  }

  @ApiOperation({
    summary: `유저 회원탈퇴 API.`,
    description: `유저 회원탈퇴 API.${lineBreakFromMD}
    OWNER 권한이 하나라도 있는 경우 BadRequest. message 는 아래 예시와 같다.${lineBreakFromMD}
    Bad request. invalid parameter. contractor: (주)리모,partnerCompany: (주)모리,tongPlace: 강서23 마포 상암,team: 안전팀 permission is owner.
    `,
  })
  @ApiOkResponse({
    description: `회원 탈퇴 성공. 탈퇴된 유저`,
    type: UserDefaultSuccessResponse,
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
  @Delete('/')
  async removeUser(@Req() req: Request) {
    const removeUserParams = new RemoveUserDto({
      userUUID: req.decodedToken.user.user.uuid,
      phone: req.decodedToken.user.user.profile.phone,
    });
    return await this.usersService.removeUser(removeUserParams);
  }

  @ApiOperation({
    summary: `계정 복구 API.`,
    description: `계정 복구 API.`,
  })
  @ApiCreatedResponse({
    description: `계정 복구 성공. 복구 완료 유저`,
    type: UserWithProfileSuccessResponse,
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
  @ApiConflictResponse({
    description: CONFLICT_RESPONSE_MESSAGE,
    type: ConflictResponse,
  })
  @UseGuards(HealthStatusCheckGuard)
  @Patch('/recover')
  async recoverUser(@Body() body: RecoverUserDto) {
    if (!isMobilePhone(body.phone, body.locale, { strictMode: false })) {
      throw new BadRequestException({
        message: `Bad request. phone(${body.phone}) must be a valid mobile phone number from ${body.locale}`,
      });
    }
    return await this.usersService.recoverUser(body);
  }

  @ApiOperation({
    summary: `accessToken 리프레시 API`,
    description: `accessToken 리프레시 API`,
  })
  @ApiCreatedResponse({
    description: 'accessToken refresh 성공. 새로운 accessToken',
    type: RefreshAccessTokenSuccessResponse,
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
  })
  @ApiInternalServerErrorResponse({
    description: INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
    type: InternalServerRequestResponse,
  })
  @ApiServiceUnavailableResponse({
    description: '일시적 장애',
    type: ServiceUnavailableResponse,
  })
  @UseGuards(HealthStatusCheckGuard)
  @Post('/refresh-access-token')
  async refreshAccessToken(@Body() body: RefreshAccessTokenBodyDTO) {
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const decodedRefreshToken: JwtPayload | any = (await verifyJWTAuthGuard(
          body.refreshToken,
          AccessTokenSubjectEnum.REFRESH_TOKEN,
          this.logger,
        )) as JwtPayload;
        const { accessToken, refreshToken } =
          await this.usersService.createUserToken(
            decodedRefreshToken.user.uuid,
            queryRunner,
          );
        return { accessToken, refreshToken };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `신규 동의 링크 발송 API.`,
    description: `신규 동의 링크 발송 API.`,
  })
  @ApiCreatedResponse({
    description:
      '신규 동의 링크 발송 성공. 문자로 전송된 shortURL 이 반환된다.',
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiConflictResponse({
    type: ConflictCreateShortLinkResponse,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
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
  @Post('/create-short-url')
  async createShortLink(@Body() body: CreateUserWithShortURL) {
    if (!isMobilePhone(body.phone, body.locale, { strictMode: false })) {
      throw new BadRequestException({
        message: `Bad request. phone(${body.phone}) must be a valid mobile phone number from ${body.locale}`,
      });
    }
    const findUserParams = new FindUserDto();
    findUserParams.phone = body.phone;
    const existUser = await this.usersService.findUserWithOutError(
      findUserParams,
    );
    if (existUser) {
      const findPermissionParam = new FindMyTongPlacePermissionProfileDto();
      findPermissionParam.tongPlaceUUID = body.tongPlaceUUID;
      findPermissionParam.myUUID = existUser.uuid;
      const [permission, otherPermissions] = await Promise.all([
        this.permissionsService.findMyTongPlacePermissionProfileWithTongPlaceUUID(
          findPermissionParam,
        ),
        this.permissionsService.findMyALLTongPlacePermissionProfile(
          new FindTongPlacePermissionProfileDto({ userUUID: existUser.uuid }),
        ),
      ]);
      if (permission)
        throw new ConflictException({
          message: `${CONFLICT_RESPONSE_MESSAGE} user.`,
          state:
            CreateShortLinkUserErrorStateEnum.CONFLICT_ACCOUNT_TO_THIS_TONG_PLACE_PARTICIPATED,
        });
      if (otherPermissions.length)
        throw new ConflictException({
          message: `${CONFLICT_RESPONSE_MESSAGE} user.`,
          state:
            CreateShortLinkUserErrorStateEnum.CONFLICT_ACCOUNT_TO_OTHER_TONG_PLACE_PARTICIPATED,
        });
      throw new ConflictException({
        message: `${CONFLICT_RESPONSE_MESSAGE} user.`,
        state: CreateShortLinkUserErrorStateEnum.CONFLICT_ACCOUNT,
      });
    }
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceWithContractor(
        new FindTongPlaceDto({ tongPlaceUUID: body.tongPlaceUUID }),
      );
    if (!tongPlace)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist tongPlace.`,
      });
    const contractor = await tongPlace.contractor;
    const existMagicBusinessRegisterNumber =
      magicBusinessRegisterNumberRecord[contractor.businessRegisterNumber];
    body.password = existMagicBusinessRegisterNumber
      ? existMagicBusinessRegisterNumber.staticRandomPassword
      : generateRandomNumberString(6); // 6자리 비밀번호 생성
    body.temporaryAccessToken =
      this.usersService.createTemporaryShortLinkToken(body);

    // body 암호화
    const jsonEncrypt = encrypt(JSON.stringify(body));

    const protocol = 'https://';
    const host = this.configService.get('HOST');
    const baseUrl = '/v1/users/create-user-with-short-url';
    const filteredParams = {
      data: jsonEncrypt, // 암호화된 정보를 쿼리로
    };
    const queryUrl = new URLSearchParams(filteredParams).toString();
    const createUserQueryUrl = `${protocol}${host}${baseUrl}?${queryUrl}`;

    // short url 서버로 보내서 주소 받기
    const shortUrlParams = new CreateShortUrlBodyDto({
      url: createUserQueryUrl,
    });
    const data =
      await this.authTemporaryAuthorizationCodeService.createShortUrl(
        shortUrlParams,
      );
    // 변환된 short url 문자 발송
    const sendUrl = data.url;
    await this.authTemporaryAuthorizationCodeService.sendMessageForCreateLinkUser(
      body,
      sendUrl,
    );
    return sendUrl;
  }

  @ApiOperation({
    summary: `신규 동의 링크 단체 발송 API.`,
    description: `신규 동의 링크 단체 발송 API.`,
  })
  @ApiCreatedResponse({
    description:
      '신규 동의 링크 발송 성공. 문자 전송 statusCode 를 반환하는데, 202가 나오면 성공.',
  })
  @ApiBadRequestResponse({
    description: BAD_REQUEST_RESPONSE_MESSAGE,
    type: BadRequestResponse,
  })
  @ApiUnauthorizedResponse({
    description: UN_AUTHORIZED_RESPONSE_MESSAGE,
    type: UnAuthorizationResponse,
  })
  @ApiTooManyRequestsResponse({
    description: TOO_MANY_RESPONSE_MESSAGE,
    type: TooManyRequestResponse,
  })
  @ApiRequestTimeoutResponse({
    description: REQUEST_TIMEOUT_RESPONSE_MESSAGE,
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
  @Post('/create-short-url-group')
  async createShortLinkGroup(@Body() bodyList: CreateUserWithShortURL[]) {
    if (bodyList.length > 1000)
      throw new TooManyRequestException({
        message: `${TOO_MANY_RESPONSE_MESSAGE} create new user.`,
      });

    const notIsMobilePhone = [];
    bodyList.forEach((item) => {
      if (!isMobilePhone(item.phone, item.locale, { strictMode: false })) {
        notIsMobilePhone.push({ phone: item.phone, locale: item.locale });
      }
    });
    if (notIsMobilePhone.length !== 0) {
      const message = notIsMobilePhone
        .map(
          (item) =>
            `Bad request. phone(${item.phone}) must be a valid mobile phone number from ${item.locale}`,
        )
        .join(', ');
      throw new BadRequestException({
        message,
      });
    }

    const existUserList = await Promise.all(
      Array.from({ length: bodyList.length }, (_k, v) => {
        const findUserParams = new FindUserDto();
        findUserParams.phone = bodyList[v].phone;
        return this.usersService.findUserWithOutError(findUserParams);
      }),
    );
    const checkExistUserList = existUserList.filter(
      (item) => item !== null && item !== undefined,
    );
    const message = checkExistUserList.map((item) => item.phone).join(', ');
    if (checkExistUserList.length !== 0) {
      throw new ConflictException({
        message: `${CONFLICT_RESPONSE_MESSAGE} user. ${message}`,
      });
    }
    const tongPlace =
      await this.tongPlacesService.findOneTongPlaceWithContractor(
        new FindTongPlaceDto({ tongPlaceUUID: bodyList[0].tongPlaceUUID }),
      );
    if (!tongPlace)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} not exist tongPlace.`,
      });
    const contractor = await tongPlace.contractor;
    const existMagicBusinessRegisterNumber =
      magicBusinessRegisterNumberRecord[contractor.businessRegisterNumber];

    const shortUrlList = await Promise.all(
      Array.from({ length: bodyList.length }, (_k, v) => {
        bodyList[v].password = existMagicBusinessRegisterNumber
          ? existMagicBusinessRegisterNumber.staticRandomPassword
          : generateRandomNumberString(6); // 6자리 비밀번호 생성
        bodyList[v].temporaryAccessToken =
          this.usersService.createTemporaryShortLinkToken(bodyList[v]);

        // body 암호화
        const jsonEncrypt = encrypt(JSON.stringify(bodyList[v]));

        const protocol = 'https://';
        const host = this.configService.get('HOST');
        const baseUrl = '/v1/users/create-user-with-short-url';

        const filteredParams = {
          data: jsonEncrypt,
        };
        const queryUrl = new URLSearchParams(filteredParams).toString();
        const createUserQueryUrl = `${protocol}${host}${baseUrl}?${queryUrl}`;
        const shortUrlParams = new CreateShortUrlBodyDto({
          url: createUserQueryUrl,
        });
        return this.authTemporaryAuthorizationCodeService.createShortUrl(
          shortUrlParams,
        );
      }),
    );

    await Promise.all(
      Array.from({ length: bodyList.length }, (_k, v) => {
        const sendUrl = shortUrlList[v].url;
        return this.authTemporaryAuthorizationCodeService.sendMessageForCreateLinkUser(
          bodyList[v],
          sendUrl,
        );
      }),
    );

    return shortUrlList;
  }

  @ApiOperation({
    summary: `신규 동의 링크로 가입하기 API.`,
    description: `신규 동의 링크로 가입하기 API. ${lineBreakFromMD}
    당일 출근 승인이 true 로 되어있으면 출근에 필요한 출근 파라미터가 user 정보와 함께 내려간다.`,
  })
  @ApiCreatedResponse({
    description: `생성 성공. 생성된 유저정보와 출근 파라미터(attendanceApproved 가 true 일 경우에만. false 일 경우에는 null 로 내려간다.)`,
    type: UserWithAttendanceParamsSuccessResponse,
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
    type: () => CreateUserWithShortURLQuery,
  })
  @UseGuards(HealthStatusCheckGuard)
  @Post('/create-user-with-short-url')
  async createUserWithShortURL(
    @RequestQuery(new ValidationPipe({ validateCustomDecorators: true }))
    query: CreateUserWithShortURLQuery,
  ) {
    // 암호화된 정보 복호화
    const jsonDecrypt = decrypt(query.data);
    const jsonParse = JSON.parse(jsonDecrypt);
    jsonParse.birthDay = new Date(jsonParse.birthDay);
    const params = new CreateUserWithShortURL(jsonParse);

    return await executeQueryAndOperationWithTransaction(
      this.dataSource,
      async (queryRunner, session) => {
        const createParams = new CreateAccountDto();
        createParams.locale = params.locale;
        createParams.phone = params.phone;
        await this.usersService.createAccount(createParams, queryRunner);

        const setPasswordParams = new SetPasswordDto();
        setPasswordParams.phone = params.phone;
        setPasswordParams.password = params.password
          ? params.password
          : '123456';
        await this.usersService.setPassword(setPasswordParams, queryRunner);

        const profileInitializeParam = new ProfileInitializeDto();
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'phone' ||
            key === 'name' ||
            key === 'birthDay' ||
            key === 'gender' ||
            key === 'nationality'
          ) {
            profileInitializeParam[key] = value;
          } else return;
        });
        if (params.attendanceApproved === true) {
          profileInitializeParam.linkUser = true;
        }
        await this.profilesService.profileInitialize(
          profileInitializeParam,
          queryRunner,
        );

        const user = await queryRunner.manager.findOne(User, {
          select: UserWithProfileWithOutPasswordSelect,
          where: {
            phone: params.phone,
          },
          relations: {
            profile: true,
          },
        });

        /**
         * permission create
         * tongPlace, team 은 기본적으로 생성하고,
         * contractor, partnerCompany 는 query 에 따라 생성한다.
         */
        const [tongPlacePermission, teamPermission] = await Promise.all([
          this.permissionsService.tongPlacePermissionAndPermissionProfile(
            new CreateTongPlacePermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: params.role ? params.role : USER_TYPE.COMMON_MEMBER,
              userUUID: user.uuid,
              providerUUID: params.providerUUID,
              jobTitleUUID: params.jobTitleUUID,
              teamUUID: params.teamUUID,
              tongPlaceUUID: params.tongPlaceUUID,
            }),
            new CreateTongPlacePermissionProfileDto({
              userUUID: user.uuid,
              state: PERMISSION_STATE.ALLOWED,
              affiliation: params.affiliatedCompany,
              tongPlaceUUID: params.tongPlaceUUID,
              contractorUUID: params.contractorUUID
                ? params.contractorUUID
                : null,
              partnerCompanyUUID: params.partnerCompanyUUID
                ? params.partnerCompanyUUID
                : null,
              teamUUID: params.teamUUID,
              jobTitleUUID: params.jobTitleUUID,
            }),
            queryRunner,
          ),
          this.permissionsService.teamPermissionAndPermissionProfile(
            new CreateTeamPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: params.role ? params.role : USER_TYPE.COMMON_MEMBER,
              userUUID: user.uuid,
              providerUUID: params.providerUUID,
              jobTitleUUID: params.jobTitleUUID,
              teamUUID: params.teamUUID,
            }),
            new CreateTeamPermissionProfileDto({
              userUUID: user.uuid,
              teamUUID: params.teamUUID,
              state: PERMISSION_STATE.ALLOWED,
              jobTitleUUID: params.jobTitleUUID,
            }),
            queryRunner,
          ),
        ]);
        if (params.contractorUUID) {
          await this.permissionsService.contractorPermissionAndPermissionProfile(
            new CreateContractorPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: params.role ? params.role : USER_TYPE.COMMON_MEMBER,
              userUUID: user.uuid,
              providerUUID: params.providerUUID,
              jobTitleUUID: params.jobTitleUUID,
              teamUUID: params.teamUUID,
              contractorUUID: params.contractorUUID,
            }),
            new CreateContractorPermissionProfileDto({
              userUUID: user.uuid,
              contractorUUID: params.contractorUUID,
              state: PERMISSION_STATE.ALLOWED,
              jobTitleUUID: params.jobTitleUUID,
              teamUUID: params.teamUUID,
            }),
            queryRunner,
          );
        }
        if (params.partnerCompanyUUID) {
          await this.permissionsService.partnerCompanyPermissionAndPermissionProfile(
            new CreatePartnerCompanyPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: params.role ? params.role : USER_TYPE.COMMON_MEMBER,
              userUUID: user.uuid,
              providerUUID: params.providerUUID,
              jobTitleUUID: params.jobTitleUUID,
              teamUUID: params.teamUUID,
              partnerCompanyUUID: params.partnerCompanyUUID,
            }),
            new CreatePartnerCompanyPermissionProfileDto({
              userUUID: user.uuid,
              partnerCompanyUUID: params.partnerCompanyUUID,
              state: PERMISSION_STATE.ALLOWED,
              jobTitleUUID: params.jobTitleUUID,
              teamUUID: params.teamUUID,
            }),
            queryRunner,
          );
        }
        await this.announcementsService.createAnnouncementToTargetUserAnnouncementList(
          { ownerUUID: user.uuid },
          queryRunner,
          session,
        );

        if (params.attendanceApproved === true) {
          const attendanceParams = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: params.affiliatedCompanyType,
            affiliatedCompany: params.affiliatedCompany,
            attendanceTime: null,
            attendanceApproved: params.attendanceApproved,
            isFirstAttendance: true,
            teamUUID: params.teamUUID,
            jobTitleUUID: params.jobTitleUUID,
            tongPlaceUUID: params.tongPlaceUUID,
            contractorUUID: params.contractorUUID,
            partnerCompanyUUID: params.partnerCompanyUUID,
            isAttendanceApprovedForceTrue: true,
          });
          return { user, attendanceParams };
        } else {
          return { user, attendanceParams: null };
        }
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @ApiOperation({
    summary: `유저 deviceToken 업데이트 API.`,
    description: `유저 deviceToken 업데이트 API.`,
  })
  @ApiCreatedResponse({
    description: `업데이트 성공. 업데이트된 유저 정보`,
    type: UserWithProfileFileListSuccessResponse,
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
  @Patch('/update-device-token')
  async updateDeviceToken(@Body() body: UpdateDeviceTokenDto) {
    if (!body.phone && !body.userUUID) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} phone or userUUID is required.`,
      });
    }
    const result = await this.usersService.updateDeviceToken(body);
    return result;
  }
  @ApiOperation({
    summary: `유저 로그아웃 API(Web 클라이언트 에서)`,
    description: `유저 로그아웃 API. 만료된 토큰이어도 나머지 정상이면 처리하도록 한다.
    등록되어있는 webDeviceToken 및 참여중인 소켓의 방들에서 나오도록 처리 된다.`,
  })
  @ApiOkResponse({
    description: `로그아웃 성공 데이터.`,
    type: UserSignOutSuccessResponse,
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
  @UseGuards(HealthStatusCheckGuard)
  @Post('/sign-out/:connectPlatform')
  async signOut(@Param() params: SignOutUserParamsDto, @Req() req: Request) {
    /**
     * 1.플랫폼에 맞는 토큰 제거
     * 2. 소켓 연결 정보 제거(플랫폼 별 nsp 접속정보, room 접속정보)
     */
    const JWT_SECRET = this.configService.get('JWT_SECRET');
    const authorization: string = req.headers['authorization'];
    const decoded = verifyJWTIgnoreExpired(
      removeBearerStringFromAuthorization(authorization),
      JWT_SECRET,
    );
    const userUUID = decoded.user.uuid;
    const isDeviceTokenRemoveSuccess =
      await this.usersService.removeDeviceTokenByPlatform(
        new SignOutUserDto({
          userUUID,
          connectPlatform: params.connectPlatform,
        }),
      );
    return plainToInstance(UserSignOutSuccessResponse, {
      isDeviceTokenRemoveSuccess,
      isConnectionRemoveSuccess: true,
    });
  }
}
