import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import {
  AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY,
  CONSENT_LINKS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { User } from './entities/user.entity';
import {
  BadRequestException,
  ConflictException,
  ExecutionContext,
  ForbiddenException,
  HttpStatus,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { UsersModule } from './users.module';
import { HttpService } from '@nestjs/axios';
import { Profile } from '../profiles/entities/profile.entity';
import { CreateAccountDto } from './dto/create-account.dto';
import { USER_STATE } from './enum/user-state.enum';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { SetPasswordDto } from './dto/set-password.dto';
import { ProfileInitializeDto } from '../profiles/dto/profile-initialize.dto';
import { ProfilesService } from '../profiles/profiles.service';
import { TermsOfServiceAgreementDto } from './dto/terms-of-service-agreement.dto';
import { SignUpUserDto } from './dto/sign-up-user.dto';
import {
  GENDER_ENUM,
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { SignInUserDto } from './dto/sign-in-user.dto';
import { decodeJWT, verifyJWT } from '../../utils/JWTUtil';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { SignatureInitializeDto } from '../profiles/dto/signature-initialize.dto';
import { CreateTemporaryAccessTokenDto } from './dto/create-temporary-access-token.dto';
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { comparePassword } from '../../utils/PasswordUtil';
import { ContractorsService } from '../contractors/contractors.service';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreateContractorPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from './enum/user-type.enum';
import { PermissionsService } from '../permissions/permissions.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { delay, Queue } from 'bullmq';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorsController } from '../contractors/contractors.controller';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JobTitlesController } from '../job-titles/job-titles.controller';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import {
  AttendanceProcessor,
  SystemLeaveJobProcessState,
} from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamsController } from '../teams/teams.controller';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlaceAttendanceCountsProviders } from '../../group-providers/tong-place-attendance-counts.providers';
import { tongPlaceAttendanceInfosProviders } from '../../group-providers/tong-place-attendance-infos.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import {
  ATTENDANCE_PROCESSOR,
  BULL_ATTENDANCE_QUEUE,
  BULL_FCM_QUEUE,
  BULL_INITIALIZATION_QUEUE,
  BULL_QUEUE,
  BULL_TONG_PLACE_STATE_QUEUE,
  BULL_USER_REMOVE_QUEUE,
  FCM_PROCESSOR,
  INITIALIZATION_PROCESSOR,
  PAYMENT_PROCESSOR,
  TONG_PLACE_STATE_PROCESSOR,
  USER_REMOVE_PROCESSOR,
} from '../../constants/QueueNameConstants';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { addDays } from 'date-fns';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import { UpdateTongPlaceAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import {
  FindContractorDto,
  FindOwnerParticipatedTongPlacePermissionListParamDto as FindOwnerParticipatedTongPlacePermissionListParamDtoContractor,
} from '../contractors/dto/find-contractor.dto';
import {
  CreateJobTitleDto,
  JobTitleCreator,
} from '../job-titles/dto/create-job-title.dto';
import {
  JOB_TITLE_CATEGORY,
  JOB_TITLE_CREATOR,
} from '../job-titles/enum/job-title-category.enum';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { CreatePartnerCompanyTeamBodyDto } from '../partner-company-teams/dto/create-partner-company-team.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import {
  FindOneTongPlacePermissionParamDto,
  FindResourcePermissionsQueryDto,
  FindTongPlaceDto,
  SearchResourcePermissionsWithKeywordQueryDto,
} from '../tong-places/dto/find-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { AuthTemporaryAuthorizationCode } from '../auth-temporary-authorization-code/entities/auth-temporary-authorization-code.entity';
import { authTemporaryAuthorizationCodesProviders } from '../../group-providers/auth-temporary-authorization-code.providers';
import {
  FindOwnerParticipatedTongPlacePermissionListParamDto as FindOwnerParticipatedTongPlacePermissionListParamDtoPartnerCompany,
  FindPartnerCompanyDto,
} from '../partner-companies/dto/find-partner-company.dto';
import { GetAttendanceDefaultQueryDto } from '../attendances/dto/getAttendanceByKeywordQuery.dto';
import { ContractorAttendancesController } from '../contractor-attendances/contractor-attendances.controller';
import { PartnerCompanyAttendancesController } from '../partner-company-attendances/partner-company-attendances.controller';
import { ContractorAttendanceInfosController } from '../contractor-attendance-infos/contractor-attendance-infos.controller';
import { PartnerCompanyAttendanceInfosController } from '../partner-company-attendance-infos/partner-company-attendance-infos.controller';
import { TongPlaceAttendanceInfosController } from '../tong-place-attendance-infos/tong-place-attendance-infos.controller';
import { GetAttendanceInfoDefaultQueryDto } from '../attendances/dto/getAttendanceInfoByKeywordQuery.dto';
import { RecoverUserDto } from './dto/recover-user.dto';
import { RefreshAccessTokenBodyDTO } from './dto/refresh-token.dto';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TeamsService } from '../teams/teams.service';
import {
  CreateContractorPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { AddContractorToTongPlaceDto } from '../tong-places/dto/add-contractor-to-tong-place.dto';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import {
  CreateUserWithShortURL,
  CreateUserWithShortURLQuery,
} from './dto/create-user-with-short-url.dto';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { AxiosResponse } from 'axios';
import { AuthTemporaryAuthorizationCodeService } from '../auth-temporary-authorization-code/auth-temporary-authorization-code.service';
import { CreateShortLinkUserErrorStateEnum } from './constants/user.errors-state';
import { encrypt } from '../../utils/EncryptDecryptUtils';
import { UpdateDeviceTokenDto } from './dto/update-device-token.dto';
import { app } from 'firebase-admin';
import { ConsentLink } from '../consent-links/entities/consent-link.entity';
import { ConsentLinksService } from '../consent-links/consent-links.service';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let httpService: HttpService;
  let authTemporaryAuthorizationCodeService: AuthTemporaryAuthorizationCodeService;
  let contractorsController: ContractorsController;
  let contractorAttendancesController: ContractorAttendancesController;
  let contractorAttendanceInfosController: ContractorAttendanceInfosController;
  let partnerCompaniesController: PartnerCompaniesController;
  let partnerCompanyAttendancesController: PartnerCompanyAttendancesController;
  let partnerCompanyAttendanceInfosController: PartnerCompanyAttendanceInfosController;
  let tongPlacesController: TongPlacesController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let tongPlaceAttendanceInfosController: TongPlaceAttendanceInfosController;
  let teamsController: TeamsController;
  let jobTitlesController: JobTitlesController;

  let profilesService: ProfilesService;
  let redisService: RedisService;
  let redis: Redis;
  let multerService: MulterService;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let initializationProcessor: InitializationProcessor;
  let userRemoveProcessor: UserRemoveProcessor;
  let fcmProcessor: FCMProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
  let fcmQueue: Queue;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let permissionsService: PermissionsService;
  let consentLinksService: ConsentLinksService;

  let consentLinksRepository: Repository<ConsentLink>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let authCodesRepository: Repository<AuthTemporaryAuthorizationCode>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceCountsRepository: Repository<PartnerCompanyAttendanceCount>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let teamsRepository: Repository<Team>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        UsersController,
        ContractorsController,
        ContractorAttendancesController,
        ContractorAttendanceInfosController,
        PartnerCompaniesController,
        PartnerCompanyAttendancesController,
        PartnerCompanyAttendanceInfosController,
        TongPlacesController,
        TongPlaceAttendancesController,
        TongPlaceAttendanceInfosController,
        TeamsController,
        JobTitlesController,
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...authTemporaryAuthorizationCodesProviders,
        ...tongPlacesProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlaceAttendanceCountsProviders,
        ...tongPlaceAttendanceInfosProviders,
        ...tongPlaceJobTitlesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...contractorsProviders,
        ...contractorAttendancesProviders,
        ...contractorAttendanceCountsProviders,
        ...contractorJobTitlesProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...partnerCompaniesProviders,
        ...partnerCompanyAttendancesProviders,
        ...partnerCompanyAttendanceCountsProviders,
        ...partnerCompanyAttendanceInfosProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...teamsProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
        ...jobTitlesProviders,
        ...partnerCompanyJoinToTongPlacesProviders,
        ...attendancesProviders,
        ...attendanceCountsProviders,
        ...permissionsProviders,
      ],
      imports: [
        DatabaseModule,
        MongodbModule.forRootAsync(
          [join(__dirname, '**', '*.schema{.ts,.js}')],
          {
            autoIndex: true,
            autoCreate: true,
            authSource: 'admin',
            connectTimeoutMS: 1000 * 10,
            socketTimeoutMS: 1000 * 10,
            minPoolSize: 10,
            maxPoolSize: 20,
          },
        ),
        MongoProvidersModule,
        RemoLoggerModule.register(new Logger(UsersModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    httpService = module.get<HttpService>(HttpService);
    authTemporaryAuthorizationCodeService =
      module.get<AuthTemporaryAuthorizationCodeService>(
        AuthTemporaryAuthorizationCodeService,
      );
    contractorsController = module.get<ContractorsController>(
      ContractorsController,
    );
    contractorAttendancesController =
      module.get<ContractorAttendancesController>(
        ContractorAttendancesController,
      );
    contractorAttendanceInfosController =
      module.get<ContractorAttendanceInfosController>(
        ContractorAttendanceInfosController,
      );
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    partnerCompanyAttendancesController =
      module.get<PartnerCompanyAttendancesController>(
        PartnerCompanyAttendancesController,
      );
    partnerCompanyAttendanceInfosController =
      module.get<PartnerCompanyAttendanceInfosController>(
        PartnerCompanyAttendanceInfosController,
      );
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    tongPlaceAttendanceInfosController =
      module.get<TongPlaceAttendanceInfosController>(
        TongPlaceAttendanceInfosController,
      );
    teamsController = module.get<TeamsController>(TeamsController);
    jobTitlesController = module.get<JobTitlesController>(JobTitlesController);

    profilesService = module.get<ProfilesService>(ProfilesService);
    redisService = module.get<RedisService>(RedisService);
    redis = module.get<Redis>(REDIS);
    multerService = module.get<MulterService>(MulterService);
    fcmApp = module.get<App>(FCM);
    paymentProcessor = module.get<PaymentProcessor>(PAYMENT_PROCESSOR);
    attendanceProcessor = module.get<AttendanceProcessor>(ATTENDANCE_PROCESSOR);
    tongPlaceStateProcessor = module.get<TongPlaceStateProcessor>(
      TONG_PLACE_STATE_PROCESSOR,
    );
    initializationProcessor = module.get<InitializationProcessor>(
      INITIALIZATION_PROCESSOR,
    );
    userRemoveProcessor = module.get<UserRemoveProcessor>(
      USER_REMOVE_PROCESSOR,
    );
    fcmProcessor = module.get<FCMProcessor>(FCM_PROCESSOR);
    initializationQueue = module.get(BULL_INITIALIZATION_QUEUE);
    userRemoveQueue = module.get(BULL_USER_REMOVE_QUEUE);
    paymentQueue = module.get<Queue>(BULL_QUEUE);
    attendanceQueue = module.get<Queue>(BULL_ATTENDANCE_QUEUE);
    tongPlaceStateQueue = module.get<Queue>(BULL_TONG_PLACE_STATE_QUEUE);
    fcmQueue = module.get<Queue>(BULL_FCM_QUEUE);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    consentLinksService = module.get<ConsentLinksService>(ConsentLinksService);

    consentLinksRepository = module.get<Repository<ConsentLink>>(
      CONSENT_LINKS_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    authCodesRepository = module.get<
      Repository<AuthTemporaryAuthorizationCode>
    >(AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    tongPlaceAttendanceCountsRepository = module.get<
      Repository<TongPlaceAttendanceCount>
    >(TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    contractorAttendanceCountsRepository = module.get<
      Repository<ContractorAttendanceCount>
    >(CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY);
    contractorAttendanceInfosRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyAttendancesRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    partnerCompanyAttendanceCountsRepository = module.get<
      Repository<PartnerCompanyAttendanceCount>
    >(PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY);
    partnerCompanyAttendanceInfosRepository = module.get<
      Repository<PartnerCompanyAttendanceInfo>
    >(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY);
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
    );
    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
    );
    joinsRepository = module.get<Repository<PartnerCompanyJoinToTongPlace>>(
      PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
    );

    contractorModel = module.get<Model<ContractorDocument>>(
      ContractorSchema.getModelInjectName(),
    );
    partnerCompanyModel = module.get<Model<PartnerCompanyDocument>>(
      PartnerCompanySchema.getModelInjectName(),
    );
    tongPlaceModel = module.get<Model<TongPlaceDocument>>(
      TongPlaceSchema.getModelInjectName(),
    );
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await fcmApp.delete();
    await Promise.all([
      paymentQueue.close(),
      attendanceQueue.close(),
      tongPlaceStateQueue.close(),
      userRemoveQueue.close(),
      initializationQueue.close(),
      fcmQueue.close(),
    ]);
    await delay(300);
    await Promise.all([
      paymentProcessor.worker.close(),
      attendanceProcessor.worker.close(),
      tongPlaceStateProcessor.worker.close(),
      userRemoveProcessor.worker.close(),
      initializationProcessor.worker.close(),
      fcmProcessor.worker.close(),
    ]);
    await Promise.all([
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);

    await authCodesRepository.delete({ uuid: Not(IsNull()) });

    // attendance count
    await tongPlaceAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceCountsRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });

    // attendance, attendance info
    await contractorAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceInfosRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });

    // resource job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permission profile
    await teamPermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    // resource
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${UsersController.name} createTemporaryAccessToken spec`, () => {
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      await controller.createAccount(createParams);

      const setPasswordParams = new SetPasswordDto();
      setPasswordParams.phone = '01011112222';
      setPasswordParams.password = '1234';
      await controller.setPassword(setPasswordParams);
    });
    it(`should return success temporary access token`, async () => {
      const params = new CreateTemporaryAccessTokenDto();
      params.phone = '01011112222';
      const result = await controller.createTemporaryAccessToken(params);
      expect(result).toBeDefined();

      const decodedToken = decodeJWT(result.temporaryAccessToken) as any;
      expect(decodedToken.user.uuid).toBeDefined();
    });
    it(`should return NotFoundException`, async () => {
      const params = new CreateTemporaryAccessTokenDto();
      params.phone = '01011112223';

      let isError = null;
      try {
        await controller.createTemporaryAccessToken(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
    });
  });
  describe(`${UsersController.name} createAccount spec`, () => {
    it(`should return create account`, async () => {
      const params = new CreateAccountDto();
      params.locale = 'ko-KR';
      params.phone = '01011112222';
      const result = (await controller.createAccount(params)) as User;
      expect(result).toBeDefined();
      expect(result.state).toEqual(USER_STATE.NEED_PASSWORD_SET);
      expect(result.password).not.toBeDefined();
    });
    it(`should return BadRequestException`, async () => {
      const params = new CreateAccountDto();
      params.locale = 'en-US';
      params.phone = '01011112222';

      let isError = null;
      try {
        await controller.createAccount(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `Bad request. phone(${params.phone}) must be a valid mobile phone number from ${params.locale}`,
      );
    });
    it(`should return ForbiddenException (state NEED_PASSWORD_SET)`, async () => {
      const params = new CreateAccountDto();
      params.locale = 'ko-KR';
      params.phone = '01011112222';
      await controller.createAccount(params);

      let isError = null;
      try {
        await controller.createAccount(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.message).toEqual(
        `${FORBIDDEN_RESPONSE_MESSAGE} set password is required.`,
      );
    });
    it(`should return ConflictException`, async () => {
      const params = new CreateAccountDto();
      params.locale = 'ko-KR';
      params.phone = '01011112222';
      await controller.createAccount(params);

      await usersRepository.update(
        {
          phone: params.phone,
        },
        {
          state: USER_STATE.ACCOUNT_INITIALIZED,
        },
      );

      let isError = null;
      try {
        await controller.createAccount(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ConflictException);
      expect(isError.message).toEqual(`${CONFLICT_RESPONSE_MESSAGE} user.`);
    });
  });
  describe(`${UsersController.name} setPassword spec`, () => {
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      await controller.createAccount(createParams);
    });
    it(`should return success certificate and set password`, async () => {
      const params = new SetPasswordDto();
      params.password = '1234';
      params.phone = '01011112222';

      const result = await controller.setPassword(params);
      expect(result.phone).toEqual(params.phone);
      expect(result.state).toEqual(USER_STATE.ACCOUNT_INITIALIZED);
      expect(result.password).not.toBeDefined();
    });
    it(`should return NotFoundException user`, async () => {
      const params = new SetPasswordDto();
      params.password = '1234';
      params.phone = '01011112222';

      await usersRepository.delete({
        phone: params.phone,
      });

      let isError = null;
      try {
        await controller.setPassword(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
    });
  });
  describe(`${UsersController.name} profileInitialize spec`, () => {
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      await controller.createAccount(createParams);
    });
    it(`should return initialized profile`, async () => {
      const accountInitializeParams = new SetPasswordDto();
      accountInitializeParams.password = '1234';
      accountInitializeParams.phone = '01011112222';
      await controller.setPassword(accountInitializeParams);

      const params = new ProfileInitializeDto();
      params.phone = '01011112222';
      params.locale = 'ko-KR';
      params.name = '김리모';
      params.birthDay = new Date('1999-01-01');
      params.gender = GENDER_ENUM.WOMAN;
      params.nationality = '한국';
      const result = await controller.profileInitialize(params);
      expect(result.profile).toBeDefined();
      expect(result.phone).toEqual(result.profile.phone);
      expect(result.state).toEqual(USER_STATE.PROFILE_SETTING_INITIALIZED);
      expect(result.password).not.toBeDefined();
    });
    it(`should return NotFoundException`, async () => {
      const params = new ProfileInitializeDto();
      params.phone = '01011112223';
      params.locale = 'ko-KR';
      params.name = '김리모';
      params.birthDay = new Date('1999-01-01');
      params.gender = GENDER_ENUM.WOMAN;
      params.nationality = '한국';
      let isError = null;
      try {
        await controller.profileInitialize(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
    });
    it(`should return ForbiddenException`, async () => {
      const params = new ProfileInitializeDto();
      params.phone = '01011112222';
      params.locale = 'ko-KR';
      params.name = '김리모';
      params.birthDay = new Date('1999-01-01');
      params.gender = GENDER_ENUM.WOMAN;
      params.nationality = '한국';

      let isError = null;
      try {
        await controller.profileInitialize(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.message).toEqual(
        `${FORBIDDEN_RESPONSE_MESSAGE} set password is required.`,
      );
    });
    it(`should update profile when user state is over PROFILE_SETTING_INITIALIZED`, async () => {
      const accountInitializeParams = new SetPasswordDto();
      accountInitializeParams.password = '1234';
      accountInitializeParams.phone = '01011112222';
      await controller.setPassword(accountInitializeParams);

      const params = new ProfileInitializeDto();
      params.phone = '01011112222';
      params.locale = 'ko-KR';
      params.name = '김리모';
      params.birthDay = new Date('1999-01-01');
      params.gender = GENDER_ENUM.WOMAN;
      params.nationality = '한국';
      await controller.profileInitialize(params);

      params.name = '박리모';
      params.birthDay = new Date('2000-01-01');
      const result = await controller.profileInitialize(params);
      Object.entries(params).forEach(([key, value]) => {
        expect(result.profile[key]).toEqual(value);
      });
    });
  });
  describe(`${UsersController.name} termsOfServiceAgreement spec`, () => {
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      await controller.createAccount(createParams);

      const accountInitializeParams = new SetPasswordDto();
      accountInitializeParams.password = '1234';
      accountInitializeParams.phone = '01011112222';
      await controller.setPassword(accountInitializeParams);

      const profileInitializeParams = new ProfileInitializeDto();
      profileInitializeParams.phone = '01011112222';
      profileInitializeParams.name = '김리모';
      profileInitializeParams.birthDay = new Date('1999-01-01');
      profileInitializeParams.gender = GENDER_ENUM.WOMAN;
      profileInitializeParams.nationality = '한국';
      await profilesService.profileInitialize(profileInitializeParams);
    });
    it(`should return success update agreement`, async () => {
      const params = new TermsOfServiceAgreementDto();
      params.phone = '01011112222';
      params.service = true;
      params.privacy = true;
      params.location = true;

      const result = await controller.termsOfServiceAgreement(params);
      expect(result.phone).toEqual(params.phone);
      expect(result.state).toEqual(USER_STATE.TERMS_OF_SERVICE_AGREEMENT);
      expect(result.password).not.toBeDefined();
    });
    it(`should return success update agreement with attendance`, async () => {
      await usersRepository.update(
        { phone: '01011112222' },
        { state: USER_STATE.PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE },
      );
      const params = new TermsOfServiceAgreementDto();
      params.phone = '01011112222';
      params.service = true;
      params.privacy = true;
      params.location = true;

      const result = await service.termsOfServiceAgreement(params);
      expect(result.phone).toEqual(params.phone);
      expect(result.state).toEqual(
        USER_STATE.TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE,
      );
      expect(result.password).not.toBeDefined();
    });
    it(`should return ForbiddenException`, async () => {
      const params = new TermsOfServiceAgreementDto();
      params.phone = '01011112222';
      params.service = true;
      params.privacy = false;
      params.location = true;

      let isError = null;
      try {
        await controller.termsOfServiceAgreement(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.message).toEqual(
        `${FORBIDDEN_RESPONSE_MESSAGE} terms of service agreement is required all true.`,
      );
    });
    it(`should return NotFoundException`, async () => {
      const params = new TermsOfServiceAgreementDto();
      params.phone = '01011112223';
      params.service = true;
      params.privacy = true;
      params.location = true;

      let isError = null;
      try {
        await controller.termsOfServiceAgreement(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
    });
  });
  describe(`${UsersController.name} signatureInitialize spec`, () => {
    let mockContext;
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      await controller.createAccount(createParams);

      const accountInitializeParams = new SetPasswordDto();
      accountInitializeParams.password = '1234';
      accountInitializeParams.phone = '01011112222';
      await controller.setPassword(accountInitializeParams);

      const profileInitializeParams = new ProfileInitializeDto();
      profileInitializeParams.phone = '01011112222';
      await profilesService.profileInitialize(profileInitializeParams);

      const termsOfServiceAgreementParams = new TermsOfServiceAgreementDto();
      termsOfServiceAgreementParams.phone = '01011112222';
      termsOfServiceAgreementParams.location = true;
      termsOfServiceAgreementParams.privacy = true;
      termsOfServiceAgreementParams.service = true;
      await service.termsOfServiceAgreement(termsOfServiceAgreementParams);

      const temporaryAccessTokenParams = new CreateTemporaryAccessTokenDto();
      temporaryAccessTokenParams.phone = '01011112222';
      const accessToken = await service.createTemporaryAccessToken(
        temporaryAccessTokenParams,
      );
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = accessToken.temporaryAccessToken;
      const decoded: any = verifyJWT(
        accessToken.temporaryAccessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
              url: '/v1/users/signature-initialize',
            };
          },
        }),
      });
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
    });
    it(`should return success initialized signature`, async () => {
      const params = new SignatureInitializeDto();
      params.phone = '01011112222';
      params.signature = 'signature.png';
      params.signature_thumbnail = 'signature_thumbnail.png';
      const files = {
        signature: [
          {
            fieldname: 'signature',
            originalname: `signature${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        signature_thumbnail: [
          {
            fieldname: 'signature_thumbnail',
            originalname: `signature_thumbnail${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };

      const result = await controller.signatureInitialize(
        params,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.phone).toEqual(params.phone);
      expect(result.state).toEqual(
        USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED,
      );
      expect(result.password).not.toBeDefined();
    });
    it(`should return NotFoundException profile`, async () => {
      const params = new SignatureInitializeDto();
      params.phone = '01011112222';
      params.signature = 'signature.png';
      params.signature_thumbnail = 'signature_thumbnail.png';
      const files = {
        signature: [
          {
            fieldname: 'signature',
            originalname: `signature${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        signature_thumbnail: [
          {
            fieldname: 'signature_thumbnail',
            originalname: `signature_thumbnail${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };

      await profilesRepository.delete({
        phone: params.phone,
      });

      let isError = null;
      try {
        await controller.signatureInitialize(
          params,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} profile.`);
    });
    it(`should return BadRequestException file param not included`, async () => {
      const params = new SignatureInitializeDto();
      params.phone = '01011112222';
      const files = {} as any;

      let isError = null;
      try {
        await controller.signatureInitialize(
          params,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} signature and signature thumbnail is required.`,
      );
    });
    it(`should return NotFoundException user`, async () => {
      const params = new SignatureInitializeDto();
      params.phone = '01011112223';
      params.signature = 'signature.png';
      params.signature_thumbnail = 'signature_thumbnail.png';
      const files = {
        signature: [
          {
            fieldname: 'signature',
            originalname: `signature${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        signature_thumbnail: [
          {
            fieldname: 'signature_thumbnail',
            originalname: `signature_thumbnail${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };

      let isError = null;
      try {
        await controller.signatureInitialize(
          params,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
    });
    it(`should return success initialized signature and update device token`, async () => {
      const params = new SignatureInitializeDto();
      params.phone = '01011112222';
      params.signature = 'signature.png';
      params.signature_thumbnail = 'signature_thumbnail.png';
      params.deviceToken = 'new Device Token';
      const files = {
        signature: [
          {
            fieldname: 'signature',
            originalname: `signature${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        signature_thumbnail: [
          {
            fieldname: 'signature_thumbnail',
            originalname: `signature_thumbnail${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };

      const result = await controller.signatureInitialize(
        params,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.phone).toEqual(params.phone);
      expect(result.state).toEqual(
        USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED,
      );
      expect(result.password).not.toBeDefined();
      expect(result.deviceToken).toEqual(params.deviceToken);
    });
  });
  describe(`${UsersController.name} signUpUser spec`, () => {
    it(`should return success create user`, async () => {
      const params = new SignUpUserDto();
      params.locale = 'ko-KR';
      params.phone = '01011112222';
      params.password = '1234';
      params.name = '김리모';
      params.birthDay = new Date('1999-01-01');
      params.gender = GENDER_ENUM.WOMAN;
      params.nationality = '한국';
      params.service = true;
      params.privacy = true;
      params.location = true;

      const result = await controller.signUpUser(params);
      expect(result.phone).toEqual(params.phone);
      Object.entries(params).forEach(([key, value]) => {
        if (
          key === 'locale' ||
          key === 'password' ||
          key === 'approveState' ||
          key === 'service' ||
          key === 'privacy' ||
          key === 'location'
        )
          return;
        expect(result.profile[key]).toEqual(value);
      });
      expect(result.state).toEqual(USER_STATE.TERMS_OF_SERVICE_AGREEMENT);
    });
    it(`should return success create users`, async () => {
      const dataSize = 20;
      await Promise.all(
        Array.from({ length: dataSize }, async (k, v) => {
          const params = new SignUpUserDto();
          params.locale = 'ko-KR';
          params.phone = v < 10 ? `010${v}111222${v}` : `01011122${v}`;
          params.password = v < 10 ? `123${v}` : `12${v}`;
          params.name = '김리모';
          params.birthDay = new Date('1994-04-17');
          params.gender = GENDER_ENUM.WOMAN;
          params.nationality = '한국';
          params.service = true;
          params.privacy = true;
          params.location = true;
          const result = await controller.signUpUser(params);
          expect(result.phone).toEqual(params.phone);
          Object.entries(params).forEach(([key, value]) => {
            if (
              key === 'locale' ||
              key === 'password' ||
              key === 'approveState' ||
              key === 'service' ||
              key === 'privacy' ||
              key === 'location'
            )
              return;
            expect(result.profile[key]).toEqual(value);
          });
          expect(result.state).toEqual(USER_STATE.TERMS_OF_SERVICE_AGREEMENT);
        }),
      );
    });
  });
  describe(`${UsersController.name} signInUser spec`, () => {
    const dataSize = 10;
    beforeEach(async () => {
      await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            controller,
            multerService,
            redisService,
            false,
            `0101111${v.toString().padStart(4, '0')}`,
            `${v.toString().padStart(4, '0')}`,
          );
        }),
      );
    });
    it(`should return success sign in`, async () => {
      const signInList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new SignInUserDto();
          params.phone = `0101111${v.toString().padStart(4, '0')}`;
          params.password = `${v.toString().padStart(4, '0')}`;
          params.deviceToken = 'deviceToken';
          return controller.signInUser(params);
        }),
      );
      signInList.forEach((item, idx) => {
        expect(item.user).toBeDefined();
        expect(item.user.phone).toEqual(
          `0101111${idx.toString().padStart(4, '0')}`,
        );
        expect(item.user.profile).toBeDefined();
        expect(item.user.profile.phone).toEqual(
          `0101111${idx.toString().padStart(4, '0')}`,
        );
        expect(item.accessToken).toBeDefined();
        expect(item.refreshToken).toBeDefined();

        const decodedToken = decodeJWT(item.accessToken) as any;
        expect(decodedToken.permission).toBeDefined();
      });
    });
    it(`should return NotFoundException`, async () => {
      const params = new SignInUserDto();
      params.phone = '01022223333';
      params.password = '1234';
      params.deviceToken = 'deviceToken';
      let isError = null;
      try {
        await controller.signInUser(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
    });
    it(`should return BadRequestException`, async () => {
      const params = new SignInUserDto();
      params.phone = '01011110003';
      params.password = '1234';
      params.deviceToken = 'deviceToken';
      let isError = null;
      try {
        await controller.signInUser(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid password.`,
      );
    });
    it(`should return deleted user and null(token)`, async () => {
      await usersRepository.softDelete({
        phone: '01011110001',
      });

      const params = new SignInUserDto();
      params.phone = '01011110001';
      params.password = '0001';
      const result = await controller.signInUser(params);
      expect(result.user.deletedAt).not.toBeNull();
      expect(result.accessToken).toBeNull();
      expect(result.refreshToken).toBeNull();
    });
    it(`should return exist user when state is not SIGNATURE_INITIALIZED_AND_COMPLETED`, async () => {
      let result;
      const params = new SignInUserDto();
      params.phone = '01099998888';
      params.password = '123456';

      const createAccountParams = new CreateAccountDto();
      createAccountParams.locale = 'ko-KR';
      createAccountParams.phone = params.phone;
      await controller.createAccount(createAccountParams);
      result = await controller.signInUser(params);
      expect(result.accessToken).toBeNull();
      expect(result.refreshToken).toBeNull();
      expect(result.user.state).toEqual(USER_STATE.NEED_PASSWORD_SET);
      expect(result.user.password).not.toBeDefined();

      const setPasswordParams = new SetPasswordDto();
      setPasswordParams.phone = params.phone;
      setPasswordParams.password = '123456';
      await controller.setPassword(setPasswordParams);
      result = await controller.signInUser(params);
      expect(result.accessToken).toBeNull();
      expect(result.refreshToken).toBeNull();
      expect(result.user.state).toEqual(USER_STATE.ACCOUNT_INITIALIZED);
      expect(result.user.password).not.toBeDefined();

      const profileInitializeParams = new ProfileInitializeDto();
      profileInitializeParams.phone = params.phone;
      profileInitializeParams.name = '김리모';
      profileInitializeParams.birthDay = new Date('1999-01-01');
      profileInitializeParams.gender = GENDER_ENUM.WOMAN;
      profileInitializeParams.nationality = '한국';
      await controller.profileInitialize(profileInitializeParams);
      result = await controller.signInUser(params);
      expect(result.accessToken).toBeNull();
      expect(result.refreshToken).toBeNull();
      expect(result.user.state).toEqual(USER_STATE.PROFILE_SETTING_INITIALIZED);
      expect(result.user.password).not.toBeDefined();

      const termsOfServiceParams = new TermsOfServiceAgreementDto();
      termsOfServiceParams.phone = params.phone;
      termsOfServiceParams.service = true;
      termsOfServiceParams.privacy = true;
      termsOfServiceParams.location = true;
      await controller.termsOfServiceAgreement(termsOfServiceParams);
      result = await controller.signInUser(params);
      expect(result.accessToken).toBeNull();
      expect(result.refreshToken).toBeNull();
      expect(result.user.state).toEqual(USER_STATE.TERMS_OF_SERVICE_AGREEMENT);
      expect(result.user.password).not.toBeDefined();
    });
  });
  describe(`${UsersController.name} signInUserWithPermission spec`, () => {
    let user;
    let contractor;
    let contractorPermission;
    let contractorPermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(controller, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '1234567890';
      const params = new CreateContractorDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(params);

      const permissionParams = new CreateContractorPermissionDto();
      permissionParams.userUUID = user.uuid;
      permissionParams.contractorUUID = contractor.uuid;
      permissionParams.role = USER_TYPE.COMMON_MEMBER;
      permissionParams.state = PERMISSION_STATE.ALLOWED;
      const { contractorPermission, contractorPermissionProfile } =
        await permissionsService.contractorPermissionAndPermissionProfile(
          permissionParams,
          new CreateContractorPermissionProfileDto(permissionParams),
        );
    });
    it(`should return success sign in`, async () => {
      const params = new SignInUserDto();
      params.phone = '01011112222';
      params.password = '123456';
      const result = await controller.signInUserWithPermission(params);
      expect(result.user).toBeDefined();
      expect(result.permission).toBeDefined();
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.permission.Contractor).toBeDefined();
    });
  });
  describe.skip(`${UsersController.name} signInUser dataSize 1000 spec`, () => {
    const dataSize = 1000;
    beforeEach(async () => {
      await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new SignUpUserDto();
          params.locale = 'ko-KR';
          params.phone = `0101111${v.toString().padStart(4, '0')}`;
          params.password = `${v.toString().padStart(4, '0')}`;
          params.name = '김리모';
          params.birthDay = new Date('1994-04-17');
          params.gender = GENDER_ENUM.WOMAN;
          params.nationality = '한국';
          params.service = true;
          params.privacy = true;
          params.location = true;
          return controller.signUpUser(params);
        }),
      );
    });
    it(`should return success sign in`, async () => {
      const signInList = Array.from({ length: dataSize }, (k, v) => {
        const params = new SignInUserDto();
        params.phone = `0101111${v.toString().padStart(4, '0')}`;
        params.password = `${v.toString().padStart(4, '0')}`;
        params.deviceToken = 'deviceToken';
        return controller.signInUser(params);
      });
      let cycle = 0;
      do {
        console.time('label');
        const list = await Promise.all(signInList.splice(0, 200));
        list.forEach((item, idx) => {
          expect(item.user).toBeDefined();
          expect(item.user.phone).toEqual(
            `0101111${(cycle * 200 + idx).toString().padStart(4, '0')}`,
          );
          expect(item.user.profile).toBeDefined();
          expect(item.user.profile.phone).toEqual(
            `0101111${(cycle * 200 + idx).toString().padStart(4, '0')}`,
          );
          expect(item.accessToken).toBeDefined();
          expect(item.refreshToken).toBeDefined();
        });
        cycle += 1;
        console.timeEnd('label');
      } while (signInList.length !== 0);
    });
  });
  describe(`${UsersController.name} resetPassword spec`, () => {
    let user: createTestUserResult;
    beforeEach(async () => {
      user = await createTestUser(controller, multerService, redisService);
    });
    it(`should return success reset password`, async () => {
      const params = new ResetPasswordDto();
      params.phone = user.phone;
      params.password = 'remo1234!';
      const result = await service.resetPassword(params);
      expect(result).toBeDefined();
      const updatedUser = await usersRepository.findOne({
        where: {
          phone: params.phone,
        },
      });
      const checkPassword = await comparePassword(
        params.password,
        updatedUser.password,
      );
      expect(checkPassword).toBeTruthy();
    });
  });
  describe(`${UsersController.name} removeUser`, () => {
    let remoAdmin: createTestUserResult;
    let resourceAdmin: createTestUserResult;
    let commonUser: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: Partial<TongPlace>;
    let partnerCompany: PartnerCompany;
    let team;
    let jobTitle;
    let remoAdminMockContext: DeepMocked<ExecutionContext>;
    let resourceAdminMockContext: DeepMocked<ExecutionContext>;
    let commonUserMockContext: DeepMocked<ExecutionContext>;
    beforeEach(async () => {
      remoAdmin = await createTestUser(
        controller,
        multerService,
        redisService,
        true,
      );
      resourceAdmin = await createTestUser(
        controller,
        multerService,
        redisService,
        true,
        `01022225555`,
      );
      commonUser = await createTestUser(
        controller,
        multerService,
        redisService,
        true,
        `01088887979`,
      );

      const remoAdminHeaders = new AuthorizationHeaderDTO();
      remoAdminHeaders.authorization = remoAdmin.accessToken;
      const remoAdminDecoded: any = verifyJWT(
        remoAdmin.accessToken,
        process.env.JWT_SECRET,
      );
      const remoAdminDecodedToken: TAuthGuardDataTypes = {};
      remoAdminDecodedToken.user = remoAdminDecoded;
      remoAdminMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: remoAdminHeaders,
              decodedToken: remoAdminDecodedToken,
            };
          },
        }),
      });

      const resourceAdminHeaders = new AuthorizationHeaderDTO();
      resourceAdminHeaders.authorization = resourceAdmin.accessToken;
      const resourceAdminDecoded: any = verifyJWT(
        resourceAdmin.accessToken,
        process.env.JWT_SECRET,
      );
      const resourceAdminDecodedToken: TAuthGuardDataTypes = {};
      resourceAdminDecodedToken.user = resourceAdminDecoded;
      resourceAdminMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: resourceAdminHeaders,
              decodedToken: resourceAdminDecodedToken,
            };
          },
        }),
      });

      const commonUserHeaders = new AuthorizationHeaderDTO();
      commonUserHeaders.authorization = commonUser.accessToken;
      const commonUserDecoded: any = verifyJWT(
        commonUser.accessToken,
        process.env.JWT_SECRET,
      );
      const commonUserDecodedToken: TAuthGuardDataTypes = {};
      commonUserDecodedToken.user = commonUserDecoded;
      commonUserMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: commonUserHeaders,
              decodedToken: commonUserDecodedToken,
            };
          },
        }),
      });

      // create tong place (최초 시공사로 생성)
      const tongPlaceBody = new CreateTongPlaceBodyDto();
      tongPlaceBody.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBody.name = '강서23 마포 상암';
      tongPlaceBody.placeImg = 'image.png';
      tongPlaceBody.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBody.contractorName = '(주)리모';
      tongPlaceBody.contractorBusinessRegisterNumber = '1235678944';
      tongPlaceBody.constructionStartDate = addDays(new Date(), -10);
      tongPlaceBody.constructionEndDate = addDays(new Date(), 10);
      tongPlaceBody.address = '서울특별시 강남구';
      tongPlaceBody.addressDetail = '테헤란로77길';
      tongPlaceBody.tongPlaceNumber = '070-2481-7821';
      tongPlaceBody.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBody.constructionAmount = 15;
      const tongPlaceFiles = {
        placeImg: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        businessRegisterNumberImg: [
          {
            fieldname: 'businessRegisterNumberImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest
        .spyOn(tongPlaceStateProcessor, 'processTongPlaceStateQueue')
        .mockImplementation(() => {
          return Promise.resolve({
            message: 'tongPlaceStateProcessor success mocking.',
          });
        });
      tongPlace = await tongPlacesController.createTongPlace(
        tongPlaceBody,
        tongPlaceFiles,
        resourceAdminMockContext.switchToHttp().getRequest() as any,
      );
      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      contractor = await contractorsRepository.findOne({
        where: { owner: { uuid: resourceAdmin.user.uuid } },
      });
      // approve contractor and tong place (contractor, tong place owner권한)
      const changeTongPlaceAllowStateParams = new ChangeAllowStateBodyDto();
      changeTongPlaceAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      changeTongPlaceAllowStateParams.contractorUUID = contractor.uuid;
      changeTongPlaceAllowStateParams.tongPlaceUUID = tongPlace.uuid;
      const changeResult = await tongPlacesController.changeTongPlaceAllowState(
        changeTongPlaceAllowStateParams,
        remoAdminMockContext.switchToHttp().getRequest() as any,
      );
      tongPlace = changeResult.tongPlace;
      contractor = changeResult.contractor;

      // create partner company (partner company owner 권한)
      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '1234567899';
      partnerCompanyBody.tongPlaceUUID = tongPlace.uuid;
      const partnerCompanyFiles = {
        logoImg: [
          {
            fieldname: 'logoImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        businessRegisterNumberImg: [
          {
            fieldname: 'businessRegisterNumberImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      partnerCompany = await partnerCompaniesController.createPartnerCompany(
        partnerCompanyBody,
        partnerCompanyFiles,
        resourceAdminMockContext.switchToHttp().getRequest() as any,
      );

      // create team (team 권한)
      const teamBody = new CreatePartnerCompanyTeamBodyDto();
      teamBody.name = '안전팀';
      teamBody.partnerCompanyUUID = partnerCompany.uuid;
      team = await teamsController.createPartnerCompanyTeam(
        teamBody,
        resourceAdminMockContext.switchToHttp().getRequest() as any,
      );

      const jobTitleBody = new CreateJobTitleDto();
      jobTitleBody.category = 0;
      jobTitleBody.position = '과장';
      jobTitleBody.tongPlaceUUID = tongPlace.uuid;
      const jobTitleParam = new JobTitleCreator();
      jobTitleParam.creator = JOB_TITLE_CREATOR.TONG_PLACE;
      jobTitle = await jobTitlesController.createJobTitle(
        jobTitleBody,
        jobTitleParam,
      );

      // common user로 tong place에 출근 -> common member 권한 생성됨
      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date();
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      body.affiliatedCompany = partnerCompany.name;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      body.partnerCompanyUUID = partnerCompany.uuid;
      body.contractorUUID = contractor.uuid;
      jest
        .spyOn(attendanceProcessor, 'processAttendanceQueue')
        .mockImplementation(() => {
          return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
        });
      await tongPlaceAttendancesController.createTongPlaceAttendance(
        body,
        commonUserMockContext.switchToHttp().getRequest() as any,
      );
      await tongPlaceAttendancesController.createTongPlaceAttendance(
        body,
        resourceAdminMockContext.switchToHttp().getRequest() as any,
      );
      // 출근 승인
      const approveAttendanceParams = new UpdateTongPlaceAttendanceApproveDto({
        targetDay: new Date(),
        tongPlaceUUID: tongPlace.uuid,
      });
      await tongPlaceAttendancesController.approveTongPlaceAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        approveAttendanceParams,
        resourceAdminMockContext.switchToHttp().getRequest() as any,
      );

      // OWNER 권한이 하나라도 있을 때 BadRequest는 service spec에서 테스트 완료.
      await contractorPermissionsRepository.update(
        {
          user: Equal(resourceAdmin.user.uuid),
          contractor: Equal(contractor.uuid),
        },
        { role: USER_TYPE.MANAGER },
      );
      await partnerCompanyPermissionsRepository.update(
        {
          user: Equal(resourceAdmin.user.uuid),
          partnerCompany: Equal(partnerCompany.uuid),
        },
        { role: USER_TYPE.MANAGER },
      );
      await tongPlacePermissionsRepository.update(
        {
          user: Equal(resourceAdmin.user.uuid),
          tongPlace: Equal(tongPlace.uuid),
        },
        { role: USER_TYPE.MANAGER },
      );
      await teamPermissionsRepository.update(
        {
          user: Equal(resourceAdmin.user.uuid),
          team: Equal(team.uuid),
        },
        { role: USER_TYPE.MANAGER },
      );
    });
    describe(`contractors API`, () => {
      it(`/v1/contractors/owner-and-co-owner/{contractorUUID}`, async () => {
        // 시공사의 관리자 리스트 조회. 회원탈퇴한 관리자는 조회되지 않아야 한다.
        const params = new FindContractorDto();
        params.contractorUUID = contractor.uuid;
        const query = new FindResourcePermissionsQueryDto();
        query.withCount = true;
        let result =
          await contractorsController.findContractorOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).not.toEqual(0);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await contractorsController.findContractorOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).toEqual(0);
      });
      it(`/v1/contractors/owner-and-co-owner/{contractorUUID}/search`, async () => {
        // 시공사의 관리자 리스트 조회(검색). 회원탈퇴한 관리자는 조회되지 않아야 한다.
        const params = new FindContractorDto();
        params.contractorUUID = contractor.uuid;
        const query = new SearchResourcePermissionsWithKeywordQueryDto();
        query.keyword = '김';
        query.withCount = true;
        let result =
          await contractorsController.findContractorOwnerAndCoOwnerAndManagerSearch(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).not.toEqual(0);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await contractorsController.findContractorOwnerAndCoOwnerAndManagerSearch(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );

        expect(result.totalCount).toEqual(0);
      });
      it(`/v1/contractors/owner-and-co-owner/participants/{userUUID}/tong-places/{contractorUUID}`, async () => {
        // 시공사 관리자의 참여 현장 리스트 조회. 회원탈퇴한 관리자는 조회되지 않아야 한다.
        const params =
          new FindOwnerParticipatedTongPlacePermissionListParamDtoContractor();
        params.contractorUUID = contractor.uuid;
        params.userUUID = resourceAdmin.user.uuid;
        const query = new FindResourcePermissionsQueryDto();
        query.withCount = true;
        let result =
          await contractorsController.findOwnerParticipatedTongPlacePermissionList(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).not.toEqual(0);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await contractorsController.findOwnerParticipatedTongPlacePermissionList(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).toEqual(0);
      });
      it(`/v1/contractors/{contractorUUID}/participants`, async () => {
        // 근로자 관리(근로자 목록)으로 탈퇴한 유저도 나와야 한다.
        const params = new FindContractorDto();
        params.contractorUUID = contractor.uuid;
        const query = new SearchResourcePermissionsWithKeywordQueryDto();
        query.withCount = true;
        let result = await contractorsController.searchParticipatedUsers(
          params,
          query,
          remoAdminMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.totalCount).not.toEqual(0);
        result.tongPlacePermissionProfiles.forEach((item) => {
          expect(item.deletedAt).toBeNull();
        });

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result = await contractorsController.searchParticipatedUsers(
          params,
          query,
          remoAdminMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.totalCount).not.toEqual(1);
        result.tongPlacePermissionProfiles.forEach((item) => {
          if (item.userUUID === resourceAdmin.user.uuid) {
            expect(item.deletedAt).not.toBeNull();
          } else {
            expect(item.deletedAt).toBeNull();
          }
        });
      });
    });
    describe(`partner-companies API`, () => {
      it(`/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}`, async () => {
        // 협력사의 관리자 리스트 조회. 회원탈퇴한 관리자는 조회되지 않아야 한다.
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const query = new FindResourcePermissionsQueryDto();
        query.withCount = true;
        let result =
          await partnerCompaniesController.findPartnerCompanyOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).not.toEqual(0);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await partnerCompaniesController.findPartnerCompanyOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).toEqual(0);
      });
      it(`/v1/partner-companies/owner-and-co-owner/{partnerCompanyUUID}/search`, async () => {
        // 협력사의 관리자 리스트 조회(검색). 회원탈퇴한 관리자는 조회되지 않아야 한다.
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const query = new SearchResourcePermissionsWithKeywordQueryDto();
        query.keyword = '김';
        query.withCount = true;
        let result =
          await partnerCompaniesController.searchPartnerCompanyOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).not.toEqual(0);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await partnerCompaniesController.searchPartnerCompanyOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).toEqual(0);
      });
      it(`/v1/partner-companies/owner-and-co-owner/participants/{userUUID}/tong-places/{partnerCompanyUUID}`, async () => {
        // 협력사 관리자의 참여 현장 리스트 조회. 회원탈퇴한 관리자는 조회되지 않아야 한다.
        const params =
          new FindOwnerParticipatedTongPlacePermissionListParamDtoPartnerCompany();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = resourceAdmin.user.uuid;
        const query = new FindResourcePermissionsQueryDto();
        query.withCount = true;
        let result =
          await partnerCompaniesController.findOwnerParticipatedTongPlacePermissionList(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).not.toEqual(0);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await partnerCompaniesController.findOwnerParticipatedTongPlacePermissionList(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).toEqual(0);
      });
      it(`/v1/partner-companies/{partnerCompanyUUID}/participants`, async () => {
        // 근로자 관리(근로자 목록)으로 탈퇴한 유저도 나와야 한다.
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const query = new SearchResourcePermissionsWithKeywordQueryDto();
        query.withCount = true;
        let result = await partnerCompaniesController.searchParticipatedUsers(
          params,
          query,
          remoAdminMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.totalCount).not.toEqual(0);
        result.tongPlacePermissionProfiles.forEach((item) => {
          expect(item.deletedAt).toBeNull();
        });

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result = await partnerCompaniesController.searchParticipatedUsers(
          params,
          query,
          remoAdminMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.totalCount).not.toEqual(1);
        result.tongPlacePermissionProfiles.forEach((item) => {
          if (item.userUUID === resourceAdmin.user.uuid) {
            expect(item.deletedAt).not.toBeNull();
          } else {
            expect(item.deletedAt).toBeNull();
          }
        });
      });
    });
    describe(`tong-places API`, () => {
      it(`/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}`, async () => {
        // 현장 관리자 리스트 조회. 회원탈퇴한 관리자는 조회되지 않아야 한다.
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new FindResourcePermissionsQueryDto();
        query.withCount = true;
        let result =
          await tongPlacesController.findTongPlaceOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).not.toEqual(0);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await tongPlacesController.findTongPlaceOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).toEqual(0);
      });
      it(`/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/search`, async () => {
        // 현장 관리자 리스트 조회(검색). 회원탈퇴한 관리자는 조회되지 않아야 한다.
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new SearchResourcePermissionsWithKeywordQueryDto();
        query.keyword = '김';
        query.withCount = true;
        let result =
          await tongPlacesController.searchTongPlaceOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).not.toEqual(0);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await tongPlacesController.searchTongPlaceOwnerAndCoOwnerAndManager(
            params,
            query,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result.totalCount).toEqual(0);
      });
      it(`/v1/tong-places/owner-and-co-owner/{tongPlaceUUID}/users/{userUUID}`, async () => {
        // 현장 관리자 중 특정 유저에 대한 단건 조회. 회원탈퇴한 관리자는 조회되지 않아야 한다.
        const params = new FindOneTongPlacePermissionParamDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = resourceAdmin.user.uuid;
        const result =
          await tongPlacesController.findOneTongPlaceOwnerAndCoOwnerAndManager(
            params,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        expect(result).not.toBeNull();
        expect(result.user.uuid).toEqual(resourceAdmin.user.uuid);
        expect(result.tongPlace.uuid).toEqual(tongPlace.uuid);
        expect(result.roles).toContain(USER_TYPE.MANAGER);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        let isError = null;
        try {
          await tongPlacesController.findOneTongPlaceOwnerAndCoOwnerAndManager(
            params,
            remoAdminMockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} permission is not exist`,
        );
      });
      it(`/v1/tong-places/{tongPlaceUUID}/participants`, async () => {
        // 근로자 관리(근로자 목록)으로 탈퇴한 유저도 나와야 한다.
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new SearchResourcePermissionsWithKeywordQueryDto();
        query.withCount = true;
        let result = await tongPlacesController.searchParticipatedUsers(
          params,
          query,
          remoAdminMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.totalCount).not.toEqual(0);
        result.tongPlacePermissionProfiles.forEach((item) => {
          expect(item.deletedAt).toBeNull();
        });

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result = await tongPlacesController.searchParticipatedUsers(
          params,
          query,
          remoAdminMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.totalCount).not.toEqual(1);
        result.tongPlacePermissionProfiles.forEach((item) => {
          if (item.userUUID === resourceAdmin.user.uuid) {
            expect(item.deletedAt).not.toBeNull();
          } else {
            expect(item.deletedAt).toBeNull();
          }
        });
      });
    });
    describe(`contractor-attendances API`, () => {
      it(`/v1/contractor-attendances/attendance-details/{tongPlaceUUID}`, async () => {
        // 시공사 출퇴근 현황 상세조회. softDelete 된 출근도 보여야 한다.
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceDefaultQueryDto();
        query.targetDay = new Date();
        query.contractorUUID = contractor.uuid;
        let result =
          await contractorAttendancesController.searchContractorAttendance(
            params,
            query,
          );
        expect(result.count).toEqual(2);
        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await contractorAttendancesController.searchContractorAttendance(
            params,
            query,
          );
        expect(result.count).toEqual(2);
      });
    });
    describe(`partner-company-attendances API`, () => {
      it(`/v1/partner-company-attendances/attendance-details/{tongPlaceUUID}`, async () => {
        // 협력사 출퇴근 현황 상세조회. softDelete 된 출근도 보여야 한다.
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceDefaultQueryDto();
        query.targetDay = new Date();
        query.partnerCompanyUUID = partnerCompany.uuid;
        let result =
          await partnerCompanyAttendancesController.searchPartnerCompanyAttendance(
            params,
            query,
          );
        expect(result.count).toEqual(2);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await partnerCompanyAttendancesController.searchPartnerCompanyAttendance(
            params,
            query,
          );
        expect(result.count).toEqual(2);
      });
    });
    describe(`tong-place-attendances API`, () => {
      it(`/v1/tong-place-attendances/attendance-details/{tongPlaceUUID}`, async () => {
        // 현장 출퇴근 현황 상세조회. softDelete 된 출근도 보여야 한다.
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceDefaultQueryDto();
        query.targetDay = new Date();
        let result =
          await tongPlaceAttendancesController.searchTongPlaceAttendance(
            params,
            query,
          );
        expect(result.count).toEqual(2);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result = await tongPlaceAttendancesController.searchTongPlaceAttendance(
          params,
          query,
        );
        expect(result.count).toEqual(2);
      });
    });
    describe(`contractor-attendance-infos API`, () => {
      it(`/v1/contractor-attendance-infos/{tongPlaceUUID}`, async () => {
        // 시공사 출퇴근 내역 상세조회. softDelete 된 attendanceInfo도 보여야 한다.
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceInfoDefaultQueryDto();
        query.startDate = addDays(new Date(), -10);
        query.endDate = addDays(new Date(), 10);
        query.contractorUUID = contractor.uuid;
        let result =
          await contractorAttendanceInfosController.getContractorAttendanceInfos(
            params,
            query,
          );
        expect(result.count).toEqual(2);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await contractorAttendanceInfosController.getContractorAttendanceInfos(
            params,
            query,
          );
        expect(result.count).toEqual(2);
      });
    });
    describe(`partner-company-attendance-infos API`, () => {
      it(`/v1/partner-company-attendance-infos/{tongPlaceUUID}`, async () => {
        // 협력사 출퇴근 내역 상세조회. softDelete 된 attendanceInfo도 보여야 한다.
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceInfoDefaultQueryDto();
        query.startDate = addDays(new Date(), -10);
        query.endDate = addDays(new Date(), 10);
        query.partnerCompanyUUID = partnerCompany.uuid;
        let result =
          await partnerCompanyAttendanceInfosController.getPartnerCompanyAttendanceInfos(
            params,
            query,
          );
        expect(result.count).toEqual(2);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await partnerCompanyAttendanceInfosController.getPartnerCompanyAttendanceInfos(
            params,
            query,
          );
        expect(result.count).toEqual(2);
      });
    });
    describe(`tong-place-attendance-infos API`, () => {
      it(`/v1/tong-place-attendance-infos/{tongPlaceUUID}`, async () => {
        // 현장 출퇴근 내역 상세조회. softDelete 된 attendanceInfo도 보여야 한다.
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceInfoDefaultQueryDto();
        query.startDate = addDays(new Date(), -10);
        query.endDate = addDays(new Date(), 10);
        let result =
          await tongPlaceAttendanceInfosController.getTongPlaceAttendanceInfos(
            params,
            query,
          );
        expect(result.count).toEqual(2);

        await controller.removeUser(
          resourceAdminMockContext.switchToHttp().getRequest() as any,
        );
        result =
          await tongPlaceAttendanceInfosController.getTongPlaceAttendanceInfos(
            params,
            query,
          );
        expect(result.count).toEqual(2);
      });
    });
  });
  describe(`${UsersController.name} recoverUser`, () => {
    let signInUser: createTestUserResult;
    beforeEach(async () => {
      signInUser = await createTestUser(
        controller,
        multerService,
        redisService,
        true,
      );
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });
      await controller.removeUser(
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success recover user`, async () => {
      const beforeRecoverUser = await usersRepository.findOne({
        where: { phone: '01011112222' },
      });
      expect(beforeRecoverUser).toBeNull();
      const params = new RecoverUserDto();
      params.phone = '01011112222';
      params.locale = 'ko-KR';
      const result = await service.recoverUser(params);
      expect(result.uuid).toEqual(signInUser.user.uuid);
      expect(result.profile).toBeInstanceOf(Profile);
      expect(result.state).toEqual(
        USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED,
      );
    });
  });
  describe(`${UsersController.name} refreshAccessToken`, () => {
    let signInUser: createTestUserResult;
    beforeEach(async () => {
      signInUser = await createTestUser(
        controller,
        multerService,
        redisService,
        true,
      );
    });
    it(`should return success renewed accessToken`, async () => {
      const params: RefreshAccessTokenBodyDTO = {
        accessToken: signInUser.accessToken,
        refreshToken: signInUser.refreshToken,
      };
      const renewed = await service.refreshAccessToken(params);
      expect(renewed).toBeDefined();
      expect(renewed.accessToken).toBeDefined();

      let isError = null;
      try {
        verifyJWT(renewed.accessToken, process.env.JWT_SECRET);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeNull();
    });
    it(`should throw BadRequestException`, async () => {
      const params: RefreshAccessTokenBodyDTO = {
        accessToken: signInUser.accessToken + 'bbb',
        refreshToken: signInUser.refreshToken,
      };

      let isError = null;
      try {
        await service.refreshAccessToken(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toBe(`JsonWebTokenError`);
      expect(isError.status).toBe(HttpStatus.BAD_REQUEST);
    });
  });
  describe(`${UsersController.name} createShortLink`, () => {
    let signInUser: createTestUserResult;
    let contractor;
    let partnerCompany;
    let tongPlace;
    let otherTongPlace;
    let team;
    let jobTitle;
    beforeEach(async () => {
      signInUser = await createTestUser(
        controller,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);
      tongPlaceParams.body.placeClassification =
        TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      otherTongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);
    });
    it(`should return success create short url`, async () => {
      const body = new CreateUserWithShortURL({
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
        affiliatedCompany: '(주)리모',
        contractorUUID: contractor.uuid,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        tongPlaceUUID: tongPlace.uuid,
        providerUUID: signInUser.user.uuid,
        name: '신규가입자',
        birthDay: new Date('1999-01-01'),
        locale: 'ko-KR',
        phone: '01000001111',
        gender: GENDER_ENUM.WOMAN,
        nationality: '한국',
        attendanceApproved: true,
        role: USER_TYPE.CO_OWNER,
      });

      const response: AxiosResponse<any> = {
        status: 201,
        statusText: 'Created',
        headers: {},
        config: { url: 'http://localhost:3000/mockUrl' } as any,
        data: {
          url: 'https://short-test.co.kr/mockUUID',
        },
      };

      jest
        .spyOn(authTemporaryAuthorizationCodeService, 'createShortUrl')
        .mockImplementation(() => {
          return Promise.resolve(response.data);
        });

      jest
        .spyOn(
          authTemporaryAuthorizationCodeService,
          'sendMessageForCreateLinkUser',
        )
        .mockImplementation(() => {
          return Promise.resolve('202');
        });

      const result = await controller.createShortLink(body);
      expect(result).toMatch(/https/);
    });
    it(`should return ConflictException`, async () => {
      const body = new CreateUserWithShortURL({
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
        affiliatedCompany: '(주)리모',
        contractorUUID: contractor.uuid,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        tongPlaceUUID: tongPlace.uuid,
        providerUUID: signInUser.user.uuid,
        name: '신규가입자',
        birthDay: new Date('1999-01-01'),
        locale: 'ko-KR',
        phone: '01011112222',
        gender: GENDER_ENUM.WOMAN,
        nationality: '한국',
        attendanceApproved: true,
        role: USER_TYPE.CO_OWNER,
      });

      const response: AxiosResponse<any> = {
        status: 201,
        statusText: 'Created',
        headers: {},
        config: { url: 'http://localhost:3000/mockUrl' } as any,
        data: {
          url: 'https://short-test.co.kr/mockUUID',
        },
      };
      jest
        .spyOn(authTemporaryAuthorizationCodeService, 'createShortUrl')
        .mockImplementation(() => {
          return Promise.resolve(response.data);
        });

      jest
        .spyOn(
          authTemporaryAuthorizationCodeService,
          'sendMessageForCreateLinkUser',
        )
        .mockImplementation(() => {
          return Promise.resolve('202');
        });

      let isError = null;
      try {
        await controller.createShortLink(body);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ConflictException);
      expect(isError.message).toEqual(`${CONFLICT_RESPONSE_MESSAGE} user.`);
      expect(isError.response).toBeDefined();
      expect(isError.response.message).toEqual(
        `${CONFLICT_RESPONSE_MESSAGE} user.`,
      );
      expect(isError.response.state).toEqual(
        CreateShortLinkUserErrorStateEnum.CONFLICT_ACCOUNT,
      );
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.CO_OWNER,
          userUUID: signInUser.user.uuid,
          providerUUID: signInUser.user.uuid,
          tongPlaceUUID: body.tongPlaceUUID,
        }),
        new CreateTongPlacePermissionProfileDto({
          state: PERMISSION_STATE.ALLOWED,
          affiliation: contractor.name,
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: body.tongPlaceUUID,
          contractorUUID: body.contractorUUID,
          partnerCompanyUUID: null,
        }),
      );
      isError = null;
      try {
        await controller.createShortLink(body);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ConflictException);
      expect(isError.message).toEqual(`${CONFLICT_RESPONSE_MESSAGE} user.`);
      expect(isError.response).toBeDefined();
      expect(isError.response.message).toEqual(
        `${CONFLICT_RESPONSE_MESSAGE} user.`,
      );
      expect(isError.response.state).toEqual(
        CreateShortLinkUserErrorStateEnum.CONFLICT_ACCOUNT_TO_THIS_TONG_PLACE_PARTICIPATED,
      );
      isError = null;
      body.tongPlaceUUID = otherTongPlace.uuid;
      try {
        await controller.createShortLink(body);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ConflictException);
      expect(isError.message).toEqual(`${CONFLICT_RESPONSE_MESSAGE} user.`);
      expect(isError.response).toBeDefined();
      expect(isError.response.message).toEqual(
        `${CONFLICT_RESPONSE_MESSAGE} user.`,
      );
      expect(isError.response.state).toEqual(
        CreateShortLinkUserErrorStateEnum.CONFLICT_ACCOUNT_TO_OTHER_TONG_PLACE_PARTICIPATED,
      );
    });
  });
  describe(`${UsersController.name} createShortLinkGroup`, () => {
    let signInUser;
    let contractor;
    let partnerCompany;
    let tongPlace;
    let team;
    let jobTitle;
    beforeEach(async () => {
      signInUser = await createTestUser(
        controller,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);
    });
    it(`throw BadRequestException isMobilePhone`, async () => {
      const bodyList = Array.from({ length: 5 }, (k, v) => {
        return new CreateUserWithShortURL({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          affiliatedCompany: `(주)리모${v}`,
          contractorUUID: contractor.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          tongPlaceUUID: tongPlace.uuid,
          providerUUID: signInUser.user.uuid,
          name: `신규가입자${v}`,
          birthDay: new Date('1999-01-01'),
          locale: 'ko-KR',
          phone: `020000111${v}`,
          gender: GENDER_ENUM.WOMAN,
          nationality: '한국',
          attendanceApproved: true,
          role: USER_TYPE.CO_OWNER,
        });
      });

      let isError = null;
      try {
        await controller.createShortLinkGroup(bodyList);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toMatch(/must be a valid mobile phone number/);
    });
    it(`should return success create short url group`, async () => {
      const bodyList = Array.from({ length: 5 }, (k, v) => {
        return new CreateUserWithShortURL({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          affiliatedCompany: `(주)리모${v}`,
          contractorUUID: contractor.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          tongPlaceUUID: tongPlace.uuid,
          providerUUID: signInUser.user.uuid,
          name: `신규가입자${v}`,
          birthDay: new Date('1999-01-01'),
          locale: 'ko-KR',
          phone: `0100000111${v}`,
          gender: GENDER_ENUM.WOMAN,
          nationality: '한국',
          attendanceApproved: true,
          role: USER_TYPE.CO_OWNER,
        });
      });

      const response: AxiosResponse<any> = {
        status: 201,
        statusText: 'Created',
        headers: {},
        config: { url: 'http://localhost:3000/mockUrl' } as any,
        data: {
          url: 'https://short-test.co.kr/mockUUID',
        },
      };

      jest
        .spyOn(authTemporaryAuthorizationCodeService, 'createShortUrl')
        .mockImplementation(() => {
          return Promise.resolve(response.data);
        });

      jest
        .spyOn(
          authTemporaryAuthorizationCodeService,
          'sendMessageForCreateLinkUser',
        )
        .mockImplementation(() => {
          return Promise.resolve('202');
        });
      const result = await controller.createShortLinkGroup(bodyList);
      expect(result.length).toEqual(bodyList.length);
      result.forEach((item) => {
        expect(item.url).toMatch(/https:/);
      });
    });
    it(`throw ConflictException`, async () => {
      const bodyList = Array.from(
        { length: 5 },
        (k, v) =>
          new CreateUserWithShortURL({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
            affiliatedCompany: `(주)리모${v}`,
            contractorUUID: contractor.uuid,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            tongPlaceUUID: tongPlace.uuid,
            providerUUID: signInUser.user.uuid,
            name: `신규가입자${v}`,
            birthDay: new Date('1999-01-01'),
            locale: 'ko-KR',
            phone: `0101111222${v}`,
            gender: GENDER_ENUM.WOMAN,
            nationality: '한국',
            attendanceApproved: true,
            role: USER_TYPE.CO_OWNER,
          }),
      );

      let isError = null;
      try {
        await controller.createShortLinkGroup(bodyList);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ConflictException);
      expect(isError.message).toMatch(/01011112222/);
    });
  });
  describe(`${UsersController.name} createUserWithShortURL`, () => {
    let signInUser: createTestUserResult;
    let contractor: Contractor;
    let partnerCompany: PartnerCompany;
    let tongPlace;
    let team;
    let jobTitle;
    beforeEach(async () => {
      signInUser = await createTestUser(
        controller,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);
    });
    it(`should return success create user and attendance params (contractor)`, async () => {
      const body = new CreateUserWithShortURL({
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
        affiliatedCompany: contractor.name,
        contractorUUID: contractor.uuid,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        tongPlaceUUID: tongPlace.uuid,
        providerUUID: signInUser.user.uuid,
        name: '신규가입자',
        birthDay: new Date('1999-01-01'),
        locale: 'ko-KR',
        phone: '01099998888',
        gender: GENDER_ENUM.MAN,
        nationality: '한국',
        attendanceApproved: true,
        role: USER_TYPE.CO_OWNER,
        temporaryAccessToken: 'temporaryAccessToken',
      });
      const jsonEncrypt = encrypt(JSON.stringify(body));
      const query = new CreateUserWithShortURLQuery({
        data: jsonEncrypt,
      });

      const result = await controller.createUserWithShortURL(query);
      expect(result.user.state).toEqual(
        USER_STATE.PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE,
      );
      expect(result.attendanceParams).not.toBeNull();
      expect(result.attendanceParams.affiliatedCompanyType).toEqual(
        body.affiliatedCompanyType,
      );
      expect(result.attendanceParams.affiliatedCompany).toEqual(
        body.affiliatedCompany,
      );
      expect(result.attendanceParams.attendanceApproved).toEqual(
        body.attendanceApproved,
      );
      expect(result.attendanceParams.isAttendanceApprovedForceTrue).toEqual(
        body.attendanceApproved,
      );

      const [
        contractorPermission,
        contractorPermissionProfile,
        partnerCompanyPermission,
        partnerCompanyPermissionProfile,
        tongPlacePermission,
        tongPlacePermissionProfile,
        teamPermission,
        teamPermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.findOne({
          where: { user: result.user.uuid, contractor: contractor.uuid },
        }),
        contractorPermissionProfilesRepository.findOne({
          where: {
            userUUID: result.user.uuid,
            contractorUUID: contractor.uuid,
          },
        }),
        partnerCompanyPermissionsRepository.findOne({
          where: {
            user: result.user.uuid,
            partnerCompany: partnerCompany.uuid,
          },
        }),
        partnerCompanyPermissionProfilesRepository.findOne({
          where: {
            userUUID: result.user.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          },
        }),
        tongPlacePermissionsRepository.findOne({
          where: { user: result.user.uuid, tongPlace: tongPlace.uuid },
        }),
        tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: result.user.uuid, tongPlaceUUID: tongPlace.uuid },
        }),
        teamPermissionsRepository.findOne({
          where: { user: result.user.uuid, team: team.uuid },
        }),
        teamPermissionProfilesRepository.findOne({
          where: { userUUID: result.user.uuid, teamUUID: team.uuid },
        }),
      ]);
      expect(contractorPermission.user).toEqual(result.user.uuid);
      expect(contractorPermission.state).toEqual(PERMISSION_STATE.ALLOWED);
      expect(contractorPermissionProfile.affiliation).toEqual(contractor.name);
      expect(partnerCompanyPermission).toBeNull();
      expect(partnerCompanyPermissionProfile).toBeNull();
      expect(tongPlacePermission.user).toEqual(result.user.uuid);
      expect(tongPlacePermission.state).toEqual(PERMISSION_STATE.ALLOWED);
      expect(tongPlacePermissionProfile.affiliation).toEqual(
        body.affiliatedCompany,
      );
      expect(teamPermission.user).toEqual(result.user.uuid);
      expect(teamPermission.state).toEqual(PERMISSION_STATE.ALLOWED);
      expect(teamPermissionProfile.affiliation).toEqual(team.name);
    });
    it(`should return success create user and attendance params (partner company)`, async () => {
      const body = new CreateUserWithShortURL({
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
        affiliatedCompany: partnerCompany.name,
        partnerCompanyUUID: partnerCompany.uuid,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        tongPlaceUUID: tongPlace.uuid,
        providerUUID: signInUser.user.uuid,
        name: '신규가입자',
        birthDay: new Date('1999-01-01'),
        locale: 'ko-KR',
        phone: '01099998888',
        gender: GENDER_ENUM.MAN,
        nationality: '한국',
        attendanceApproved: false,
        role: USER_TYPE.CO_OWNER,
      });
      const jsonEncrypt = encrypt(JSON.stringify(body));
      const query = new CreateUserWithShortURLQuery({
        data: jsonEncrypt,
      });

      const result = await controller.createUserWithShortURL(query);
      expect(result.user.state).toEqual(USER_STATE.PROFILE_SETTING_INITIALIZED);
      expect(result.attendanceParams).toBeNull();

      const [
        contractorPermission,
        contractorPermissionProfile,
        partnerCompanyPermission,
        partnerCompanyPermissionProfile,
        tongPlacePermission,
        tongPlacePermissionProfile,
        teamPermission,
        teamPermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.findOne({
          where: { user: result.user.uuid, contractor: contractor.uuid },
        }),
        contractorPermissionProfilesRepository.findOne({
          where: {
            userUUID: result.user.uuid,
            contractorUUID: contractor.uuid,
          },
        }),
        partnerCompanyPermissionsRepository.findOne({
          where: {
            user: result.user.uuid,
            partnerCompany: partnerCompany.uuid,
          },
        }),
        partnerCompanyPermissionProfilesRepository.findOne({
          where: {
            userUUID: result.user.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          },
        }),
        tongPlacePermissionsRepository.findOne({
          where: { user: result.user.uuid, tongPlace: tongPlace.uuid },
        }),
        tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: result.user.uuid, tongPlaceUUID: tongPlace.uuid },
        }),
        teamPermissionsRepository.findOne({
          where: { user: result.user.uuid, team: team.uuid },
        }),
        teamPermissionProfilesRepository.findOne({
          where: { userUUID: result.user.uuid, teamUUID: team.uuid },
        }),
      ]);
      expect(contractorPermission).toBeNull();
      expect(contractorPermissionProfile).toBeNull();
      expect(partnerCompanyPermission.user).toEqual(result.user.uuid);
      expect(partnerCompanyPermission.state).toEqual(PERMISSION_STATE.ALLOWED);
      expect(partnerCompanyPermissionProfile.affiliation).toEqual(
        partnerCompany.name,
      );
      expect(tongPlacePermission.user).toEqual(result.user.uuid);
      expect(tongPlacePermission.state).toEqual(PERMISSION_STATE.ALLOWED);
      expect(tongPlacePermissionProfile.affiliation).toEqual(
        body.affiliatedCompany,
      );
      expect(teamPermission.user).toEqual(result.user.uuid);
      expect(teamPermission.state).toEqual(PERMISSION_STATE.ALLOWED);
      expect(teamPermissionProfile.affiliation).toEqual(team.name);
    });
    it(`attendance test`, async () => {
      const body = new CreateUserWithShortURL({
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
        affiliatedCompany: contractor.name,
        contractorUUID: contractor.uuid,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        tongPlaceUUID: tongPlace.uuid,
        providerUUID: signInUser.user.uuid,
        name: '신규가입자',
        birthDay: new Date('1999-01-01'),
        locale: 'ko-KR',
        phone: '01099998888',
        gender: GENDER_ENUM.MAN,
        nationality: '한국',
        attendanceApproved: true,
        role: USER_TYPE.CO_OWNER,
      });
      const jsonEncrypt = encrypt(JSON.stringify(body));
      const query = new CreateUserWithShortURLQuery({
        data: jsonEncrypt,
      });
      const createUserWithShortURL = await controller.createUserWithShortURL(
        query,
      );

      const termsOfServiceAgreementParams = new TermsOfServiceAgreementDto();
      termsOfServiceAgreementParams.phone = body.phone;
      termsOfServiceAgreementParams.location = true;
      termsOfServiceAgreementParams.privacy = true;
      termsOfServiceAgreementParams.service = true;
      await controller.termsOfServiceAgreement(termsOfServiceAgreementParams);

      const temporaryAccessTokenParams = new CreateTemporaryAccessTokenDto();
      temporaryAccessTokenParams.phone = body.phone;
      const accessToken = await service.createTemporaryAccessToken(
        temporaryAccessTokenParams,
      );
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = accessToken.temporaryAccessToken;
      const decoded: any = verifyJWT(
        accessToken.temporaryAccessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
              url: '/v1/users/signature-initialize',
            };
          },
        }),
      });

      const params = new SignatureInitializeDto();
      params.phone = body.phone;
      params.signature = 'signature.png';
      params.signature_thumbnail = 'signature_thumbnail.png';
      const files = {
        signature: [
          {
            fieldname: 'signature',
            originalname: `signature${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        signature_thumbnail: [
          {
            fieldname: 'signature_thumbnail',
            originalname: `signature_thumbnail${params.phone}.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      await controller.signatureInitialize(
        params,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      // 서버에서 임시 비밀번호를 만들어 문자로 보내기 때문에 테스트용 비밀번호로 변경
      const resetPasswordParams = new ResetPasswordDto();
      resetPasswordParams.phone = body.phone;
      resetPasswordParams.password = '123456';
      await controller.resetPassword(resetPasswordParams);
      const createdUserSignInParams = new SignInUserDto();
      createdUserSignInParams.phone = resetPasswordParams.phone;
      createdUserSignInParams.password = resetPasswordParams.password;
      const createdUserSignIn = await controller.signInUser(
        createdUserSignInParams,
      );

      const attendanceHeaders = new AuthorizationHeaderDTO();
      attendanceHeaders.authorization = createdUserSignIn.accessToken;
      const attendanceDecoded: any = verifyJWT(
        createdUserSignIn.accessToken,
        process.env.JWT_SECRET,
      );
      const attendanceDecodedToken: TAuthGuardDataTypes = {};
      attendanceDecodedToken.user = attendanceDecoded;
      const attendanceMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: attendanceHeaders,
              decodedToken: attendanceDecodedToken,
            };
          },
        }),
      });

      // attendance params
      const attendanceParams = createUserWithShortURL.attendanceParams;
      attendanceParams.attendanceTime = new Date();

      await tongPlaceAttendancesController.createTongPlaceAttendance(
        attendanceParams,
        attendanceMockContext.switchToHttp().getRequest() as any,
      );

      const [
        contractorAttendance,
        contractorAttendanceInfo,
        partnerCompanyAttendance,
        partnerCompanyAttendanceInfo,
        tongPlaceAttendance,
        tongPlaceAttendanceInfo,
      ] = await Promise.all([
        contractorAttendancesRepository.find({
          where: { user: Equal(createdUserSignIn.user.uuid) },
        }),
        contractorAttendanceInfosRepository.find({
          where: { userUUID: Equal(createdUserSignIn.user.uuid) },
        }),
        partnerCompanyAttendancesRepository.find({
          where: { user: Equal(createdUserSignIn.user.uuid) },
        }),
        partnerCompanyAttendanceInfosRepository.find({
          where: { userUUID: Equal(createdUserSignIn.user.uuid) },
        }),
        tongPlaceAttendancesRepository.find({
          where: { user: Equal(createdUserSignIn.user.uuid) },
        }),
        tongPlaceAttendanceInfosRepository.find({
          where: { userUUID: Equal(createdUserSignIn.user.uuid) },
        }),
      ]);

      expect(contractorAttendance[0].attendanceApproved).toBeTruthy();
      expect(contractorAttendance[0].role).toEqual(USER_TYPE.CO_OWNER);
      expect(contractorAttendanceInfo[0].attendanceApproved).toBeTruthy();
      expect(contractorAttendanceInfo[0].role).toEqual(USER_TYPE.CO_OWNER);
      expect(partnerCompanyAttendance).toHaveLength(0);
      expect(partnerCompanyAttendanceInfo).toHaveLength(0);
      expect(tongPlaceAttendance[0].attendanceApproved).toBeTruthy();
      expect(tongPlaceAttendance[0].role).toEqual(USER_TYPE.CO_OWNER);
      expect(tongPlaceAttendanceInfo[0].attendanceApproved).toBeTruthy();
      expect(tongPlaceAttendanceInfo[0].role).toEqual(USER_TYPE.CO_OWNER);
    });
  });
  describe(`${UsersService.name} updateDeviceToken spec`, () => {
    let user: createTestUserResult;
    beforeEach(async () => {
      user = await createTestUser(controller, multerService, redisService);
    });
    it(`should return success update device token`, async () => {
      expect(user.deviceToken).toBeNull();
      const params = new UpdateDeviceTokenDto();
      params.userUUID = user.uuid;
      params.deviceToken = 'new Device Token';
      const result = await service.updateDeviceToken(params);
      expect(result.deviceToken).toEqual(params.deviceToken);
    });
  });
});
