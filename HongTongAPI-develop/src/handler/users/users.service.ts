import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  COGNITO_IDENTITY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  DATA_SOURCE,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  DataSource,
  Equal,
  FindManyOptions,
  FindOneOptions,
  In,
  IsNull,
  QueryRunner,
  Repository,
} from 'typeorm';
import { User } from './entities/user.entity';
import {
  comparePassword,
  encryptPassword,
  generateRandomNumberString,
} from '../../utils/PasswordUtil';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { SignInUserDto } from './dto/sign-in-user.dto';
import {
  UserCreateTokenSelect,
  UserWithoutPasswordAndWithProfileAndFileSelect,
  UserWithProfileAndFileSelect,
  UserWithProfileAndFileWhenAdminSelect,
  UserWithProfileWithOutPasswordSelect,
} from './constants/user.relation-select';
import { CreateAccountDto } from './dto/create-account.dto';
import { USER_STATE, userStateToNumber } from './enum/user-state.enum';
import {
  UserDefaultSelect,
  UserOnlyDeviceTokenForSendFCMSelect,
  UserWithoutPasswordSelect,
  UserWithoutPasswordWhenAdminSelect,
} from './constants/user.default-select';
import { SetPasswordDto } from './dto/set-password.dto';
import { TermsOfServiceAgreementDto } from './dto/terms-of-service-agreement.dto';
import {
  createJsonWebToken,
  createTemporaryJsonWebToken,
  refreshJWT,
} from '../../utils/JWTUtil';
import { AccessTokenSubjectEnum } from '../../enums/accessTokenSubjectEnum';
import {
  AccessTokenExpiresInEnum,
  TemporaryTokenExpiresInEnum,
} from '../../enums/accessTokenExpiresInEnum';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { ContractorPermissionTokenSelect } from '../contractor-permissions/constants/contractor-permission.default-select';
import { PartnerCompanyPermissionTokenSelect } from '../partner-company-permissions/constants/partner-company-permission.default-select';
import { TeamPermissionTokenSelect } from '../team-permissions/constants/team-permission.default-select';
import { TongPlacePermissionTokenSelect } from '../tong-place-permissions/constants/tong-place-permission.default-select';
import { USER_TYPE } from './enum/user-type.enum';
import { CreateTemporaryAccessTokenDto } from './dto/create-temporary-access-token.dto';
import {
  CognitoIdentityClient,
  GetOpenIdTokenForDeveloperIdentityCommand,
} from '@aws-sdk/client-cognito-identity';
import { FindUserDto } from './dto/find-user.dto';
import {
  ResetPasswordDto,
  ResetSalesManagerPasswordDto,
} from './dto/reset-password.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { AuthTemporaryAuthorizationCode } from '../auth-temporary-authorization-code/entities/auth-temporary-authorization-code.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { RemoLogger } from '../../logger/RemoLogger';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { Team } from '../teams/entities/team.entity';
import { RemoveUserDto } from './dto/remove-user.dto';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TeamAttendance } from '../team-attendances/entities/team-attendance.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { RecoverUserDto } from './dto/recover-user.dto';
import { ProfileDefaultSelect } from '../profiles/constants/profile.default-select';
import { SignUpUserDto } from './dto/sign-up-user.dto';
import { CreateSignUpUserRegisterTaskItemDto } from '../tong-place-attendances/dto/create-sign-up-user-register-task.dto';
import { RefreshAccessTokenBodyDTO } from './dto/refresh-token.dto';
import { verifyJWTAuthGuard } from '../../guard/JWTAuthGuardUtiles';
import { JwtPayload } from 'jsonwebtoken';
import { FILE_ENUM } from '../files/enum/file.enum';
import { CreateUserWithShortURL } from './dto/create-user-with-short-url.dto';
import { UpdateDeviceTokenDto } from './dto/update-device-token.dto';
import { SignOutUserDto } from './dto/sign-out-user.dto';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { ConnectPlatform } from './enum/connect-type.enum';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { criteriaType } from '../../types/type-orm/criteria-type';
import { instanceToPlain } from 'class-transformer';

@Injectable()
export class UsersService {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly logger: RemoLogger,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(PROFILES_REPOSITORY)
    private profilesRepository: Repository<Profile>,
    @Inject(CONTRACTOR_PERMISSIONS_REPOSITORY)
    private contractorPermissionsRepository: Repository<ContractorPermission>,
    @Inject(PARTNER_COMPANY_PERMISSIONS_REPOSITORY)
    private partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>,
    @Inject(TONG_PLACE_PERMISSIONS_REPOSITORY)
    private tongPlacePermissionsRepository: Repository<TongPlacePermission>,
    @Inject(TEAM_PERMISSIONS_REPOSITORY)
    private teamPermissionsRepository: Repository<TeamPermission>,
    @Inject(COGNITO_IDENTITY)
    private cognitoIdentityClient: CognitoIdentityClient,
  ) {}
  find(findManyOptions: FindManyOptions<User>, queryRunner?: QueryRunner) {
    if (queryRunner) return queryRunner.manager.find(User, findManyOptions);
    return this.usersRepository.find(findManyOptions);
  }
  findOne(findOneOptions: FindOneOptions<User>, queryRunner?: QueryRunner) {
    if (queryRunner) return queryRunner.manager.findOne(User, findOneOptions);
    return this.usersRepository.findOne(findOneOptions);
  }
  findAndCount(
    findManyOptions: FindManyOptions<User>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner)
      return queryRunner.manager.findAndCount(User, findManyOptions);
    return this.usersRepository.findAndCount(findManyOptions);
  }
  create(
    params: DeepPartial<User> | DeepPartial<User>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params))
        return queryRunner.manager.create(User, params);
      return queryRunner.manager.create(User, params);
    }
    if (Array.isArray(params)) {
      return this.usersRepository.create(params);
    }
    return this.usersRepository.create(params);
  }
  save(
    params: DeepPartial<User> | DeepPartial<User>[],
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.save(User, params);
      return queryRunner.manager.save(User, params);
    }
    if (Array.isArray(params)) return this.usersRepository.save(params);
    return this.usersRepository.save(params);
  }
  update(
    criteria: criteriaType,
    partialEntity: QueryDeepPartialEntity<User>,
    queryRunner?: QueryRunner,
  ) {
    if (queryRunner) {
      return queryRunner.manager.update(User, criteria, partialEntity);
    }
    return this.usersRepository.update(criteria, partialEntity);
  }
  softRemove(params: User | User[], queryRunner?: QueryRunner) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.softRemove(params);
      return queryRunner.manager.softRemove(params);
    }
    if (Array.isArray(params)) return this.usersRepository.softRemove(params);
    return this.usersRepository.softRemove(params);
  }
  remove(params: User | User[], queryRunner?: QueryRunner) {
    if (queryRunner) {
      if (Array.isArray(params)) return queryRunner.manager.remove(params);
      return queryRunner.manager.remove(params);
    }
    if (Array.isArray(params)) return this.usersRepository.remove(params);
    return this.usersRepository.remove(params);
  }

  delete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner) return queryRunner.manager.delete(User, criteria);
    return this.usersRepository.delete(criteria);
  }
  softDelete(criteria: criteriaType, queryRunner?: QueryRunner) {
    if (queryRunner) return queryRunner.manager.softDelete(User, criteria);
    return this.usersRepository.softDelete(criteria);
  }
  async findUser(
    params: FindUserDto,
    queryRunner?: QueryRunner,
  ): Promise<User> {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (key === 'select') return;
        if (key === 'userUUID') {
          where['uuid'] = value;
        } else {
          where[key] = value;
        }
      }
    });
    const user = await this.findOne(
      {
        select: params.select ? params.select : UserWithoutPasswordSelect,
        where,
        relations: {
          profile: true,
          fileList: true,
        },
      },
      queryRunner,
    );
    if (!user) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
      });
    }
    return user;
  }

  async findUserWithOutError(params: FindUserDto, queryRunner?: QueryRunner) {
    const where = {};
    Object.entries(params).forEach(([key, value]) => {
      if (key === 'select') return;
      where[key] = value;
    });
    const user = await this.findOne(
      {
        select: params.select ? params.select : UserWithoutPasswordSelect,
        where,
      },
      queryRunner,
    );
    return user;
  }

  async createTemporaryAccessToken(
    params: CreateTemporaryAccessTokenDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    temporaryAccessToken: string;
  }> {
    const user = await this.findOne(
      {
        select: UserCreateTokenSelect,
        where: { phone: params.phone },
        relations: {
          profile: true,
        },
      },
      queryRunner,
    );
    if (!user) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
      });
    }
    const temporaryAccessToken = createTemporaryJsonWebToken(
      {
        user,
        permission: {
          Contractor: {},
          PartnerCompany: {},
          TongPlace: {},
          Team: {},
        },
      },
      {
        subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
        expiresIn: TemporaryTokenExpiresInEnum.ACCESS_TOKEN,
      },
    );
    return { temporaryAccessToken };
  }

  /**
   * 당일 출근 유저 1일 임시 토큰
   */
  createTemporaryShortLinkToken(params: CreateUserWithShortURL) {
    const temporaryAccessToken = createJsonWebToken(
      {
        user: {
          phone: params.phone,
          locale: params.locale,
        },
      },
      {
        subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
        expiresIn: AccessTokenExpiresInEnum.ACCESS_TOKEN,
      },
    );
    return temporaryAccessToken;
  }

  async createAccount(
    params: CreateAccountDto,
    queryRunner?: QueryRunner,
  ): Promise<User> {
    const existUser = await this.findOne(
      {
        select: UserWithoutPasswordSelect,
        where: { phone: params.phone },
      },
      queryRunner,
    );

    if (existUser) {
      if (existUser.state === USER_STATE.NEED_PASSWORD_SET) {
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} set password is required.`,
        });
      } else {
        throw new ConflictException({
          message: `${CONFLICT_RESPONSE_MESSAGE} user.`,
        });
      }
    }
    const user = this.create({}, queryRunner) as User;
    Object.entries(params).forEach(([key, value]) => {
      user[key] = value;
    });
    await this.save(user, queryRunner);
    delete user.password;
    return user;
  }
  async createAdminAccount(
    params: CreateAccountDto,
    password: string,
    isSalesManager: boolean,
    queryRunner?: QueryRunner,
  ): Promise<User> {
    const existUser = await this.findOne(
      {
        select: UserWithoutPasswordWhenAdminSelect,
        where: { phone: params.phone },
      },
      queryRunner,
    );

    if (existUser)
      throw new ConflictException({
        message: `${CONFLICT_RESPONSE_MESSAGE} user. exist User is ${
          existUser.isAdmin ? USER_TYPE.ADMIN : 'Other'
        } type`,
      });
    let formattedParams: { [s: string]: unknown } | ArrayLike<unknown>;
    if (isSalesManager) {
      const plainParams = instanceToPlain(params);
      formattedParams = {
        phone: plainParams.phone,
        locale: plainParams.locale,
      };
    } else {
      formattedParams = instanceToPlain(params);
    }
    const user = this.create({}, queryRunner) as User;
    Object.entries(formattedParams).forEach(([key, value]) => {
      user[key] = value;
    });
    user.isAdmin = !isSalesManager;
    user.adminRole = isSalesManager ? USER_TYPE.SALES_MANAGER : USER_TYPE.ADMIN;
    user.password = await encryptPassword(password);
    user.state = USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED;
    await this.save(user, queryRunner);
    user.password = password;
    return user;
  }

  async setPassword(
    params: SetPasswordDto,
    queryRunner?: QueryRunner,
  ): Promise<User> {
    const findUserParams = new FindUserDto();
    findUserParams.phone = params.phone;
    const user = await this.findUser(findUserParams, queryRunner);
    const stateNumber = userStateToNumber(user.state);
    if (stateNumber !== 0) {
      throw new ConflictException({
        message: `${CONFLICT_RESPONSE_MESSAGE} already password set user.`,
      });
    }
    user.password = await encryptPassword(params.password);
    user.state = USER_STATE.ACCOUNT_INITIALIZED;
    await this.save(user, queryRunner);
    delete user.password;
    return user;
  }

  async termsOfServiceAgreement(
    params: TermsOfServiceAgreementDto,
    queryRunner?: QueryRunner,
  ): Promise<User> {
    if (
      params.service === false ||
      params.privacy === false ||
      params.location === false
    ) {
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} terms of service agreement is required all true.`,
      });
    }
    const findUserParams = new FindUserDto();
    findUserParams.phone = params.phone;
    findUserParams.select = UserWithoutPasswordSelect;
    const user = await this.findUser(findUserParams, queryRunner);
    if (user.state === USER_STATE.PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE) {
      user.state = USER_STATE.TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE;
    } else {
      user.state = USER_STATE.TERMS_OF_SERVICE_AGREEMENT;
    }
    await this.save(user, queryRunner);
    delete user.password;
    return user;
  }

  async signInUser(
    params: SignInUserDto,
    queryRunner?: QueryRunner,
  ): Promise<{
    user: User;
    accessToken: string | null;
    refreshToken: string | null;
  }> {
    const user = await this.findOne(
      {
        select: UserWithProfileAndFileSelect,
        withDeleted: true,
        where: {
          phone: params.phone,
          isAdmin: false,
          adminRole: IsNull(),
        },
        relations: {
          profile: {
            fileList: true,
          },
        },
      },
      queryRunner,
    );
    if (!user) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
      });
    }
    return this.verifyUser(params, user, queryRunner);
  }

  async signInBackOfficeAdminAccount(
    params: SignInUserDto,
    isSalesManager: boolean,
    queryRunner?: QueryRunner,
  ): Promise<{
    user: User;
    accessToken: string | null;
    refreshToken: string | null;
  }> {
    const user = await this.findOne(
      {
        select: UserWithProfileAndFileWhenAdminSelect,
        withDeleted: false,
        where: {
          phone: params.phone,
          isAdmin: !isSalesManager,
          adminRole: isSalesManager
            ? Equal(USER_TYPE.SALES_MANAGER)
            : Equal(USER_TYPE.ADMIN),
        },
      },
      queryRunner,
    );

    if (!user) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
      });
    }
    if (isSalesManager) {
      return this.verifyBackOfficeAdminAccount(params, user, queryRunner);
    }
    if (!user.isAdmin)
      throw new ForbiddenException({
        message: `${FORBIDDEN_RESPONSE_MESSAGE} Not permitted access`,
      });
    return this.verifyBackOfficeAdminAccount(params, user, queryRunner);
  }

  async verifyBackOfficeAdminAccount(
    params: SignInUserDto,
    user: User,
    queryRunner?: QueryRunner,
  ): Promise<{
    user: User;
    accessToken: string | null;
    refreshToken: string | null;
  }> {
    const isValidPassword = await comparePassword(
      params.password,
      user.password,
    );
    if (!isValidPassword) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid password.`,
      });
    }
    if (params.deviceToken) {
      user.deviceToken = params.deviceToken;
      await this.save(user, queryRunner);
    } else if (params.appleDeviceToken) {
      user.appleDeviceToken = params.appleDeviceToken;
      await this.save(user, queryRunner);
    } else if (params.webDeviceToken) {
      user.webDeviceToken = params.webDeviceToken;
      await this.save(user, queryRunner);
    }
    delete user.password;
    const accessToken = createJsonWebToken(
      { user },
      {
        subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
        expiresIn: AccessTokenExpiresInEnum.ACCESS_TOKEN,
      },
    );
    const refreshToken = createJsonWebToken(
      { user },
      {
        subject: AccessTokenSubjectEnum.REFRESH_TOKEN,
        expiresIn: AccessTokenExpiresInEnum.REFRESH_TOKEN,
      },
    );
    return { user, accessToken, refreshToken };
  }

  async verifyUser(
    params: SignInUserDto,
    user: User,
    queryRunner?: QueryRunner,
  ): Promise<{
    user: User;
    accessToken: string | null;
    refreshToken: string | null;
  }> {
    // recover가 필요한 유저일 때
    if (
      (user && user.deletedAt !== null) ||
      (user && user.state !== USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED)
    ) {
      delete user.password;
      return { user, accessToken: null, refreshToken: null };
    }

    const isValidPassword = await comparePassword(
      params.password,
      user.password,
    );
    if (!isValidPassword) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid password.`,
      });
    }
    if (params.deviceToken) {
      user.deviceToken = params.deviceToken;
      await this.save(user, queryRunner);
    } else if (params.appleDeviceToken) {
      user.appleDeviceToken = params.appleDeviceToken;
      await this.save(user, queryRunner);
    } else if (params.webDeviceToken) {
      user.webDeviceToken = params.webDeviceToken;
      await this.save(user, queryRunner);
    }
    delete user.password;
    // 기본 프로필은 기초안전보건교육증과 기타파일만 나올 수 있게
    if (user.profile.fileList.length !== 0) {
      user.profile.fileList = user.profile.fileList.filter(
        (item) =>
          item.type ===
            FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE ||
          item.type === FILE_ENUM.OTHER_FILE,
      );
    }
    const { accessToken, refreshToken } = await this.createUserToken(
      user.uuid,
      queryRunner,
    );
    return { user, accessToken, refreshToken };
  }

  async userTokenPayload(
    userUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<Record<string, Record<string, Array<USER_TYPE>>>> {
    let contractorPermission;
    let partnerCompanyPermission;
    let teamPermission;
    let tongPlacePermission;
    const tokenPayload: Record<string, Record<string, Array<USER_TYPE>>> = {};
    if (queryRunner) {
      [
        contractorPermission,
        partnerCompanyPermission,
        teamPermission,
        tongPlacePermission,
      ] = await Promise.all([
        queryRunner.manager.find<ContractorPermission>(ContractorPermission, {
          select: ContractorPermissionTokenSelect,
          where: {
            user: Equal(userUUID),
            state: PERMISSION_STATE.ALLOWED,
          },
        }),
        queryRunner.manager.find<PartnerCompanyPermission>(
          PartnerCompanyPermission,
          {
            select: PartnerCompanyPermissionTokenSelect,
            where: {
              user: Equal(userUUID),
              state: PERMISSION_STATE.ALLOWED,
            },
          },
        ),
        queryRunner.manager.find<TeamPermission>(TeamPermission, {
          select: TeamPermissionTokenSelect,
          where: {
            user: Equal(userUUID),
            state: PERMISSION_STATE.ALLOWED,
          },
        }),
        queryRunner.manager.find<TongPlacePermission>(TongPlacePermission, {
          select: TongPlacePermissionTokenSelect,
          where: {
            user: Equal(userUUID),
            state: PERMISSION_STATE.ALLOWED,
          },
        }),
      ]);
    } else {
      [
        contractorPermission,
        partnerCompanyPermission,
        teamPermission,
        tongPlacePermission,
      ] = await Promise.all([
        this.contractorPermissionsRepository.find({
          select: ContractorPermissionTokenSelect,
          where: {
            user: Equal(userUUID),
            state: PERMISSION_STATE.ALLOWED,
          },
        }),
        this.partnerCompanyPermissionsRepository.find({
          select: PartnerCompanyPermissionTokenSelect,
          where: {
            user: Equal(userUUID),
            state: PERMISSION_STATE.ALLOWED,
          },
        }),
        this.teamPermissionsRepository.find({
          select: TeamPermissionTokenSelect,
          where: {
            user: Equal(userUUID),
            state: PERMISSION_STATE.ALLOWED,
          },
        }),
        this.tongPlacePermissionsRepository.find({
          select: TongPlacePermissionTokenSelect,
          where: {
            user: Equal(userUUID),
            state: PERMISSION_STATE.ALLOWED,
          },
        }),
      ]);
    }
    if (contractorPermission.length !== 0) {
      tokenPayload['Contractor'] = {};
      contractorPermission.forEach((item) => {
        const label = item.contractor.toString();
        if (!tokenPayload['Contractor'][label]) {
          tokenPayload['Contractor'][label] = [item.role];
        } else {
          tokenPayload['Contractor'][label].push(item.role);
        }
      });
    }
    if (partnerCompanyPermission.length !== 0) {
      tokenPayload['PartnerCompany'] = {};
      partnerCompanyPermission.forEach((item) => {
        const label = item.partnerCompany.toString();
        if (!tokenPayload['PartnerCompany'][label]) {
          tokenPayload['PartnerCompany'][label] = [item.role];
        } else {
          tokenPayload['PartnerCompany'][label].push(item.role);
        }
      });
    }
    if (teamPermission.length !== 0) {
      tokenPayload['Team'] = {};
      teamPermission.forEach((item) => {
        const label = item.team.toString();
        if (!tokenPayload['Team'][label]) {
          tokenPayload['Team'][label] = [item.role];
        } else {
          tokenPayload['Team'][label].push(item.role);
        }
      });
    }
    if (tongPlacePermission.length !== 0) {
      tokenPayload['TongPlace'] = {};
      tongPlacePermission.forEach((item) => {
        const label = item.tongPlace.toString();
        if (!tokenPayload['TongPlace'][label]) {
          tokenPayload['TongPlace'][label] = [item.role];
        } else {
          tokenPayload['TongPlace'][label].push(item.role);
        }
      });
    }
    return tokenPayload;
  }

  async createUserToken(
    userUUID: string,
    queryRunner?: QueryRunner,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const permission = await this.userTokenPayload(userUUID, queryRunner);
    const user = await this.findOne(
      {
        select: UserCreateTokenSelect,
        where: { uuid: userUUID },
        relations: {
          profile: true,
        },
      },
      queryRunner,
    );

    if (!user) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
      });
    }
    const accessToken = createJsonWebToken(
      { user, permission },
      {
        subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
        expiresIn: AccessTokenExpiresInEnum.ACCESS_TOKEN,
      },
    );
    const refreshToken = createJsonWebToken(
      { user, permission },
      {
        subject: AccessTokenSubjectEnum.REFRESH_TOKEN,
        expiresIn: AccessTokenExpiresInEnum.REFRESH_TOKEN,
      },
    );
    return { accessToken, refreshToken };
  }

  async getOpenIdTokenForDeveloperIdentityCommand(
    command: GetOpenIdTokenForDeveloperIdentityCommand,
  ) {
    try {
      const { IdentityId, Token } = await this.cognitoIdentityClient.send(
        command,
      );
      return { IdentityId, Token };
    } catch (e) {
      throw new InternalServerErrorException({
        message: e.message,
      });
    }
  }

  async resetPassword(params: ResetPasswordDto, queryRunner?: QueryRunner) {
    const findUserParams = new FindUserDto();
    findUserParams.phone = params.phone;
    findUserParams.select = UserDefaultSelect;
    const user = await this.findUser(findUserParams, queryRunner);
    user.password = await encryptPassword(params.password);
    await this.save(user, queryRunner);
    delete user.password;
    return user;
  }

  async resetSalesManagerPassword(
    userUUID: string,
    params: ResetSalesManagerPasswordDto,
    queryRunner?: QueryRunner,
  ) {
    const findOneUserOptions: FindOneOptions<User> = {
      where: {
        uuid: Equal(userUUID),
        adminRole: Equal(USER_TYPE.SALES_MANAGER),
      },
    };
    const copiedPlainParams = instanceToPlain(params);
    const user = await this.findOne(findOneUserOptions, queryRunner);
    if (!user)
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid sales manager uuid`,
      });
    user.password = await encryptPassword(copiedPlainParams.password);
    await this.save(user, queryRunner);
    delete user.password;
    return user;
  }

  async removeUser(params: RemoveUserDto, queryRunner?: QueryRunner) {
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const [
          user,
          profile,
          authCode,
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          teamPermission,
          contractorPermissionProfile,
          partnerCompanyPermissionProfile,
          tongPlacePermissionProfile,
          teamPermissionProfile,
          contractorAttendance,
          partnerCompanyAttendance,
          tongPlaceAttendance,
          teamAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendanceInfo,
          tongPlaceAttendanceInfo,
        ] = await Promise.all([
          queryRunner.manager.findOne<User>(User, {
            where: { uuid: params.userUUID },
          }),
          queryRunner.manager.findOne<Profile>(Profile, {
            where: { owner: { uuid: params.userUUID } },
          }),
          queryRunner.manager.find<AuthTemporaryAuthorizationCode>(
            AuthTemporaryAuthorizationCode,
            {
              where: { phone: params.phone },
            },
          ),
          queryRunner.manager.find<ContractorPermission>(ContractorPermission, {
            where: { user: Equal(params.userUUID) },
            relations: {
              contractor: true,
            },
          }),
          queryRunner.manager.find<PartnerCompanyPermission>(
            PartnerCompanyPermission,
            {
              where: { user: Equal(params.userUUID) },
              relations: {
                partnerCompany: true,
              },
            },
          ),
          queryRunner.manager.find<TongPlacePermission>(TongPlacePermission, {
            where: { user: Equal(params.userUUID) },
            relations: {
              tongPlace: true,
            },
          }),
          queryRunner.manager.find<TeamPermission>(TeamPermission, {
            where: { user: Equal(params.userUUID) },
            relations: {
              team: true,
            },
          }),
          queryRunner.manager.find<ContractorPermissionProfile>(
            ContractorPermissionProfile,
            {
              where: { user: Equal(params.userUUID) },
            },
          ),
          queryRunner.manager.find<PartnerCompanyPermissionProfile>(
            PartnerCompanyPermissionProfile,
            {
              where: { user: Equal(params.userUUID) },
            },
          ),
          queryRunner.manager.find<TongPlacePermissionProfile>(
            TongPlacePermissionProfile,
            {
              where: { user: Equal(params.userUUID) },
            },
          ),
          queryRunner.manager.find<TeamPermissionProfile>(
            TeamPermissionProfile,
            {
              where: { user: Equal(params.userUUID) },
            },
          ),
          queryRunner.manager.find<ContractorAttendance>(ContractorAttendance, {
            where: { user: Equal(params.userUUID) },
          }),
          queryRunner.manager.find<PartnerCompanyAttendance>(
            PartnerCompanyAttendance,
            {
              where: { user: Equal(params.userUUID) },
            },
          ),
          queryRunner.manager.find<TongPlaceAttendance>(TongPlaceAttendance, {
            where: { user: Equal(params.userUUID) },
          }),
          queryRunner.manager.find<TeamAttendance>(TeamAttendance, {
            where: { user: Equal(params.userUUID) },
          }),
          queryRunner.manager.find<ContractorAttendanceInfo>(
            ContractorAttendanceInfo,
            {
              where: { userUUID: Equal(params.userUUID) },
            },
          ),
          queryRunner.manager.find<PartnerCompanyAttendanceInfo>(
            PartnerCompanyAttendanceInfo,
            {
              where: { userUUID: Equal(params.userUUID) },
            },
          ),
          queryRunner.manager.find<TongPlaceAttendanceInfo>(
            TongPlaceAttendanceInfo,
            {
              where: { userUUID: Equal(params.userUUID) },
            },
          ),
        ]);

        const permissions = [
          ...contractorPermission,
          ...partnerCompanyPermission,
          ...tongPlacePermission,
          ...teamPermission,
        ];
        const ownerPermission = permissions.filter(
          (item) => item.role === USER_TYPE.OWNER,
        );
        if (ownerPermission.length !== 0) {
          const errorText = ownerPermission.map((item) => {
            if (item instanceof ContractorPermission) {
              return `contractor: ${(item.contractor as Contractor).name}`;
            } else if (item instanceof PartnerCompanyPermission) {
              return `partnerCompany: ${
                (item.partnerCompany as PartnerCompany).name
              }`;
            } else if (item instanceof TongPlacePermission) {
              return `tongPlace: ${(item.tongPlace as TongPlace).name}`;
            } else if (item instanceof TeamPermission) {
              return `team: ${(item.team as Team).name}`;
            }
          });

          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${errorText} permission is owner.`,
          });
        }

        user.state = USER_STATE.REMOVED;
        const stateUpdateUser = await queryRunner.manager.save(User, user);

        /**
         * softRemove: user, profile, resource permission profile, attendance, attendance info
         * hardRemove: permission
         */
        await Promise.all([
          queryRunner.manager.softRemove(User, stateUpdateUser),
          queryRunner.manager.softRemove(Profile, profile),
          queryRunner.manager.remove(AuthTemporaryAuthorizationCode, authCode),
          queryRunner.manager.remove(
            ContractorPermission,
            contractorPermission,
          ),
          queryRunner.manager.remove(
            PartnerCompanyPermission,
            partnerCompanyPermission,
          ),
          queryRunner.manager.remove(TongPlacePermission, tongPlacePermission),
          queryRunner.manager.remove(TeamPermission, teamPermission),
          ...Array.from(
            { length: contractorPermissionProfile.length },
            (k, v) => {
              const uuid = contractorPermissionProfile[v].uuid;
              return queryRunner.manager.softDelete(
                ContractorPermissionProfile,
                { uuid },
              );
            },
          ),
          ...Array.from(
            { length: partnerCompanyPermissionProfile.length },
            (k, v) => {
              const uuid = partnerCompanyPermissionProfile[v].uuid;
              return queryRunner.manager.softDelete(
                PartnerCompanyPermissionProfile,
                { uuid },
              );
            },
          ),
          ...Array.from(
            { length: tongPlacePermissionProfile.length },
            (k, v) => {
              const uuid = tongPlacePermissionProfile[v].uuid;
              return queryRunner.manager.softDelete(
                TongPlacePermissionProfile,
                { uuid },
              );
            },
          ),
          ...Array.from({ length: teamPermissionProfile.length }, (k, v) => {
            const uuid = teamPermissionProfile[v].uuid;
            return queryRunner.manager.softDelete(TeamPermissionProfile, {
              uuid,
            });
          }),
          ...Array.from({ length: contractorAttendance.length }, (k, v) => {
            const uuid = contractorAttendance[v].uuid;
            return queryRunner.manager.softDelete(ContractorAttendance, {
              uuid,
            });
          }),
          ...Array.from({ length: partnerCompanyAttendance.length }, (k, v) => {
            const uuid = partnerCompanyAttendance[v].uuid;
            return queryRunner.manager.softDelete(PartnerCompanyAttendance, {
              uuid,
            });
          }),
          ...Array.from({ length: tongPlaceAttendance.length }, (k, v) => {
            const uuid = tongPlaceAttendance[v].uuid;
            return queryRunner.manager.softDelete(TongPlaceAttendance, {
              uuid,
            });
          }),
          ...Array.from({ length: teamAttendance.length }, (k, v) => {
            const uuid = teamAttendance[v].uuid;
            return queryRunner.manager.softDelete(TeamAttendance, {
              uuid,
            });
          }),
          queryRunner.manager.softRemove(
            ContractorAttendanceInfo,
            contractorAttendanceInfo,
          ),
          queryRunner.manager.softRemove(
            PartnerCompanyAttendanceInfo,
            partnerCompanyAttendanceInfo,
          ),
          queryRunner.manager.softRemove(
            TongPlaceAttendanceInfo,
            tongPlaceAttendanceInfo,
          ),
        ]);
        delete stateUpdateUser.password;
        return stateUpdateUser;
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  /**
   * signIn 한 유저만 탈퇴할 수 있음 (decodedToken의 유저 정보를 통해 탈퇴를 진행하므로)
   * signIn은 SIGNATURE_INITIALIZED_AND_COMPLETED 된 유저만 할 수 있으므로 (이전 단계들은 signIn을 하지 않고 유저 정보만 내려보냄)
   * 복구할 때 state는 SIGNATURE_INITIALIZED_AND_COMPLETED로 하면 된다.
   */
  async recoverUser(params: RecoverUserDto, queryRunner?: QueryRunner) {
    const findUserOption: FindOneOptions<User> = {
      withDeleted: true,
      select: UserDefaultSelect,
      where: { phone: params.phone },
    };
    const afterRecoverUserFindOption: FindOneOptions<User> = {
      select: UserWithProfileWithOutPasswordSelect,
      where: { phone: params.phone },
      relations: {
        profile: true,
      },
    };
    const user = await this.findOne(findUserOption, queryRunner);
    if (!user) {
      throw new NotFoundException({
        message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
      });
    }
    if (queryRunner) {
      const profile = await queryRunner.manager.findOne<Profile>(Profile, {
        withDeleted: true,
        select: ProfileDefaultSelect,
        where: { owner: { uuid: user.uuid } },
      });
      await queryRunner.manager.recover(User, user);
      user.state = USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED;
      await queryRunner.manager.save(User, user);
      if (profile) {
        await queryRunner.manager.recover(Profile, profile);
      }
    } else {
      const profile = await this.profilesRepository.findOne({
        withDeleted: true,
        select: ProfileDefaultSelect,
        where: { owner: { uuid: user.uuid } },
      });
      await this.usersRepository.recover(user);
      user.state = USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED;
      await this.usersRepository.save(user);
      if (profile) {
        await this.profilesRepository.recover(profile);
      }
    }
    const afterRecoverUser = await this.findOne(
      afterRecoverUserFindOption,
      queryRunner,
    );
    return afterRecoverUser;
  }

  async refreshAccessToken(params: RefreshAccessTokenBodyDTO) {
    const decodedRefreshToken: JwtPayload = (await verifyJWTAuthGuard(
      params.refreshToken,
      AccessTokenSubjectEnum.REFRESH_TOKEN,
      this.logger,
    )) as JwtPayload;
    try {
      const { newAccessToken } = await refreshJWT(
        params.accessToken,
        decodedRefreshToken,
      );
      return { accessToken: newAccessToken };
    } catch (e) {
      throw new BadRequestException({ message: e.name });
    }
  }

  async findOneUserForRegisterNewUser(
    paramsDto: SignUpUserDto,
    queryRunner?: QueryRunner,
  ) {
    return await this.findOne(
      {
        select: UserWithProfileWithOutPasswordSelect,
        where: {
          phone: paramsDto.phone,
        },
        relations: {
          profile: true,
        },
      },
      queryRunner,
    );
  }

  // async registerNewUser(paramsDto: SignUpUserDto, queryRunner: QueryRunner) {
  //   const findUserParams = new FindUserDto();
  //   findUserParams.phone = paramsDto.phone;
  //   findUserParams.select = UserWithoutPasswordSelect;
  //   const createParams = new CreateAccountDto();
  //   createParams.locale = paramsDto.locale;
  //   createParams.phone = paramsDto.phone;
  //   const profileInitializeParam = new ProfileInitializeDto();
  //   Object.entries(paramsDto).forEach(([key, value]) => {
  //     if (
  //       key === 'locale' ||
  //       key === 'password' ||
  //       key === 'approveState' ||
  //       key === 'service' ||
  //       key === 'privacy' ||
  //       key === 'location'
  //     )
  //       return;
  //     profileInitializeParam[key] = value;
  //   });
  //   const existUser = await queryRunner.manager.findOne(User, {
  //     where: { phone: findUserParams.phone },
  //     withDeleted: true,
  //   });
  //   if (existUser && existUser.state === USER_STATE.NEED_PASSWORD_SET) {
  //     throw new ForbiddenException({
  //       message: `${FORBIDDEN_RESPONSE_MESSAGE} set password is required.`,
  //     });
  //   } else if (existUser && existUser.deletedAt) {
  //     throw new ForbiddenException({
  //       message: `${CONFLICT_RESPONSE_MESSAGE} can't register already deleted user.`,
  //     });
  //   } else if (existUser) {
  //     throw new ConflictException({
  //       message: `${CONFLICT_RESPONSE_MESSAGE} user.`,
  //     });
  //   }
  //   const newUser = queryRunner.manager.create<User>(User);
  //   Object.entries(paramsDto).forEach(([key, value]) => {
  //     newUser[key] = value;
  //   });
  //   newUser.password = await encryptPassword(paramsDto.password);
  //   newUser.state = USER_STATE.REGISTER_INITIALIZED_NOW_ATTENDANCE;
  //   await queryRunner.manager.save(User, newUser);
  //   const profile = queryRunner.manager.create<Profile>(Profile);
  //   Object.entries(profileInitializeParam).forEach(([key, value]) => {
  //     profile[key] = value;
  //   });
  //   profile.owner = newUser;
  //   await queryRunner.manager.save(Profile, profile);
  //   newUser.profile = profile;
  //   await queryRunner.manager.save(User, newUser);
  //   const user = await this.findOneUserForRegisterNewUser(
  //     paramsDto,
  //     queryRunner,
  //   );
  //   return user;
  // }

  generateRegisterSignUpDto(
    paramsDto: CreateSignUpUserRegisterTaskItemDto,
  ): SignUpUserDto {
    const signUpUserDto = new SignUpUserDto();
    signUpUserDto.name = paramsDto.name;
    signUpUserDto.phone = paramsDto.phone;
    signUpUserDto.gender = paramsDto.gender;
    signUpUserDto.locale = paramsDto.locale;
    signUpUserDto.nationality = paramsDto.nationality;
    signUpUserDto.password = generateRandomNumberString(6);
    signUpUserDto.service = true;
    signUpUserDto.privacy = true;
    signUpUserDto.location = true;
    return signUpUserDto;
  }
  generateRegisterSignUpDtoList(
    paramsDto: Array<CreateSignUpUserRegisterTaskItemDto>,
  ): Array<SignUpUserDto> {
    return paramsDto.map((param) => {
      const signUpUserDto = new SignUpUserDto();
      signUpUserDto.name = param.name;
      signUpUserDto.phone = param.phone;
      signUpUserDto.gender = param.gender;
      signUpUserDto.locale = param.locale;
      signUpUserDto.nationality = param.nationality;
      signUpUserDto.password = generateRandomNumberString(6);
      signUpUserDto.service = true;
      signUpUserDto.privacy = true;
      signUpUserDto.location = true;
      return signUpUserDto;
    });
  }

  async updateDeviceToken(
    params: UpdateDeviceTokenDto,
    queryRunner?: QueryRunner,
  ) {
    const findUser = new FindUserDto();
    findUser.userUUID = params.userUUID ? params.userUUID : null;
    findUser.phone = params.phone ? params.phone : null;
    findUser.select = UserWithoutPasswordAndWithProfileAndFileSelect;
    const user = await this.findUser(findUser, queryRunner);
    if (params.deviceToken) user.deviceToken = params.deviceToken;
    else if (params.appleDeviceToken)
      user.appleDeviceToken = params.appleDeviceToken;
    else if (params.webDeviceToken) user.webDeviceToken = params.webDeviceToken;
    await this.save(user, queryRunner);
    delete user.password;
    return user;
  }

  async findUserTokenListForSendFCMByUserUUIDList(
    userUUIDList: Array<string>,
    queryRunner?: QueryRunner,
  ) {
    const findManyOptions: FindManyOptions<User> = {
      select: UserOnlyDeviceTokenForSendFCMSelect,
      where: {
        uuid: In(userUUIDList),
      },
    };
    return await this.find(findManyOptions, queryRunner);
  }
  async findUserTokenForSendFCMByUserUUID(
    userUUID: string,
    queryRunner?: QueryRunner,
  ) {
    const findOneOptions: FindOneOptions<User> = {
      select: UserOnlyDeviceTokenForSendFCMSelect,
      where: {
        uuid: userUUID,
      },
    };
    return await this.findOne(findOneOptions, queryRunner);
  }

  async removeDeviceTokenByPlatform(
    params: SignOutUserDto,
    queryRunner?: QueryRunner,
  ) {
    const { userUUID, connectPlatform } = params;
    const criteria = { uuid: userUUID };
    const operation: QueryDeepPartialEntity<User> =
      this.getRemoveDeviceTokenOperation(connectPlatform);
    const { affected } = await this.update(criteria, operation, queryRunner);
    return !!affected;
  }
  private getRemoveDeviceTokenOperation(
    connectPlatform: ConnectPlatform,
  ): QueryDeepPartialEntity<User> {
    switch (connectPlatform) {
      case 'android':
        return { deviceToken: null };
      case 'ios':
        return { appleDeviceToken: null };
      case 'web':
        return { webDeviceToken: null };
      default:
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid connectPlatform`,
        });
    }
  }
}
