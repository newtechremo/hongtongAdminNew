import { ExecutionContext, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import Redis from 'ioredis';
import mongoose, { Model } from 'mongoose';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import {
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
import { DatabaseModule } from '../../database/database.module';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlaceAttendanceCountsProviders } from '../../group-providers/tong-place-attendance-counts.providers';
import { tongPlaceAttendanceInfosProviders } from '../../group-providers/tong-place-attendance-infos.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendancesController } from '../contractor-attendances/contractor-attendances.controller';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorsService } from '../contractors/contractors.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendancesController } from '../partner-company-attendances/partner-company-attendances.controller';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { PermissionsService } from '../permissions/permissions.service';
import {
  AttendanceProcessor,
  SystemLeaveJobProcessState,
} from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { TongPlaceAttendancesModule } from '../tong-place-attendances/tong-place-attendances.module';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { UsersController } from '../users/users.controller';
import { AttendanceCountsController } from './attendance-counts.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { join } from 'path';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { createTestUser } from '../../utils/TestUtil';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreatePartnerCompanyBodyDto } from '../partner-companies/dto/create-partner-company.dto';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { AddContractorToTongPlaceDto } from '../tong-places/dto/add-contractor-to-tong-place.dto';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { FindAttendanceCountDto } from './dto/find-attendance-counts.dto';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import { UpdateTongPlaceAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import { FindAttendanceCountSumDto } from './dto/find-attendance-count-sum.dto';
import { UpdateTongPlaceLeaveWorkTimeBodyDto } from '../attendances/dto/update-leave-work-time.dto';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import { CreateAttendanceAccidentBodyDto } from '../attendance-accidents/dto/create-attendance-accident.dto';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('AttendanceCountsController', () => {
  let controller: AttendanceCountsController;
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
  let contractorAttendancesController: ContractorAttendancesController;
  let partnerCompaniesController: PartnerCompaniesController;
  let partnerCompanyAttendancesController: PartnerCompanyAttendancesController;
  let tongPlacesController: TongPlacesController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let tongPlacesService: TongPlacesService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let permissionsService: PermissionsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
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
  let jobTitlesRepository: Repository<JobTitle>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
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
        AttendanceCountsController,
        UsersController,
        ContractorAttendancesController,
        PartnerCompaniesController,
        PartnerCompanyAttendancesController,
        TongPlacesController,
        TongPlaceAttendancesController,
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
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
    controller = module.get<AttendanceCountsController>(
      AttendanceCountsController,
    );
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
    contractorAttendancesController =
      module.get<ContractorAttendancesController>(
        ContractorAttendancesController,
      );
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    partnerCompanyAttendancesController =
      module.get<PartnerCompanyAttendancesController>(
        PartnerCompanyAttendancesController,
      );
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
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
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);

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
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );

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

    // resource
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

  describe(`${AttendanceCountsController.name} attendanceCountInfos spec`, () => {
    let ownerUser;
    let signInUser;
    let contractor;
    let tongPlace;
    let partnerCompany;
    let partnerCompany2;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let tongPlaceAttendance2;
    beforeEach(async () => {
      ownerUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01099998888',
      );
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

      const ownerUserHeaders = new AuthorizationHeaderDTO();
      ownerUserHeaders.authorization = ownerUser.accessToken;
      const ownerUserDecoded: any = verifyJWT(
        ownerUser.accessToken,
        process.env.JWT_SECRET,
      );
      const ownerUserDecodedToken: TAuthGuardDataTypes = {};
      ownerUserDecodedToken.user = ownerUserDecoded;
      const ownerUserMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: ownerUserHeaders,
              decodedToken: ownerUserDecodedToken,
            };
          },
        }),
      });

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = ownerUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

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
      tongPlaceParams.ownerUUID = ownerUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const addContractorToTongPlaceParams = new AddContractorToTongPlaceDto();
      addContractorToTongPlaceParams.tongPlace = tongPlace;
      addContractorToTongPlaceParams.contractor = contractor;
      await tongPlacesService.addContractorToTongPlace(
        addContractorToTongPlaceParams,
      );

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      partnerCompanyBody.tongPlaceUUID = tongPlace.uuid;
      partnerCompanyBody.contractorUUID = contractor.uuid;
      const files = {};
      partnerCompany = await partnerCompaniesController.createPartnerCompany(
        partnerCompanyBody,
        files,
        ownerUserMockContext.switchToHttp().getRequest() as any,
      );
      partnerCompanyBody.businessRegisterNumber = '1234567890';
      partnerCompanyBody.name = '(주)가나쥐';
      partnerCompany2 = await partnerCompaniesController.createPartnerCompany(
        partnerCompanyBody,
        files,
        ownerUserMockContext.switchToHttp().getRequest() as any,
      );

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = ownerUser.user.uuid;
      team = await teamsService.createTeam(teamParams);

      jest
        .spyOn(attendanceProcessor, 'processAttendanceQueue')
        .mockImplementation(() => {
          return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
        });
      const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
      attendanceBody.attendanceTime = new Date('2024-02-28T10:06:20.005Z');
      attendanceBody.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      attendanceBody.affiliatedCompany = '(주)리모';
      attendanceBody.attendanceApproved = true;
      attendanceBody.teamUUID = team.uuid;
      attendanceBody.jobTitleUUID = jobTitle.uuid;
      attendanceBody.tongPlaceUUID = tongPlace.uuid;
      attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
      attendanceBody.contractorUUID = contractor.uuid;
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );

      // 출근 승인
      await tongPlaceAttendancesController.approveTongPlaceAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        new UpdateTongPlaceAttendanceApproveDto({
          targetDay: new Date('2024-02-28T10:06:20.005Z'),
          tongPlaceUUID: tongPlace.uuid,
        }),
        mockContext.switchToHttp().getRequest() as any,
      );

      // 사고 퇴근
      const test = await tongPlaceAttendancesController.updateLeaveWorkTime(
        new UpdateTongPlaceLeaveWorkTimeBodyDto({
          leaveWorkTime: new Date('2024-02-28T15:00:00.005Z'),
          note: ATTENDANCE_NOTE.ACCIDENT_OUT,
          tongPlaceUUID: tongPlace.uuid,
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
          attendanceAccident: new CreateAttendanceAccidentBodyDto({
            accidentOccurTime: new Date('2024-02-28T11:00:00.005Z'),
            accidentReason: '난간 추락',
          }),
        }),
        mockContext.switchToHttp().getRequest() as any,
      );

      attendanceBody.attendanceTime = new Date('2024-02-28T20:06:20.005Z');
      attendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
      tongPlaceAttendance2 =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
    });
    it(`should return success return attendance infos`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const query = new FindAttendanceCountDto({
        targetDay: new Date('2024-02-28T14:06:20.005Z'),
      });

      const result = await controller.attendanceCountInfos(params, query);
      expect(result.contractorAttendanceCount).toBeDefined();
      expect(
        result.contractorAttendanceCount.standbyAttendanceCounting,
      ).toBeDefined();
      expect(result.contractorAttendanceCount.contractor).toBeInstanceOf(
        Contractor,
      );
      expect(result.partnerCompanyAttendanceCountList).toBeDefined();
      expect(result.partnerCompanyAttendanceCountList).toHaveLength(2);
      result.partnerCompanyAttendanceCountList.forEach((item) => {
        expect(item.standbyAttendanceCounting).toBeDefined();
        expect(item.partnerCompany).toBeInstanceOf(PartnerCompany);
      });
      expect(result.tongPlaceAttendanceCount).toBeDefined();
      expect(
        result.tongPlaceAttendanceCount.standbyAttendanceCounting,
      ).toBeDefined();
      expect(result.tongPlaceAttendanceCount.tongPlace).toBeInstanceOf(
        TongPlace,
      );
    });
    it(`should return counting 0 attendance infos`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const query = new FindAttendanceCountDto({
        targetDay: new Date('2024-03-30T14:06:20.005Z'),
      });

      const result = await controller.attendanceCountInfos(params, query);
      expect(result.contractorAttendanceCount).toBeDefined();
      expect(result.contractorAttendanceCount.uuid).toBeNull();
      expect(result.contractorAttendanceCount.firstAttendanceCounting).toEqual(
        0,
      );
      expect(result.contractorAttendanceCount.administratorCounting).toEqual(0);
      expect(result.contractorAttendanceCount.commonMemberCounting).toEqual(0);
      expect(
        result.contractorAttendanceCount.standbyAttendanceCounting,
      ).toEqual(0);
      result.partnerCompanyAttendanceCountList.forEach((item) => {
        expect(item).toBeDefined();
        expect(item.uuid).toBeNull();
        expect(item.firstAttendanceCounting).toEqual(0);
        expect(item.administratorCounting).toEqual(0);
        expect(item.commonMemberCounting).toEqual(0);
        expect(item.standbyAttendanceCounting).toEqual(0);
      });
      expect(result.tongPlaceAttendanceCount).toBeDefined();
      expect(result.tongPlaceAttendanceCount.uuid).toBeNull();
      expect(result.tongPlaceAttendanceCount.firstAttendanceCounting).toEqual(
        0,
      );
      expect(result.tongPlaceAttendanceCount.administratorCounting).toEqual(0);
      expect(result.tongPlaceAttendanceCount.commonMemberCounting).toEqual(0);
      expect(result.tongPlaceAttendanceCount.standbyAttendanceCounting).toEqual(
        0,
      );
    });
    it(`partner company attendance count list include null or undefined`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const query = new FindAttendanceCountDto({
        targetDay: new Date('2024-02-28T14:06:20.005Z'),
      });
      await partnerCompanyAttendanceCountsRepository.delete({
        partnerCompany: partnerCompany2.uuid,
      });

      const result = await controller.attendanceCountInfos(params, query);
      result.partnerCompanyAttendanceCountList.forEach((item) => {
        if (item.partnerCompany.uuid === partnerCompany.uuid) {
          expect(item.uuid).not.toBeNull();
        } else if (item.partnerCompany.uuid === partnerCompany2.uuid) {
          expect(item.uuid).toBeNull();
        }
      });
    });
  });
  describe(`${AttendanceCountsController.name} attendanceCountSumInfos spec`, () => {
    let signInUser;
    let signInUser2;
    let contractor;
    let tongPlace;
    let partnerCompany;
    let partnerCompany2;
    let jobTitle;
    let team;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      signInUser2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01011115555`,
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

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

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

      const addContractorToTongPlaceParams = new AddContractorToTongPlaceDto();
      addContractorToTongPlaceParams.tongPlace = tongPlace;
      addContractorToTongPlaceParams.contractor = contractor;
      await tongPlacesService.addContractorToTongPlace(
        addContractorToTongPlaceParams,
      );

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      partnerCompanyBody.tongPlaceUUID = tongPlace.uuid;
      partnerCompanyBody.contractorUUID = contractor.uuid;
      const files = {};
      partnerCompany = await partnerCompaniesController.createPartnerCompany(
        partnerCompanyBody,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      partnerCompanyBody.businessRegisterNumber = '1234567890';
      partnerCompanyBody.name = '(주)가나쥐';
      partnerCompany2 = await partnerCompaniesController.createPartnerCompany(
        partnerCompanyBody,
        files,
        mockContext.switchToHttp().getRequest() as any,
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

      jest
        .spyOn(attendanceProcessor, 'processAttendanceQueue')
        .mockImplementation(() => {
          return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
        });
      const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
      attendanceBody.attendanceTime = new Date('2024-02-09T10:06:20.005Z');
      attendanceBody.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      attendanceBody.affiliatedCompany = '(주)리모';
      attendanceBody.teamUUID = team.uuid;
      attendanceBody.jobTitleUUID = jobTitle.uuid;
      attendanceBody.tongPlaceUUID = tongPlace.uuid;
      attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
      attendanceBody.contractorUUID = contractor.uuid;
      await tongPlaceAttendancesController.createTongPlaceAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      attendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
      await tongPlaceAttendancesController.createTongPlaceAttendance(
        attendanceBody,
        mockContext2.switchToHttp().getRequest() as any,
      );
      await tongPlaceAttendancesController.approveTongPlaceAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        new UpdateTongPlaceAttendanceApproveDto({
          targetDay: attendanceBody.attendanceTime,
          tongPlaceUUID: tongPlace.uuid,
        }),
        mockContext.switchToHttp().getRequest() as any,
      );
      for (let i = 0; i < 10; i++) {
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date(`2024-02-1${i}T10:06:20.005Z`);
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = '(주)리모';
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        attendanceBody.contractorUUID = contractor.uuid;
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        attendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext2.switchToHttp().getRequest() as any,
        );
        await tongPlaceAttendancesController.approveTongPlaceAttendance(
          ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE,
          new UpdateTongPlaceAttendanceApproveDto({
            targetDay: attendanceBody.attendanceTime,
            tongPlaceUUID: tongPlace.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );
      }
    });
    it(`should return success return attendance infos`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const query = new FindAttendanceCountSumDto({
        startDate: new Date(`2024-02-01T00:00:00.005Z`),
        endDate: new Date(`2024-02-25T00:00:00.005Z`),
      });
      const result = await controller.attendanceCountSumInfos(params, query);
      expect(result.contractorAttendanceCountSum).toBeDefined();
      expect(result.contractorAttendanceCountSum.contractor).toBeInstanceOf(
        Contractor,
      );
      expect(result.partnerCompanyAttendanceCountSumList).toBeDefined();
      expect(result.partnerCompanyAttendanceCountSumList).toHaveLength(2);
      result.partnerCompanyAttendanceCountSumList.forEach((item) => {
        expect(item.partnerCompany).toBeInstanceOf(PartnerCompany);
      });
      expect(result.tongPlaceAttendanceCountSum).toBeDefined();
      expect(result.tongPlaceAttendanceCountSum.tongPlace).toBeInstanceOf(
        TongPlace,
      );
    });
    it(`should return counting 0 attendance infos`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const query = new FindAttendanceCountSumDto({
        startDate: new Date(`2024-03-01T00:00:00.005Z`),
        endDate: new Date(`2024-03-25T00:00:00.005Z`),
      });
      const result = await controller.attendanceCountSumInfos(params, query);
      expect(result.contractorAttendanceCountSum).toBeDefined();
      expect(result.contractorAttendanceCountSum.counting).toEqual(0);
      expect(result.partnerCompanyAttendanceCountSumList).toBeDefined();
      result.partnerCompanyAttendanceCountSumList.forEach((item) => {
        expect(item.counting).toEqual(0);
      });
      expect(result.tongPlaceAttendanceCountSum).toBeDefined();
      expect(result.tongPlaceAttendanceCountSum.counting).toEqual(0);
    });
    it(`partner company attendance count list include null or undefined`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const query = new FindAttendanceCountSumDto({
        startDate: new Date(`2024-02-01T00:00:00.005Z`),
        endDate: new Date(`2024-02-25T00:00:00.005Z`),
      });
      await partnerCompanyAttendanceCountsRepository.delete({
        partnerCompany: partnerCompany2.uuid,
      });
      const result = await controller.attendanceCountSumInfos(params, query);
      result.partnerCompanyAttendanceCountSumList.forEach((item) => {
        if (item.partnerCompany.uuid === partnerCompany.uuid) {
          expect(item.counting).not.toEqual(0);
        } else if (item.partnerCompany.uuid === partnerCompany2.uuid) {
          expect(item.counting).toEqual(0);
        }
      });
    });
  });
});
