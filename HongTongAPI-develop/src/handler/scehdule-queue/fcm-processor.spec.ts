import { AttendanceProcessor } from './attendance.processor';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, In, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { InitializationProcessor } from './initialization.processor';
import { UserRemoveProcessor } from './user-remove.processor';
import { PaymentProcessor } from './payment.processor';
import { TongPlaceStateProcessor } from './tong-place-state.processor';
import { FCMProcessor, RetryAttemptSendFCMJobDataType } from './fcm.processor';
import { Queue } from 'bullmq';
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
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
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
import { BadRequestException, Logger } from '@nestjs/common';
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
  FCM_TRANSACTIONS_REPOSITORY,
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
import { createTestUser, delay } from '../../utils/TestUtil';
import { app, messaging } from 'firebase-admin';
import { genNumberStringFourPad } from '../../utils/StringUtil';
import { FcmService } from '../emergency-sirens/fcm.service';
import { CreateFCMMessageTypeDto } from '../emergency-sirens/dto/create-fcm-notification.dto';
import { SendSystemLeaveAlarmDto } from './dto/send-system-leave-alarm.dto';
import { instanceToPlain } from 'class-transformer';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from '../emergency-sirens/dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { SendResponse } from 'firebase-admin/lib/messaging/messaging-api';
import { FirebaseError } from 'firebase-admin/lib/app';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { calculateExponentialBackoff } from '../../utils/calculateUtil';
import { JobsOptions } from 'bullmq/dist/esm/types';
import { FcmTransactionEntity } from '../emergency-sirens/entities/fcm-transaction.entity';
import { CreateFcmTransactionDto } from '../emergency-sirens/dto/create-fcm-transaction.dto';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;
import BatchResponse = messaging.BatchResponse;

describe(`${FCMProcessor.name} spec`, () => {
  const iosDeviceToken =
    'd-gEVW3LqkClvZ5E9GfPf2:APA91bGaLMPbw3CC5voR5DwhGSGWUU4M9OYhARfeDRaMIq_IO1G0lUhL3rZc4sG9SZlphE0_2_1ci_RuAMk0WLHpgYWIetFn3jBc0_tk1htuCNIizaShPxBkngFF-3FFCk15-ic312Zl';
  const androidDeviceToken =
    'fOMbu8W6Sl6UX0TtGftdZb:APA91bEY9aFZegf92uNy4gVdFrrbxx2WvFNki4U8i_X_rFc8vAXhDQPxtmxk9luqZ99tp-EZ-LNkqMapBodFVcz-DH4bMdChdL00ciwZ7kwolUq2HoXrHzp8GHscHVjkByxonYRhMr6L';
  const MockTokenTotalLength = 500 * 40 * 1;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let fcmService: FcmService;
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
  let jobTitlesRepository: Repository<JobTitle>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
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

  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;

  let fcmTransactionsRepository: Repository<FcmTransactionEntity>;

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
    fcmService = module.get<FcmService>(FcmService);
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
    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );

    fcmTransactionsRepository = module.get<Repository<FcmTransactionEntity>>(
      FCM_TRANSACTIONS_REPOSITORY,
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
    jest.clearAllTimers();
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
    // fcm transaction
    await fcmTransactionsRepository.delete({ uuid: Not(IsNull()) });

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
  describe('process spec', () => {
    const dataSize = 100;
    let signInUsers;
    let contractor;
    let tongPlace;
    let partnerCompany;
    beforeEach(async () => {
      signInUsers = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `010-0000-${genNumberStringFourPad(k, v)}`,
          );
        }),
      );
      const userUUIDList = signInUsers.map((user) => user.user.uuid);
      await usersRepository.update(
        { uuid: In(userUUIDList) },
        { deviceToken: androidDeviceToken },
      );
      const modifiedUsers = await usersRepository.find({
        where: { uuid: In(userUUIDList) },
      });
      signInUsers = signInUsers.map((signInUser, index) => {
        signInUser.user = modifiedUsers[index];
        return signInUser;
      });
    });
    it('should return process result', async () => {
      const messageTypeDto = new CreateFCMMessageTypeDto();
      messageTypeDto.tokens = [];
      const notification = {
        title: `시스템 퇴근 알림`,
        body: `퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다.`,
      };
      const dataPayloadDto = new SendSystemLeaveAlarmDto({
        resourceType: 'TongPlaceAttendanceInfo',
        data: instanceToPlain({ a: 'ddd' }),
      });
      const messageParam = new CreateFCMMessageDto<User>();
      messageParam.notification = notification;
      messageParam.webpush = {
        notification: {
          ...notification,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      messageParam.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: notification,
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          ...notification,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      Array.from({ length: MockTokenTotalLength }, (k, v) => {
        messageTypeDto.tokens.push(iosDeviceToken + v);
      });
      const multicastMessages =
        await fcmService.generateALLFCMMulticastMessageList(
          messageParam,
          messageTypeDto.tokens,
        );
      expect(multicastMessages).toBeDefined();
      expect(multicastMessages.messages).toBeInstanceOf(Array);
      expect(multicastMessages.isALLCreate).toEqual(true);
      expect(multicastMessages.messages.length).toEqual(
        fcmService.MULTICAST_GENERATE_TASK_MAX_SIZE,
      );

      let callCount = 0;
      jest
        .spyOn(fcmService, 'sendMessage')
        .mockImplementation(
          async (params: FCMMulticastMessage<any>, dryRun?: boolean) => {
            if (callCount === 0) {
              callCount += 1;
              const responses = params.tokens.map((token) => {
                const sendResponse: SendResponse = {
                  error: undefined,
                  messageId: token,
                  success: true,
                };
                return sendResponse;
              });
              const response: BatchResponse = {
                failureCount: 0,
                responses,
                successCount: responses.length,
              };
              return Promise.resolve(response);
            } else if (callCount === 1) {
              callCount += 1;
              const responses = params.tokens.map((token) => {
                const sendResponse: SendResponse = {
                  error: {
                    code: 429,
                    message: 'TooManyRequest',
                    toJSON: JSON.parse(JSON.stringify(this)),
                  } as unknown as FirebaseError,
                  messageId: token,
                  success: false,
                };
                return sendResponse;
              });
              const response: BatchResponse = {
                failureCount: responses.length,
                responses,
                successCount: 0,
              };
              return Promise.resolve(response);
            }
            return Promise.reject(
              new BadRequestException({
                message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid parameter`,
              }),
            );
          },
        );
      const fulfilledExpectLength = 2;
      const failureExpectLength = 1;
      const sendResult = await fcmService.sendMulticastMessageList(
        multicastMessages.messages,
        true,
      );
      const client = await fcmProcessor.worker.waitUntilReady();
      const isCompleted = await sendResult.job.isCompleted();
      expect(sendResult).toBeDefined();
      expect(sendResult.fulfilledBatchResponses).toBeInstanceOf(Array);
      expect(sendResult.isRejectedData).toBeInstanceOf(Array);
      expect(sendResult.failureBatchResponses).toBeInstanceOf(Array);
      expect(sendResult.failureResponses).toBeInstanceOf(Array);
      expect(sendResult.isRetryAttempt).toEqual(true);
      expect(sendResult.fulfilledBatchResponses.length).toEqual(
        fulfilledExpectLength,
      );
      expect(sendResult.failureResponses.length).toEqual(failureExpectLength);
      expect(sendResult.isRejectedData.length).toEqual(
        MockTokenTotalLength / fcmService.MULTICAST_TOKEN_LIST_MAX_SIZE -
          fulfilledExpectLength,
      );
      expect(isCompleted).toEqual(false);
    });
    it('should return process result(delayed)', async () => {
      const messageTypeDto = new CreateFCMMessageTypeDto();
      messageTypeDto.tokens = [];
      const notification = {
        title: `시스템 퇴근 알림`,
        body: `퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다.`,
      };
      const dataPayloadDto = new SendSystemLeaveAlarmDto({
        resourceType: 'TongPlaceAttendanceInfo',
        data: instanceToPlain({ a: 'ddd' }),
      });
      const messageParam = new CreateFCMMessageDto<User>();
      messageParam.notification = notification;
      messageParam.webpush = {
        notification: {
          ...notification,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      messageParam.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: notification,
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          ...notification,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      Array.from({ length: MockTokenTotalLength }, (k, v) => {
        messageTypeDto.tokens.push(iosDeviceToken + v);
      });
      const multicastMessages =
        await fcmService.generateALLFCMMulticastMessageList(
          messageParam,
          messageTypeDto.tokens,
        );
      const mockFailureResponses = multicastMessages.messages.map(
        (
          message,
        ): {
          message: FCMMulticastMessage<any>;
          response: BatchResponse;
        } => {
          return {
            message,
            response: {
              failureCount: message.tokens.length,
              responses: message.tokens.map((token, index) => {
                return {
                  messageId: `${token}-${index}`,
                  success: false,
                };
              }),
              successCount: 0,
            },
          };
        },
      );
      const failureMessages = mockFailureResponses.map(
        (failureResponse) => failureResponse.message,
      );
      const createFcmTransactionDto = new CreateFcmTransactionDto({
        messages: failureMessages,
        isRetryTransaction: true,
      });
      const fcmTransaction = await fcmService.saveFCMTransaction(
        createFcmTransactionDto,
      );
      const firstJobDelayMS = calculateExponentialBackoff(1);
      const retryFCMJobName = fcmService.generateFCMSendRetryJobName();
      const retryFCMJobData: RetryAttemptSendFCMJobDataType<any> = {
        jobName: retryFCMJobName,
        jobSequenceNo: 0,
        transactionUUID: fcmTransaction.uuid,
        issuedAt: new Date(),
      };
      const retryFCMJobOptions: JobsOptions = {
        jobId: fcmTransaction.uuid,
        delay: firstJobDelayMS,
        removeOnComplete: true,
        removeOnFail: {
          count: 1000,
          age: 24 * 3600, // 1일 유지.
        },
      };
      const job = await fcmQueue.add(
        retryFCMJobName,
        retryFCMJobData,
        retryFCMJobOptions,
      );
      await fcmProcessor.worker.waitUntilReady();
      const isCompleted = await job.isCompleted();
      expect(isCompleted).toEqual(false);
    });
    it('should return process result', async () => {
      const messageTypeDto = new CreateFCMMessageTypeDto();
      messageTypeDto.tokens = [];
      const notification = {
        title: `시스템 퇴근 알림`,
        body: `퇴근이 필요합니다. 알림이 3번 전송된 후 시스템 퇴근처리 됩니다.`,
      };
      const dataPayloadDto = new SendSystemLeaveAlarmDto({
        resourceType: 'TongPlaceAttendanceInfo',
        data: instanceToPlain({ a: 'ddd' }),
      });
      const messageParam = new CreateFCMMessageDto<User>();
      messageParam.notification = notification;
      messageParam.webpush = {
        notification: {
          ...notification,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      messageParam.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: notification,
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          ...notification,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      Array.from({ length: MockTokenTotalLength }, (k, v) => {
        messageTypeDto.tokens.push(iosDeviceToken + v);
      });
      const multicastMessages =
        await fcmService.generateALLFCMMulticastMessageList(
          messageParam,
          messageTypeDto.tokens,
        );
      const mockFailureResponses = multicastMessages.messages.map(
        (
          message,
        ): {
          message: FCMMulticastMessage<any>;
          response: BatchResponse;
        } => {
          return {
            message,
            response: {
              failureCount: message.tokens.length,
              responses: message.tokens.map((token, index) => {
                return {
                  messageId: `${token}-${index}`,
                  success: false,
                };
              }),
              successCount: 0,
            },
          };
        },
      );
      const failureMessages = mockFailureResponses.map(
        (failureResponse) => failureResponse.message,
      );
      const createFcmTransactionDto = new CreateFcmTransactionDto({
        messages: failureMessages,
        isRetryTransaction: true,
      });
      const fcmTransaction = await fcmService.saveFCMTransaction(
        createFcmTransactionDto,
      );
      const firstJobDelayMS = calculateExponentialBackoff(1);
      const retryFCMJobName = fcmService.generateFCMSendRetryJobName();
      const retryFCMJobData: RetryAttemptSendFCMJobDataType<any> = {
        jobName: retryFCMJobName,
        jobSequenceNo: 0,
        transactionUUID: fcmTransaction.uuid,
        issuedAt: new Date(),
      };
      const retryFCMJobOptions: JobsOptions = {
        jobId: fcmTransaction.uuid,
        delay: firstJobDelayMS,
        removeOnComplete: true,
        removeOnFail: {
          count: 1000,
          age: 24 * 3600, // 1일 유지.
        },
      };
      const job = await fcmQueue.add(
        retryFCMJobName,
        retryFCMJobData,
        retryFCMJobOptions,
      );
      const result = await fcmProcessor.process(job);
      expect(result.fcmTransaction).toBeDefined();
      expect(result.fcmTransaction.uuid).toBeDefined();
      expect(result.fcmTransaction.messages).toBeInstanceOf(Array);
      expect(result.isSendFCM).toEqual(true);
      expect(result.job).toBeUndefined();
    });
  });
});
