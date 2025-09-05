import { Test, TestingModule } from '@nestjs/testing';
import { Redis } from 'ioredis';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { AttendanceCountsService } from './attendance-counts.service';
import { ExecutionContext, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlaceAttendancesModule } from '../tong-place-attendances/tong-place-attendances.module';
import { ConfigService } from '@nestjs/config';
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
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import {
  CreateAttendanceCountDto,
  CreateContractorAttendanceCountDto,
  CreatePartnerCompanyAttendanceCountDto,
  CreateTongPlaceAttendanceCountDto,
} from './dto/create-attendance-counts.dto';
import {
  FindContractorAttendanceCountDto,
  FindPartnerCompanyAttendanceCountDto,
  FindTongPlaceAttendanceCountDto,
} from './dto/find-attendance-counts.dto';
import {
  UpdateContractorAttendanceCountDto,
  UpdatePartnerCompanyAttendanceCountDto,
  UpdateTongPlaceAttendanceCountDto,
} from './dto/update-attendance-counts.dto';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  CreateContractorAttendanceBodyDto,
  CreateContractorAttendanceDto,
  CreatePartnerCompanyAttendanceBodyDto,
  CreatePartnerCompanyAttendanceDto,
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTeamPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { PermissionsService } from '../permissions/permissions.service';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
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
import {
  AttendanceProcessor,
  SystemLeaveJobProcessState,
} from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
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
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TeamsService } from '../teams/teams.service';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { UpdateTongPlaceLeaveWorkTimeBodyDto } from '../attendances/dto/update-leave-work-time.dto';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { SignInUserDto } from '../users/dto/sign-in-user.dto';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTeamPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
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

describe(`AttendanceCountsService`, () => {
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let redisService: RedisService;
  let multerService: MulterService;
  let service: AttendanceCountsService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let permissionsService: PermissionsService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;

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

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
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
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
  let jobTitlesRepository: Repository<JobTitle>;
  let teamsRepository: Repository<Team>;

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
      controllers: [UsersController, TongPlaceAttendancesController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...attendanceCountsProviders,
        ...contractorsProviders,
        ...contractorAttendanceCountsProviders,
        ...partnerCompaniesProviders,
        ...partnerCompanyAttendanceCountsProviders,
        ...tongPlacesProviders,
        ...tongPlaceAttendancesProviders,
        ...permissionsProviders,
        ...jobTitlesProviders,
        ...teamsProviders,
        RedisService,
        ConfigService,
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
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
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

    service = module.get<AttendanceCountsService>(AttendanceCountsService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);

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

  describe(`attendance count dto test`, () => {
    const params = {
      targetDay: new Date('2024-01-24T09:40:34.270Z'),
      tongPlaceUUID: 'tongPlaceUUID',
      contractorUUID: 'contractorUUID',
      partnerCompanyUUID: 'partnerCompanyUUID',
    };
    const updateParams = {
      targetDay: new Date('2024-01-24T09:40:34.270Z'),
      tongPlaceUUID: 'tongPlaceUUID',
      contractorUUID: 'contractorUUID',
      partnerCompanyUUID: 'partnerCompanyUUID',
      counting: 1,
    };
    it(`default attendance dto`, () => {
      const defaultAttendanceCountDto = new CreateAttendanceCountDto(params);
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'targetDay' || key === 'tongPlaceUUID') {
          expect(defaultAttendanceCountDto[key]).toEqual(value);
        } else {
          expect(defaultAttendanceCountDto[key]).not.toBeDefined();
        }
      });
    });
    it(`contractor dto`, () => {
      const createDto = new CreateContractorAttendanceCountDto(params);
      const findDto = new FindContractorAttendanceCountDto(params);
      const updateDto = new UpdateContractorAttendanceCountDto(updateParams);
      Object.entries(params).forEach(([key, value]) => {
        if (
          key === 'targetDay' ||
          key === 'contractorUUID' ||
          key === 'tongPlaceUUID'
        ) {
          expect(createDto[key]).toEqual(value);
          expect(findDto[key]).toEqual(value);
        } else {
          expect(createDto[key]).not.toBeDefined();
          expect(findDto[key]).not.toBeDefined();
        }
      });
      Object.entries(updateParams).forEach(([key, value]) => {
        if (key === 'partnerCompanyUUID') {
          expect(updateDto[key]).not.toBeDefined();
        } else {
          expect(updateDto[key]).toEqual(value);
        }
      });
    });
    it(`partner company dto`, () => {
      const createDto = new CreatePartnerCompanyAttendanceCountDto(params);
      const findDto = new FindPartnerCompanyAttendanceCountDto(params);
      const updateDto = new UpdatePartnerCompanyAttendanceCountDto(
        updateParams,
      );
      Object.entries(params).forEach(([key, value]) => {
        if (
          key === 'targetDay' ||
          key === 'partnerCompanyUUID' ||
          key === 'tongPlaceUUID'
        ) {
          expect(createDto[key]).toEqual(value);
          expect(findDto[key]).toEqual(value);
        } else {
          expect(createDto[key]).not.toBeDefined();
          expect(findDto[key]).not.toBeDefined();
        }
      });
      Object.entries(updateParams).forEach(([key, value]) => {
        if (key === 'contractorUUID') {
          expect(updateDto[key]).not.toBeDefined();
        } else {
          expect(updateDto[key]).toEqual(value);
        }
      });
    });
    it(`tong place dto`, () => {
      const createDto = new CreateTongPlaceAttendanceCountDto(params);
      const findDto = new FindTongPlaceAttendanceCountDto(params);
      const updateDto = new UpdateTongPlaceAttendanceCountDto(updateParams);
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'targetDay' || key === 'tongPlaceUUID') {
          expect(createDto[key]).toEqual(value);
          expect(findDto[key]).toEqual(value);
        } else {
          expect(createDto[key]).not.toBeDefined();
          expect(findDto[key]).not.toBeDefined();
        }
      });
      Object.entries(updateParams).forEach(([key, value]) => {
        if (key === 'contractorUUID' || key === 'partnerCompanyUUID') {
          expect(updateDto[key]).not.toBeDefined();
        } else {
          expect(updateDto[key]).toEqual(value);
        }
      });
    });
  });
  describe(`${AttendanceCountsService.name} findAndCreateAttendanceCounts spec`, () => {
    let user;
    let contractor;
    let partnerCompany;
    let tongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-456-789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = user.uuid;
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
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);
    });
    describe(`ATTENDANCE_COMPANY_TYPE CONTRACTOR`, () => {
      it(`should return created attendance count`, async () => {
        const params: CreateTongPlaceAttendanceBodyDto = {
          attendanceTime: new Date('2024-01-24T09:40:34.270Z'),
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          affiliatedCompany: 'affiliatedCompany',
          teamUUID: 'teamUUID',
          tongPlaceUUID: tongPlace.uuid,
          jobTitleUUID: 'jobTitleUUID',
          attendanceApproved: false,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        };
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorAttendanceCount).toBeDefined();
        expect(result.partnerCompanyAttendanceCount).toBeNull();
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.contractorAttendanceCount).toBeInstanceOf(
          ContractorAttendanceCount,
        );
        expect(result.tongPlaceAttendanceCount).toBeInstanceOf(
          TongPlaceAttendanceCount,
        );

        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(1);
      });
      it(`should return exist attendance count`, async () => {
        const params: CreateTongPlaceAttendanceBodyDto = {
          attendanceTime: new Date('2024-01-24T09:40:34.270Z'),
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          affiliatedCompany: 'affiliatedCompany',
          teamUUID: 'teamUUID',
          tongPlaceUUID: tongPlace.uuid,
          jobTitleUUID: 'jobTitleUUID',
          attendanceApproved: false,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        };
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        params.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorAttendanceCount).toBeDefined();
        expect(result.partnerCompanyAttendanceCount).toBeNull();
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.contractorAttendanceCount).toBeInstanceOf(
          ContractorAttendanceCount,
        );
        expect(result.tongPlaceAttendanceCount).toBeInstanceOf(
          TongPlaceAttendanceCount,
        );
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(1);
      });
    });
    describe(`ATTENDANCE_COMPANY_TYPE PARTNER_COMPANY`, () => {
      it(`should return created attendance count`, async () => {
        const params: CreateTongPlaceAttendanceBodyDto = {
          attendanceTime: new Date('2024-01-24T09:40:34.270Z'),
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          affiliatedCompany: 'affiliatedCompany',
          teamUUID: 'teamUUID',
          tongPlaceUUID: tongPlace.uuid,
          jobTitleUUID: 'jobTitleUUID',
          attendanceApproved: false,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        };
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorAttendanceCount).toBeDefined();
        expect(result.partnerCompanyAttendanceCount).toBeDefined();
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.contractorAttendanceCount).toBeInstanceOf(
          ContractorAttendanceCount,
        );
        expect(result.partnerCompanyAttendanceCount).toBeInstanceOf(
          PartnerCompanyAttendanceCount,
        );
        expect(result.tongPlaceAttendanceCount).toBeInstanceOf(
          TongPlaceAttendanceCount,
        );

        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(1);
      });
      it(`should return exist attendance count`, async () => {
        const params: CreateTongPlaceAttendanceBodyDto = {
          attendanceTime: new Date('2024-01-24T09:40:34.270Z'),
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          affiliatedCompany: 'affiliatedCompany',
          teamUUID: 'teamUUID',
          tongPlaceUUID: tongPlace.uuid,
          jobTitleUUID: 'jobTitleUUID',
          attendanceApproved: false,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        };
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorAttendanceCount).toBeDefined();
        expect(result.partnerCompanyAttendanceCount).toBeDefined();
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.contractorAttendanceCount).toBeInstanceOf(
          ContractorAttendanceCount,
        );
        expect(result.partnerCompanyAttendanceCount).toBeInstanceOf(
          PartnerCompanyAttendanceCount,
        );
        expect(result.tongPlaceAttendanceCount).toBeInstanceOf(
          TongPlaceAttendanceCount,
        );
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(1);
      });
      it(`should return contractor attendance count`, async () => {
        const params: CreateTongPlaceAttendanceBodyDto = {
          attendanceTime: new Date('2024-01-24T09:40:34.270Z'),
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          affiliatedCompany: 'affiliatedCompany',
          teamUUID: 'teamUUID',
          tongPlaceUUID: tongPlace.uuid,
          jobTitleUUID: 'jobTitleUUID',
          attendanceApproved: false,
          partnerCompanyUUID: partnerCompany.uuid,
        };
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorAttendanceCount).toBeNull();
        expect(result.partnerCompanyAttendanceCount).toBeDefined();
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.partnerCompanyAttendanceCount).toBeInstanceOf(
          PartnerCompanyAttendanceCount,
        );
        expect(result.tongPlaceAttendanceCount).toBeInstanceOf(
          TongPlaceAttendanceCount,
        );
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(1);
      });
    });
    describe(`ATTENDANCE_COMPANY_TYPE TONG_PLACE`, () => {
      it(`should return created attendance count`, async () => {
        const params: CreateTongPlaceAttendanceBodyDto = {
          attendanceTime: new Date('2024-01-24T09:40:34.270Z'),
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          affiliatedCompany: 'affiliatedCompany',
          teamUUID: 'teamUUID',
          tongPlaceUUID: tongPlace.uuid,
          jobTitleUUID: 'jobTitleUUID',
          attendanceApproved: false,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        };
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorAttendanceCount).toBeNull();
        expect(result.partnerCompanyAttendanceCount).toBeNull();
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.tongPlaceAttendanceCount).toBeInstanceOf(
          TongPlaceAttendanceCount,
        );

        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(1);
      });
      it(`should return exist attendance count`, async () => {
        const params: CreateTongPlaceAttendanceBodyDto = {
          attendanceTime: new Date('2024-01-24T09:40:34.270Z'),
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          affiliatedCompany: 'affiliatedCompany',
          teamUUID: 'teamUUID',
          tongPlaceUUID: tongPlace.uuid,
          jobTitleUUID: 'jobTitleUUID',
          attendanceApproved: false,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        };
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        params.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAndCreateAttendanceCounts(
              params,
              contractor,
              partnerCompany,
              tongPlace,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorAttendanceCount).toBeNull();
        expect(result.partnerCompanyAttendanceCount).toBeNull();
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.tongPlaceAttendanceCount).toBeInstanceOf(
          TongPlaceAttendanceCount,
        );
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(1);
      });
    });
  });
  describe(`${AttendanceCountsService.name} attendanceCountUpdateWithRole spec`, () => {
    let signInUser;
    let contractor;
    let partnerCompany;
    let tongPlace;
    let jobTitle;
    let team;
    let contractorPermission;
    let partnerCompanyPermission;
    let tongPlacePermission;

    const contractorAttendanceParams = new CreateContractorAttendanceDto();
    const partnerCompanyAttendanceParams =
      new CreatePartnerCompanyAttendanceDto();
    const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-456-789';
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
      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = `안전팀`;
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = teamsService.createTeam(teamParams);

      // contractor: MANAGER
      // partner company: COMMON_MEMBER
      // tong place: OWNER
      const createContractorPermissionParams =
        new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        });
      contractorPermission =
        await permissionsService.contractorPermissionAndPermissionProfile(
          createContractorPermissionParams,
          new CreateContractorPermissionProfileDto(
            createContractorPermissionParams,
          ),
        );

      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.COMMON_MEMBER,
          userUUID: signInUser.user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
      partnerCompanyPermission =
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          createPartnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            createPartnerCompanyPermissionParams,
          ),
        );

      const createTongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      tongPlacePermission =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          createTongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(
            createTongPlacePermissionParams,
          ),
        );

      const params = new CreateTongPlaceAttendanceBodyDto({
        attendanceTime: new Date('2024-02-28T05:13:19.686Z'),
        affiliatedCompany: partnerCompany.name,
        attendanceApproved: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        partnerCompanyUUID: partnerCompany.uuid,
      });
      await service.findAndCreateAttendanceCounts(params);

      contractorAttendanceParams.body = new CreateContractorAttendanceBodyDto({
        attendanceTime: new Date('2024-02-28T05:13:19.686Z'),
        affiliatedCompany: contractor.name,
        attendanceApproved: true,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
      });
      contractorAttendanceParams.userUUID = signInUser.user.uuid;
      partnerCompanyAttendanceParams.body =
        new CreatePartnerCompanyAttendanceBodyDto({
          attendanceTime: new Date('2024-02-28T05:13:19.686Z'),
          affiliatedCompany: partnerCompany.name,
          attendanceApproved: true,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          tongPlaceUUID: tongPlace.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
      partnerCompanyAttendanceParams.userUUID = signInUser.user.uuid;
    });
    describe(`ATTENDANCE_COMPANY_TYPE CONTRACTOR`, () => {
      it(`should return success update attendance count`, async () => {
        tongPlaceAttendanceParams.body = new CreateTongPlaceAttendanceBodyDto({
          attendanceTime: new Date('2024-02-28T05:13:19.686Z'),
          affiliatedCompany: tongPlace.name,
          attendanceApproved: true,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
          contractorRole: USER_TYPE.MANAGER,
          role: USER_TYPE.OWNER,
        });
        tongPlaceAttendanceParams.userUUID = signInUser.user.uuid;

        const result = await service.attendanceCountUpdateWithRole(
          contractorAttendanceParams,
          null,
          tongPlaceAttendanceParams,
          signInUser.user.profile,
        );
        expect(result.contractorAttendanceCount.counting).toEqual(1);
        expect(result.contractorAttendanceCount.administratorCounting).toEqual(
          1,
        );
        expect(
          result.contractorAttendanceCount.firstAttendanceAdministratorCounting,
        ).toEqual(1);
        expect(result.tongPlaceAttendanceCount.counting).toEqual(1);
        expect(result.tongPlaceAttendanceCount.administratorCounting).toEqual(
          1,
        );
        expect(
          result.tongPlaceAttendanceCount.firstAttendanceAdministratorCounting,
        ).toEqual(1);
      });
    });
    describe(`ATTENDANCE_COMPANY_TYPE PARTNER_COMPANY`, () => {
      it(`should return success update attendance count (contractor exist)`, async () => {
        tongPlaceAttendanceParams.body = new CreateTongPlaceAttendanceBodyDto({
          attendanceTime: new Date('2024-02-28T05:13:19.686Z'),
          affiliatedCompany: tongPlace.name,
          attendanceApproved: true,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
          contractorRole: USER_TYPE.MANAGER,
          partnerCompanyRole: USER_TYPE.COMMON_MEMBER,
          role: USER_TYPE.OWNER,
        });
        tongPlaceAttendanceParams.userUUID = signInUser.user.uuid;
        const result = await service.attendanceCountUpdateWithRole(
          contractorAttendanceParams,
          partnerCompanyAttendanceParams,
          tongPlaceAttendanceParams,
          signInUser.user.profile,
        );
        expect(result.contractorAttendanceCount.counting).toEqual(1);
        expect(result.contractorAttendanceCount.administratorCounting).toEqual(
          1,
        );
        expect(
          result.contractorAttendanceCount.firstAttendanceAdministratorCounting,
        ).toEqual(1);

        expect(result.partnerCompanyAttendanceCount.counting).toEqual(1);
        expect(
          result.partnerCompanyAttendanceCount.commonMemberCounting,
        ).toEqual(1);
        expect(
          result.partnerCompanyAttendanceCount
            .firstAttendanceCommonMemberCounting,
        ).toEqual(1);

        expect(result.tongPlaceAttendanceCount.counting).toEqual(1);
        expect(result.tongPlaceAttendanceCount.administratorCounting).toEqual(
          1,
        );
        expect(
          result.tongPlaceAttendanceCount.firstAttendanceAdministratorCounting,
        ).toEqual(1);
      });
      it(`should return success update attendance count (not contractor)`, async () => {
        tongPlaceAttendanceParams.body = new CreateTongPlaceAttendanceBodyDto({
          attendanceTime: new Date('2024-02-28T05:13:19.686Z'),
          affiliatedCompany: tongPlace.name,
          attendanceApproved: true,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          tongPlaceUUID: tongPlace.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
          partnerCompanyRole: USER_TYPE.COMMON_MEMBER,
          role: USER_TYPE.OWNER,
        });
        tongPlaceAttendanceParams.userUUID = signInUser.user.uuid;
        const result = await service.attendanceCountUpdateWithRole(
          contractorAttendanceParams,
          partnerCompanyAttendanceParams,
          tongPlaceAttendanceParams,
          signInUser.user.profile,
        );
        expect(result.partnerCompanyAttendanceCount.counting).toEqual(1);
        expect(
          result.partnerCompanyAttendanceCount.commonMemberCounting,
        ).toEqual(1);
        expect(
          result.partnerCompanyAttendanceCount
            .firstAttendanceCommonMemberCounting,
        ).toEqual(1);
        expect(result.tongPlaceAttendanceCount.counting).toEqual(1);
        expect(result.tongPlaceAttendanceCount.administratorCounting).toEqual(
          1,
        );
        expect(
          result.tongPlaceAttendanceCount.firstAttendanceAdministratorCounting,
        ).toEqual(1);
      });
    });
    describe(`ATTENDANCE_COMPANY_TYPE TONG_PLACE`, () => {
      it(`should return success update attendance count`, async () => {
        tongPlaceAttendanceParams.body = new CreateTongPlaceAttendanceBodyDto({
          attendanceTime: new Date('2024-02-28T05:13:19.686Z'),
          affiliatedCompany: tongPlace.name,
          attendanceApproved: true,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
          contractorRole: USER_TYPE.MANAGER,
          partnerCompanyRole: USER_TYPE.COMMON_MEMBER,
          role: USER_TYPE.OWNER,
        });
        tongPlaceAttendanceParams.userUUID = signInUser.user.uuid;
        const result = await service.attendanceCountUpdateWithRole(
          contractorAttendanceParams,
          partnerCompanyAttendanceParams,
          tongPlaceAttendanceParams,
          signInUser.user.profile,
        );
        expect(result.tongPlaceAttendanceCount.counting).toEqual(1);
        expect(result.tongPlaceAttendanceCount.administratorCounting).toEqual(
          1,
        );
        expect(
          result.tongPlaceAttendanceCount.firstAttendanceAdministratorCounting,
        ).toEqual(1);
      });
    });
    describe(`elderly count test`, () => {
      it(`should return count elderly count`, async () => {
        await profilesRepository.update(
          { uuid: signInUser.user.profile.uuid },
          { birthDay: new Date('1920-01-01') },
        );

        const reSignInUserParams = new SignInUserDto();
        (reSignInUserParams.phone = '01011112222'),
          (reSignInUserParams.password = '123456');
        const reSignInUser = await usersController.signInUser(
          reSignInUserParams,
        );

        tongPlaceAttendanceParams.body = new CreateTongPlaceAttendanceBodyDto({
          attendanceTime: new Date('2024-02-28T05:13:19.686Z'),
          affiliatedCompany: tongPlace.name,
          attendanceApproved: true,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
          contractorRole: USER_TYPE.MANAGER,
          partnerCompanyRole: USER_TYPE.COMMON_MEMBER,
          role: USER_TYPE.OWNER,
        });
        tongPlaceAttendanceParams.userUUID = signInUser.user.uuid;
        const result = await service.attendanceCountUpdateWithRole(
          contractorAttendanceParams,
          partnerCompanyAttendanceParams,
          tongPlaceAttendanceParams,
          reSignInUser.user.profile,
        );

        expect(result.contractorAttendanceCount.counting).toEqual(1);
        expect(result.contractorAttendanceCount.administratorCounting).toEqual(
          1,
        );
        expect(
          result.contractorAttendanceCount.elderlyAdministratorCounting,
        ).toEqual(1);
        expect(result.partnerCompanyAttendanceCount.counting).toEqual(1);
        expect(
          result.partnerCompanyAttendanceCount.commonMemberCounting,
        ).toEqual(1);
        expect(
          result.partnerCompanyAttendanceCount.elderlyCommonMemberCounting,
        ).toEqual(1);

        expect(result.tongPlaceAttendanceCount.counting).toEqual(1);
        expect(result.tongPlaceAttendanceCount.administratorCounting).toEqual(
          1,
        );
        expect(result.tongPlaceAttendanceCount.administratorCounting).toEqual(
          1,
        );
        expect(
          result.tongPlaceAttendanceCount.elderlyAdministratorCounting,
        ).toEqual(1);
      });
    });
  });
  describe(`${AttendanceCountsService.name} leaveWorkAttendanceCountUpdateWithRole spec`, () => {
    let signInUser;
    let contractor;
    let partnerCompany;
    let tongPlace;
    let jobTitle;
    let team;
    let contractorPermission;
    let partnerCompanyPermission;
    let tongPlacePermission;
    let teamPermission;
    let tongPlaceAttendance;
    let leaveWorkTongPlaceAttendance;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-456-789';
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
      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = `안전팀`;
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);

      // contractor: MANAGER
      // partner company: COMMON_MEMBER
      // tong place: OWNER
      const createContractorPermissionParams =
        new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        });
      contractorPermission =
        await permissionsService.contractorPermissionAndPermissionProfile(
          createContractorPermissionParams,
          new CreateContractorPermissionProfileDto(
            createContractorPermissionParams,
          ),
        );

      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.COMMON_MEMBER,
          userUUID: signInUser.user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
      partnerCompanyPermission =
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          createPartnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            createPartnerCompanyPermissionParams,
          ),
        );

      const createTongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      tongPlacePermission =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          createTongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(
            createTongPlacePermissionParams,
          ),
        );

      const createTeamPermissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: signInUser.user.uuid,
        teamUUID: team.uuid,
      });
      teamPermission =
        await permissionsService.teamPermissionAndPermissionProfile(
          createTeamPermissionParams,
          new CreateTeamPermissionProfileDto({
            ...createTeamPermissionParams,
            teamUUID: team.uuid,
          }),
        );

      jest
        .spyOn(attendanceProcessor, 'processAttendanceQueue')
        .mockImplementation(() => {
          return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
        });
      const params = new CreateTongPlaceAttendanceBodyDto({
        attendanceTime: new Date('2024-02-28T05:13:19.686Z'),
        affiliatedCompany: partnerCompany.name,
        attendanceApproved: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        partnerCompanyUUID: partnerCompany.uuid,
      });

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
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          params,
          mockContext.switchToHttp().getRequest() as any,
        );

      const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeBodyDto({
        leaveWorkTime: new Date('2024-02-28T14:13:19.686Z'),
        note: ATTENDANCE_NOTE.USER_OUT,
        tongPlaceUUID: tongPlace.uuid,
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
      });
      leaveWorkTongPlaceAttendance =
        await tongPlaceAttendancesController.updateLeaveWorkTime(
          leaveWorkParams,
          mockContext.switchToHttp().getRequest() as any,
        );
    });
    describe(`ATTENDANCE_COMPANY_TYPE PARTNER_COMPANY`, () => {
      it(`should return success update attendance count (contractor exist)`, async () => {
        const params = new UpdateTongPlaceLeaveWorkTimeBodyDto({
          leaveWorkTime: new Date('2024-02-28T14:13:19.686Z'),
          note: ATTENDANCE_NOTE.USER_OUT,
          tongPlaceUUID: tongPlace.uuid,
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        });
        const result = await service.leaveWorkAttendanceCountUpdateWithRole(
          params,
          leaveWorkTongPlaceAttendance,
        );
        expect(result.contractorAttendanceCount).toBeDefined();
        expect(result.partnerCompanyAttendanceCount).toBeDefined();
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        // 앞에서 leaveWorkAttendance를 만들기 위해 한번 퇴근을 해서 +1이 붙음
        expect(result.contractorAttendanceCount.leaveWorkCounting).toEqual(
          1 + 1,
        );
        expect(
          result.contractorAttendanceCount.leaveWorkAdministratorCounting,
        ).toEqual(1 + 1);
        expect(
          result.contractorAttendanceCount.leaveWorkCommonMemberCounting,
        ).toEqual(0);
        expect(result.partnerCompanyAttendanceCount.leaveWorkCounting).toEqual(
          1 + 1,
        );
        expect(
          result.partnerCompanyAttendanceCount.leaveWorkAdministratorCounting,
        ).toEqual(0);
        expect(
          result.partnerCompanyAttendanceCount.leaveWorkCommonMemberCounting,
        ).toEqual(1 + 1);
        expect(result.tongPlaceAttendanceCount.leaveWorkCounting).toEqual(
          1 + 1,
        );
        expect(
          result.tongPlaceAttendanceCount.leaveWorkAdministratorCounting,
        ).toEqual(1 + 1);
        expect(
          result.tongPlaceAttendanceCount.leaveWorkCommonMemberCounting,
        ).toEqual(0);
      });
      it(`should return success add attendance accident count`, async () => {
        const params = new UpdateTongPlaceLeaveWorkTimeBodyDto({
          leaveWorkTime: new Date('2024-02-28T14:13:19.686Z'),
          note: ATTENDANCE_NOTE.USER_OUT,
          tongPlaceUUID: tongPlace.uuid,
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
          attendanceAccident: {
            accidentOccurTime: new Date('2024-02-28T14:13:19.686Z'),
            accidentReason: '물건 추락',
          },
        });
        const result = await service.leaveWorkAttendanceCountUpdateWithRole(
          params,
          leaveWorkTongPlaceAttendance,
        );
        // 앞에서 leaveWorkAttendance를 만들기 위해 한번 퇴근을 해서 +1이 붙음
        expect(result.contractorAttendanceCount).toBeDefined();
        expect(result.partnerCompanyAttendanceCount).toBeDefined();
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.contractorAttendanceCount.leaveWorkCounting).toEqual(
          1 + 1,
        );
        expect(
          result.contractorAttendanceCount.leaveWorkAdministratorCounting,
        ).toEqual(1 + 1);
        expect(
          result.contractorAttendanceCount.leaveWorkCommonMemberCounting,
        ).toEqual(0);
        expect(
          result.contractorAttendanceCount
            .leaveWorkAdministratorAccidentCounting,
        ).toEqual(1);
        expect(
          result.contractorAttendanceCount
            .leaveWorkCommonMemberAccidentCounting,
        ).toEqual(0);

        expect(result.partnerCompanyAttendanceCount.leaveWorkCounting).toEqual(
          1 + 1,
        );
        expect(
          result.partnerCompanyAttendanceCount.leaveWorkAdministratorCounting,
        ).toEqual(0);
        expect(
          result.partnerCompanyAttendanceCount.leaveWorkCommonMemberCounting,
        ).toEqual(1 + 1);
        expect(
          result.partnerCompanyAttendanceCount
            .leaveWorkAdministratorAccidentCounting,
        ).toEqual(0);
        expect(
          result.partnerCompanyAttendanceCount
            .leaveWorkCommonMemberAccidentCounting,
        ).toEqual(1);

        expect(result.tongPlaceAttendanceCount.leaveWorkCounting).toEqual(
          1 + 1,
        );
        expect(
          result.tongPlaceAttendanceCount.leaveWorkAdministratorCounting,
        ).toEqual(1 + 1);
        expect(
          result.tongPlaceAttendanceCount.leaveWorkCommonMemberCounting,
        ).toEqual(0);
        expect(
          result.tongPlaceAttendanceCount
            .leaveWorkAdministratorAccidentCounting,
        ).toEqual(1);
        expect(
          result.tongPlaceAttendanceCount.leaveWorkCommonMemberAccidentCounting,
        ).toEqual(0);
      });
    });
  });
});
