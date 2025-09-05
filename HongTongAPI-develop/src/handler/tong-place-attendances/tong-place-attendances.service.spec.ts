import { Test, TestingModule } from '@nestjs/testing';
import { TongPlaceAttendancesService } from './tong-place-attendances.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlaceAttendancesModule } from './tong-place-attendances.module';
import { User } from '../users/entities/user.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceAttendance } from './entities/tong-place-attendance.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { UsersController } from '../users/users.controller';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { delay, Queue } from 'bullmq';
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
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import {
  UpdateTongPlaceLeaveWorkTimeBodyDto,
  UpdateTongPlaceLeaveWorkTimeDto,
} from '../attendances/dto/update-leave-work-time.dto';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import {
  FindTongPlaceAttendanceDto,
  FindTongPlaceAttendanceWithPageNation,
} from '../attendances/dto/find-attendance.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { GetAttendanceDefaultQueryDto } from '../attendances/dto/getAttendanceByKeywordQuery.dto';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../attendances/enum/attendance-search-user-type.enum';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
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
import { UpdateTongPlaceAttendanceRoleDto } from '../attendances/dto/update-attendance-role.dto';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { GetAttendanceInfoDefaultQueryDto } from '../attendances/dto/getAttendanceInfoByKeywordQuery.dto';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import * as moment from 'moment-timezone';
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
import { GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType } from './types/aggregate-type';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TongPlaceAttendancesService', () => {
  let service: TongPlaceAttendancesService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let tongPlacesService: TongPlacesService;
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
  let teamsRepository: Repository<Team>;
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
      controllers: [UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...contractorJobTitlesProviders,
        ...partnerCompaniesProviders,
        ...tongPlacesProviders,
        ...teamsProviders,
        ...tongPlaceJobTitlesProviders,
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
    service = module.get<TongPlaceAttendancesService>(
      TongPlaceAttendancesService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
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
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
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

    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${TongPlaceAttendancesService.name} createAttendance spec`, () => {
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create tong place attendance`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          attendanceTime: new Date(),
          affiliatedCompany: '(주)리모',
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.COMMON_MEMBER,
          tongPlaceUUID: tongPlace.uuid,
          // contractorUUID: 'contractorUUID',
          // partnerCompanyUUID: 'partnerCompanyUUID',
        });
        const params = new CreateTongPlaceAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;
        let result = await service.createTongPlaceAttendance(params);
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key.includes('Role')) return;
          expect(result[key]).toEqual(value);
        });
        body.contractorUUID = 'contractorUUID';
        body.partnerCompanyUUID = 'partnerCompanyUUID';
        result = await service.createTongPlaceAttendance(params);
        expect(result.contractorUUID).not.toBeNull();
        expect(result.partnerCompanyUUID).not.toBeNull();
      });
      it(`should return NotFoundException user`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        const params = new CreateTongPlaceAttendanceDto();
        params.body = body;
        params.userUUID = generateUUID();

        let isError = null;
        try {
          await service.createTongPlaceAttendance(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException tongPlace`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.tongPlaceUUID = generateUUID();
        body.jobTitleUUID = jobTitle.uuid;
        const params = new CreateTongPlaceAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await service.createTongPlaceAttendance(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
      it(`should return NotFoundException jobTitle`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.jobTitleUUID = generateUUID();
        const params = new CreateTongPlaceAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await service.createTongPlaceAttendance(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} job title.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create tong place attendance`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        const params = new CreateTongPlaceAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTongPlaceAttendance(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return NotFoundException user`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        const params = new CreateTongPlaceAttendanceDto();
        params.body = body;
        params.userUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTongPlaceAttendance(
                params,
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
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException tongPlace`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.tongPlaceUUID = generateUUID();
        body.jobTitleUUID = jobTitle.uuid;
        const params = new CreateTongPlaceAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTongPlaceAttendance(
                params,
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
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
      it(`should return NotFoundException jobTitle`, async () => {
        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.jobTitleUUID = generateUUID();
        const params = new CreateTongPlaceAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTongPlaceAttendance(
                params,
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
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} job title.`,
        );
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} findTongPlaceAttendance spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let user2: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01033334444',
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user2.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto({
          targetDayUTC: moment(new Date(`2024-02-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: false,
        });
        const result = (await service.findTongPlaceAttendance(
          params,
        )) as TongPlaceAttendance[];
        expect(result).toHaveLength(2);
        result.forEach((item) => {
          expect(item.attendanceApproved).toEqual(params.attendanceApproved);
          expect(item.attendanceDateUTC).toEqual(params.targetDayUTC);
        });
      });
      it(`should return length 0 array find tong place attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto({
          targetDayUTC: moment(new Date(`2024-03-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: false,
        });
        const result = await service.findTongPlaceAttendance(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto({
          targetDayUTC: moment(new Date(`2024-02-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: false,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findTongPlaceAttendance(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(2);
        result.forEach((item: TongPlaceAttendance) => {
          expect(item.attendanceApproved).toEqual(params.attendanceApproved);
          expect(item.attendanceDateUTC).toEqual(params.targetDayUTC);
        });
      });
      it(`should return length 0 array find contractor attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto({
          targetDayUTC: moment(new Date(`2024-03-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: false,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findTongPlaceAttendance(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(0);
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} findTongPlaceAttendanceWithPageNation spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-03-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = true;
          body.role = USER_TYPE.COMMON_MEMBER;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place attendance and count`, async () => {
        const query = new FindTongPlaceAttendanceWithPageNation();
        query.count = 5;
        query.page = 1;
        query.tongPlaceUUID = tongPlace.uuid;
        query.userUUID = user.uuid;
        const result = await service.findTongPlaceAttendanceWithPageNation(
          query,
        );
        expect(result.tongPlaceAttendance).toHaveLength(query.count);
        expect(result.count).toEqual(dataSize);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place attendance and count`, async () => {
        const query = new FindTongPlaceAttendanceWithPageNation();
        query.count = 5;
        query.page = 1;
        query.tongPlaceUUID = tongPlace.uuid;
        query.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findTongPlaceAttendanceWithPageNation(
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.tongPlaceAttendance).toHaveLength(query.count);
        expect(result.count).toEqual(dataSize);
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} findLatestTongPlaceAttendance spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let tongPlaceAttendanceList: TongPlaceAttendance[];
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      tongPlaceAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(
            `2024-01-${String(v + 1).padStart(2, '0')}T06:00:00.888Z`,
          );
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
          body.affiliatedCompany = '(주)리모';
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return latest tong place attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        const result = await service.findLatestTongPlaceAttendance(params);
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-10T06:00:00.888Z'),
        );
      });
      it(`should return null latest tong place attendance`, async () => {
        await tongPlaceAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        const result = await service.findLatestTongPlaceAttendance(params);
        expect(result).toBeNull();
      });
      it(`add attendanceApproved option`, async () => {
        await tongPlaceAttendancesRepository.update(
          { uuid: tongPlaceAttendanceList[3].uuid },
          { attendanceApproved: true },
        );
        const params = new FindTongPlaceAttendanceDto({
          userUUID: user.uuid,
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: true,
        });
        const result = await service.findLatestTongPlaceAttendance(params);
        expect(result.uuid).toEqual(tongPlaceAttendanceList[3].uuid);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return latest tong place attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestTongPlaceAttendance(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-10T06:00:00.888Z'),
        );
      });
      it(`should return null latest tong place attendance`, async () => {
        await tongPlaceAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestTongPlaceAttendance(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`add attendanceApproved option`, async () => {
        await tongPlaceAttendancesRepository.update(
          { uuid: tongPlaceAttendanceList[3].uuid },
          { attendanceApproved: true },
        );
        const params = new FindTongPlaceAttendanceDto({
          userUUID: user.uuid,
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: true,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestTongPlaceAttendance(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(tongPlaceAttendanceList[3].uuid);
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} findLatestTongPlaceAttendanceNotTargetDay spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve(true);
      });
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(
            `2024-01-${String(v + 1).padStart(2, '0')}T06:00:00.888Z`,
          );
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
          body.affiliatedCompany = '(주)리모';
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return latest tong place attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        params.targetDay = moment
          .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const result = await service.findLatestTongPlaceAttendanceNotTargetDay(
          params,
        );
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-09T06:00:00.888Z'),
        );
      });
      it(`should return null latest tong place attendance`, async () => {
        await tongPlaceAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        params.targetDay = moment
          .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const result = await service.findLatestTongPlaceAttendanceNotTargetDay(
          params,
        );
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return latest tong place attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        params.targetDay = moment
          .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestTongPlaceAttendanceNotTargetDay(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-09T06:00:00.888Z'),
        );
      });
      it(`should return null latest tong place attendance`, async () => {
        await tongPlaceAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        params.targetDay = moment
          .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestTongPlaceAttendanceNotTargetDay(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} findFirstTongPlaceAttendance spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(
            `2024-01-${String(v + 1).padStart(2, '0')}T06:00:00.888Z`,
          );
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
          body.affiliatedCompany = '(주)리모';
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return first tong place attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        const result = await service.findFirstTongPlaceAttendance(params);
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-01T06:00:00.888Z'),
        );
      });
      it(`should return null first tong place attendance`, async () => {
        await tongPlaceAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        const result = await service.findFirstTongPlaceAttendance(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return first tong place attendance`, async () => {
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findFirstTongPlaceAttendance(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-01T06:00:00.888Z'),
        );
      });
      it(`should return null first tong place attendance`, async () => {
        await tongPlaceAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindTongPlaceAttendanceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findFirstTongPlaceAttendance(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} updateTongPlaceAttendanceApprove spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let tongPlaceAttendanceList: TongPlaceAttendance[];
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      tongPlaceAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update tong place attendance`, async () => {
        const result = await service.updateTongPlaceAttendanceApprove(
          tongPlaceAttendanceList[3],
        );
        const afterUpdate = await tongPlaceAttendancesRepository.findOne({
          where: {
            uuid: tongPlaceAttendanceList[3].uuid,
          },
        });
        Object.entries(result).forEach(([key, value]) => {
          if (key.includes('edAt')) return;
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update tong place attendance`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateTongPlaceAttendanceApprove(
              tongPlaceAttendanceList[3],
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate = await tongPlaceAttendancesRepository.findOne({
          where: {
            uuid: tongPlaceAttendanceList[3].uuid,
          },
        });
        Object.entries(result).forEach(([key, value]) => {
          if (key.includes('edAt')) return;
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} updateTongPlaceAttendanceApproveList spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let tongPlaceAttendanceList: TongPlaceAttendance[];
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      tongPlaceAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should success update tong place attendance list`, async () => {
        const tongPlaceAttendanceUUIDList = tongPlaceAttendanceList.map(
          (item) => item.uuid,
        );
        const result = await service.updateTongPlaceAttendanceApproveList(
          tongPlaceAttendanceUUIDList,
        );
        expect(result).toEqual(tongPlaceAttendanceUUIDList.length);
        const afterUpdate = await tongPlaceAttendancesRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should success update tong place attendance list`, async () => {
        const tongPlaceAttendanceUUIDList = tongPlaceAttendanceList.map(
          (item) => item.uuid,
        );
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateTongPlaceAttendanceApproveList(
              tongPlaceAttendanceUUIDList,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toEqual(tongPlaceAttendanceUUIDList.length);
        const afterUpdate = await tongPlaceAttendancesRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} updateTongPlaceAttendanceRole spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let tongPlaceAttendanceList: TongPlaceAttendance[];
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      tongPlaceAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update tong place attendance`, async () => {
        const updateParams = new UpdateTongPlaceAttendanceRoleDto();
        updateParams.contractorRole = USER_TYPE.CO_OWNER;
        await service.updateTongPlaceAttendanceRole(
          tongPlaceAttendanceList[3],
          updateParams,
        );
        const afterUpdate = await tongPlaceAttendancesRepository.findOne({
          where: {
            uuid: tongPlaceAttendanceList[3].uuid,
          },
        });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update tong place attendance`, async () => {
        const updateParams = new UpdateTongPlaceAttendanceRoleDto();
        updateParams.partnerCompanyRole = USER_TYPE.CO_OWNER;
        updateParams.role = USER_TYPE.VIEWER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateTongPlaceAttendanceRole(
              tongPlaceAttendanceList[3],
              updateParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate = await tongPlaceAttendancesRepository.findOne({
          where: {
            uuid: tongPlaceAttendanceList[3].uuid,
          },
        });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} updateLeaveWorkTime spec`, () => {
    const dataSize = 10;
    let userList: createTestUserResult[];
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let tongPlaceAttendanceList: TongPlaceAttendance[];
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111222${v}`,
          );
        }),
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
      tongPlaceParams.ownerUUID = (userList[0] as User).uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = (userList[0] as User).uuid;
      team = await teamsService.createTeam(teamParams);

      tongPlaceAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-01-30T06:00:00.888Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
          body.affiliatedCompany = '(주)리모';
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.attendanceApproved = true;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = (userList[v] as User).uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update leave work time`, async () => {
        const resultList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const leaveWorkBodyParams =
              new UpdateTongPlaceLeaveWorkTimeBodyDto();
            leaveWorkBodyParams.leaveWorkTime = new Date(
              `2024-01-30T15:00:00.888Z`,
            );
            leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
            leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
            leaveWorkBodyParams.tongPlaceAttendanceUUID =
              tongPlaceAttendanceList[v].uuid;
            const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeDto();
            leaveWorkParams.body = leaveWorkBodyParams;
            leaveWorkParams.userUUID = (userList[v] as User).uuid;
            return service.updateLeaveWorkTime(leaveWorkParams);
          }),
        );
        resultList.forEach((item) => {
          expect(item.leaveWorkTime).toBeDefined();
          expect(item.leaveWorkDateUTC).toBeDefined();
          expect(item.note).toEqual(ATTENDANCE_NOTE.USER_OUT);
        });
      });
      it(`should return BadRequestException attendance approval`, async () => {
        await tongPlaceAttendancesRepository.update(
          { tongPlace: tongPlace.uuid },
          { attendanceApproved: false },
        );
        const leaveWorkBodyParams = new UpdateTongPlaceLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        leaveWorkBodyParams.tongPlaceAttendanceUUID =
          tongPlaceAttendanceList[3].uuid;
        const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeDto();
        leaveWorkParams.body = leaveWorkBodyParams;
        leaveWorkParams.userUUID = (userList[3] as User).uuid;

        let isError = null;
        try {
          await service.updateLeaveWorkTime(leaveWorkParams);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} attendance approval is needed.`,
        );
      });
      it(`should return BadRequestException already leave work`, async () => {
        await tongPlaceAttendancesRepository.update(
          { tongPlace: tongPlace.uuid },
          { leaveWorkTime: `2024-01-30T15:00:00.888Z` },
        );
        const leaveWorkBodyParams = new UpdateTongPlaceLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        leaveWorkBodyParams.tongPlaceAttendanceUUID =
          tongPlaceAttendanceList[3].uuid;
        const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeDto();
        leaveWorkParams.body = leaveWorkBodyParams;
        leaveWorkParams.userUUID = (userList[3] as User).uuid;

        let isError = null;
        try {
          await service.updateLeaveWorkTime(leaveWorkParams);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} already leave work.`,
        );
      });
      it(`should return NotFoundException`, async () => {
        const leaveWorkBodyParams = new UpdateTongPlaceLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        leaveWorkBodyParams.tongPlaceAttendanceUUID = generateUUID();
        const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeDto();
        leaveWorkParams.body = leaveWorkBodyParams;
        leaveWorkParams.userUUID = generateUUID();

        let isError = null;
        try {
          await service.updateLeaveWorkTime(leaveWorkParams);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update leave work time`, async () => {
        const resultList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const leaveWorkBodyParams =
              new UpdateTongPlaceLeaveWorkTimeBodyDto();
            leaveWorkBodyParams.leaveWorkTime = new Date(
              `2024-01-30T15:00:00.888Z`,
            );
            leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
            leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
            leaveWorkBodyParams.tongPlaceAttendanceUUID =
              tongPlaceAttendanceList[v].uuid;
            const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeDto();
            leaveWorkParams.body = leaveWorkBodyParams;
            leaveWorkParams.userUUID = (userList[v] as User).uuid;
            return executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return await service.updateLeaveWorkTime(
                  leaveWorkParams,
                  queryRunner,
                );
              },
              getSerializedErrorHandler(logger),
            );
          }),
        );
        resultList.forEach((item) => {
          expect(item.leaveWorkTime).toBeDefined();
          expect(item.leaveWorkDateUTC).toBeDefined();
          expect(item.note).toEqual(ATTENDANCE_NOTE.USER_OUT);
        });
      });
      it(`should return BadRequestException attendance approval`, async () => {
        await tongPlaceAttendancesRepository.update(
          { tongPlace: tongPlace.uuid },
          { attendanceApproved: false },
        );
        const leaveWorkBodyParams = new UpdateTongPlaceLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        leaveWorkBodyParams.tongPlaceAttendanceUUID =
          tongPlaceAttendanceList[3].uuid;
        const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeDto();
        leaveWorkParams.body = leaveWorkBodyParams;
        leaveWorkParams.userUUID = (userList[3] as User).uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateLeaveWorkTime(
                leaveWorkParams,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
      });
      it(`should return BadRequestException already leave work`, async () => {
        await tongPlaceAttendancesRepository.update(
          { tongPlace: tongPlace.uuid },
          { leaveWorkTime: `2024-01-30T15:00:00.888Z` },
        );
        const leaveWorkBodyParams = new UpdateTongPlaceLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        leaveWorkBodyParams.tongPlaceAttendanceUUID =
          tongPlaceAttendanceList[3].uuid;
        const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeDto();
        leaveWorkParams.body = leaveWorkBodyParams;
        leaveWorkParams.userUUID = (userList[3] as User).uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateLeaveWorkTime(
                leaveWorkParams,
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
          `${BAD_REQUEST_RESPONSE_MESSAGE} already leave work.`,
        );
      });
      it(`should return NotFoundException`, async () => {
        const leaveWorkBodyParams = new UpdateTongPlaceLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        leaveWorkBodyParams.tongPlaceAttendanceUUID = generateUUID();
        const leaveWorkParams = new UpdateTongPlaceLeaveWorkTimeDto();
        leaveWorkParams.body = leaveWorkBodyParams;
        leaveWorkParams.userUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateLeaveWorkTime(
                leaveWorkParams,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} removeTongPlaceAttendance spec`, () => {
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let tongPlaceAttendance: TongPlaceAttendance;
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const attendanceBody = new CreateTongPlaceAttendanceBodyDto({
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
        attendanceTime: new Date(),
        affiliatedCompany: '(주)리모',
        attendanceApproved: false,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        role: USER_TYPE.COMMON_MEMBER,
        tongPlaceUUID: tongPlace.uuid,
      });
      const params = new CreateTongPlaceAttendanceDto();
      params.body = attendanceBody;
      params.userUUID = user.uuid;
      tongPlaceAttendance = await service.createTongPlaceAttendance(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return remove tong place attendance`, async () => {
        const result = await service.removeTongPlaceAttendance(
          tongPlaceAttendance,
        );
        expect(result.uuid).toEqual(tongPlaceAttendance.uuid);
        const afterRemoveTongPlaceAttendance =
          await tongPlaceAttendancesRepository.findOne({
            where: {
              uuid: tongPlaceAttendance.uuid,
            },
          });
        expect(afterRemoveTongPlaceAttendance).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return remove tong place attendance`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.removeTongPlaceAttendance(
              tongPlaceAttendance,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(tongPlaceAttendance.uuid);

        const afterRemoveTongPlaceAttendance =
          await tongPlaceAttendancesRepository.findOne({
            where: {
              uuid: tongPlaceAttendance.uuid,
            },
          });
        expect(afterRemoveTongPlaceAttendance).toBeNull();
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} searchTongPlaceAttendance spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let user2: createTestUserResult;
    let user3: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let teamList: Team[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01033334444',
      );
      user3 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01055558888',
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      teamList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const teamBody = new CreateTeamBodyDto();
          teamBody.name = `안전팀${v}`;
          const teamParams = new CreateTeamDto();
          teamParams.body = teamBody;
          teamParams.ownerUUID = user.uuid;
          return teamsService.createTeam(teamParams);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = true;
          body.role = USER_TYPE.COMMON_MEMBER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = true;
          body.role = USER_TYPE.OWNER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user2.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = true;
          body.role = USER_TYPE.MANAGER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user3.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success search contractor attendance COMMON_MEMBER`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER;
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.searchTongPlaceAttendance(params, query);
        expect(result.count).toEqual(1);
        result.tongPlaceAttendance.forEach((item) => {
          expect(item.role).toEqual(USER_TYPE.COMMON_MEMBER);
          expect(item.user).toBeDefined();
          expect(item.team).toBeDefined();
        });
      });
      it(`should return success search contractor attendance ADMINISTRATOR`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.count = 100;
        query.page = 1;
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.searchTongPlaceAttendance(params, query);
        expect(result.count).toEqual(2);
        result.tongPlaceAttendance.forEach((item) => {
          expect(item.role).not.toEqual(USER_TYPE.COMMON_MEMBER);
          expect(item.user).toBeDefined();
          expect(item.team).toBeDefined();
        });
      });
      it(`should return success search contractor attendance with team filter`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.count = 100;
        query.page = 1;
        query.teamUUID = [teamList[1].uuid];
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ALL;
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.searchTongPlaceAttendance(params, query);
        expect(result.count).toEqual(3);
        result.tongPlaceAttendance.forEach((item) => {
          expect(item.team.uuid).toEqual(query.teamUUID[0]);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success search contractor attendance COMMON_MEMBER`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER;
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchTongPlaceAttendance(
              params,
              query,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);
        result.tongPlaceAttendance.forEach((item: TongPlaceAttendance) => {
          expect(item.role).toEqual(USER_TYPE.COMMON_MEMBER);
          expect(item.user).toBeDefined();
          expect(item.team).toBeDefined();
        });
      });
      it(`should return success search contractor attendance ADMINISTRATOR`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.count = 100;
        query.page = 1;
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchTongPlaceAttendance(
              params,
              query,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(2);
        result.tongPlaceAttendance.forEach((item: TongPlaceAttendance) => {
          expect(item.role).not.toEqual(USER_TYPE.COMMON_MEMBER);
          expect(item.user).toBeDefined();
          expect(item.team).toBeDefined();
        });
      });
      it(`should return success search contractor attendance with team filter`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.count = 100;
        query.page = 1;
        query.teamUUID = [teamList[1].uuid];
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ALL;
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchTongPlaceAttendance(
              params,
              query,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(3);
        result.tongPlaceAttendance.forEach((item: TongPlaceAttendance) => {
          expect(item.team.uuid).toEqual(query.teamUUID[0]);
        });
      });
    });
  });
  describe(`${TongPlaceAttendancesService.name} getTongPlaceAttendanceCountInRangeWithUserUUIDList spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let user2: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01033334444',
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize - 1 }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user2.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success count user tong place attendance`, async () => {
        const userUUIDList = [user.uuid, user2.uuid];
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceInfoDefaultQueryDto();
        query.startDate = new Date(`2024-02-01`);
        query.endDate = new Date(`2024-02-28`);
        const result =
          await service.getTongPlaceAttendanceCountInRangeWithUserUUIDList(
            userUUIDList,
            params,
            query,
          );
        result.forEach((item) => {
          if (item.userUUID === user.uuid) {
            expect(Number(item.total)).toEqual(dataSize);
          } else if (item.userUUID === user2.uuid) {
            expect(Number(item.total)).toEqual(dataSize - 1);
          }
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success count user tong place attendance`, async () => {
        const userUUIDList = [user.uuid, user2.uuid];
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceInfoDefaultQueryDto();
        query.startDate = new Date(`2024-02-01`);
        query.endDate = new Date(`2024-02-28`);
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.getTongPlaceAttendanceCountInRangeWithUserUUIDList(
              userUUIDList,
              params,
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        result.forEach(
          (
            item: GetTongPlaceAttendanceCountInRangeWithUserUUIDListResultType,
          ) => {
            if (item.userUUID === user.uuid) {
              expect(Number(item.total)).toEqual(dataSize);
            } else if (item.userUUID === user2.uuid) {
              expect(Number(item.total)).toEqual(dataSize - 1);
            }
          },
        );
      });
    });
  });
});
