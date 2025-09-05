import { CreateTongPlacesTransactionEntity } from './../create-tong-places-transaction/entities/create-tong-places-transaction.entity';
import { TongPlacesController } from './tong-places.controller';
import { TongPlacesService } from './tong-places.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import {
  InitializationProcessor,
  InitializationTypeEnum,
} from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { delay, Job, Queue } from 'bullmq';
import { UsersController } from '../users/users.controller';
import { AttendancesService } from '../attendances/attendances.service';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorsService } from '../contractors/contractors.service';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlace } from './entities/tong-place.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { Team } from '../teams/entities/team.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import mongoose, { Model } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { TongPlaceDocument, TongPlaceSchema } from './schemas/tongPlace.schema';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { documentsProviders } from '../../group-providers/documents.providers';
import { DatabaseModule } from '../../database/database.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ExecutionContext, Logger } from '@nestjs/common';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import {
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  CREATE_TONG_PLACES_TRANSACTION_REPOSITORY,
  DATA_SOURCE,
  DEFAULT_JOB_TITLE_TEMPLATES,
  DEFAULT_TEAM_TEMPLATES,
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
import { createTestUser, waitCompleteJobState } from '../../utils/TestUtil';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from './dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from './enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from './enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from './enum/tong-place-type.enum';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { AddContractorToTongPlaceDto } from './dto/add-contractor-to-tong-place.dto';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { TongPlaceStateEnum } from './enum/tong-place-state.enum';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { PartnerCompanyAttendanceInfosService } from '../partner-company-attendance-infos/partner-company-attendance-infos.service';
import { ContractorAttendanceInfosService } from '../contractor-attendance-infos/contractor-attendance-infos.service';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { attendanceAccidentsProviders } from '../../group-providers/attendance-accidents.providers';
import { safetyEducationMetaDataProviders } from '../../group-providers/safety-education-meta-data.providers';
import { TongPlaceAttendancesModule } from '../tong-place-attendances/tong-place-attendances.module';
import { RegisterInitJobParamsDto } from './dto/register-init-job.dto';
import { JobTitleDefaultTemplatesProviderReturnType } from '../job-titles/job-title-default-templates.provider';
import { app } from 'firebase-admin';
import { CreateTongPlacesTransactionService } from '../create-tong-places-transaction/create-tong-places-transaction.service';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { PermissionsService } from '../permissions/permissions.service';
import { CreateContractorPermissionDto } from '../permissions/dto/create-permission.dto';
import { CreateContractorPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TongPlacesController 2 spec', () => {
  let controller: TongPlacesController;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let initializationProcessor: InitializationProcessor;
  let userRemoveProcessor: UserRemoveProcessor;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let fcmProcessor: FCMProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
  let fcmQueue: Queue;
  let usersController: UsersController;
  let tongPlacesController: TongPlacesController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let partnerCompaniesController: PartnerCompaniesController;
  let service: AttendancesService;
  let jobTitlesService: JobTitlesService;
  let tongPlacesService: TongPlacesService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let teamsService: TeamsService;
  let tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService;
  let partnerCompanyAttendanceInfosService: PartnerCompanyAttendanceInfosService;
  let contractorAttendanceInfosService: ContractorAttendanceInfosService;
  let createTongPlacesTransactionsService: CreateTongPlacesTransactionService;
  let permissionsService: PermissionsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let jobTitlesRepository: Repository<JobTitle>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceCountsRepository: Repository<PartnerCompanyAttendanceCount>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let teamsRepository: Repository<Team>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;
  let defaultTeamTemplates: Array<Team>;
  let defaultJobTitleTemplates: JobTitleDefaultTemplatesProviderReturnType;
  let createTongPlacesTransactionsRepository: Repository<CreateTongPlacesTransactionEntity>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        UsersController,
        TongPlacesController,
        TongPlaceAttendancesController,
        PartnerCompaniesController,
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...attendancesProviders,
        ...attendanceCountsProviders,
        ...contractorsProviders,
        ...partnerCompaniesProviders,
        ...tongPlacesProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
        ...permissionsProviders,
        ...attendanceAccidentsProviders,
        ...documentsProviders,
        ...safetyEducationMetaDataProviders,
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
        RemoLoggerModule.register(new Logger(TongPlaceAttendancesModule.name)),
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    controller = module.get<TongPlacesController>(TongPlacesController);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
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
    usersController = module.get<UsersController>(UsersController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    service = module.get<AttendancesService>(AttendancesService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    teamsService = module.get<TeamsService>(TeamsService);
    tongPlaceAttendanceInfosService =
      module.get<TongPlaceAttendanceInfosService>(
        TongPlaceAttendanceInfosService,
      );
    partnerCompanyAttendanceInfosService =
      module.get<PartnerCompanyAttendanceInfosService>(
        PartnerCompanyAttendanceInfosService,
      );
    contractorAttendanceInfosService =
      module.get<ContractorAttendanceInfosService>(
        ContractorAttendanceInfosService,
      );
    createTongPlacesTransactionsService =
      module.get<CreateTongPlacesTransactionService>(
        CreateTongPlacesTransactionService,
      );
    permissionsService = module.get<PermissionsService>(PermissionsService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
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
    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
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
    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
    );
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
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
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
    );
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
    joinsRepository = module.get<Repository<PartnerCompanyJoinToTongPlace>>(
      PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
    );
    defaultTeamTemplates = module.get<Array<Team>>(DEFAULT_TEAM_TEMPLATES);
    defaultJobTitleTemplates =
      module.get<JobTitleDefaultTemplatesProviderReturnType>(
        DEFAULT_JOB_TITLE_TEMPLATES,
      );
    createTongPlacesTransactionsRepository = module.get<
      Repository<CreateTongPlacesTransactionEntity>
    >(CREATE_TONG_PLACES_TRANSACTION_REPOSITORY);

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

    // job title & join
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
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    // resource
    await createTongPlacesTransactionsRepository.delete({
      uuid: Not(IsNull()),
    });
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
  describe('initiateInitializationContractor spec', () => {
    const dataSize = 5;
    let signInUser;
    let contractor;
    let tongPlace;
    let partnerCompany;
    let jobTitle;
    let team;
    let attendanceList;
    let templateTeam;
    let templateJobTitle;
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

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = `(주)모리`;
      partnerCompanyBody.businessRegisterNumber = `1234567890`;
      partnerCompanyBody.contractorUUID = contractor.uuid;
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
        },
      );

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);
      templateTeam = await teamsRepository.save(
        teamsRepository.create({
          name: '근로자',
          isTemplate: true,
          default: false,
        }),
      );
      templateJobTitle = await jobTitlesRepository.save(
        jobTitlesRepository.create({
          category: JOB_TITLE_CATEGORY.POSITION,
          occupation: '템플릿',
          position: '템플릿',
          default: true,
        }),
      );
      defaultTeamTemplates.push(templateTeam);
      jest.spyOn(defaultJobTitleTemplates, 'get').mockImplementation(() => {
        return [templateJobTitle];
      });
    });
    it('should return register job and contractor', async () => {
      expect(contractor.initializationState).toEqual(
        INITIALIZATION_STATE.CREATED,
      );
      const registerInitJobParamsDto = new RegisterInitJobParamsDto({
        jobType: InitializationTypeEnum.JobTitle,
        resourceUUID: contractor.uuid,
      });
      const result =
        await tongPlacesController.initiateInitializationContractor(
          registerInitJobParamsDto,
        );
      expect(result).toBeDefined();
      expect(result.contractor).toBeInstanceOf(Contractor);
      expect(result.contractor.uuid).toEqual(contractor.uuid);
      expect(result.contractor.initializationState).toEqual(
        INITIALIZATION_STATE.CREATED,
      );
      expect(result.jobId).toBeDefined();
      expect(result.isActive).toEqual(false);
      await initializationQueue.waitUntilReady();
      const contractorCompletedJob = await Job.fromId(
        initializationQueue,
        result.jobId,
      );
      const contractorInitJobState = await waitCompleteJobState(
        contractorCompletedJob,
      );
      expect(contractorInitJobState).toEqual('completed');
      const jobAfterContractor = await contractorsRepository.findOne({
        where: { uuid: contractor.uuid },
      });
      const jobAfterContractorTeam = await contractorTeamsRepository.find({
        where: { contractorUUID: contractor.uuid },
        relations: { team: true },
      });
      const jobAfterContractorJobTitle =
        await contractorJobTitlesRepository.find({
          where: { contractor: Equal(contractor.uuid) },
          relations: {
            jobTitle: true,
          },
        });
      expect(jobAfterContractor.initializationState).toEqual(
        INITIALIZATION_STATE.ALL_INITIALIZED,
      );
      expect(jobAfterContractorTeam.length).toEqual(1);
      expect(jobAfterContractorTeam[0].team.name).toEqual(templateTeam.name);
      expect(jobAfterContractorJobTitle.length).toEqual(1);
      const createdJobTitle = await jobAfterContractorJobTitle[0].jobTitle;
      expect(createdJobTitle.position).toEqual(templateJobTitle.position);
      expect(createdJobTitle.occupation).toEqual(templateJobTitle.occupation);
      expect(createdJobTitle.uuid).toEqual(templateJobTitle.uuid);
    });
    it('should return already all initialized contractor', async () => {
      expect(contractor.initializationState).toEqual(
        INITIALIZATION_STATE.CREATED,
      );
      const registerInitJobParamsDto = new RegisterInitJobParamsDto({
        jobType: InitializationTypeEnum.JobTitle,
        resourceUUID: contractor.uuid,
      });
      const result =
        await tongPlacesController.initiateInitializationContractor(
          registerInitJobParamsDto,
        );
      await initializationQueue.waitUntilReady();
      const contractorCompletedJob = await Job.fromId(
        initializationQueue,
        result.jobId,
      );
      const contractorInitJobState = await waitCompleteJobState(
        contractorCompletedJob,
      );
      expect(contractorInitJobState).toEqual('completed');
      const allInitializedResult =
        await tongPlacesController.initiateInitializationContractor(
          registerInitJobParamsDto,
        );
      expect(allInitializedResult).toBeDefined();
      expect(allInitializedResult.contractor).toBeInstanceOf(Contractor);
      expect(allInitializedResult.contractor.uuid).toEqual(contractor.uuid);
      expect(allInitializedResult.contractor.initializationState).toEqual(
        INITIALIZATION_STATE.ALL_INITIALIZED,
      );
      expect(allInitializedResult.jobId).toBeNull();
      expect(allInitializedResult.isActive).toEqual(false);
    });
    it.skip('should return isActive contractor', async () => {
      expect(contractor.initializationState).toEqual(
        INITIALIZATION_STATE.CREATED,
      );
      const registerInitJobParamsDto = new RegisterInitJobParamsDto({
        jobType: InitializationTypeEnum.JobTitle,
        resourceUUID: contractor.uuid,
      });
      const result =
        await tongPlacesController.initiateInitializationContractor(
          registerInitJobParamsDto,
        );
      const contractorNotCompletedJob = await Job.fromId(
        initializationQueue,
        result.jobId,
      );
      const jobState = await contractorNotCompletedJob.getState();
      const isActiveResult =
        await tongPlacesController.initiateInitializationContractor(
          registerInitJobParamsDto,
        );
      expect(contractorNotCompletedJob).toBeDefined();
      expect(jobState).toEqual('active');
      expect(isActiveResult).toBeDefined();
      expect(isActiveResult.contractor).toBeInstanceOf(Contractor);
      expect(isActiveResult.contractor.uuid).toEqual(contractor.uuid);
      expect(isActiveResult.contractor.initializationState).toEqual(
        INITIALIZATION_STATE.CREATED,
      );
      expect(isActiveResult.jobId).toBeNull();
      expect(isActiveResult.isActive).toEqual(true);
    });
  });
  describe(`${TongPlacesController.name} createTongPlacesTransaction spce`, () => {
    let signInUser;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
    });
    it(`should return contractor and createTongPlacesTransaction (INITIAL_CONTRACTOR)`, async () => {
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
      const result = await controller.createTongPlacesTransaction(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.existOrCreatedContractor).toBeInstanceOf(Contractor);
      expect(result.createTongPlacesTransaction).toBeInstanceOf(
        CreateTongPlacesTransactionEntity,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key === 'placeImg' || key === 'businessRegisterNumberImg') return;
        expect(result.createTongPlacesTransaction.createParams[key]).toEqual(
          value,
        );
      });

      const [
        contractorPermissions,
        contractorPermissionProfiles,
        tongPlacePermission,
        tongPlacePermissionProfiles,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(contractorPermissions).toHaveLength(1);
      expect(contractorPermissionProfiles).toHaveLength(1);
      expect(tongPlacePermission).toHaveLength(0);
      expect(tongPlacePermissionProfiles).toHaveLength(0);
      expect(contractorPermissions[0].role).toEqual(USER_TYPE.OWNER);
      expect(contractorPermissions[0].state).toEqual(
        PERMISSION_STATE.REQUESTED,
      );
    });
    it(`should return contractor and createTongPlacesTransaction (EXISTING_CONTRACTOR, owner make)`, async () => {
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
      /**
       * 첫 현장 만든 후 (시공사 생성)
       */
      await controller.createTongPlacesTransaction(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      body.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
      body.name = '강서23 마포 상암2';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7822';
      body.constructionType = TONG_PLACE_TYPE.ARCHITECTURE;
      body.constructionAmount = 15;
      const result = await controller.createTongPlacesTransaction(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      expect(result.existOrCreatedContractor).toBeInstanceOf(Contractor);
      expect(result.createTongPlacesTransaction).toBeInstanceOf(
        CreateTongPlacesTransactionEntity,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key === 'placeImg' || key === 'businessRegisterNumberImg') return;
        expect(result.createTongPlacesTransaction.createParams[key]).toEqual(
          value,
        );
      });

      const [
        contractorPermissions,
        contractorPermissionProfiles,
        tongPlacePermission,
        tongPlacePermissionProfiles,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(contractorPermissions).toHaveLength(1);
      expect(contractorPermissionProfiles).toHaveLength(1);
      expect(tongPlacePermission).toHaveLength(0);
      expect(tongPlacePermissionProfiles).toHaveLength(0);
      expect(contractorPermissions[0].role).toEqual(USER_TYPE.OWNER);
      expect(contractorPermissions[0].state).toEqual(
        PERMISSION_STATE.REQUESTED,
      );
    });
    it(`should return contractor and createTongPlacesTransaction (EXISTING_CONTRACTOR, other person make)`, async () => {
      const signInUser2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01099998888',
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
      /**
       * 첫 현장 만든 후 (시공사 생성)
       */
      await controller.createTongPlacesTransaction(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      /**
       * 두 번째 현장 (OWNER아닌 다른 사람)
       */
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = signInUser2.accessToken;
      const decoded2: any = verifyJWT(
        signInUser2.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken2: TAuthGuardDataTypes = {};
      decodedToken2.user = decoded2;
      const mockContext2 = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: headers2,
              decodedToken: decodedToken2,
            };
          },
        }),
      });

      body.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
      body.name = '강서23 마포 상암2';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7822';
      body.constructionType = TONG_PLACE_TYPE.ARCHITECTURE;
      body.constructionAmount = 15;
      const result = await controller.createTongPlacesTransaction(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );

      expect(result.existOrCreatedContractor).toBeInstanceOf(Contractor);
      expect(result.createTongPlacesTransaction).toBeInstanceOf(
        CreateTongPlacesTransactionEntity,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key === 'placeImg' || key === 'businessRegisterNumberImg') return;
        expect(result.createTongPlacesTransaction.createParams[key]).toEqual(
          value,
        );
      });

      const [
        contractorPermissions,
        contractorPermissionProfiles,
        tongPlacePermission,
        tongPlacePermissionProfiles,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(contractorPermissions).toHaveLength(2);
      expect(contractorPermissionProfiles).toHaveLength(2);
      expect(tongPlacePermission).toHaveLength(0);
      expect(tongPlacePermissionProfiles).toHaveLength(0);
      contractorPermissions.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(item.contractor).toEqual(result.existOrCreatedContractor.uuid);
        if (item.user === signInUser.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (item.user === signInUser2.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        }
      });
    });
    it(`should return contractor and createTongPlacesTransaction (EXISTING_CONTRACTOR, co_owner make)`, async () => {
      const signInUser2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01099998888',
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
      /**
       * 첫 현장 만든 후 (시공사 생성)
       */
      const firstResult = await controller.createTongPlacesTransaction(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      /**
       * 두 번째 현장 (CO_OWNER)
       */
      await permissionsService.contractorPermissionAndPermissionProfile(
        new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.CO_OWNER,
          userUUID: signInUser2.user.uuid,
          contractorUUID: firstResult.existOrCreatedContractor.uuid,
        }),
        new CreateContractorPermissionProfileDto({
          userUUID: signInUser2.user.uuid,
          contractorUUID: firstResult.existOrCreatedContractor.uuid,
          state: PERMISSION_STATE.ALLOWED,
          affiliation: firstResult.existOrCreatedContractor.name,
        }),
      );
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = signInUser2.accessToken;
      const decoded2: any = verifyJWT(
        signInUser2.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken2: TAuthGuardDataTypes = {};
      decodedToken2.user = decoded2;
      const mockContext2 = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: headers2,
              decodedToken: decodedToken2,
            };
          },
        }),
      });

      body.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
      body.name = '강서23 마포 상암2';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7822';
      body.constructionType = TONG_PLACE_TYPE.ARCHITECTURE;
      body.constructionAmount = 15;
      const result = await controller.createTongPlacesTransaction(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );

      expect(result.existOrCreatedContractor).toBeInstanceOf(Contractor);
      expect(result.createTongPlacesTransaction).toBeInstanceOf(
        CreateTongPlacesTransactionEntity,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key === 'placeImg' || key === 'businessRegisterNumberImg') return;
        expect(result.createTongPlacesTransaction.createParams[key]).toEqual(
          value,
        );
      });

      const [
        contractorPermissions,
        contractorPermissionProfiles,
        tongPlacePermission,
        tongPlacePermissionProfiles,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(contractorPermissions).toHaveLength(2);
      expect(contractorPermissionProfiles).toHaveLength(2);
      expect(tongPlacePermission).toHaveLength(0);
      expect(tongPlacePermissionProfiles).toHaveLength(0);
      contractorPermissions.forEach((item) => {
        expect(item.contractor).toEqual(result.existOrCreatedContractor.uuid);
        if (item.user === signInUser.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
          expect(item.state).toEqual(PERMISSION_STATE.REQUESTED); // 아직 승인 못받아서 REQUESTED
        } else if (item.user === signInUser2.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        }
      });
    });
  });
});
