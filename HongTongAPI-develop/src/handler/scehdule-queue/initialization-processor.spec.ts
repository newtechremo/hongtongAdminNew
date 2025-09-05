import {
  InitializationProcessor,
  InitializationTypeEnum,
} from './initialization.processor';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { PaymentProcessor } from './payment.processor';
import { AttendanceProcessor } from './attendance.processor';
import { TongPlaceStateProcessor } from './tong-place-state.processor';
import { Job, Queue } from 'bullmq';
import { UsersController } from '../users/users.controller';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { AttendancesService } from '../attendances/attendances.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { PartnerCompanyAttendanceInfosService } from '../partner-company-attendance-infos/partner-company-attendance-infos.service';
import { ContractorAttendanceInfosService } from '../contractor-attendance-infos/contractor-attendance-infos.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { Team } from '../teams/entities/team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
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
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { attendanceAccidentsProviders } from '../../group-providers/attendance-accidents.providers';
import { documentsProviders } from '../../group-providers/documents.providers';
import { safetyEducationMetaDataProviders } from '../../group-providers/safety-education-meta-data.providers';
import { DatabaseModule } from '../../database/database.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ExecutionContext, Logger } from '@nestjs/common';
import { TongPlaceAttendancesModule } from '../tong-place-attendances/tong-place-attendances.module';
import { ScheduleQueueModule } from './schedule-queue.module';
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
import {
  createTestUser,
  delay,
  waitCompleteJobState,
} from '../../utils/TestUtil';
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
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { AddContractorToTongPlaceDto } from '../tong-places/dto/add-contractor-to-tong-place.dto';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { generateContractorInitializationJobId } from '../../utils/UUIDUtils';
import { UserRemoveProcessor } from './user-remove.processor';
import {
  generateContractorInitializationOption,
  generateTongPlaceInitializationOption,
} from './utils/generate-options';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from './fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe(`${InitializationProcessor.name} spec`, () => {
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
  describe('initialization each organization resource spec', () => {
    const dataSize = 5;
    let signInUser;
    let contractor;
    let tongPlace;
    let partnerCompany;
    let jobTitle;
    let team;
    let attendanceList;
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
    });
    it('should return tongPlace initialization result', async () => {
      jest
        .spyOn(attendanceProcessor, 'updateProgress')
        .mockImplementation(async () => {
          return Promise.resolve(undefined);
        });
      const contractorJobOptions = generateContractorInitializationOption(
        contractor,
        InitializationTypeEnum.JobTitle,
      );
      const tongPlaceJobOptions = generateTongPlaceInitializationOption(
        tongPlace,
        InitializationTypeEnum.JobTitle,
      );

      const contractorJobTitleInitializationJob = await initializationQueue.add(
        contractorJobOptions.jobName,
        contractorJobOptions.jobData,
        contractorJobOptions.jobOptions,
      );
      const tongPlaceJobTitleInitializationJob = await initializationQueue.add(
        tongPlaceJobOptions.jobName,
        tongPlaceJobOptions.jobData,
        tongPlaceJobOptions.jobOptions,
      );

      expect(contractorJobTitleInitializationJob).toBeDefined();
      // expect(tongPlaceJobTitleInitializationJob).toBeDefined();
      await initializationQueue.waitUntilReady();
      const contractorInitJobState = await waitCompleteJobState(
        contractorJobTitleInitializationJob,
      );
      const contractorCompletedJob = await Job.fromId(
        initializationQueue,
        contractorJobTitleInitializationJob.id,
      );
      const modifiedContractor = await contractorsRepository.findOne({
        where: { uuid: contractor.uuid },
      });
      expect(contractorCompletedJob).toBeDefined();
      expect(contractorInitJobState).toEqual('completed');
      expect(contractorCompletedJob.returnvalue).not.toBeNull();
      expect(contractorCompletedJob.returnvalue.contractorResult).toEqual(
        INITIALIZATION_STATE.JOB_TITLE_INITIALIZED,
      );
      expect(modifiedContractor).not.toBeNull();
      expect(contractor.initializationState).not.toEqual(
        modifiedContractor.initializationState,
      );

      const tongPlaceInitJobState = await waitCompleteJobState(
        tongPlaceJobTitleInitializationJob,
      );
      expect(tongPlaceInitJobState).toEqual('completed');
      const contractorRiskAssessmentInitJob = await Job.fromId(
        initializationQueue,
        generateContractorInitializationJobId(
          contractor,
          InitializationTypeEnum.RiskAssessment,
        ),
      );
      await waitCompleteJobState(contractorRiskAssessmentInitJob);
    });
  });
});
