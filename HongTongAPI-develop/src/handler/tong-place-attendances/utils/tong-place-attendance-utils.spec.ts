import { Test, TestingModule } from '@nestjs/testing';
import Redis from 'ioredis';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../../aws/multerStorageService/MulterStorageService';
import { RemoLogger } from '../../../logger/RemoLogger';
import { RedisService } from '../../../redis/redis.service';
import { UsersController } from '../../users/users.controller';
import { usersProviders } from '../../../group-providers/users.providers';
import {
  BadRequestException,
  ExecutionContext,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { DatabaseModule } from '../../../database/database.module';
import { RemoLoggerModule } from '../../../logger/RemoLogger.module';
import { TongPlaceAttendancesModule } from '../tong-place-attendances.module';
import {
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../../constants/ProvideConstants';
import {
  CreateContractorAttendanceBodyDto,
  CreateContractorAttendanceDto,
  CreatePartnerCompanyAttendanceBodyDto,
  CreatePartnerCompanyAttendanceDto,
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../../attendances/dto/create-attendance.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { attendanceParamCheck } from './attendance-param-check';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
} from '../../../constants/ErrorDescriptionConstants';
import { TongPlacesService } from '../../tong-places/tong-places.service';
import { tongPlacesProviders } from '../../../group-providers/tong-places.providers';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { User } from '../../users/entities/user.entity';
import { Profile } from '../../profiles/entities/profile.entity';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../../settings/QuotaManager';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../../tong-places/enum/tong-place-industry.enum';
import { TongPlaceStateEnum } from '../../tong-places/enum/tong-place-state.enum';
import { TONG_PLACE_TYPE } from '../../tong-places/enum/tong-place-type.enum';
import {
  createTestUser,
  createTestUserResult,
  delay,
  isErrorNull,
} from '../../../utils/TestUtil';
import { checkTongPlaceAllowState } from './check-tong-place-allow-state';
import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../../utils/JWTUtil';
import { ContractorsService } from '../../contractors/contractors.service';
import { PartnerCompaniesService } from '../../partner-companies/partner-companies.service';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { contractorsProviders } from '../../../group-providers/contractors.providers';
import { partnerCompaniesProviders } from '../../../group-providers/partner-companies.providers';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../../contractors/dto/create-contractor.dto';
import {
  createQRTemplateResourceAttendanceParam,
  createResourceAttendanceParam,
  createTemplateResourceAttendanceParam,
} from './create-resource-attendance-param';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../../partner-companies/dto/create-partner-company.dto';
import { CreateJobTitleDto } from '../../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../../job-titles/job-titles.service';
import {
  CreateTeamBodyDto,
  CreateTeamDto,
} from '../../teams/dto/create-team.dto';
import { TeamsService } from '../../teams/teams.service';
import { JobTitle } from '../../job-titles/entities/job-title.entity';
import { Team } from '../../teams/entities/team.entity';
import { teamsProviders } from '../../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../../group-providers/job-titles.providers';
import { ContractorAttendancesService } from '../../contractor-attendances/contractor-attendances.service';
import { PartnerCompanyAttendancesService } from '../../partner-company-attendances/partner-company-attendances.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances.service';
import { ContractorAttendance } from '../../contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendance } from '../../partner-company-attendances/entities/partner-company-attendance.entity';
import { TongPlaceAttendance } from '../entities/tong-place-attendance.entity';
import { attendancesProviders } from '../../../group-providers/attendances.provider';
import { AttendancesService } from '../../attendances/attendances.service';
import { PermissionsService } from '../../permissions/permissions.service';
import { ContractorAttendanceCount } from '../../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorPermissionProfile } from '../../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../../contractor-permissions/entities/contractor-permission.entity';
import { PartnerCompanyAttendanceCount } from '../../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyPermissionProfile } from '../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../../partner-company-permissions/entities/partner-company-permission.entity';
import { TeamPermissionProfile } from '../../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../../team-permissions/entities/team-permission.entity';
import { TongPlaceAttendanceCount } from '../../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermissionProfile } from '../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../../tong-place-permissions/entities/tong-place-permission.entity';
import { profilesProviders } from '../../../group-providers/profiles.providers';
import { contractorAttendanceInfosProviders } from '../../../group-providers/contractor-attendance-infos.providers';
import { attendanceCountsProviders } from '../../../group-providers/attendance-counts.provider';
import { contractorAttendanceCountsProviders } from '../../../group-providers/contractor-attendance-counts.provider';
import { contractorAttendancesProviders } from '../../../group-providers/contractor-attendances.providers';
import { contractorPermissionProfilesProviders } from '../../../group-providers/contractor-permission-profiles.providers';
import { contractorPermissionsProviders } from '../../../group-providers/contractor-permissions.providers';
import { partnerCompanyAttendanceCountsProviders } from '../../../group-providers/partner-company-attendance-counts.providers';
import { partnerCompanyAttendanceInfosProviders } from '../../../group-providers/partner-company-attendance-infos.providers';
import { partnerCompanyAttendancesProviders } from '../../../group-providers/partner-company-attendances.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../../group-providers/partner-company-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../../group-providers/partner-company-permissions.providers';
import { permissionsProviders } from '../../../group-providers/permissions.providers';
import { teamPermissionProfilesProviders } from '../../../group-providers/team-permission-profiles.providers';
import { teamPermissionsProviders } from '../../../group-providers/team-permissions.providers';
import { tongPlaceAttendanceCountsProviders } from '../../../group-providers/tong-place-attendance-counts.providers';
import { tongPlaceAttendanceInfosProviders } from '../../../group-providers/tong-place-attendance-infos.providers';
import { tongPlaceAttendancesProviders } from '../../../group-providers/tong-place-attendances.providers';
import { tongPlacePermissionProfilesProviders } from '../../../group-providers/tong-place-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../../group-providers/tong-place-permissions.providers';
import { executeQueryWithTransaction } from '../../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../../utils/getSerializedErrorHandler';
import {
  attendancePermissionCheck,
  attendanceWithLatestAttendancePermissionCheck,
} from './attendance-permission-check';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTeamPermissionDto,
  CreateTongPlacePermissionDto,
} from '../../permissions/dto/create-permission.dto';
import { MongodbModule } from '../../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from '../../contractors/schemas/contractor.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../../tong-places/schemas/tongPlace.schema';
import { ContractorPermissionsService } from '../../contractor-permissions/contractor-permissions.service';
import { PartnerCompanyPermissionsService } from '../../partner-company-permissions/partner-company-permissions.service';
import { TongPlacePermissionsService } from '../../tong-place-permissions/tong-place-permissions.service';
import { TeamPermissionsService } from '../../team-permissions/team-permissions.service';
import { CreateTeamPermissionProfileDto } from '../../permissions/dto/create-permission-profile.dto';
import { InitializationProcessor } from '../../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../../scehdule-queue/tong-place-state.processor';
import { FCMProcessor } from '../../scehdule-queue/fcm.processor';
import { Queue } from 'bullmq';
import { app } from 'firebase-admin';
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
} from '../../../constants/QueueNameConstants';
import { ScheduleQueueModule } from '../../scehdule-queue/schedule-queue.module';
import { AwsModule } from '../../../aws/aws.module';
import { RemoThrottlerModule } from '../../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../../http.module';
import App = app.App;

describe(`tong place attendance utils test`, () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let fcmApp: App;
  let redis: Redis;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let attendancesService: AttendancesService;
  let permissionsService: PermissionsService;
  let contractorsService: ContractorsService;
  let contractorAttendancesService: ContractorAttendancesService;
  let contractorPermissionsService: ContractorPermissionsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let partnerCompanyAttendancesService: PartnerCompanyAttendancesService;
  let partnerCompanyPermissionsService: PartnerCompanyPermissionsService;
  let tongPlacesService: TongPlacesService;
  let tongPlaceAttendancesService: TongPlaceAttendancesService;
  let tongPlacePermissionsService: TongPlacePermissionsService;
  let teamsService: TeamsService;
  let teamPermissionsService: TeamPermissionsService;
  let jobTitlesService: JobTitlesService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let jobTitlesRepository: Repository<JobTitle>;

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

  let contractorModel: Model<ContractorDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlaceAttendanceCountsProviders,
        ...tongPlaceAttendanceInfosProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...contractorsProviders,
        ...contractorAttendancesProviders,
        ...contractorAttendanceCountsProviders,
        ...contractorAttendanceInfosProviders,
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
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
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
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    attendancesService = module.get<AttendancesService>(AttendancesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    contractorAttendancesService = module.get<ContractorAttendancesService>(
      ContractorAttendancesService,
    );
    contractorPermissionsService = module.get<ContractorPermissionsService>(
      ContractorPermissionsService,
    );
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    partnerCompanyAttendancesService =
      module.get<PartnerCompanyAttendancesService>(
        PartnerCompanyAttendancesService,
      );
    partnerCompanyPermissionsService =
      module.get<PartnerCompanyPermissionsService>(
        PartnerCompanyPermissionsService,
      );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    tongPlaceAttendancesService = module.get<TongPlaceAttendancesService>(
      TongPlaceAttendancesService,
    );
    tongPlacePermissionsService = module.get<TongPlacePermissionsService>(
      TongPlacePermissionsService,
    );
    teamsService = module.get<TeamsService>(TeamsService);
    teamPermissionsService = module.get<TeamPermissionsService>(
      TeamPermissionsService,
    );
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );

    // tong place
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

    // contractor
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

    // partner company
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

    // team
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);

    contractorModel = module.get<Model<ContractorDocument>>(
      ContractorSchema.getModelInjectName(),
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
    await contractorModel.deleteMany({ _id: { $ne: null } });
    await tongPlaceModel.deleteMany({ _id: { $ne: null } });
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

    // job title
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });

    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`attendance-param-check`, () => {
    describe(`attendanceParamCheck`, () => {
      it(`success`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          attendanceTime: new Date(),
          affiliatedCompany: '(주)리모',
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
        });

        let isError = null;
        try {
          await attendanceParamCheck(body);
        } catch (e) {
          isError = e;
        }
        expect(isError).toBeNull();
      });
      it(`BadRequestException affiliatedCompanyType: CONTRACTOR`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          attendanceTime: new Date(),
          affiliatedCompany: '(주)리모',
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
        });

        let isError = null;
        try {
          await attendanceParamCheck(body);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.affiliatedCompanyType} attendance need resource UUID.`,
        );
      });
      it(`BadRequestException affiliatedCompanyType: PARTNER_COMPANY`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          attendanceTime: new Date(),
          affiliatedCompany: '(주)리모',
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
        });

        let isError = null;
        try {
          await attendanceParamCheck(body);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.affiliatedCompanyType} attendance need resource UUID.`,
        );
      });
    });
    // attendanceParamCheck와 기능이 똑같아져서 제거함
    // describe(`attendanceWithLatestAttendanceParamCheck`, () => {
    //   it(`success`, async () => {
    //     const body = new CreateTongPlaceAttendanceBodyDto({
    //       affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
    //       attendanceTime: new Date(),
    //       affiliatedCompany: '(주)리모',
    //       attendanceApproved: false,
    //       isFirstAttendance: false,
    //       teamUUID: 'teamUUID',
    //       jobTitleUUID: 'jobTitleUUID',
    //       role: USER_TYPE.COMMON_MEMBER,
    //       tongPlaceUUID: 'tongPlaceUUID',
    //     });
    //     let isError = null;
    //     try {
    //       await attendanceWithLatestAttendanceParamCheck(body);
    //     } catch (e) {
    //       isError = e;
    //     }
    //     expect(isError).toBeNull();
    //   });
    //   it(`BadRequestException affiliatedCompanyType: CONTRACTOR`, async () => {
    //     const body = new CreateTongPlaceAttendanceBodyDto({
    //       affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
    //       attendanceTime: new Date(),
    //       affiliatedCompany: '(주)리모',
    //       attendanceApproved: true,
    //       isFirstAttendance: false,
    //       teamUUID: 'teamUUID',
    //       jobTitleUUID: 'jobTitleUUID',
    //       role: USER_TYPE.COMMON_MEMBER,
    //       tongPlaceUUID: 'tongPlaceUUID',
    //     });

    //     let isError = null;
    //     try {
    //       await attendanceWithLatestAttendanceParamCheck(body);
    //     } catch (e) {
    //       isError = e;
    //     }
    //     expect(isError).not.toBeNull();
    //     expect(isError).toBeInstanceOf(BadRequestException);
    //     expect(isError.message).toEqual(
    //       `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.affiliatedCompanyType} attendance need resource UUID.`,
    //     );
    //   });
    //   it(`BadRequestException affiliatedCompanyType: PARTNER_COMPANY`, async () => {
    //     const body = new CreateTongPlaceAttendanceBodyDto({
    //       affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
    //       attendanceTime: new Date(),
    //       affiliatedCompany: '(주)리모',
    //       attendanceApproved: true,
    //       isFirstAttendance: false,
    //       teamUUID: 'teamUUID',
    //       jobTitleUUID: 'jobTitleUUID',
    //       role: USER_TYPE.COMMON_MEMBER,
    //       tongPlaceUUID: 'tongPlaceUUID',
    //     });

    //     let isError = null;
    //     try {
    //       await attendanceWithLatestAttendanceParamCheck(body);
    //     } catch (e) {
    //       isError = e;
    //     }
    //     expect(isError).not.toBeNull();
    //     expect(isError).toBeInstanceOf(BadRequestException);
    //     expect(isError.message).toEqual(
    //       `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.affiliatedCompanyType} attendance need resource UUID.`,
    //     );
    //   });
    // });
  });
  describe(`attendance-permission-check`, () => {
    describe(`attendancePermissionCheck`, () => {
      let signInUser: createTestUserResult;
      let contractor: Contractor;
      let partnerCompany: PartnerCompany;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let team: Team;
      let team2: Team;
      let contractorAttendance: ContractorAttendance;
      let partnerCompanyAttendance: PartnerCompanyAttendance;
      let tongPlaceAttendance: { tongPlaceAttendance: TongPlaceAttendance };
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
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
        contractor = await contractorsService.createContractor(
          contractorParams,
        );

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
        teamBody.name = '안전팀';
        const teamParams = new CreateTeamDto();
        teamParams.body = teamBody;
        teamParams.ownerUUID = signInUser.user.uuid;
        team = await teamsService.createTeam(teamParams);
        teamBody.name = '드론팀';
        team2 = await teamsService.createTeam(teamParams);

        const contractorAttendanceBody = new CreateContractorAttendanceBodyDto({
          attendanceTime: new Date(`2024-03-01`),
          affiliatedCompany: contractor.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.COMMON_MEMBER,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const contractorAttendanceParams = new CreateContractorAttendanceDto();
        contractorAttendanceParams.body = contractorAttendanceBody;
        contractorAttendanceParams.userUUID = signInUser.user.uuid;
        contractorAttendance = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await attendancesService.contractorAttendanceAndAttendanceInfo(
              contractorAttendanceParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );

        const partnerCompanyAttendanceBody =
          new CreatePartnerCompanyAttendanceBodyDto({
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            role: USER_TYPE.COMMON_MEMBER,
            partnerCompanyUUID: partnerCompany.uuid,
            tongPlaceUUID: tongPlace.uuid,
          });
        const partnerCompanyAttendanceParams =
          new CreatePartnerCompanyAttendanceDto();
        partnerCompanyAttendanceParams.body = partnerCompanyAttendanceBody;
        partnerCompanyAttendanceParams.userUUID = signInUser.user.uuid;

        partnerCompanyAttendance = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
              partnerCompanyAttendanceParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );

        const tongPlaceAttendanceBody = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          attendanceTime: new Date(`2024-03-01`),
          affiliatedCompany: tongPlace.name,
          attendanceApproved: false,
          isFirstAttendance: false,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: tongPlace.uuid,
        });
        const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
        tongPlaceAttendanceParams.body = tongPlaceAttendanceBody;
        tongPlaceAttendanceParams.userUUID = signInUser.user.uuid;
        tongPlaceAttendance = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
              tongPlaceAttendanceParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
      });
      it(`decodedToken에 permission이 없을 때`, async () => {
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

        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          attendanceTime: new Date(`2024-03-01`),
          affiliatedCompany: partnerCompany.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return attendancePermissionCheck(
              body,
              mockContext.switchToHttp().getRequest() as any,
              tongPlaceAttendancesService,
              permissionsService,
              contractorPermissionsService,
              partnerCompanyPermissionsService,
              tongPlacePermissionsService,
              teamPermissionsService,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.partnerCompanyPermission).toBeDefined();
        expect(result.tongPlacePermission).toBeDefined();
        expect(result.teamPermission).toBeDefined();
        expect(result.partnerCompanyPermission.role).toEqual(
          USER_TYPE.COMMON_MEMBER,
        );
        expect(result.tongPlacePermission.role).toEqual(
          USER_TYPE.COMMON_MEMBER,
        );
        expect(result.teamPermission.role).toEqual(USER_TYPE.COMMON_MEMBER);
        const [partnerCompanyPermission, tongPlacePermission, teamPermission] =
          await Promise.all([
            partnerCompanyPermissionsRepository.find(),
            tongPlacePermissionsRepository.find(),
            teamPermissionsRepository.find(),
          ]);
        expect(partnerCompanyPermission).toHaveLength(1);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
      });
      it(`teamUUID가 마지막 출근과 다를 때`, async () => {
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUser.accessToken;
        const decoded: any = verifyJWT(
          signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        decoded.permission = {
          Team: { [team.uuid]: [USER_TYPE.COMMON_MEMBER] },
        };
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

        // team permission create
        const createTeamPermissionParams = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: tongPlaceAttendance.tongPlaceAttendance.role,
          userUUID: signInUser.user.uuid,
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const beforeTeamPermission =
          await permissionsService.teamPermissionAndPermissionProfile(
            createTeamPermissionParams,
            new CreateTeamPermissionProfileDto({
              ...createTeamPermissionParams,
              teamUUID: team.uuid,
            }),
          );

        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          attendanceTime: new Date(`2024-03-01`),
          affiliatedCompany: partnerCompany.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team2.uuid,
          jobTitleUUID: jobTitle.uuid,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return attendancePermissionCheck(
              body,
              mockContext.switchToHttp().getRequest() as any,
              tongPlaceAttendancesService,
              permissionsService,
              contractorPermissionsService,
              partnerCompanyPermissionsService,
              tongPlacePermissionsService,
              teamPermissionsService,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.partnerCompanyPermission).toBeDefined();
        expect(result.tongPlacePermission).toBeDefined();
        expect(result.teamPermission).toBeDefined();
        const [partnerCompanyPermission, tongPlacePermission, teamPermission] =
          await Promise.all([
            partnerCompanyPermissionsRepository.find(),
            tongPlacePermissionsRepository.find(),
            teamPermissionsRepository.find(),
          ]);
        expect(partnerCompanyPermission).toHaveLength(1);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(teamPermission[0].team).toEqual(team2.uuid);
      });
      it(`teamUUID가 있지만 마지막 출근이 없을 때`, async () => {
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUser.accessToken;
        const decoded: any = verifyJWT(
          signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        decoded.permission = {
          Team: { [team.uuid]: [USER_TYPE.COMMON_MEMBER] },
        };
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

        await tongPlaceAttendancesRepository.delete({
          uuid: tongPlaceAttendance.tongPlaceAttendance.uuid,
        });

        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          attendanceTime: new Date(`2024-03-01`),
          affiliatedCompany: partnerCompany.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team2.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return attendancePermissionCheck(
              body,
              mockContext.switchToHttp().getRequest() as any,
              tongPlaceAttendancesService,
              permissionsService,
              contractorPermissionsService,
              partnerCompanyPermissionsService,
              tongPlacePermissionsService,
              teamPermissionsService,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.partnerCompanyPermission).toBeDefined();
        expect(result.tongPlacePermission).toBeDefined();
        expect(result.teamPermission).toBeDefined();
        const [partnerCompanyPermission, tongPlacePermission, teamPermission] =
          await Promise.all([
            partnerCompanyPermissionsRepository.find(),
            tongPlacePermissionsRepository.find(),
            teamPermissionsRepository.find(),
          ]);
        expect(partnerCompanyPermission).toHaveLength(1);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
      });
      it(`teamUUID가 마지막 출근과 같을 때`, async () => {
        await permissionsService.teamPermissionAndPermissionProfile(
          new CreateTeamPermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
          }),
          new CreateTeamPermissionProfileDto({
            state: PERMISSION_STATE.REQUESTED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
          }),
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUser.accessToken;
        const decoded: any = verifyJWT(
          signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        decoded.permission = {
          Team: { [team.uuid]: [USER_TYPE.COMMON_MEMBER] },
        };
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

        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          attendanceTime: new Date(`2024-03-01`),
          affiliatedCompany: partnerCompany.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return attendancePermissionCheck(
              body,
              mockContext.switchToHttp().getRequest() as any,
              tongPlaceAttendancesService,
              permissionsService,
              contractorPermissionsService,
              partnerCompanyPermissionsService,
              tongPlacePermissionsService,
              teamPermissionsService,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.partnerCompanyPermission).toBeDefined();
        expect(result.tongPlacePermission).toBeDefined();
        expect(result.teamPermission).toBeDefined();
        const [partnerCompanyPermission, tongPlacePermission, teamPermission] =
          await Promise.all([
            partnerCompanyPermissionsRepository.find(),
            tongPlacePermissionsRepository.find(),
            teamPermissionsRepository.find(),
          ]);
        expect(partnerCompanyPermission).toHaveLength(1);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
      });
    });
    describe(`attendanceWithLatestAttendancePermissionCheck`, () => {
      let signInUser: createTestUserResult;
      let contractor: Contractor;
      let partnerCompany: PartnerCompany;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let team: Team;
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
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
        contractor = await contractorsService.createContractor(
          contractorParams,
        );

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
        teamBody.name = '안전팀';
        const teamParams = new CreateTeamDto();
        teamParams.body = teamBody;
        teamParams.ownerUUID = signInUser.user.uuid;
        team = await teamsService.createTeam(teamParams);
      });
      describe(`permission이 있을 때`, () => {
        it(`success`, async () => {
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = signInUser.accessToken;
          const decoded: any = verifyJWT(
            signInUser.accessToken,
            process.env.JWT_SECRET,
          );
          decoded.permission = {
            Contractor: {
              [contractor.uuid]: [USER_TYPE.VIEWER, USER_TYPE.COMMON_MEMBER],
            },
            PartnerCompany: {
              [partnerCompany.uuid]: [USER_TYPE.COMMON_MEMBER],
            },
            TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
            Team: { [team.uuid]: [USER_TYPE.COMMON_MEMBER] },
          };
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

          const body = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            role: USER_TYPE.COMMON_MEMBER,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });
          const result = await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return attendanceWithLatestAttendancePermissionCheck(
                body,
                mockContext.switchToHttp().getRequest() as any,
                permissionsService,
                contractorPermissionsService,
                partnerCompanyPermissionsService,
                tongPlacePermissionsService,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
          expect(result.contractorPermission).toBeDefined();
          expect(result.partnerCompanyPermission).toBeDefined();
          expect(result.tongPlacePermission).toBeDefined();
        });
      });
      describe(`permission이 없을 때`, () => {
        it(`현장 permission이 없을 때`, async () => {
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = signInUser.accessToken;
          const decoded: any = verifyJWT(
            signInUser.accessToken,
            process.env.JWT_SECRET,
          );
          decoded.permission = {};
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

          const body = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            role: USER_TYPE.COMMON_MEMBER,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });

          let isError = null;
          try {
            await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return await attendanceWithLatestAttendancePermissionCheck(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  permissionsService,
                  contractorPermissionsService,
                  partnerCompanyPermissionsService,
                  tongPlacePermissionsService,
                  queryRunner,
                );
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
            `${BAD_REQUEST_RESPONSE_MESSAGE} need approval for the first tong place attendance.`,
          );
        });
        it(`affiliatedCompanyType: CONTRACTOR`, async () => {
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = signInUser.accessToken;
          const decoded: any = verifyJWT(
            signInUser.accessToken,
            process.env.JWT_SECRET,
          );
          decoded.permission = {
            Contractor: {},
            PartnerCompany: {},
            TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
            Team: {},
          };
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

          const body = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            role: USER_TYPE.COMMON_MEMBER,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });

          let isError = null;
          try {
            await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return await attendanceWithLatestAttendancePermissionCheck(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  permissionsService,
                  contractorPermissionsService,
                  partnerCompanyPermissionsService,
                  tongPlacePermissionsService,
                  queryRunner,
                );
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
            `${BAD_REQUEST_RESPONSE_MESSAGE} need approval for the first contractor attendance.`,
          );
        });
        it(`affiliatedCompanyType: PARTNER_COMPANY not contractorUUID`, async () => {
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = signInUser.accessToken;
          const decoded: any = verifyJWT(
            signInUser.accessToken,
            process.env.JWT_SECRET,
          );
          decoded.permission = {
            Contractor: {},
            PartnerCompany: {},
            TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
            Team: {},
          };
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

          const body = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            role: USER_TYPE.COMMON_MEMBER,
            tongPlaceUUID: tongPlace.uuid,
            // contractorUUID: contractor.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });

          let isError = null;
          try {
            await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return await attendanceWithLatestAttendancePermissionCheck(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  permissionsService,
                  contractorPermissionsService,
                  partnerCompanyPermissionsService,
                  tongPlacePermissionsService,
                  queryRunner,
                );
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
            `${BAD_REQUEST_RESPONSE_MESSAGE} need approval for the first partner company attendance.`,
          );
        });
        it(`affiliatedCompanyType: PARTNER_COMPANY contractorUUID`, async () => {
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = signInUser.accessToken;
          const decoded: any = verifyJWT(
            signInUser.accessToken,
            process.env.JWT_SECRET,
          );
          decoded.permission = {
            Contractor: {},
            PartnerCompany: {},
            TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
            Team: {},
          };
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

          const body = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            role: USER_TYPE.COMMON_MEMBER,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });

          let isError = null;
          try {
            await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return await attendanceWithLatestAttendancePermissionCheck(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  permissionsService,
                  contractorPermissionsService,
                  partnerCompanyPermissionsService,
                  tongPlacePermissionsService,
                  queryRunner,
                );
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
            `${BAD_REQUEST_RESPONSE_MESSAGE} need approval for the first contractor attendance.`,
          );
        });
      });
    });
  });
  describe(`check-tong-place-allow-state`, () => {
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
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
    it(`success`, async () => {
      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          state: TongPlaceStateEnum.IN_OPERATION,
          allowState: PERMISSION_STATE.ALLOWED,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      let isError = null;
      try {
        await checkTongPlaceAllowState(tongPlacesService, tongPlace.uuid);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeNull();
    });
    it(`ForbiddenException not allowed tong place`, async () => {
      let isError = null;
      try {
        await checkTongPlaceAllowState(tongPlacesService, tongPlace.uuid);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.message).toEqual(
        `${FORBIDDEN_RESPONSE_MESSAGE} not allowed tong place.`,
      );
    });
    it(`ForbiddenException not operation tong place`, async () => {
      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          state: TongPlaceStateEnum.NOT_STARTED,
          allowState: PERMISSION_STATE.ALLOWED,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      let isError = null;
      try {
        await checkTongPlaceAllowState(tongPlacesService, tongPlace.uuid);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.message).toEqual(
        `${FORBIDDEN_RESPONSE_MESSAGE} not operation tong place.`,
      );
    });
  });
  describe(`create-resource-attendance-param`, () => {
    describe(`createTemplateResourceAttendanceParam`, () => {
      let signInUser: createTestUserResult;
      let mockContext: DeepMocked<ExecutionContext>;
      let contractor: Contractor;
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
        decoded.permission = {
          Contractor: {},
          PartnerCompany: {},
          TongPlace: {},
          Team: {},
        };
        const decodedToken: TAuthGuardDataTypes = {};
        decodedToken.user = decoded;
        mockContext = createMock<ExecutionContext>({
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
        contractorBody.businessRegisterNumber = '1234567890';
        const contractorParams = new CreateContractorDto();
        contractorParams.body = contractorBody;
        contractorParams.ownerUUID = signInUser.user.uuid;
        contractor = await contractorsService.createContractor(
          contractorParams,
        );
      });
      it(`affiliatedCompanyType: CONTRACTOR`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          attendanceTime: new Date(),
          affiliatedCompany: contractor.name,
          attendanceApproved: true,
          isFirstAttendance: false,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
          contractorUUID: 'contractorUUID',
          // partnerCompanyUUID: 'partnerCompanyUUID',
        });

        const result = await createTemplateResourceAttendanceParam(
          body,
          mockContext.switchToHttp().getRequest() as any,
          contractor,
        );
        expect(result.contractorAttendanceParams).toBeInstanceOf(
          CreateContractorAttendanceDto,
        );
        expect(result.partnerCompanyAttendanceParams).toBeNull();
        expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
          CreateTongPlaceAttendanceDto,
        );
      });
      it(`affiliatedCompanyType: PARTNER_COMPANY with contractor`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          attendanceTime: new Date(),
          affiliatedCompany: '(주)모리',
          attendanceApproved: true,
          isFirstAttendance: false,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
          contractorUUID: 'contractorUUID',
          partnerCompanyUUID: 'partnerCompanyUUID',
        });

        const result = await createTemplateResourceAttendanceParam(
          body,
          mockContext.switchToHttp().getRequest() as any,
          contractor,
        );
        expect(result.contractorAttendanceParams).toBeInstanceOf(
          CreateContractorAttendanceDto,
        );
        expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
          CreatePartnerCompanyAttendanceDto,
        );
        expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
          CreateTongPlaceAttendanceDto,
        );
        expect(
          result.contractorAttendanceParams.body.affiliatedCompany,
        ).not.toEqual(
          result.partnerCompanyAttendanceParams.body.affiliatedCompany,
        );
      });
      it(`affiliatedCompanyType: PARTNER_COMPANY not contractor`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          attendanceTime: new Date(),
          affiliatedCompany: '(주)모리',
          attendanceApproved: true,
          isFirstAttendance: false,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
          // contractorUUID: 'contractorUUID',
          partnerCompanyUUID: 'partnerCompanyUUID',
        });

        const result = await createTemplateResourceAttendanceParam(
          body,
          mockContext.switchToHttp().getRequest() as any,
          null,
        );
        expect(result.contractorAttendanceParams).toBeNull();
        expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
          CreatePartnerCompanyAttendanceDto,
        );
        expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
          CreateTongPlaceAttendanceDto,
        );
      });
      it(`affiliatedCompanyType: TONG_PLACE`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          attendanceTime: new Date(),
          affiliatedCompany: '현장이름',
          attendanceApproved: true,
          isFirstAttendance: false,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
          // contractorUUID: 'contractorUUID',
          // partnerCompanyUUID: 'partnerCompanyUUID',
        });

        const result = await createTemplateResourceAttendanceParam(
          body,
          mockContext.switchToHttp().getRequest() as any,
          null,
        );
        expect(result.contractorAttendanceParams).toBeNull();
        expect(result.partnerCompanyAttendanceParams).toBeNull();
        expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
          CreateTongPlaceAttendanceDto,
        );
      });
    });
    describe(`createQRTemplateResourceAttendanceParam`, () => {
      let signInUser: createTestUserResult;
      let attendanceUser: createTestUserResult;
      let mockContext: DeepMocked<ExecutionContext>;
      let contractor: Contractor;
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
        );
        attendanceUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          `01099998888`,
        );

        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUser.accessToken;
        const decoded: any = verifyJWT(
          signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        decoded.permission = {
          Contractor: {},
          PartnerCompany: {},
          TongPlace: {},
          Team: {},
        };
        const decodedToken: TAuthGuardDataTypes = {};
        decodedToken.user = decoded;
        mockContext = createMock<ExecutionContext>({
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
        contractorBody.businessRegisterNumber = '1234567890';
        const contractorParams = new CreateContractorDto();
        contractorParams.body = contractorBody;
        contractorParams.ownerUUID = signInUser.user.uuid;
        contractor = await contractorsService.createContractor(
          contractorParams,
        );
      });
      it(`affiliatedCompanyType: CONTRACTOR`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          attendanceTime: new Date(),
          affiliatedCompany: contractor.name,
          attendanceApproved: true,
          isFirstAttendance: false,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
          contractorUUID: 'contractorUUID',
          // partnerCompanyUUID: 'partnerCompanyUUID',
        });

        const result = await createQRTemplateResourceAttendanceParam(
          body,
          attendanceUser.user.uuid,
          contractor,
        );
        expect(result.contractorAttendanceParams).toBeInstanceOf(
          CreateContractorAttendanceDto,
        );
        expect(result.partnerCompanyAttendanceParams).toBeNull();
        expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
          CreateTongPlaceAttendanceDto,
        );
        expect(result.contractorAttendanceParams.userUUID).not.toEqual(
          signInUser.user.uuid,
        );
        expect(result.tongPlaceAttendanceParams.userUUID).not.toEqual(
          signInUser.user.uuid,
        );
      });
      it(`affiliatedCompanyType: PARTNER_COMPANY with contractor`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          attendanceTime: new Date(),
          affiliatedCompany: '(주)모리',
          attendanceApproved: true,
          isFirstAttendance: false,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
          contractorUUID: 'contractorUUID',
          partnerCompanyUUID: 'partnerCompanyUUID',
        });

        const result = await createQRTemplateResourceAttendanceParam(
          body,
          attendanceUser.user.uuid,
          contractor,
        );
        expect(result.contractorAttendanceParams).toBeInstanceOf(
          CreateContractorAttendanceDto,
        );
        expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
          CreatePartnerCompanyAttendanceDto,
        );
        expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
          CreateTongPlaceAttendanceDto,
        );
        expect(
          result.contractorAttendanceParams.body.affiliatedCompany,
        ).not.toEqual(
          result.partnerCompanyAttendanceParams.body.affiliatedCompany,
        );
        expect(result.contractorAttendanceParams.userUUID).not.toEqual(
          signInUser.user.uuid,
        );
        expect(result.partnerCompanyAttendanceParams.userUUID).not.toEqual(
          signInUser.user.uuid,
        );
        expect(result.tongPlaceAttendanceParams.userUUID).not.toEqual(
          signInUser.user.uuid,
        );
      });
      it(`affiliatedCompanyType: PARTNER_COMPANY not contractor`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          attendanceTime: new Date(),
          affiliatedCompany: '(주)모리',
          attendanceApproved: true,
          isFirstAttendance: false,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
          // contractorUUID: 'contractorUUID',
          partnerCompanyUUID: 'partnerCompanyUUID',
        });

        const result = await createQRTemplateResourceAttendanceParam(
          body,
          attendanceUser.user.uuid,
          null,
        );
        expect(result.contractorAttendanceParams).toBeNull();
        expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
          CreatePartnerCompanyAttendanceDto,
        );
        expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
          CreateTongPlaceAttendanceDto,
        );
        expect(result.partnerCompanyAttendanceParams.userUUID).not.toEqual(
          signInUser.user.uuid,
        );
        expect(result.tongPlaceAttendanceParams.userUUID).not.toEqual(
          signInUser.user.uuid,
        );
      });
      it(`affiliatedCompanyType: TONG_PLACE`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          attendanceTime: new Date(),
          affiliatedCompany: '현장이름',
          attendanceApproved: true,
          isFirstAttendance: false,
          teamUUID: 'teamUUID',
          jobTitleUUID: 'jobTitleUUID',
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: 'tongPlaceUUID',
          // contractorUUID: 'contractorUUID',
          // partnerCompanyUUID: 'partnerCompanyUUID',
        });

        const result = await createQRTemplateResourceAttendanceParam(
          body,
          attendanceUser.user.uuid,
          null,
        );
        expect(result.contractorAttendanceParams).toBeNull();
        expect(result.partnerCompanyAttendanceParams).toBeNull();
        expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
          CreateTongPlaceAttendanceDto,
        );
        expect(result.tongPlaceAttendanceParams.userUUID).not.toEqual(
          signInUser.user.uuid,
        );
      });
    });
    describe(`createResourceAttendanceParam`, () => {
      let signInUser: createTestUserResult;
      let mockContext: DeepMocked<ExecutionContext>;
      let contractor: Contractor;
      let partnerCompany: PartnerCompany;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let team: Team;
      let contractorAttendance: { contractorAttendance: ContractorAttendance };
      let partnerCompanyAttendance: {
        partnerCompanyAttendance: PartnerCompanyAttendance;
      };
      let tongPlaceAttendance: { tongPlaceAttendance: TongPlaceAttendance };
      let contractorPermission: ContractorPermission;
      let partnerCompanyPermission: PartnerCompanyPermission;
      let tongPlacePermission: TongPlacePermission;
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
        mockContext = createMock<ExecutionContext>({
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
        contractor = await contractorsService.createContractor(
          contractorParams,
        );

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
        teamBody.name = '안전팀';
        const teamParams = new CreateTeamDto();
        teamParams.body = teamBody;
        teamParams.ownerUUID = signInUser.user.uuid;
        team = await teamsService.createTeam(teamParams);

        // contractor에는 viewer 세팅
        // partner company는 common member
        // tong place에는 owner 세팅
        const contractorAttendanceBody = new CreateContractorAttendanceBodyDto({
          attendanceTime: new Date(`2024-03-01`),
          affiliatedCompany: contractor.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.VIEWER,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const contractorAttendanceParams = new CreateContractorAttendanceDto();
        contractorAttendanceParams.body = contractorAttendanceBody;
        contractorAttendanceParams.userUUID = signInUser.user.uuid;
        contractorAttendance = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await attendancesService.contractorAttendanceAndAttendanceInfo(
              contractorAttendanceParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );

        const partnerCompanyAttendanceBody =
          new CreatePartnerCompanyAttendanceBodyDto({
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            role: USER_TYPE.COMMON_MEMBER,
            partnerCompanyUUID: partnerCompany.uuid,
            tongPlaceUUID: tongPlace.uuid,
          });
        const partnerCompanyAttendanceParams =
          new CreatePartnerCompanyAttendanceDto();
        partnerCompanyAttendanceParams.body = partnerCompanyAttendanceBody;
        partnerCompanyAttendanceParams.userUUID = signInUser.user.uuid;

        partnerCompanyAttendance = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
              partnerCompanyAttendanceParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );

        const tongPlaceAttendanceBody = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          attendanceTime: new Date(`2024-03-01`),
          affiliatedCompany: tongPlace.name,
          attendanceApproved: false,
          isFirstAttendance: false,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.OWNER,
          tongPlaceUUID: tongPlace.uuid,
        });
        const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
        tongPlaceAttendanceParams.body = tongPlaceAttendanceBody;
        tongPlaceAttendanceParams.userUUID = signInUser.user.uuid;
        tongPlaceAttendance = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
              tongPlaceAttendanceParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );

        const contractorPermissionParams = new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        });
        contractorPermission =
          await contractorPermissionsService.createContractorPermission(
            contractorPermissionParams,
          );
        const partnerCompanyPermissionParams =
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: signInUser.user.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });
        partnerCompanyPermission =
          await partnerCompanyPermissionsService.createPartnerCompanyPermission(
            partnerCompanyPermissionParams,
          );
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        tongPlacePermission =
          await tongPlacePermissionsService.createTongPlacePermission(
            tongPlacePermissionParams,
          );
      });
      describe(`isFirstAttendance check`, () => {
        describe(`리소스 마지막 출근이 있는데 승인이 false일 때`, () => {
          it(`affiliatedCompanyType: CONTRACTOR`, async () => {
            const body = new CreateTongPlaceAttendanceBodyDto({
              affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
              attendanceTime: new Date(`2024-03-01`),
              affiliatedCompany: contractor.name,
              attendanceApproved: false,
              isFirstAttendance: true,
              teamUUID: team.uuid,
              jobTitleUUID: jobTitle.uuid,
              tongPlaceUUID: tongPlace.uuid,
              contractorUUID: contractor.uuid,
              // partnerCompanyUUID: partnerCompany.uuid,
            });
            const result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  contractor,
                  partnerCompany,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );
            expect(result.contractorAttendanceParams).toBeInstanceOf(
              CreateContractorAttendanceDto,
            );
            expect(result.partnerCompanyAttendanceParams).toBeNull();
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.contractorAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
          });
          it(`affiliatedCompanyType: PARTNER_COMPANY`, async () => {
            const body = new CreateTongPlaceAttendanceBodyDto({
              affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
              attendanceTime: new Date(`2024-03-01`),
              affiliatedCompany: partnerCompany.name,
              attendanceApproved: false,
              isFirstAttendance: true,
              teamUUID: team.uuid,
              jobTitleUUID: jobTitle.uuid,
              tongPlaceUUID: tongPlace.uuid,
              // contractorUUID: contractor.uuid,
              partnerCompanyUUID: partnerCompany.uuid,
            });
            // not exist contractor
            let result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  null,
                  null,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );
            expect(result.contractorAttendanceParams).toBeNull();
            expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
              CreatePartnerCompanyAttendanceDto,
            );
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.partnerCompanyAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();

            // exist contractor
            body.contractorUUID = contractor.uuid;
            result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  contractor,
                  null,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );
            expect(result.contractorAttendanceParams).toBeInstanceOf(
              CreateContractorAttendanceDto,
            );
            expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
              CreatePartnerCompanyAttendanceDto,
            );
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.contractorAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.partnerCompanyAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.contractorAttendanceParams.body.affiliatedCompany,
            ).not.toEqual(
              result.partnerCompanyAttendanceParams.body.affiliatedCompany,
            );
          });
          it(`affiliatedCompanyType: TONG_PLACE`, async () => {
            const body = new CreateTongPlaceAttendanceBodyDto({
              affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
              attendanceTime: new Date(`2024-03-01`),
              affiliatedCompany: tongPlace.name,
              attendanceApproved: false,
              isFirstAttendance: true,
              teamUUID: team.uuid,
              jobTitleUUID: jobTitle.uuid,
              tongPlaceUUID: tongPlace.uuid,
              // contractorUUID: contractor.uuid,
              // partnerCompanyUUID: partnerCompany.uuid,
            });
            const result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  contractor,
                  null,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );
            expect(result.contractorAttendanceParams).toBeNull();
            expect(result.partnerCompanyAttendanceParams).toBeNull();
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
          });
        });
        describe(`리소스 마지막 출근이 있는데 승인이 true일 때`, () => {
          it(`affiliatedCompanyType: CONTRACTOR`, async () => {
            await contractorAttendancesRepository.update(
              { uuid: contractorAttendance.contractorAttendance.uuid },
              { attendanceApproved: true },
            );
            await partnerCompanyAttendancesRepository.update(
              { uuid: partnerCompanyAttendance.partnerCompanyAttendance.uuid },
              { attendanceApproved: true },
            );
            await tongPlaceAttendancesRepository.update(
              { uuid: tongPlaceAttendance.tongPlaceAttendance.uuid },
              { attendanceApproved: true },
            );
            const body = new CreateTongPlaceAttendanceBodyDto({
              affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
              attendanceTime: new Date(`2024-03-01`),
              affiliatedCompany: contractor.name,
              attendanceApproved: false,
              isFirstAttendance: true,
              teamUUID: team.uuid,
              jobTitleUUID: jobTitle.uuid,
              tongPlaceUUID: tongPlace.uuid,
              contractorUUID: contractor.uuid,
              // partnerCompanyUUID: partnerCompany.uuid,
            });
            const result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  contractor,
                  partnerCompany,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );
            expect(result.contractorAttendanceParams).toBeInstanceOf(
              CreateContractorAttendanceDto,
            );
            expect(result.partnerCompanyAttendanceParams).toBeNull();
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.contractorAttendanceParams.body.isFirstAttendance,
            ).toBeFalsy();
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeFalsy();
          });
          it(`affiliatedCompanyType: PARTNER_COMPANY`, async () => {
            await contractorAttendancesRepository.update(
              { uuid: contractorAttendance.contractorAttendance.uuid },
              { attendanceApproved: true },
            );
            await partnerCompanyAttendancesRepository.update(
              { uuid: partnerCompanyAttendance.partnerCompanyAttendance.uuid },
              { attendanceApproved: true },
            );
            await tongPlaceAttendancesRepository.update(
              { uuid: tongPlaceAttendance.tongPlaceAttendance.uuid },
              { attendanceApproved: true },
            );
            const body = new CreateTongPlaceAttendanceBodyDto({
              affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
              attendanceTime: new Date(`2024-03-01`),
              affiliatedCompany: partnerCompany.name,
              attendanceApproved: false,
              isFirstAttendance: true,
              teamUUID: team.uuid,
              jobTitleUUID: jobTitle.uuid,
              tongPlaceUUID: tongPlace.uuid,
              // contractorUUID: contractor.uuid,
              partnerCompanyUUID: partnerCompany.uuid,
            });
            // not exist contractor
            let result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  null,
                  null,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );
            expect(result.contractorAttendanceParams).toBeNull();
            expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
              CreatePartnerCompanyAttendanceDto,
            );
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.partnerCompanyAttendanceParams.body.isFirstAttendance,
            ).toBeFalsy();
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeFalsy();

            // exist contractor
            body.contractorUUID = contractor.uuid;
            result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  contractor,
                  partnerCompany,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );
            expect(result.contractorAttendanceParams).toBeInstanceOf(
              CreateContractorAttendanceDto,
            );
            expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
              CreatePartnerCompanyAttendanceDto,
            );
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.contractorAttendanceParams.body.isFirstAttendance,
            ).toBeFalsy();
            expect(
              result.partnerCompanyAttendanceParams.body.isFirstAttendance,
            ).toBeFalsy();
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeFalsy();
            expect(
              result.contractorAttendanceParams.body.affiliatedCompany,
            ).not.toEqual(
              result.partnerCompanyAttendanceParams.body.affiliatedCompany,
            );
          });
          it(`affiliatedCompanyType: TONG_PLACE`, async () => {
            await contractorAttendancesRepository.update(
              { uuid: contractorAttendance.contractorAttendance.uuid },
              { attendanceApproved: true },
            );
            await partnerCompanyAttendancesRepository.update(
              { uuid: partnerCompanyAttendance.partnerCompanyAttendance.uuid },
              { attendanceApproved: true },
            );
            await tongPlaceAttendancesRepository.update(
              { uuid: tongPlaceAttendance.tongPlaceAttendance.uuid },
              { attendanceApproved: true },
            );
            const body = new CreateTongPlaceAttendanceBodyDto({
              affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
              attendanceTime: new Date(`2024-03-01`),
              affiliatedCompany: tongPlace.name,
              attendanceApproved: false,
              isFirstAttendance: true,
              teamUUID: team.uuid,
              jobTitleUUID: jobTitle.uuid,
              tongPlaceUUID: tongPlace.uuid,
              // contractorUUID: contractor.uuid,
              // partnerCompanyUUID: partnerCompany.uuid,
            });
            const result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  contractor,
                  partnerCompany,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );
            expect(result.contractorAttendanceParams).toBeNull();
            expect(result.partnerCompanyAttendanceParams).toBeNull();
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeFalsy();
          });
        });
        describe(`리소스 마지막 출근이 하나의 리소스에만 있을 때`, () => {
          it(`affiliatedCompanyType: PARTNER_COMPANY`, async () => {
            await contractorAttendancesRepository.delete({
              uuid: contractorAttendance.contractorAttendance.uuid,
            });
            await partnerCompanyAttendancesRepository.delete({
              uuid: partnerCompanyAttendance.partnerCompanyAttendance.uuid,
            });
            await tongPlaceAttendancesRepository.update(
              { uuid: tongPlaceAttendance.tongPlaceAttendance.uuid },
              { attendanceApproved: true },
            );
            const body = new CreateTongPlaceAttendanceBodyDto({
              affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
              attendanceTime: new Date(`2024-03-01`),
              affiliatedCompany: partnerCompany.name,
              attendanceApproved: false,
              isFirstAttendance: true,
              teamUUID: team.uuid,
              jobTitleUUID: jobTitle.uuid,
              role: USER_TYPE.COMMON_MEMBER,
              tongPlaceUUID: tongPlace.uuid,
              contractorUUID: contractor.uuid,
              partnerCompanyUUID: partnerCompany.uuid,
            });
            const result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  contractor,
                  null,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );

            expect(result.contractorAttendanceParams).toBeInstanceOf(
              CreateContractorAttendanceDto,
            );
            expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
              CreatePartnerCompanyAttendanceDto,
            );
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.contractorAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.partnerCompanyAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeFalsy();
            expect(
              result.contractorAttendanceParams.body.affiliatedCompany,
            ).not.toEqual(
              result.partnerCompanyAttendanceParams.body.affiliatedCompany,
            );
          });
        });
        describe(`마지막 출근이 없을 때`, () => {
          it(`affiliatedCompanyType: PARTNER_COMPANY`, async () => {
            await contractorAttendancesRepository.delete({
              uuid: contractorAttendance.contractorAttendance.uuid,
            });
            await partnerCompanyAttendancesRepository.delete({
              uuid: partnerCompanyAttendance.partnerCompanyAttendance.uuid,
            });
            await tongPlaceAttendancesRepository.delete({
              uuid: tongPlaceAttendance.tongPlaceAttendance.uuid,
            });
            const body = new CreateTongPlaceAttendanceBodyDto({
              affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
              attendanceTime: new Date(`2024-03-01`),
              affiliatedCompany: partnerCompany.name,
              attendanceApproved: false,
              isFirstAttendance: true,
              teamUUID: team.uuid,
              jobTitleUUID: jobTitle.uuid,
              role: USER_TYPE.COMMON_MEMBER,
              tongPlaceUUID: tongPlace.uuid,
              contractorUUID: contractor.uuid,
              partnerCompanyUUID: partnerCompany.uuid,
            });
            const result = await executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return createResourceAttendanceParam(
                  body,
                  mockContext.switchToHttp().getRequest() as any,
                  contractorAttendancesService,
                  partnerCompanyAttendancesService,
                  tongPlaceAttendancesService,
                  permissionsService,
                  contractorPermission,
                  partnerCompanyPermission,
                  tongPlacePermission,
                  contractor,
                  null,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );

            expect(result.contractorAttendanceParams).toBeInstanceOf(
              CreateContractorAttendanceDto,
            );
            expect(result.partnerCompanyAttendanceParams).toBeInstanceOf(
              CreatePartnerCompanyAttendanceDto,
            );
            expect(result.tongPlaceAttendanceParams).toBeInstanceOf(
              CreateTongPlaceAttendanceDto,
            );
            expect(
              result.contractorAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.partnerCompanyAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.tongPlaceAttendanceParams.body.isFirstAttendance,
            ).toBeTruthy();
            expect(
              result.contractorAttendanceParams.body.affiliatedCompany,
            ).not.toEqual(
              result.partnerCompanyAttendanceParams.body.affiliatedCompany,
            );
          });
        });
      });
      describe(`permissions에 따른 role 세팅`, () => {
        // contractor에는 viewer 세팅
        // partner company는 권한 없음
        // tong place에는 owner 세팅
        it(`토큰에 role이 있을 때`, async () => {
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = signInUser.accessToken;
          const decoded: any = verifyJWT(
            signInUser.accessToken,
            process.env.JWT_SECRET,
          );
          decoded.permission = {
            Contractor: {
              [contractor.uuid]: [USER_TYPE.VIEWER, USER_TYPE.COMMON_MEMBER],
            },
            TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
          };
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

          const body = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });

          const result = await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return createResourceAttendanceParam(
                body,
                mockContext.switchToHttp().getRequest() as any,
                contractorAttendancesService,
                partnerCompanyAttendancesService,
                tongPlaceAttendancesService,
                permissionsService,
                contractorPermission,
                partnerCompanyPermission,
                tongPlacePermission,
                contractor,
                null,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
          expect(result.contractorAttendanceParams.body.role).toEqual(
            USER_TYPE.VIEWER,
          );
          expect(result.partnerCompanyAttendanceParams.body.role).toEqual(
            USER_TYPE.COMMON_MEMBER,
          );
          expect(result.tongPlaceAttendanceParams.body.role).toEqual(
            USER_TYPE.OWNER,
          );
        });
        it(`재로그인을 하지 않아 토큰에는 값이 없고, permission은 존재할 때`, async () => {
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

          const body = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });

          const result = await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return createResourceAttendanceParam(
                body,
                mockContext.switchToHttp().getRequest() as any,
                contractorAttendancesService,
                partnerCompanyAttendancesService,
                tongPlaceAttendancesService,
                permissionsService,
                contractorPermission,
                partnerCompanyPermission,
                tongPlacePermission,
                contractor,
                null,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
          expect(result.contractorAttendanceParams.body.role).toEqual(
            contractorPermission.role,
          );
          expect(result.partnerCompanyAttendanceParams.body.role).toEqual(
            partnerCompanyPermission.role,
          );
          expect(result.tongPlaceAttendanceParams.body.role).toEqual(
            tongPlacePermission.role,
          );
        });
      });
      describe(`permission에 따른 attendanceApproved 세팅`, () => {
        // contractor에는 viewer 세팅 -> tong place에 owner 권한이 있어서 true
        // partner company는 권한 없음  -> tong place에 owner 권한이 있이서 true
        // tong place에는 owner 세팅 -> true
        it(`토큰에 role이 있을 떄`, async () => {
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = signInUser.accessToken;
          const decoded: any = verifyJWT(
            signInUser.accessToken,
            process.env.JWT_SECRET,
          );
          decoded.permission = {
            Contractor: {
              [contractor.uuid]: [USER_TYPE.VIEWER, USER_TYPE.COMMON_MEMBER],
            },
            TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
          };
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

          const body = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });

          const result = await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return createResourceAttendanceParam(
                body,
                mockContext.switchToHttp().getRequest() as any,
                contractorAttendancesService,
                partnerCompanyAttendancesService,
                tongPlaceAttendancesService,
                permissionsService,
                contractorPermission,
                partnerCompanyPermission,
                tongPlacePermission,
                contractor,
                null,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
          expect(
            result.contractorAttendanceParams.body.attendanceApproved,
          ).toBeTruthy();
          expect(
            result.partnerCompanyAttendanceParams.body.attendanceApproved,
          ).toBeTruthy();
          expect(
            result.tongPlaceAttendanceParams.body.attendanceApproved,
          ).toBeTruthy();
        });
        it(`재로그인을 하지 않아 토큰에는 값이 없고, permission은 존재할 때`, async () => {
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

          const body = new CreateTongPlaceAttendanceBodyDto({
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
            attendanceTime: new Date(`2024-03-01`),
            affiliatedCompany: partnerCompany.name,
            attendanceApproved: false,
            isFirstAttendance: true,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitle.uuid,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });

          const result = await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return createResourceAttendanceParam(
                body,
                mockContext.switchToHttp().getRequest() as any,
                contractorAttendancesService,
                partnerCompanyAttendancesService,
                tongPlaceAttendancesService,
                permissionsService,
                contractorPermission,
                partnerCompanyPermission,
                tongPlacePermission,
                contractor,
                null,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
          expect(
            result.contractorAttendanceParams.body.attendanceApproved,
          ).toBeTruthy();
          expect(
            result.partnerCompanyAttendanceParams.body.attendanceApproved,
          ).toBeTruthy();
          expect(
            result.tongPlaceAttendanceParams.body.attendanceApproved,
          ).toBeTruthy();
        });
      });
    });
  });
});
