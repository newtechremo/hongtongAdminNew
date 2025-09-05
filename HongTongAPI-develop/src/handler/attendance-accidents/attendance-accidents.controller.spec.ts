import { Test, TestingModule } from '@nestjs/testing';
import { AttendanceAccidentsController } from './attendance-accidents.controller';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { attendanceAccidentsProviders } from '../../group-providers/attendance-accidents.providers';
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
import { ExecutionContext, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { AttendanceAccidentsModule } from './attendance-accidents.module';
import { join } from 'path';
import Redis from 'ioredis';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { RedisService } from '../../redis/redis.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { UsersController } from '../users/users.controller';
import { delay, Queue } from 'bullmq';
import {
  AttendanceProcessor,
  SystemLeaveJobProcessState,
} from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { AttendanceAccident } from './entities/attendance-accident.entity';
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
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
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
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { createTestUser } from '../../utils/TestUtil';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { UpdateTongPlaceLeaveWorkTimeBodyDto } from '../attendances/dto/update-leave-work-time.dto';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import { FindAttendanceAccidentWithAttendanceUUIDDto } from './dto/find-attendance-accident.dto';
import {
  UpdateAttendanceAccidentDto,
  UpdateAttendanceAccidentResponderInfoDto,
} from './dto/update-attendance-accident.dto';
import { ATTENDANCE_ACCIDENT_RESPONDER } from './enum/attendance-accident-responder.enum';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { ModifyAttendanceAccidentDto } from './dto/modify-attendance-accident.dto';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import { UpdateTongPlaceAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import { AddContractorToTongPlaceDto } from '../tong-places/dto/add-contractor-to-tong-place.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { GetAttendanceAccidentQueryDto } from './dto/get-attendance-accident.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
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

describe('AttendanceAccidentsController', () => {
  let controller: AttendanceAccidentsController;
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
      controllers: [
        AttendanceAccidentsController,
        UsersController,
        TongPlaceAttendancesController,
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlacePermissionProfilesProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
        ...attendanceAccidentsProviders,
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

    controller = module.get<AttendanceAccidentsController>(
      AttendanceAccidentsController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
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

  describe(`${AttendanceAccidentsController.name} findOneAttendanceAccidentWithAttendanceUUID spec`, () => {
    let signInUser;
    let provider;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let leaveTongPlaceAttendance;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
      );
      provider = await createTestUser(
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

      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date(`2024-04-05T05:17:44.031Z`);
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = true;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
      await tongPlaceAttendancesRepository.update(
        { uuid: tongPlaceAttendance.uuid },
        { attendanceApproved: true },
      );

      const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeBodyDto({
        leaveWorkTime: new Date(`2024-04-05T15:17:44.031Z`),
        note: ATTENDANCE_NOTE.ACCIDENT_OUT,
        tongPlaceUUID: tongPlace.uuid,
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        attendanceAccident: {
          accidentOccurTime: new Date(`2024-04-05T12:17:44.031Z`),
          accidentReason: '물건 낙하',
        },
      });
      leaveTongPlaceAttendance =
        await tongPlaceAttendancesController.updateLeaveWorkTime(
          leaveWorkParams,
          mockContext.switchToHttp().getRequest() as any,
        );
    });
    it(`should return success find attendance accident`, async () => {
      const params = new FindAttendanceAccidentWithAttendanceUUIDDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
      });
      const result =
        await controller.findOneAttendanceAccidentWithAttendanceUUID(params);
      expect(result.register).not.toBeNull();
      expect(result.responder).not.toBeNull();
    });
  });
  describe(`${AttendanceAccidentsController.name} findResponderPermissionProfile spec`, () => {
    let signInUser;
    let provider;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let leaveTongPlaceAttendance;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
      );
      provider = await createTestUser(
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

      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date(`2024-04-05T05:17:44.031Z`);
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = true;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
      await tongPlaceAttendancesRepository.update(
        { uuid: tongPlaceAttendance.uuid },
        { attendanceApproved: true },
      );

      const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeBodyDto({
        leaveWorkTime: new Date(`2024-04-05T15:17:44.031Z`),
        note: ATTENDANCE_NOTE.ACCIDENT_OUT,
        tongPlaceUUID: tongPlace.uuid,
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        attendanceAccident: {
          accidentOccurTime: new Date(`2024-04-05T12:17:44.031Z`),
          accidentReason: '물건 낙하',
        },
      });
      leaveTongPlaceAttendance =
        await tongPlaceAttendancesController.updateLeaveWorkTime(
          leaveWorkParams,
          mockContext.switchToHttp().getRequest() as any,
        );
    });
    it(`should return success find responder permission profile`, async () => {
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

      const params = new UpdateAttendanceAccidentResponderInfoDto();
      params.resource = ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE;
      params.resourceUUID = tongPlace.uuid;
      const result = await controller.findResponderPermissionProfile(
        params,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).not.toBeNull();
      expect(result.jobTitle).toBeDefined();
    });
    it(`NotFoundException`, async () => {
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

      const params = new UpdateAttendanceAccidentResponderInfoDto();
      params.resource = ATTENDANCE_ACCIDENT_RESPONDER.CONTRACTOR;
      params.resourceUUID = tongPlace.uuid;
      let isError = null;
      try {
        await controller.findResponderPermissionProfile(
          params,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(
        `${NOT_FOUND_RESPONSE_MESSAGE} user permission profile.`,
      );
    });
  });
  describe(`${AttendanceAccidentsController.name} updateAttendanceAccident spec`, () => {
    let signInUser;
    let provider;
    let contractor;
    let partnerCompany;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let leaveTongPlaceAttendance;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
      );
      provider = await createTestUser(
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

      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date(`2024-04-05T05:17:44.031Z`);
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      body.affiliatedCompany = partnerCompany.name;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      body.contractorUUID = contractor.uuid;
      body.partnerCompanyUUID = partnerCompany.uuid;
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
      await tongPlaceAttendancesController.approveTongPlaceAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        new UpdateTongPlaceAttendanceApproveDto({
          targetDay: new Date(`2024-04-05T05:17:44.031Z`),
          tongPlaceUUID: tongPlace.uuid,
        }),
        mockContext.switchToHttp().getRequest() as any,
      );
      const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeBodyDto({
        leaveWorkTime: new Date(`2024-04-05T15:17:44.031Z`),
        note: ATTENDANCE_NOTE.ACCIDENT_OUT,
        tongPlaceUUID: tongPlace.uuid,
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        attendanceAccident: {
          accidentOccurTime: new Date(`2024-04-05T12:17:44.031Z`),
          accidentReason: '물건 낙하',
        },
      });
      leaveTongPlaceAttendance =
        await tongPlaceAttendancesController.updateLeaveWorkTime(
          leaveWorkParams,
          mockContext.switchToHttp().getRequest() as any,
        );
    });
    it(`should return success update attendance accident`, async () => {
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
      const params = new UpdateAttendanceAccidentResponderInfoDto();
      params.resource = ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE;
      params.resourceUUID = tongPlace.uuid;
      const body = new UpdateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentMeasureTime: new Date(`2024-04-05T12:30:44.031Z`),
        accidentMeasure: '자재 옮김',
      });
      const result = await controller.updateAttendanceAccident(
        params,
        body,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(result[key]).toEqual(value);
      });
      expect(result.responder.tongPlaceResponder).toBeDefined();

      const [
        updatedTongPlaceAttendance,
        updatedPartnerCompanyAttendance,
        updatedContractorAttendance,
      ] = await Promise.all([
        tongPlaceAttendancesRepository.find(),
        partnerCompanyAttendancesRepository.find(),
        contractorAttendancesRepository.find(),
      ]);
      expect(updatedTongPlaceAttendance[0].note).toEqual(
        ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
      );
      expect(updatedPartnerCompanyAttendance[0].note).toEqual(
        ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
      );
      expect(updatedContractorAttendance[0].note).toEqual(
        ATTENDANCE_NOTE.ACCIDENT_MEASURE_COMPLETE,
      );
    });
  });
  describe(`${AttendanceAccidentsController.name} modifyAttendanceAccident spec`, () => {
    let signInUser;
    let provider;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let leaveTongPlaceAttendance;
    let updatedAttendanceAccident;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
      );
      provider = await createTestUser(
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

      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date(`2024-04-05T05:17:44.031Z`);
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = true;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
      await tongPlaceAttendancesRepository.update(
        { uuid: tongPlaceAttendance.uuid },
        { attendanceApproved: true },
      );

      const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeBodyDto({
        leaveWorkTime: new Date(`2024-04-05T15:17:44.031Z`),
        note: ATTENDANCE_NOTE.ACCIDENT_OUT,
        tongPlaceUUID: tongPlace.uuid,
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        attendanceAccident: {
          accidentOccurTime: new Date(`2024-04-05T12:17:44.031Z`),
          accidentReason: '물건 낙하',
        },
      });
      leaveTongPlaceAttendance =
        await tongPlaceAttendancesController.updateLeaveWorkTime(
          leaveWorkParams,
          mockContext.switchToHttp().getRequest() as any,
        );

      const params = new UpdateAttendanceAccidentResponderInfoDto();
      params.resource = ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE;
      params.resourceUUID = tongPlace.uuid;
      const updatedBody = new UpdateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentMeasureTime: new Date(`2024-04-05T12:30:44.031Z`),
        accidentMeasure: '자재 옮김',
      });
      updatedAttendanceAccident = await controller.updateAttendanceAccident(
        params,
        updatedBody,
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success modify attendance accident`, async () => {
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
      const params = new UpdateAttendanceAccidentResponderInfoDto();
      params.resource = ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE;
      params.resourceUUID = tongPlace.uuid;
      const body = new ModifyAttendanceAccidentDto({
        attendanceAccidentUUID: updatedAttendanceAccident.uuid,
        accidentMeasureTime: new Date(),
        accidentMeasure: '자재 정비',
      });
      const result = await controller.modifyAttendanceAccident(
        params,
        body,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        if (value !== null && value !== undefined) {
          expect(result[key]).toEqual(value);
        }
      });
    });
  });
  describe(`${AttendanceAccidentsController.name} findResourceAttendanceAccident spec`, () => {
    let signInUser;
    let provider;
    let partnerCompany;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let leaveTongPlaceAttendance;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
      );
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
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
      const providerHeaders = new AuthorizationHeaderDTO();
      providerHeaders.authorization = provider.accessToken;
      const providerDecoded: any = verifyJWT(
        provider.accessToken,
        process.env.JWT_SECRET,
      );
      const providerDecodedToken: TAuthGuardDataTypes = {};
      providerDecodedToken.user = providerDecoded;
      const providerMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: providerHeaders,
              decodedToken: providerDecodedToken,
            };
          },
        }),
      });

      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date(`2024-04-05T05:17:44.031Z`);
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = true;
      body.partnerCompanyUUID = partnerCompany.uuid;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
      });
      tongPlaceAttendance =
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
      await tongPlaceAttendancesController.approveTongPlaceAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        new UpdateTongPlaceAttendanceApproveDto({
          targetDay: new Date(`2024-04-05`),
          tongPlaceUUID: tongPlace.uuid,
        }),
        providerMockContext.switchToHttp().getRequest() as any,
      );

      const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeBodyDto({
        leaveWorkTime: new Date(`2024-04-05T15:17:44.031Z`),
        note: ATTENDANCE_NOTE.ACCIDENT_OUT,
        tongPlaceUUID: tongPlace.uuid,
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        attendanceAccident: {
          accidentOccurTime: new Date(`2024-04-05T12:17:44.031Z`),
          accidentReason: '물건 낙하',
        },
      });
      leaveTongPlaceAttendance =
        await tongPlaceAttendancesController.updateLeaveWorkTime(
          leaveWorkParams,
          mockContext.switchToHttp().getRequest() as any,
        );
    });
    it(`should return resource attendance list`, async () => {
      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const query = new GetAttendanceAccidentQueryDto();
      query.partnerCompanyUUID = partnerCompany.uuid;
      query.teamUUID = team.uuid;
      query.targetDay = new Date(`2024-04-05`);

      let result = await controller.findResourceAttendanceAccident(
        params,
        query,
      );
      expect(result.count).toEqual(1);

      query.partnerCompanyUUID = null;
      query.contractorUUID = generateUUID();
      result = await controller.findResourceAttendanceAccident(params, query);
      expect(result.count).toEqual(0);
    });
    it(`should return response after accident measured`, async () => {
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
      const updateParams = new UpdateAttendanceAccidentResponderInfoDto();
      updateParams.resource = ATTENDANCE_ACCIDENT_RESPONDER.TONG_PLACE;
      updateParams.resourceUUID = tongPlace.uuid;
      const body = new UpdateAttendanceAccidentDto({
        tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
        accidentMeasureTime: new Date(`2024-04-05T12:30:44.031Z`),
        accidentMeasure: '자재 옮김',
      });
      await controller.updateAttendanceAccident(
        updateParams,
        body,
        mockContext.switchToHttp().getRequest() as any,
      );

      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const query = new GetAttendanceAccidentQueryDto();
      query.partnerCompanyUUID = partnerCompany.uuid;
      query.teamUUID = team.uuid;
      query.targetDay = new Date(`2024-04-05`);

      const result = await controller.findResourceAttendanceAccident(
        params,
        query,
      );
      expect(result.count).toEqual(1);
      expect(
        result.attendanceAccident[0].responder.tongPlaceResponder,
      ).toBeDefined();
    });
  });
});
