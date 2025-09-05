import { Test, TestingModule } from '@nestjs/testing';
import { StatusService } from './status.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { Status } from './entities/status.entity';
import { DatabaseModule } from '../../database/database.module';
import { HttpService } from '@nestjs/axios';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import {
  ExecutionContext,
  HttpStatus,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { StatusModule } from './status.module';
import { statusProvider } from './status.provider';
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
  STATUS_REPOSITORY,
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
import { HealthStatusEnum } from './enums/health-status-enum';
import { CreateStatusDto } from './dto/create-status-body.dto';
import { addDays } from 'date-fns';
import { createTestUser, isErrorNull } from '../../utils/TestUtil';
import { FindAllStatusDto } from './dto/find-status.dto';
import {
  DEFAULT_PAGE_ITEM_COUNT,
  DEFAULT_PAGE_NO,
} from '../../base/pageNation';
import { INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { DeleteStatusDto } from './dto/delete-status.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { UpdateStatusDto } from './dto/update-status.dto';
import { instanceToPlain } from 'class-transformer';
import { AwsModule } from '../../aws/aws.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import { StatusController } from './status.controller';
import { UsersController } from '../users/users.controller';
import { UsersService } from '../users/users.service';
import { AuthTemporaryAuthorizationCodeService } from '../auth-temporary-authorization-code/auth-temporary-authorization-code.service';
import { ContractorsController } from '../contractors/contractors.controller';
import { ContractorAttendancesController } from '../contractor-attendances/contractor-attendances.controller';
import { ContractorAttendanceInfosController } from '../contractor-attendance-infos/contractor-attendance-infos.controller';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { PartnerCompanyAttendancesController } from '../partner-company-attendances/partner-company-attendances.controller';
import { PartnerCompanyAttendanceInfosController } from '../partner-company-attendance-infos/partner-company-attendance-infos.controller';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { TongPlaceAttendanceInfosController } from '../tong-place-attendance-infos/tong-place-attendance-infos.controller';
import { TeamsController } from '../teams/teams.controller';
import { JobTitlesController } from '../job-titles/job-titles.controller';
import { ProfilesService } from '../profiles/profiles.service';
import { RedisService } from '../../redis/redis.service';
import { Redis } from 'ioredis';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { delay, Queue } from 'bullmq';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { PermissionsService } from '../permissions/permissions.service';
import { ConsentLinksService } from '../consent-links/consent-links.service';
import { ConsentLink } from '../consent-links/entities/consent-link.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { AuthTemporaryAuthorizationCode } from '../auth-temporary-authorization-code/entities/auth-temporary-authorization-code.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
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
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { authTemporaryAuthorizationCodesProviders } from '../../group-providers/auth-temporary-authorization-code.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { tongPlaceAttendanceCountsProviders } from '../../group-providers/tong-place-attendance-counts.providers';
import { tongPlaceAttendanceInfosProviders } from '../../group-providers/tong-place-attendance-infos.providers';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { permissionsProviders } from '../../group-providers/permissions.providers';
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
import { app } from 'firebase-admin';
import { SignInUserDto } from '../users/dto/sign-in-user.dto';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import { GlobalConfigModule } from '../config.module';
import App = app.App;

describe('StatusService', () => {
  let controller: StatusController;
  let service: StatusService;
  let usersController: UsersController;
  let usersService: UsersService;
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

  let statusRepository: Repository<Status>;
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

  const length = 35;
  const totalLength = length * 3;
  const genParams = (healthStatusEnum: HealthStatusEnum) =>
    Array.from({ length }, (k, v) => {
      const params = new CreateStatusDto();
      params.description = `${healthStatusEnum} = ${v}`;
      params.estimatedCompletionTime = addDays(new Date(), v);
      params.healthStatus = healthStatusEnum;
      params.authorName = '관리자';
      return params;
    });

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
        StatusController,
      ],
      imports: [
        GlobalConfigModule,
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
        GlobalHttpModule,
        AwsModule,
        RemoLoggerModule.register(new Logger(StatusModule.name)),
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
      providers: [
        ...statusProvider,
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
        StatusService,
      ],
    }).compile();

    await module.init();
    controller = module.get<StatusController>(StatusController);
    service = module.get<StatusService>(StatusService);
    usersController = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);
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
    statusRepository = module.get<Repository<Status>>(STATUS_REPOSITORY);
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

    await statusRepository.delete({ parentStatusUUID: Not(IsNull()) });
    await statusRepository.delete({ uuid: Not(IsNull()) });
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

  describe('service.createOperatingNormallyStatus', () => {
    const dataSize = 3;
    let users: any;
    let admin;
    let createContractorMockContext;
    const passwordList = [];
    beforeEach(async () => {
      users = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const password = `${v.toString().padStart(4, '0')}`;
          passwordList.push(password);
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111${v.toString().padStart(4, '0')}`,
            password,
          );
        }),
      );
      admin = await usersRepository.findOne({
        where: { uuid: users[0].uuid },
        relations: {
          profile: true,
        },
      });
      await usersRepository.update({ uuid: admin.uuid }, { isAdmin: true });
      const signInParams = new SignInUserDto();
      signInParams.phone = admin.phone;
      signInParams.password = passwordList[0];
      const signInUser = await usersController.signInUser(signInParams);
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      createContractorMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });
    });
    it('should be defined', () => {
      expect(service.createOperatingNormallyStatus).toBeDefined();
    });
    it('should return successfully created status entity(Default case)', async () => {
      const params = new CreateStatusDto();
      params.description = 'Operating Normally';
      params.authorName = '관리자';
      const status = await service.createOperatingNormallyStatus(params);
      expect(status).toBeDefined();
      expect(status.healthStatus).toEqual(HealthStatusEnum.OperatingNormally);
      expect(status.description).toEqual(params.description);
      expect(status.issuedAt).not.toBeNull();
    });
    it('should return successfully created status entity', async () => {
      const params = new CreateStatusDto();
      params.description = 'Operating Normally';
      params.healthStatus = HealthStatusEnum.OperatingNormally;
      params.authorName = '관리자';
      const status = await service.createOperatingNormallyStatus(params);
      expect(status).toBeDefined();
      expect(status.healthStatus).toEqual(HealthStatusEnum.OperatingNormally);
      expect(status.description).toEqual(params.description);
      expect(status.issuedAt).not.toBeNull();
    });
    it('should throw InternalServerErrorException', async () => {
      const dummyError = new Error('unknown');
      jest.spyOn(statusRepository, 'save').mockImplementation(() => {
        return Promise.reject(dummyError);
      });
      const params = new CreateStatusDto();
      params.description = 'Operating Normally';
      params.healthStatus = HealthStatusEnum.OperatingNormally;
      params.authorName = '관리자';
      let isError = null;
      try {
        await service.createOperatingNormallyStatus(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(InternalServerErrorException);
      expect(isError.message).toEqual(dummyError.message);
      expect(isError.status).toEqual(HttpStatus.INTERNAL_SERVER_ERROR);
    });
  });
  describe('service.createUnNormalOperatingStatus', () => {
    const dataSize = 3;
    let users: any;
    let admin;
    let createContractorMockContext;
    const passwordList = [];
    beforeEach(async () => {
      users = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const password = `${v.toString().padStart(4, '0')}`;
          passwordList.push(password);
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111${v.toString().padStart(4, '0')}`,
            password,
          );
        }),
      );
      admin = await usersRepository.findOne({
        where: { uuid: users[0].uuid },
        relations: {
          profile: true,
        },
      });
      await usersRepository.update({ uuid: admin.uuid }, { isAdmin: true });
      const signInParams = new SignInUserDto();
      signInParams.phone = admin.phone;
      signInParams.password = passwordList[0];
      const signInUser = await usersController.signInUser(signInParams);
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      createContractorMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });
    });
    it('should be defined', () => {
      expect(service.createUnNormalOperatingStatus).toBeDefined();
    });
    it('should return successfully created InMaintenanceMode status entity', async () => {
      const params = new CreateStatusDto();
      params.description = 'In Maintenance Mode';
      params.healthStatus = HealthStatusEnum.InMaintenanceMode;
      params.authorName = '관리자';
      const status = await service.createUnNormalOperatingStatus(params);
      expect(status).toBeDefined();
      expect(status.healthStatus).toEqual(HealthStatusEnum.InMaintenanceMode);
      expect(status.description).toEqual(params.description);
      expect(status.issuedAt).not.toBeNull();
    });
    it('should return successfully created ApplyingHotfix status entity', async () => {
      const params = new CreateStatusDto();
      params.description = 'Applying Hotfix';
      params.healthStatus = HealthStatusEnum.ApplyingHotfix;
      params.authorName = '관리자';
      const status = await service.createUnNormalOperatingStatus(params);
      expect(status).toBeDefined();
      expect(status.healthStatus).toEqual(HealthStatusEnum.ApplyingHotfix);
      expect(status.description).toEqual(params.description);
      expect(status.issuedAt).not.toBeNull();
      const now = new Date();
      params.estimatedCompletionTime = now;
      const estimatedSettingStatus =
        await service.createUnNormalOperatingStatus(params);
      expect(estimatedSettingStatus).toBeDefined();
      expect(estimatedSettingStatus.healthStatus).toEqual(
        HealthStatusEnum.ApplyingHotfix,
      );
      expect(estimatedSettingStatus.description).toEqual(params.description);
      expect(estimatedSettingStatus.estimatedCompletionTime).toEqual(now);
      expect(estimatedSettingStatus.issuedAt).not.toBeNull();
    });
    it('should return successfully created InMaintenanceMode child status entity(push to parent Status)', async () => {
      const params = new CreateStatusDto();
      params.description = 'In Maintenance Mode';
      params.healthStatus = HealthStatusEnum.InMaintenanceMode;
      params.authorName = '관리자';
      const createdParentStatus = await service.createUnNormalOperatingStatus(
        params,
      );
      params.parentStatusUUID = createdParentStatus.uuid;
      const createdChildStatus = await service.createUnNormalOperatingStatus(
        params,
      );
      expect(createdChildStatus).toBeDefined();
      expect(createdChildStatus.healthStatus).toEqual(
        HealthStatusEnum.InMaintenanceMode,
      );
      expect(createdChildStatus.description).toEqual(params.description);
      expect(createdChildStatus.issuedAt).not.toBeNull();
      expect(createdChildStatus.parentStatus).not.toBeNull();
    });
    it('should throw InternalServerErrorException', async () => {
      const dummyError = new Error('unknown');
      jest.spyOn(statusRepository, 'save').mockImplementation(() => {
        throw dummyError;
      });
      const params = new CreateStatusDto();
      params.description = 'In Maintenance Mode';
      params.healthStatus = HealthStatusEnum.InMaintenanceMode;
      params.authorName = '관리자';
      let isError = null;
      try {
        await service.createUnNormalOperatingStatus(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(InternalServerErrorException);
      expect(isError.message).toEqual(dummyError.message);
      expect(isError.status).toEqual(HttpStatus.INTERNAL_SERVER_ERROR);
    });
    it('should throw InternalServerErrorException(push to parent Status)', async () => {
      const params = new CreateStatusDto();
      params.description = 'In Maintenance Mode';
      params.healthStatus = HealthStatusEnum.InMaintenanceMode;
      params.authorName = '관리자';
      const createdParentStatus = await service.createUnNormalOperatingStatus(
        params,
      );
      params.parentStatusUUID = createdParentStatus.uuid;
      const dummyError = new Error('unknown');
      let isError = null;
      jest.spyOn(service, 'getCreateChildStatusTask').mockImplementation(() => {
        return () => Promise.reject(dummyError);
      });
      try {
        await service.createUnNormalOperatingStatus(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(InternalServerErrorException);
      expect(isError.message).toEqual(INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE);
      expect(isError.status).toEqual(HttpStatus.INTERNAL_SERVER_ERROR);
    });
  });
  describe('service.findAllStatus', () => {
    let dummyList: Status[];
    beforeEach(async () => {
      const OperatingNormallyStatusParams = genParams(
        HealthStatusEnum.OperatingNormally,
      );
      const InMaintenanceModeStatusParams = genParams(
        HealthStatusEnum.InMaintenanceMode,
      );
      const ApplyingHotfixStatusParams = genParams(
        HealthStatusEnum.ApplyingHotfix,
      );
      dummyList = await Promise.all([
        ...OperatingNormallyStatusParams.map((param) =>
          service.createOperatingNormallyStatus(param),
        ),
        ...InMaintenanceModeStatusParams.map((param) =>
          service.createUnNormalOperatingStatus(param),
        ),
        ...ApplyingHotfixStatusParams.map((param) =>
          service.createUnNormalOperatingStatus(param),
        ),
      ]);
    });
    it('should return found status list', async () => {
      const query = new FindAllStatusDto();
      query.count = DEFAULT_PAGE_ITEM_COUNT;
      query.page = DEFAULT_PAGE_NO + 1;
      const executeCount = Math.ceil(totalLength / DEFAULT_PAGE_ITEM_COUNT);
      for (let page = 1; page <= executeCount; page++) {
        query.page = page;
        const statuses = await service.findAllOperatingStatus(query);
        expect(statuses).toBeDefined();
        if (page === executeCount) {
          expect(statuses.statuses.length).toEqual(
            totalLength % DEFAULT_PAGE_ITEM_COUNT,
          );
        } else if (page > executeCount) {
          expect(statuses).toBeDefined();
          expect(statuses.statuses.length).toEqual(0);
        } else {
          expect(statuses.statuses.length).toEqual(DEFAULT_PAGE_ITEM_COUNT);
        }
      }
    });
    it('should throw InternalServerExceptionError', async () => {
      const dummyError = new Error('unknown');
      jest.spyOn(statusRepository, 'findAndCount').mockImplementation(() => {
        throw dummyError;
      });
      const query = new FindAllStatusDto();
      query.count = DEFAULT_PAGE_ITEM_COUNT;
      query.page = DEFAULT_PAGE_NO + 1;
      let isError = null;
      try {
        await service.findAllOperatingStatus(query);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(InternalServerErrorException);
      expect(isError.status).toEqual(HttpStatus.INTERNAL_SERVER_ERROR);
      expect(isError.message).toEqual(dummyError.message);
    });
  });
  describe('service.deleteOne', () => {
    let dummyList: Status[];
    beforeEach(async () => {
      const OperatingNormallyStatusParams = genParams(
        HealthStatusEnum.OperatingNormally,
      );
      const InMaintenanceModeStatusParams = genParams(
        HealthStatusEnum.InMaintenanceMode,
      );
      const ApplyingHotfixStatusParams = genParams(
        HealthStatusEnum.ApplyingHotfix,
      );
      dummyList = await Promise.all([
        ...OperatingNormallyStatusParams.map((param) =>
          service.createOperatingNormallyStatus(param),
        ),
        ...InMaintenanceModeStatusParams.map((param) =>
          service.createUnNormalOperatingStatus(param),
        ),
        ...ApplyingHotfixStatusParams.map((param) =>
          service.createUnNormalOperatingStatus(param),
        ),
      ]);
    });
    it('should return successfully soft deleted result', async () => {
      const query = new DeleteStatusDto();
      query.statusUUID = dummyList[0].uuid;
      const deletedStatus = await service.deleteOne(query);
      expect(deletedStatus).not.toBeNull();
      expect(deletedStatus).toEqual(true);
    });
    it('should throw NotFoundException', async () => {
      const query = new DeleteStatusDto();
      query.statusUUID = generateUUID();
      let isError;
      try {
        await service.deleteOne(query);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
    });
  });
  describe('service.modifyStatus', () => {
    let dummyList: Status[];
    beforeEach(async () => {
      const OperatingNormallyStatusParams = genParams(
        HealthStatusEnum.OperatingNormally,
      );
      const InMaintenanceModeStatusParams = genParams(
        HealthStatusEnum.InMaintenanceMode,
      );
      const ApplyingHotfixStatusParams = genParams(
        HealthStatusEnum.ApplyingHotfix,
      );
      dummyList = await Promise.all([
        ...OperatingNormallyStatusParams.map((param) =>
          service.createOperatingNormallyStatus(param),
        ),
        ...InMaintenanceModeStatusParams.map((param) =>
          service.createUnNormalOperatingStatus(param),
        ),
        ...ApplyingHotfixStatusParams.map((param) =>
          service.createUnNormalOperatingStatus(param),
        ),
      ]);
    });
    it('should return successfully modified result', async () => {
      const params = new UpdateStatusDto();
      params.statusUUID = dummyList[0].uuid;
      params.description = 'modified test';
      params.estimatedCompletionTime = addDays(
        dummyList[0].estimatedCompletionTime,
        1,
      );
      params.isClosed = true;
      const copiedParams = Object.assign({}, instanceToPlain(params));
      delete copiedParams.statusUUID;
      const modifiedStatus = await service.modifyStatus(params);
      expect(modifiedStatus).not.toBeNull();
      expect(modifiedStatus.uuid).toEqual(dummyList[0].uuid);
      Object.entries(copiedParams).forEach(([key, value]) => {
        expect(modifiedStatus[key]).toEqual(value);
      });
    });
    it('should throw NotFoundException', async () => {
      const params = new UpdateStatusDto();
      params.statusUUID = generateUUID();
      params.description = 'modified test';
      params.estimatedCompletionTime = addDays(
        dummyList[0].estimatedCompletionTime,
        1,
      );
      params.isClosed = true;
      let isError;
      try {
        await service.modifyStatus(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.status).toEqual(HttpStatus.NOT_FOUND);
    });
    it('should throw InternalServerErrorException', async () => {
      jest.spyOn(service, 'getModifyStatusTask').mockImplementation(() => {
        return () => Promise.reject(new Error('Unknown'));
      });
      const params = new UpdateStatusDto();
      params.statusUUID = generateUUID();
      params.description = 'modified test';
      params.estimatedCompletionTime = addDays(
        dummyList[0].estimatedCompletionTime,
        1,
      );
      params.isClosed = true;
      let isError;
      try {
        await service.modifyStatus(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(InternalServerErrorException);
      expect(isError.status).toEqual(HttpStatus.INTERNAL_SERVER_ERROR);
    });
  });
  describe('service.isOperatingNormally', () => {
    let normalStatus: Status;
    let maintenanceStatus: Status;
    let hotfixStatus: Status;
    beforeEach(async () => {
      const OperatingNormallyStatusParams = genParams(
        HealthStatusEnum.OperatingNormally,
      );
      const InMaintenanceModeStatusParams = genParams(
        HealthStatusEnum.InMaintenanceMode,
      );
      const ApplyingHotfixStatusParams = genParams(
        HealthStatusEnum.ApplyingHotfix,
      );
      const [normal, maintenance, hotfix] = await Promise.all([
        service.createOperatingNormallyStatus(OperatingNormallyStatusParams[0]),
        service.createUnNormalOperatingStatus(InMaintenanceModeStatusParams[0]),
        service.createUnNormalOperatingStatus(ApplyingHotfixStatusParams[0]),
      ]);
      normalStatus = normal;
      maintenanceStatus = maintenance;
      hotfixStatus = hotfix;
    });
    it('should return isOperatingNormally true.', async () => {
      const params = new UpdateStatusDto();
      params.statusUUID = maintenanceStatus.uuid;
      params.isClosed = true;
      await service.modifyStatus(params);
      params.statusUUID = hotfixStatus.uuid;
      await service.modifyStatus(params);
      const { isOperatingNormally, status } =
        await service.isOperatingNormally();
      expect(isOperatingNormally).toEqual(true);
      expect(status).toBeNull();
    });
    it('should return isOperatingNormally false with hotfix status.', async () => {
      const params = new UpdateStatusDto();
      params.statusUUID = maintenanceStatus.uuid;
      params.isClosed = true;
      await service.modifyStatus(params);
      const { isOperatingNormally, status } =
        await service.isOperatingNormally();
      expect(isOperatingNormally).toEqual(false);
      const copiedStatus = Object.assign({}, instanceToPlain(status));
      const copiedHotfixStatus = Object.assign(
        {},
        instanceToPlain(hotfixStatus),
      );
      delete copiedStatus.parentStatus;
      delete copiedStatus.childStatusHistoryList;
      expect(copiedStatus).toEqual(copiedHotfixStatus);
    });
    it('should return isOperatingNormally false with maintenance status.', async () => {
      const params = new UpdateStatusDto();
      params.statusUUID = hotfixStatus.uuid;
      params.isClosed = true;
      await service.modifyStatus(params);
      const { isOperatingNormally, status } =
        await service.isOperatingNormally();
      expect(isOperatingNormally).toEqual(false);
      const copiedStatus = Object.assign({}, instanceToPlain(status));
      const copiedMaintenanceStatus = Object.assign(
        {},
        instanceToPlain(maintenanceStatus),
      );
      delete copiedStatus.parentStatus;
      delete copiedStatus.childStatusHistoryList;
      expect(copiedStatus).toEqual(copiedMaintenanceStatus);
    });
  });
});
