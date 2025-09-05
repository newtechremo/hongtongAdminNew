import { Test, TestingModule } from '@nestjs/testing';
import { AttendanceAccidentsService } from './attendance-accidents.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { attendanceAccidentsProviders } from '../../group-providers/attendance-accidents.providers';
import { ConflictException, ExecutionContext, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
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
import {
  ATTENDANCE_ACCIDENTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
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
import { AttendanceAccident } from './entities/attendance-accident.entity';
import { AttendanceAccidentsModule } from './attendance-accidents.module';
import { delay, Queue } from 'bullmq';
import Redis from 'ioredis';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { RedisService } from '../../redis/redis.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import {
  AttendanceProcessor,
  SystemLeaveJobProcessState,
} from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { TeamsService } from '../teams/teams.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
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
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { createTestUser } from '../../utils/TestUtil';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { CreateAttendanceAccidentDto } from './dto/create-attendance-accident.dto';
import { CONFLICT_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { UpdateAttendanceAccidentDto } from './dto/update-attendance-accident.dto';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { FindAttendanceAccidentWithAttendanceUUIDDto } from './dto/find-attendance-accident.dto';
import { ModifyAttendanceAccidentDto } from './dto/modify-attendance-accident.dto';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { GetAttendanceAccidentQueryDto } from './dto/get-attendance-accident.dto';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../attendances/enum/attendance-search-user-type.enum';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import * as moment from 'moment';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('AttendanceAccidentsService', () => {
  let service: AttendanceAccidentsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let tongPlacePermissionProfilesService: TongPlacePermissionProfilesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;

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
  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;
  let attendanceAccidentsRepository: Repository<AttendanceAccident>;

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
        ...tongPlacesProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlacePermissionProfilesProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
        ...attendanceAccidentsProviders,
        ...permissionsProviders,
      ],
      imports: [
        DatabaseModule,
        MongodbModule.forRootAsync([join(process.cwd(), '**', '*.schema.ts')], {
          autoIndex: true,
          autoCreate: true,
          authSource: 'admin',
          connectTimeoutMS: 1000 * 10,
          socketTimeoutMS: 1000 * 10,
          minPoolSize: 10,
          maxPoolSize: 20,
        }),
        MongoProvidersModule,
        RemoLoggerModule.register(new Logger(AttendanceAccidentsModule.name)),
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

    service = module.get<AttendanceAccidentsService>(
      AttendanceAccidentsService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    tongPlacePermissionProfilesService =
      module.get<TongPlacePermissionProfilesService>(
        TongPlacePermissionProfilesService,
      );
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);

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
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    attendanceAccidentsRepository = module.get<Repository<AttendanceAccident>>(
      ATTENDANCE_ACCIDENTS_REPOSITORY,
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

    await attendanceAccidentsRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${AttendanceAccidentsService.name} createAttendanceAccident spec`, () => {
    let signInUser;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const tongPlaceBody = new CreateTongPlaceBodyDto();
      tongPlaceBody.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBody.name = '강서23 마포 상암';
      tongPlaceBody.placeImg = 'image.png';
      tongPlaceBody.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBody.contractorName = '(주)리모';
      tongPlaceBody.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBody.constructionStartDate = new Date('2023-12-13');
      tongPlaceBody.constructionEndDate = new Date('2024-10-01');
      tongPlaceBody.address = '서울특별시 강남구';
      tongPlaceBody.addressDetail = '테헤란로77길';
      tongPlaceBody.tongPlaceNumber = '070-2481-7821';
      tongPlaceBody.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBody.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBody;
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

      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });
      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date();
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = false;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success create attendance accident`, async () => {
        const params = new CreateAttendanceAccidentDto({
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
          accidentOccurTime: new Date(),
          accidentReason: '장비 떨어짐',
        });
        const result = await service.createAttendanceAccident(params);
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`ConflictException`, async () => {
        const params = new CreateAttendanceAccidentDto({
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
          accidentOccurTime: new Date(),
          accidentReason: '장비 떨어짐',
        });
        await service.createAttendanceAccident(params);

        let isError = null;
        try {
          await service.createAttendanceAccident(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} create attendance accident.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create attendance accident`, async () => {
        const params = new CreateAttendanceAccidentDto({
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
          accidentOccurTime: new Date(),
          accidentReason: '장비 떨어짐',
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createAttendanceAccident(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`ConflictException`, async () => {
        const params = new CreateAttendanceAccidentDto({
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
          accidentOccurTime: new Date(),
          accidentReason: '장비 떨어짐',
        });
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createAttendanceAccident(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createAttendanceAccident(
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} create attendance accident.`,
        );
      });
    });
  });
  describe(`${AttendanceAccidentsService.name} findOneAttendanceAccidentWithAttendanceUUID spec`, () => {
    let signInUser;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let attendanceAccident;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const tongPlaceBody = new CreateTongPlaceBodyDto();
      tongPlaceBody.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBody.name = '강서23 마포 상암';
      tongPlaceBody.placeImg = 'image.png';
      tongPlaceBody.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBody.contractorName = '(주)리모';
      tongPlaceBody.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBody.constructionStartDate = new Date('2023-12-13');
      tongPlaceBody.constructionEndDate = new Date('2024-10-01');
      tongPlaceBody.address = '서울특별시 강남구';
      tongPlaceBody.addressDetail = '테헤란로77길';
      tongPlaceBody.tongPlaceNumber = '070-2481-7821';
      tongPlaceBody.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBody.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBody;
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

      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });
      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date();
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = false;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

      const params = new CreateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentOccurTime: new Date(),
        accidentReason: '장비 떨어짐',
      });
      attendanceAccident = await service.createAttendanceAccident(params);

      // attendance Accident update
      const updateParams = new UpdateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentMeasureTime: new Date(),
        accidentMeasure: '장비 정리',
      });
      const findPermissionProfile = new FindTongPlacePermissionProfileDto({
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const administratorPermissionProfile =
        await tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
          findPermissionProfile,
        );
      await service.updateAttendanceAccident(
        updateParams,
        null,
        null,
        administratorPermissionProfile,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find attendance accident`, async () => {
        const params = new FindAttendanceAccidentWithAttendanceUUIDDto({
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        });
        const result =
          await service.findOneAttendanceAccidentWithAttendanceUUID(params);
        expect(
          result.responderTongPlacePermissionProfile.tongPlace,
        ).toBeInstanceOf(TongPlace);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find attendance accident`, async () => {
        const params = new FindAttendanceAccidentWithAttendanceUUIDDto({
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneAttendanceAccidentWithAttendanceUUID(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(
          result.responderTongPlacePermissionProfile.tongPlace,
        ).toBeInstanceOf(TongPlace);
      });
    });
  });
  describe(`${AttendanceAccidentsService.name} updateAttendanceAccident spec`, () => {
    let signInUser;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let attendanceAccident;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const tongPlaceBody = new CreateTongPlaceBodyDto();
      tongPlaceBody.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBody.name = '강서23 마포 상암';
      tongPlaceBody.placeImg = 'image.png';
      tongPlaceBody.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBody.contractorName = '(주)리모';
      tongPlaceBody.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBody.constructionStartDate = new Date('2023-12-13');
      tongPlaceBody.constructionEndDate = new Date('2024-10-01');
      tongPlaceBody.address = '서울특별시 강남구';
      tongPlaceBody.addressDetail = '테헤란로77길';
      tongPlaceBody.tongPlaceNumber = '070-2481-7821';
      tongPlaceBody.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBody.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBody;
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

      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });
      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date();
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = false;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

      const params = new CreateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentOccurTime: new Date(),
        accidentReason: '장비 떨어짐',
      });
      attendanceAccident = await service.createAttendanceAccident(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update attendance accident`, async () => {
        const params = new UpdateAttendanceAccidentDto({
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
          accidentMeasureTime: new Date(),
          accidentMeasure: '장비 정리',
        });
        const findPermissionProfile = new FindTongPlacePermissionProfileDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const administratorPermissionProfile =
          await tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
            findPermissionProfile,
          );

        const result = await service.updateAttendanceAccident(
          params,
          null,
          null,
          administratorPermissionProfile,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.responderTongPlacePermissionProfile).not.toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update attendance accident`, async () => {
        const params = new UpdateAttendanceAccidentDto({
          tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
          accidentMeasureTime: new Date(),
          accidentMeasure: '장비 정리',
        });
        const findPermissionProfile = new FindTongPlacePermissionProfileDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const administratorPermissionProfile =
          await tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
            findPermissionProfile,
          );

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateAttendanceAccident(
              params,
              null,
              null,
              administratorPermissionProfile,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.responderTongPlacePermissionProfile).not.toBeNull();
      });
    });
  });
  describe(`${AttendanceAccidentsService.name} modifyAttendanceAccident spec`, () => {
    let signInUser;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let attendanceAccident;
    let updatedAttendanceAccident;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const tongPlaceBody = new CreateTongPlaceBodyDto();
      tongPlaceBody.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBody.name = '강서23 마포 상암';
      tongPlaceBody.placeImg = 'image.png';
      tongPlaceBody.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBody.contractorName = '(주)리모';
      tongPlaceBody.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBody.constructionStartDate = new Date('2023-12-13');
      tongPlaceBody.constructionEndDate = new Date('2024-10-01');
      tongPlaceBody.address = '서울특별시 강남구';
      tongPlaceBody.addressDetail = '테헤란로77길';
      tongPlaceBody.tongPlaceNumber = '070-2481-7821';
      tongPlaceBody.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBody.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBody;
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

      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });
      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date();
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = false;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

      const params = new CreateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentOccurTime: new Date(),
        accidentReason: '장비 떨어짐',
      });
      attendanceAccident = await service.createAttendanceAccident(params);

      const updateParams = new UpdateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentMeasureTime: new Date(),
        accidentMeasure: '장비 정리',
      });
      const findPermissionProfile = new FindTongPlacePermissionProfileDto({
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const administratorPermissionProfile =
        await tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
          findPermissionProfile,
        );

      updatedAttendanceAccident = await service.updateAttendanceAccident(
        updateParams,
        null,
        null,
        administratorPermissionProfile,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success modify attendance accident`, async () => {
        const params = new ModifyAttendanceAccidentDto({
          attendanceAccidentUUID: updatedAttendanceAccident.uuid,
          accidentReason: '포크레인 고장',
          accidentMeasure: '수리 요청',
        });
        const findPermissionProfile = new FindTongPlacePermissionProfileDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const administratorPermissionProfile =
          await tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
            findPermissionProfile,
          );
        const result = await service.modifyAttendanceAccident(
          params,
          null,
          null,
          administratorPermissionProfile,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success modify attendance accident`, async () => {
        const params = new ModifyAttendanceAccidentDto({
          attendanceAccidentUUID: updatedAttendanceAccident.uuid,
          accidentReason: '포크레인 고장',
          accidentMeasure: '수리 요청',
        });
        const findPermissionProfile = new FindTongPlacePermissionProfileDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const administratorPermissionProfile =
          await tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
            findPermissionProfile,
          );
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.modifyAttendanceAccident(
              params,
              null,
              null,
              administratorPermissionProfile,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
      });
    });
  });
  describe(`${AttendanceAccidentsService.name} findResourceAttendanceAccident spec`, () => {
    const dataSize = 5;
    let signInUser;
    let contractor;
    let partnerCompany;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let tongPlaceAttendanceWithContractor;
    let tongPlaceAttendanceWithPartnerCompany;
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

      const tongPlaceBody = new CreateTongPlaceBodyDto();
      tongPlaceBody.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBody.name = '강서23 마포 상암';
      tongPlaceBody.placeImg = 'image.png';
      tongPlaceBody.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBody.contractorName = '(주)리모';
      tongPlaceBody.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBody.constructionStartDate = new Date('2023-12-13');
      tongPlaceBody.constructionEndDate = new Date('2024-10-01');
      tongPlaceBody.address = '서울특별시 강남구';
      tongPlaceBody.addressDetail = '테헤란로77길';
      tongPlaceBody.tongPlaceNumber = '070-2481-7821';
      tongPlaceBody.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBody.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBody;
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

      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });

      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date(`2024-06-11`);
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = false;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      body.attendanceTime = new Date(`2024-06-12`);
      body.contractorUUID = contractor.uuid;
      tongPlaceAttendanceWithContractor =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      body.attendanceTime = new Date(`2024-06-13`);
      body.contractorUUID = null;
      body.partnerCompanyUUID = partnerCompany.uuid;
      tongPlaceAttendanceWithPartnerCompany =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

      const params1 = new CreateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentOccurTime: new Date(),
        accidentReason: '장비 떨어짐',
      });
      await service.createAttendanceAccident(params1);
      const params2 = new CreateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendanceWithContractor.uuid,
        accidentOccurTime: new Date(),
        accidentReason: '시공사 장비 떨어짐',
      });
      await service.createAttendanceAccident(params2);
      const params3 = new CreateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendanceWithPartnerCompany.uuid,
        accidentOccurTime: new Date(),
        accidentReason: '협력사 장비 떨어짐',
      });
      await service.createAttendanceAccident(params3);
      // attendance Accident update
      const updateParams = new UpdateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentMeasureTime: new Date(),
        accidentMeasure: '장비 정리',
      });
      const findPermissionProfile = new FindTongPlacePermissionProfileDto({
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const administratorPermissionProfile =
        await tongPlacePermissionProfilesService.findOneTongPlacePermissionProfile(
          findPermissionProfile,
        );
      await service.updateAttendanceAccident(
        updateParams,
        null,
        null,
        administratorPermissionProfile,
      );
    });
    describe(`not queryRunner`, () => {
      // 6월 11일 현장 출근 1개
      // 6월 12일 시공사 있는 현장 출근 1개
      // 6월 13일 협력사 있는 현장 출근 1개
      it(`should return success find resource attendance`, async () => {
        const params = new FindTongPlaceDto({ tongPlaceUUID: tongPlace.uuid });
        const query = new GetAttendanceAccidentQueryDto();
        query.targetDay = moment(new Date('2024-06-11'))
          .startOf('day')
          .toDate();
        let result = await service.findResourceAttendanceAccident(
          params,
          query,
        );
        expect(result.count).toEqual(1);

        query.contractorUUID = contractor.uuid;
        result = await service.findResourceAttendanceAccident(params, query);
        expect(result.count).toEqual(0);

        query.targetDay = moment(new Date('2024-06-12'))
          .startOf('day')
          .toDate();
        query.contractorUUID = contractor.uuid;
        result = await service.findResourceAttendanceAccident(params, query);
        expect(result.count).toEqual(1);

        query.contractorUUID = null;
        query.partnerCompanyUUID = partnerCompany.uuid;
        result = await service.findResourceAttendanceAccident(params, query);
        expect(result.count).toEqual(0);

        query.targetDay = moment(new Date('2024-06-13'))
          .startOf('day')
          .toDate();
        query.partnerCompanyUUID = partnerCompany.uuid;
        result = await service.findResourceAttendanceAccident(params, query);
        expect(result.count).toEqual(1);

        query.teamUUID = team.uuid;
        result = await service.findResourceAttendanceAccident(params, query);
        expect(result.count).toEqual(1);
      });
      it(`should return success find resource attendance (user type)`, async () => {
        const params = new FindTongPlaceDto({ tongPlaceUUID: tongPlace.uuid });
        const query = new GetAttendanceAccidentQueryDto();
        query.targetDay = moment(new Date('2024-06-11'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER;
        let result = await service.findResourceAttendanceAccident(
          params,
          query,
        );
        expect(result.count).toEqual(1);

        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
        result = await service.findResourceAttendanceAccident(params, query);
        expect(result.count).toEqual(0);
      });
    });
    describe(`queryRunner`, () => {
      // 6월 11일 현장 출근 1개
      // 6월 12일 시공사 있는 현장 출근 1개
      // 6월 13일 협력사 있는 현장 출근 1개
      it(`should return success find resource attendance`, async () => {
        const params = new FindTongPlaceDto({ tongPlaceUUID: tongPlace.uuid });
        const query = new GetAttendanceAccidentQueryDto();
        query.targetDay = moment(new Date('2024-06-11'))
          .startOf('day')
          .toDate();
        let result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findResourceAttendanceAccident(
              params,
              query,
              null,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);

        query.contractorUUID = contractor.uuid;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findResourceAttendanceAccident(
              params,
              query,
              null,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(0);

        query.targetDay = moment(new Date('2024-06-12'))
          .startOf('day')
          .toDate();
        query.contractorUUID = contractor.uuid;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findResourceAttendanceAccident(
              params,
              query,
              null,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);

        query.contractorUUID = null;
        query.partnerCompanyUUID = partnerCompany.uuid;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findResourceAttendanceAccident(
              params,
              query,
              null,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(0);

        query.targetDay = moment(new Date('2024-06-13'))
          .startOf('day')
          .toDate();
        query.partnerCompanyUUID = partnerCompany.uuid;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findResourceAttendanceAccident(
              params,
              query,
              null,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);

        query.teamUUID = team.uuid;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findResourceAttendanceAccident(
              params,
              query,
              null,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);
      });
      it(`should return success find resource attendance (user type)`, async () => {
        const params = new FindTongPlaceDto({ tongPlaceUUID: tongPlace.uuid });
        const query = new GetAttendanceAccidentQueryDto();
        query.targetDay = moment(new Date('2024-06-11'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER;
        let result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findResourceAttendanceAccident(
              params,
              query,
              null,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);

        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findResourceAttendanceAccident(
              params,
              query,
              null,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(0);
      });
    });
  });
});
