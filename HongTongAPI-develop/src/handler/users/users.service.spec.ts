import { addDays } from 'date-fns';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY,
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
  TEAM_ATTENDANCES_REPOSITORY,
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
import { Profile } from '../profiles/entities/profile.entity';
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
import { UsersController } from './users.controller';
import { UsersModule } from './users.module';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { HttpService } from '@nestjs/axios';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { RemoLogger } from '../../logger/RemoLogger';
import { CreateAccountDto } from './dto/create-account.dto';
import { USER_STATE } from './enum/user-state.enum';
import { SetPasswordDto } from './dto/set-password.dto';
import { ProfilesService } from '../profiles/profiles.service';
import { TermsOfServiceAgreementDto } from './dto/terms-of-service-agreement.dto';
import { ProfileInitializeDto } from '../profiles/dto/profile-initialize.dto';
import { SignInUserDto } from './dto/sign-in-user.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { decodeJWT, verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { USER_TYPE } from './enum/user-type.enum';
import { CreateTemporaryAccessTokenDto } from './dto/create-temporary-access-token.dto';
import { RedisService } from '../../redis/redis.service';
import { Redis } from 'ioredis';
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import { GENDER_ENUM, PERMISSION_STATE } from '../../settings/QuotaManager';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { comparePassword } from '../../utils/PasswordUtil';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { delay, Queue } from 'bullmq';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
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
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import {
  AttendanceProcessor,
  SystemLeaveJobProcessState,
} from '../scehdule-queue/attendance.processor';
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
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { ContractorsController } from '../contractors/contractors.controller';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { TeamsController } from '../teams/teams.controller';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { Team } from '../teams/entities/team.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlaceAttendanceCountsProviders } from '../../group-providers/tong-place-attendance-counts.providers';
import { tongPlaceAttendanceInfosProviders } from '../../group-providers/tong-place-attendance-infos.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import { CreatePartnerCompanyBodyDto } from '../partner-companies/dto/create-partner-company.dto';
import { CreatePartnerCompanyTeamBodyDto } from '../partner-company-teams/dto/create-partner-company-team.dto';
import { JobTitlesController } from '../job-titles/job-titles.controller';
import {
  CreateJobTitleDto,
  JobTitleCreator,
} from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CREATOR } from '../job-titles/enum/job-title-category.enum';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { UpdateTongPlaceAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import { RemoveUserDto } from './dto/remove-user.dto';
import { AuthTemporaryAuthorizationCode } from '../auth-temporary-authorization-code/entities/auth-temporary-authorization-code.entity';
import { authTemporaryAuthorizationCodesProviders } from '../../group-providers/auth-temporary-authorization-code.providers';
import { AuthTemporaryAuthorizationCodeController } from '../auth-temporary-authorization-code/auth-temporary-authorization-code.controller';
import { TeamAttendance } from '../team-attendances/entities/team-attendance.entity';
import { teamAttendancesProviders } from '../../group-providers/team-attendances.providers';
import { RecoverUserDto } from './dto/recover-user.dto';
import { RefreshAccessTokenBodyDTO } from './dto/refresh-token.dto';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { CreateUserWithShortURL } from './dto/create-user-with-short-url.dto';
import { UpdateDeviceTokenDto } from './dto/update-device-token.dto';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import { SignOutUserDto } from './dto/sign-out-user.dto';
import { ConnectPlatformEnum } from './enum/connect-type.enum';
import App = app.App;

describe('UsersService', () => {
  let service: UsersService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let httpService: HttpService;
  let authCodesController: AuthTemporaryAuthorizationCodeController;
  let usersController: UsersController;
  let contractorsController: ContractorsController;
  let partnerCompaniesController: PartnerCompaniesController;
  let tongPlacesController: TongPlacesController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let teamsController: TeamsController;
  let jobTitlesController: JobTitlesController;

  let profilesService: ProfilesService;
  let redisService: RedisService;
  let redis: Redis;
  let multerService: MulterService;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let initializationProcessor: InitializationProcessor;
  let userRemoveProcessor: UserRemoveProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let fcmProcessor: FCMProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
  let fcmQueue: Queue;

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
  let teamAttendancesRepository: Repository<TeamAttendance>;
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
        AuthTemporaryAuthorizationCodeController,
        UsersController,
        ContractorsController,
        PartnerCompaniesController,
        TongPlacesController,
        TongPlaceAttendancesController,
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
        ...teamAttendancesProviders,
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
        RemoThrottlerModule,
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    service = module.get<UsersService>(UsersService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    httpService = module.get<HttpService>(HttpService);
    authCodesController = module.get<AuthTemporaryAuthorizationCodeController>(
      AuthTemporaryAuthorizationCodeController,
    );
    usersController = module.get<UsersController>(UsersController);
    contractorsController = module.get<ContractorsController>(
      ContractorsController,
    );
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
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
    teamAttendancesRepository = module.get<Repository<TeamAttendance>>(
      TEAM_ATTENDANCES_REPOSITORY,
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
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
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
    await teamAttendancesRepository.delete({ uuid: Not(IsNull()) });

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

  describe(`${UsersService.name} createTemporaryAccessToken spec`, () => {
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      await service.createAccount(createParams);

      const setPasswordParams = new SetPasswordDto();
      setPasswordParams.phone = '01011112222';
      setPasswordParams.password = '123456';
      await service.setPassword(setPasswordParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success temporary access token`, async () => {
        const params = new CreateTemporaryAccessTokenDto();
        params.phone = '01011112222';
        const result = await service.createTemporaryAccessToken(params);
        expect(result).toBeDefined();

        const decodedToken = decodeJWT(result.temporaryAccessToken) as any;
        expect(decodedToken.user.uuid).toBeDefined();
      });
      it(`should return NotFoundException`, async () => {
        const params = new CreateTemporaryAccessTokenDto();
        params.phone = '01011112223';

        let isError = null;
        try {
          await service.createTemporaryAccessToken(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success temporary access token`, async () => {
        const params = new CreateTemporaryAccessTokenDto();
        params.phone = '01011112222';
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTemporaryAccessToken(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();

        const decodedToken = decodeJWT(result.temporaryAccessToken) as any;
        expect(decodedToken.user.uuid).toBeDefined();
      });
      it(`should return NotFoundException`, async () => {
        const params = new CreateTemporaryAccessTokenDto();
        params.phone = '01011112223';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTemporaryAccessToken(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
    });
  });
  describe(`${UsersService.name} createAccount spec`, () => {
    describe(`not queryRunner`, () => {
      it(`should return create account`, async () => {
        const params = new CreateAccountDto();
        params.locale = 'ko-KR';
        params.phone = '01011112222';
        const result = await service.createAccount(params);
        expect(result).toBeDefined();
        expect(result.state).toEqual(USER_STATE.NEED_PASSWORD_SET);
        expect(result.locale).toEqual(params.locale);
        expect(result.password).not.toBeDefined();
      });
      it(`should return ForbiddenException (state NEED_PASSWORD_SET)`, async () => {
        const params = new CreateAccountDto();
        params.locale = 'ko-KR';
        params.phone = '01011112222';
        await service.createAccount(params);

        let isError = null;
        try {
          await service.createAccount(params);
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
        await service.createAccount(params);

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
          await service.createAccount(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(`${CONFLICT_RESPONSE_MESSAGE} user.`);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return create account`, async () => {
        const params = new CreateAccountDto();
        params.locale = 'ko-KR';
        params.phone = '01011112222';
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createAccount(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        expect(result.state).toEqual(USER_STATE.NEED_PASSWORD_SET);
        expect(result.locale).toEqual(params.locale);
        expect(result.password).not.toBeDefined();
      });
      it(`should return ForbiddenException (state NEED_PASSWORD_SET)`, async () => {
        const params = new CreateAccountDto();
        params.locale = 'ko-KR';
        params.phone = '01011112222';
        await service.createAccount(params);

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createAccount(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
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
        await service.createAccount(params);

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
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createAccount(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(`${CONFLICT_RESPONSE_MESSAGE} user.`);
      });
    });
  });
  describe(`${UsersService.name} setPassword spec`, () => {
    let user: createTestUserResult;
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      user = await service.createAccount(createParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success set password`, async () => {
        const params = new SetPasswordDto();
        params.password = '123456';
        params.phone = '01011112222';

        const result = await service.setPassword(params);
        expect(result.phone).toEqual(params.phone);
        expect(result.state).toEqual(USER_STATE.ACCOUNT_INITIALIZED);
        expect(result.password).not.toBeDefined();
      });
      it(`should return NotFoundException user`, async () => {
        const params = new SetPasswordDto();
        params.password = '123456';
        params.phone = '01022223333';

        let isError = null;
        try {
          await service.setPassword(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return ConflictException`, async () => {
        await usersRepository.update(
          { uuid: user.uuid },
          { state: USER_STATE.ACCOUNT_INITIALIZED },
        );
        const params = new SetPasswordDto();
        params.password = '123456';
        params.phone = '01011112222';

        let isError = null;
        try {
          await service.setPassword(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} already password set user.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success set password`, async () => {
        const params = new SetPasswordDto();
        params.password = '123456';
        params.phone = '01011112222';

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.setPassword(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.phone).toEqual(params.phone);
        expect(result.state).toEqual(USER_STATE.ACCOUNT_INITIALIZED);
        expect(result.password).not.toBeDefined();
      });
      it(`should return NotFoundException user`, async () => {
        const params = new SetPasswordDto();
        params.password = '123456';
        params.phone = '01022223333';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.setPassword(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return ConflictException`, async () => {
        await usersRepository.update(
          { uuid: user.uuid },
          { state: USER_STATE.ACCOUNT_INITIALIZED },
        );
        const params = new SetPasswordDto();
        params.password = '123456';
        params.phone = '01011112222';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.setPassword(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} already password set user.`,
        );
      });
    });
  });
  describe(`${UsersService.name} termsOfServiceAgreement spec`, () => {
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      await service.createAccount(createParams);

      const accountInitializeParams = new SetPasswordDto();
      accountInitializeParams.password = '123456';
      accountInitializeParams.phone = '01011112222';
      await service.setPassword(accountInitializeParams);

      const profileInitializeParams = new ProfileInitializeDto();
      profileInitializeParams.phone = '01011112222';
      profileInitializeParams.name = '김리모';
      profileInitializeParams.birthDay = new Date('1999-01-01');
      profileInitializeParams.gender = GENDER_ENUM.WOMAN;
      profileInitializeParams.nationality = '한국';
      await profilesService.profileInitialize(profileInitializeParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update agreement`, async () => {
        const params = new TermsOfServiceAgreementDto();
        params.phone = '01011112222';
        params.service = true;
        params.privacy = true;
        params.location = true;

        const result = await service.termsOfServiceAgreement(params);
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
          await service.termsOfServiceAgreement(params);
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
          await service.termsOfServiceAgreement(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update agreement`, async () => {
        const params = new TermsOfServiceAgreementDto();
        params.phone = '01011112222';
        params.service = true;
        params.privacy = true;
        params.location = true;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.termsOfServiceAgreement(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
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

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.termsOfServiceAgreement(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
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
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.termsOfServiceAgreement(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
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
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.termsOfServiceAgreement(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
    });
  });
  describe(`${UsersService.name} signInUser spec`, () => {
    const dataSize = 10;
    beforeEach(async () => {
      await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111${v.toString().padStart(4, '0')}`,
            `00${v.toString().padStart(4, '0')}`,
          );
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success sign in`, async () => {
        const signInList = await Promise.all(
          Array.from({ length: dataSize }, (k, v) => {
            const params = new SignInUserDto();
            params.phone = `0101111${v.toString().padStart(4, '0')}`;
            params.password = `00${v.toString().padStart(4, '0')}`;
            params.deviceToken = 'deviceToken';
            return service.signInUser(params);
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
        params.password = '123456';
        params.deviceToken = 'deviceToken';
        let isError = null;
        try {
          await service.signInUser(params);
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
        params.password = '123456';
        params.deviceToken = 'deviceToken';
        let isError = null;
        try {
          await service.signInUser(params);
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
    });
    describe(`queryRunner`, () => {
      it(`should return success sign in`, async () => {
        const signInList = await Promise.all(
          Array.from({ length: dataSize }, (k, v) => {
            const params = new SignInUserDto();
            params.phone = `0101111${v.toString().padStart(4, '0')}`;
            params.password = `00${v.toString().padStart(4, '0')}`;
            params.deviceToken = 'deviceToken';
            return executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return await service.signInUser(params, queryRunner);
              },
              getSerializedErrorHandler(logger),
            );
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
        params.password = '123456';
        params.deviceToken = 'deviceToken';
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.signInUser(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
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
        params.password = '123456';
        params.deviceToken = 'deviceToken';
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.signInUser(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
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
    });
    describe(`verifyUser spec`, () => {
      it(`should return deleted user and null(token)`, async () => {
        await usersRepository.softDelete({
          phone: '01011110001',
        });

        const params = new SignInUserDto();
        params.phone = '01011110001';
        params.password = '000001';
        const result = await service.signInUser(params);
        expect(result.user.deletedAt).not.toBeNull();
        expect(result.accessToken).toBeNull();
        expect(result.refreshToken).toBeNull();
      });
    });
  });
  describe.skip(`${UsersService.name} signInUser dataSize 1000 spec`, () => {
    const dataSize = 1000;
    beforeEach(async () => {
      await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111${v.toString().padStart(4, '0')}`,
            `00${v.toString().padStart(4, '0')}`,
          );
        }),
      );
    });
    it(`should return success sign in`, async () => {
      // not queryRunner
      const notQueryRunner = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new SignInUserDto();
          params.phone = `0101111${v.toString().padStart(4, '0')}`;
          params.password = `00${v.toString().padStart(4, '0')}`;
          params.deviceToken = 'deviceToken';
          return service.signInUser(params);
        }),
      );
      notQueryRunner.forEach((item, idx) => {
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
      });
      const queryRunner = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new SignInUserDto();
          params.phone = `0101111${v.toString().padStart(4, '0')}`;
          params.password = `00${v.toString().padStart(4, '0')}`;
          params.deviceToken = 'deviceToken';
          return executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.signInUser(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        }),
      );
      queryRunner.forEach((item, idx) => {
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
      });
    });
  });
  describe.skip(`${UsersService.name} userTokenPayload spec`, () => {
    let signInUser: createTestUserResult;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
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
      const files = {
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
      await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      const body2 = new CreateTongPlaceBodyDto();
      body2.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
      body2.name = '성북14';
      body2.placeImg = 'image2.png';
      body2.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body2.contractorName = '(주)리모';
      body2.contractorBusinessRegisterNumber = '123-56-78944';
      body2.constructionStartDate = new Date('2023-12-13');
      body2.constructionEndDate = new Date('2024-10-01');
      body2.address = '서울특별시 성북구';
      body2.addressDetail = '동소문로 000';
      body2.tongPlaceNumber = '070-2481-1111';
      body2.constructionType = TONG_PLACE_TYPE.ARCHITECTURE;
      body2.constructionAmount = 15;
      const files2 = {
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
      await tongPlacesController.createTongPlace(
        body2,
        files2,
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return related permission uuid`, async () => {
        const result = await service.userTokenPayload(signInUser.user.uuid);
        const contractorList = (await contractorsRepository.find()).map(
          (item) => item.uuid,
        );
        const tongPlaceList = (await tongPlacesRepository.find()).map(
          (item) => item.uuid,
        );
        const contractorKeys = Object.keys(result.Contractor);
        const tongPlaceKeys = Object.keys(result.TongPlace);

        contractorKeys.forEach((item) => {
          expect(contractorList).toContain(item);
          expect(result.Contractor[item]).toContain(USER_TYPE.OWNER);
          expect(result.Contractor[item]).toContain(USER_TYPE.CO_OWNER);
        });
        tongPlaceKeys.forEach((item) => {
          expect(tongPlaceList).toContain(item);
          expect(result.TongPlace[item]).toContain(USER_TYPE.OWNER);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return related permission uuid`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.userTokenPayload(
              signInUser.user.uuid,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const contractorList = (await contractorsRepository.find()).map(
          (item) => item.uuid,
        );
        const tongPlaceList = (await tongPlacesRepository.find()).map(
          (item) => item.uuid,
        );
        const contractorKeys = Object.keys(result.Contractor);
        const tongPlaceKeys = Object.keys(result.TongPlace);

        contractorKeys.forEach((item) => {
          expect(contractorList).toContain(item);
          expect(result.Contractor[item]).toContain(USER_TYPE.OWNER);
          expect(result.Contractor[item]).toContain(USER_TYPE.CO_OWNER);
        });
        tongPlaceKeys.forEach((item) => {
          expect(tongPlaceList).toContain(item);
          expect(result.TongPlace[item]).toContain(USER_TYPE.OWNER);
        });
      });
    });
  });
  describe(`${UsersService.name} resetPassword`, () => {
    let user: createTestUserResult;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
    });
    describe(`not queryRunner`, () => {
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
    describe(`queryRunner`, () => {
      it(`should return success reset password`, async () => {
        const params = new ResetPasswordDto();
        params.phone = user.phone;
        params.password = 'remo1234!';
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.resetPassword(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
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
  });
  describe(`${UsersService.name} removeUser`, () => {
    let remoAdmin: createTestUserResult;
    let resourceAdmin: createTestUserResult;
    let commonUser: createTestUserResult;
    let contractor: Contractor;
    let tongPlace;
    let partnerCompany: PartnerCompany;
    let team: Team;
    let jobTitle: JobTitle;
    let remoAdminMockContext: DeepMocked<ExecutionContext>;
    let resourceAdminMockContext: DeepMocked<ExecutionContext>;
    let commonUserMockContext: DeepMocked<ExecutionContext>;
    beforeEach(async () => {
      remoAdmin = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      resourceAdmin = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01022225555`,
      );
      commonUser = await createTestUser(
        usersController,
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
    });
    it(`should return success remove user`, async () => {
      const params = new RemoveUserDto({
        userUUID: commonUser.user.uuid,
        phone: commonUser.user.profile.user,
      });
      const result = await service.removeUser(params);
      expect(result.deletedAt).not.toBeNull();
      expect(result.state).toEqual(USER_STATE.REMOVED);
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
        usersRepository.findOne({
          withDeleted: true,
          where: { uuid: commonUser.user.uuid },
        }),
        profilesRepository.findOne({
          withDeleted: true,
          where: { owner: { uuid: commonUser.user.uuid } },
        }),
        authCodesRepository.find({
          withDeleted: true,
          where: { phone: commonUser.user.profile.phone },
        }),
        contractorPermissionsRepository.find({
          withDeleted: true,
          where: { user: commonUser.user.uuid },
        }),
        partnerCompanyPermissionsRepository.find({
          withDeleted: true,
          where: { user: commonUser.user.uuid },
        }),
        tongPlacePermissionsRepository.find({
          withDeleted: true,
          where: { user: commonUser.user.uuid },
        }),
        teamPermissionsRepository.find({
          withDeleted: true,
          where: { user: commonUser.user.uuid },
        }),
        contractorPermissionProfilesRepository.find({
          withDeleted: true,
          where: { userUUID: commonUser.user.uuid },
        }),
        partnerCompanyPermissionProfilesRepository.find({
          withDeleted: true,
          where: { userUUID: commonUser.user.uuid },
        }),
        tongPlacePermissionProfilesRepository.find({
          withDeleted: true,
          where: { userUUID: commonUser.user.uuid },
        }),
        teamPermissionProfilesRepository.find({
          withDeleted: true,
          where: { userUUID: commonUser.user.uuid },
        }),
        contractorAttendancesRepository.find({
          withDeleted: true,
          where: { user: commonUser.user.uuid },
        }),
        partnerCompanyAttendancesRepository.find({
          withDeleted: true,
          where: { user: commonUser.user.uuid },
        }),
        tongPlaceAttendancesRepository.find({
          withDeleted: true,
          where: { user: commonUser.user.uuid },
        }),
        teamAttendancesRepository.find({
          withDeleted: true,
          where: { user: commonUser.user.uuid },
        }),
        contractorAttendanceInfosRepository.find({
          withDeleted: true,
          where: { userUUID: commonUser.user.uuid },
        }),
        partnerCompanyAttendanceInfosRepository.find({
          withDeleted: true,
          where: { userUUID: commonUser.user.uuid },
        }),
        tongPlaceAttendanceInfosRepository.find({
          withDeleted: true,
          where: { userUUID: commonUser.user.uuid },
        }),
      ]);

      expect(user.deletedAt).not.toBeNull();
      expect(user.state).toEqual(USER_STATE.REMOVED);
      expect(profile.deletedAt).not.toBeNull();
      expect(authCode).toHaveLength(0);
      expect(contractorPermission).toHaveLength(0);
      expect(partnerCompanyPermission).toHaveLength(0);
      expect(tongPlacePermission).toHaveLength(0);
      expect(teamPermission).toHaveLength(0);
      contractorPermissionProfile.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      partnerCompanyPermissionProfile.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      tongPlacePermissionProfile.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      teamPermissionProfile.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      contractorAttendance.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      partnerCompanyAttendance.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      tongPlaceAttendance.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      teamAttendance.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      contractorAttendanceInfo.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      partnerCompanyAttendanceInfo.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
      tongPlaceAttendanceInfo.forEach((item) => {
        expect(item.deletedAt).not.toBeNull();
      });
    });
    it(`BadRequestException when OWNER permission is exist`, async () => {
      const params = new RemoveUserDto({
        userUUID: resourceAdmin.user.uuid,
        phone: resourceAdmin.user.profile.user,
      });
      let isError = null;
      try {
        await service.removeUser(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toMatch(/permission is owner/);
    });
  });
  describe(`${UsersService.name} recoverUser`, () => {
    let user: createTestUserResult;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      const removeParams = new RemoveUserDto();
      removeParams.userUUID = user.uuid;
      removeParams.phone = '01011112222';
      await service.removeUser(removeParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover user`, async () => {
        const beforeRecoverUser = await usersRepository.findOne({
          where: { phone: '01011112222' },
        });
        expect(beforeRecoverUser).toBeNull();
        const params = new RecoverUserDto();
        params.phone = '01011112222';
        params.locale = 'ko-KR';
        const result = await service.recoverUser(params);
        expect(result.uuid).toEqual(user.uuid);
        expect(result.profile).toBeInstanceOf(Profile);
        expect(result.state).toEqual(
          USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover user`, async () => {
        const beforeRecoverUser = await usersRepository.findOne({
          where: { phone: '01011112222' },
        });
        expect(beforeRecoverUser).toBeNull();
        const params = new RecoverUserDto();
        params.phone = '01011112222';
        params.locale = 'ko-KR';
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverUser(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(user.uuid);
        expect(result.profile).toBeInstanceOf(Profile);
      });
    });
  });
  describe(`${UsersService.name} refreshAccessToken`, () => {
    let signInUser: createTestUserResult;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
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
  describe(`${UsersService.name} updateDeviceToken, removeDeviceTokenByPlatform spec`, () => {
    let user: createTestUserResult;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update device token`, async () => {
        const params = new UpdateDeviceTokenDto();
        params.userUUID = user.uuid;
        params.deviceToken = 'new Device Token';
        const result = await service.updateDeviceToken(params);
        expect(result.deviceToken).toEqual(params.deviceToken);
      });
      it('should return success deleted result', async () => {
        const params = new UpdateDeviceTokenDto();
        params.userUUID = user.uuid;
        params.deviceToken = 'new Device Token';
        const setDeviceTokenResult = await service.updateDeviceToken(params);
        expect(setDeviceTokenResult.deviceToken).toEqual(params.deviceToken);
        const signOutParams = new SignOutUserDto({
          userUUID: user.uuid,
          connectPlatform: ConnectPlatformEnum.android,
        });
        const isDeleted = await service.removeDeviceTokenByPlatform(
          signOutParams,
        );
        expect(isDeleted).toBeTruthy();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update device token`, async () => {
        const params = new UpdateDeviceTokenDto();
        params.userUUID = user.uuid;
        params.deviceToken = 'new Device Token';
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateDeviceToken(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.deviceToken).toEqual(params.deviceToken);
      });
      it('should return success deleted result', async () => {
        const params = new UpdateDeviceTokenDto();
        params.userUUID = user.uuid;
        params.deviceToken = 'new Device Token';
        const setDeviceTokenResult = await service.updateDeviceToken(params);
        expect(setDeviceTokenResult.deviceToken).toEqual(params.deviceToken);
        const signOutParams = new SignOutUserDto({
          userUUID: user.uuid,
          connectPlatform: ConnectPlatformEnum.android,
        });
        const isDeleted = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.removeDeviceTokenByPlatform(
              signOutParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(isDeleted).toBeTruthy();
      });
    });
  });
  it(`createTemporaryShortLinkToken`, () => {
    const params = new CreateUserWithShortURL({
      affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
      affiliatedCompany: '(주)리모',
      contractorUUID: 'contractorUUID',
      teamUUID: 'teamUUID',
      jobTitleUUID: 'jobTitleUUID',
      tongPlaceUUID: 'tongPlaceUUID',
      providerUUID: 'providerUUID',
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
    const result = service.createTemporaryShortLinkToken(params);
  });
});
