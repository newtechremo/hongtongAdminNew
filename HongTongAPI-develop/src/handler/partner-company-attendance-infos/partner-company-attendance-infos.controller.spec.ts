import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyAttendanceInfosController } from './partner-company-attendance-infos.controller';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompanyAttendanceInfosModule } from './partner-company-attendance-infos.module';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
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
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import { delay, Queue } from 'bullmq';
import Redis from 'ioredis';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { RedisService } from '../../redis/redis.service';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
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
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import {
  AttendanceProcessor,
  SystemLeaveJobProcessState,
} from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { UsersController } from '../users/users.controller';
import { PartnerCompanyAttendanceInfo } from './entities/partner-company-attendance-info.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlaceAttendanceInfosProviders } from '../../group-providers/tong-place-attendance-infos.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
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
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import { GetAttendanceInfoDefaultQueryDto } from '../attendances/dto/getAttendanceInfoByKeywordQuery.dto';
import { UpdateTongPlaceAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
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
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { TongPlaceAttendanceInfoWithAttendanceCountType } from '../tong-place-attendance-infos/types/aggregate-type';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('PartnerCompanyAttendanceInfosController', () => {
  let controller: PartnerCompanyAttendanceInfosController;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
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
  let tongPlaceAttendancesController: TongPlaceAttendancesController;

  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let redisService: RedisService;
  let multerService: MulterService;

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
        PartnerCompanyAttendanceInfosController,
        UsersController,
        TongPlaceAttendancesController,
      ],
      providers: [
        ...partnerCompanyAttendanceInfosProviders,
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlaceAttendanceInfosProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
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
        RemoLoggerModule.register(
          new Logger(PartnerCompanyAttendanceInfosModule.name),
        ),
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

    controller = module.get<PartnerCompanyAttendanceInfosController>(
      PartnerCompanyAttendanceInfosController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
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
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);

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

  describe(`${PartnerCompanyAttendanceInfosController.name} getPartnerCompanyAttendanceInfos spec`, () => {
    let signInUser: createTestUserResult;
    let signInUser2: createTestUserResult;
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
      jest
        .spyOn(attendanceProcessor, 'processAttendanceQueue')
        .mockImplementation(() => {
          return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
        });
      await tongPlaceAttendancesController.createTongPlaceAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );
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
    it(`should return success get tong place attendance info`, async () => {
      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const query = new GetAttendanceInfoDefaultQueryDto();
      query.startDate = new Date(`2024-02-01`);
      query.endDate = new Date(`2024-02-28`);
      query.partnerCompanyUUID = partnerCompany.uuid;
      let result = await controller.getPartnerCompanyAttendanceInfos(
        params,
        query,
      );
      expect(result.count).toEqual(2);
      result.partnerCompanyAttendanceInfo.forEach(
        (item: TongPlaceAttendanceInfoWithAttendanceCountType) => {
          expect(item.tongPlaceUUID).toEqual(tongPlace.uuid);
          expect(item.attendanceCount).toBeDefined();
          expect(item.partnerCompanyUUID).toEqual(query.partnerCompanyUUID);
        },
      );

      query.keyword = '5';
      result = await controller.getPartnerCompanyAttendanceInfos(params, query);
      expect(result.count).toEqual(1);
    });
    it(`BadRequestException if not contractorUUID in query`, async () => {
      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const query = new GetAttendanceInfoDefaultQueryDto();
      query.startDate = new Date(`2024-02-01`);
      query.endDate = new Date(`2024-02-28`);

      let isError = null;
      try {
        await controller.getPartnerCompanyAttendanceInfos(params, query);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} partner company attendance info need partnerCompanyUUID.`,
      );
    });
  });
});
