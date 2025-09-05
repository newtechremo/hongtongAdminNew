import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyAttendancesService } from './partner-company-attendances.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { PartnerCompanyAttendance } from './entities/partner-company-attendance.entity';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompanyAttendancesModule } from './partner-company-attendances.module';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { UsersController } from '../users/users.controller';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { RedisService } from '../../redis/redis.service';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { generateUUID } from '../../utils/UUIDUtils';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import {
  createTestUser,
  createTestUserResult,
  delay,
  isErrorNull,
} from '../../utils/TestUtil';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import {
  CreatePartnerCompanyAttendanceBodyDto,
  CreatePartnerCompanyAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import {
  UpdatePartnerCompanyLeaveWorkTimeBodyDto,
  UpdatePartnerCompanyLeaveWorkTimeDto,
} from '../attendances/dto/update-leave-work-time.dto';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { FindPartnerCompanyAttendanceDto } from '../attendances/dto/find-attendance.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { GetAttendanceDefaultQueryDto } from '../attendances/dto/getAttendanceByKeywordQuery.dto';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../attendances/enum/attendance-search-user-type.enum';
import { FindPartnerCompanyDto } from '../partner-companies/dto/find-partner-company.dto';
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
import { documentsProviders } from '../../group-providers/documents.providers';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { UpdateAttendanceRoleDefaultDto } from '../attendances/dto/update-attendance-role.dto';
import * as moment from 'moment-timezone';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { app } from 'firebase-admin';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { Queue } from 'bullmq';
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
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('PartnerCompanyAttendancesService', () => {
  let service: PartnerCompanyAttendancesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let fcmApp: App;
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
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let redisService: RedisService;
  let multerService: MulterService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let tongPlacesRepository: Repository<TongPlace>;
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
        ...partnerCompaniesProviders,
        ...partnerCompanyAttendancesProviders,
        ...tongPlacesProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
        ...documentsProviders,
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
          new Logger(PartnerCompanyAttendancesModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    service = module.get<PartnerCompanyAttendancesService>(
      PartnerCompanyAttendancesService,
    );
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
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyAttendancesRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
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
    await Promise.all([
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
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
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendancesRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${PartnerCompanyAttendancesService.name} createPartnerCompanyAttendance spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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
      it(`should return success create partner company attendance`, async () => {
        const body = new CreatePartnerCompanyAttendanceBodyDto({
          attendanceTime: new Date(),
          affiliatedCompany: partnerCompany.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.COMMON_MEMBER,
          partnerCompanyUUID: partnerCompany.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const params = new CreatePartnerCompanyAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;
        const result = await service.createPartnerCompanyAttendance(params);
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return NotFoundException user`, async () => {
        const body = new CreatePartnerCompanyAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreatePartnerCompanyAttendanceDto();
        params.body = body;
        params.userUUID = generateUUID();

        let isError = null;
        try {
          await service.createPartnerCompanyAttendance(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException partner company`, async () => {
        const body = new CreatePartnerCompanyAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.partnerCompanyUUID = generateUUID();
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreatePartnerCompanyAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await service.createPartnerCompanyAttendance(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        );
      });
      it(`should return NotFoundException job title`, async () => {
        const body = new CreatePartnerCompanyAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = generateUUID();
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreatePartnerCompanyAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await service.createPartnerCompanyAttendance(params);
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
      it(`should return success create partner company attendance`, async () => {
        const body = new CreatePartnerCompanyAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreatePartnerCompanyAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompanyAttendance(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return NotFoundException user`, async () => {
        const body = new CreatePartnerCompanyAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreatePartnerCompanyAttendanceDto();
        params.body = body;
        params.userUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyAttendance(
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
      it(`should return NotFoundException partner company`, async () => {
        const body = new CreatePartnerCompanyAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.partnerCompanyUUID = generateUUID();
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreatePartnerCompanyAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyAttendance(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        );
      });
      it(`should return NotFoundException job title`, async () => {
        const body = new CreatePartnerCompanyAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = generateUUID();
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreatePartnerCompanyAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyAttendance(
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
  describe(`${PartnerCompanyAttendancesService.name} findPartnerCompanyAttendance spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let user2: createTestUserResult;
    let partnerCompany: PartnerCompany;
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

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user2.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto({
          targetDayUTC: moment(new Date(`2024-02-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          partnerCompanyUUID: partnerCompany.uuid,
          attendanceApproved: false,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findPartnerCompanyAttendance(params);
        expect(result).toHaveLength(2);
        result.forEach((item) => {
          expect(item.attendanceApproved).toEqual(params.attendanceApproved);
          expect(item.attendanceDateUTC).toEqual(params.targetDayUTC);
        });
      });
      it(`should return length 0 array find partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto({
          targetDayUTC: moment(new Date(`2024-03-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          partnerCompanyUUID: partnerCompany.uuid,
          attendanceApproved: false,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findPartnerCompanyAttendance(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto({
          targetDayUTC: moment(new Date(`2024-02-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          partnerCompanyUUID: partnerCompany.uuid,
          attendanceApproved: false,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findPartnerCompanyAttendance(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(2);
        result.forEach((item: PartnerCompanyAttendance) => {
          expect(item.attendanceApproved).toEqual(params.attendanceApproved);
          expect(item.attendanceDateUTC).toEqual(params.targetDayUTC);
        });
      });
      it(`should return length 0 array find partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto({
          targetDayUTC: moment(new Date(`2024-03-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          partnerCompanyUUID: partnerCompany.uuid,
          attendanceApproved: false,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findPartnerCompanyAttendance(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(0);
      });
    });
  });
  describe(`${PartnerCompanyAttendancesService.name} findLatestPartnerCompanyAttendance spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceList: PartnerCompanyAttendance[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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

      partnerCompanyAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(
            `2024-01-${String(v + 1).padStart(2, '0')}T06:00:00.888Z`,
          );
          body.affiliatedCompany = partnerCompany.name;
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return latest partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findLatestPartnerCompanyAttendance(params);
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-10T06:00:00.888Z'),
        );
      });
      it(`should return null latest partner company attendance`, async () => {
        await partnerCompanyAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
          partnerCompany: Equal(partnerCompany.uuid),
        });
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findLatestPartnerCompanyAttendance(params);
        expect(result).toBeNull();
      });
      it(`add attendanceApproved option`, async () => {
        await partnerCompanyAttendancesRepository.update(
          { uuid: partnerCompanyAttendanceList[3].uuid },
          { attendanceApproved: true },
        );
        const params = new FindPartnerCompanyAttendanceDto({
          userUUID: user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: true,
        });
        const result = await service.findLatestPartnerCompanyAttendance(params);
        expect(result.uuid).toEqual(partnerCompanyAttendanceList[3].uuid);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return latest partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestPartnerCompanyAttendance(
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
      it(`should return null latest partner company attendance`, async () => {
        await partnerCompanyAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
          partnerCompany: Equal(partnerCompany.uuid),
        });
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestPartnerCompanyAttendance(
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
        await partnerCompanyAttendancesRepository.update(
          { uuid: partnerCompanyAttendanceList[3].uuid },
          { attendanceApproved: true },
        );
        const params = new FindPartnerCompanyAttendanceDto({
          userUUID: user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: true,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestPartnerCompanyAttendance(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(partnerCompanyAttendanceList[3].uuid);
      });
    });
  });
  describe(`${PartnerCompanyAttendancesService.name} findLatestPartnerCompanyAttendanceNotTargetDay spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(
            `2024-01-${String(v + 1).padStart(2, '0')}T06:00:00.888Z`,
          );
          body.affiliatedCompany = partnerCompany.name;
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return latest partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.targetDay = moment
          .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const result =
          await service.findLatestPartnerCompanyAttendanceNotTargetDay(params);
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-09T06:00:00.888Z'),
        );
      });
      it(`should return null latest partner company attendance`, async () => {
        await partnerCompanyAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
          partnerCompany: Equal(partnerCompany.uuid),
        });
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.targetDay = moment
          .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const result =
          await service.findLatestPartnerCompanyAttendanceNotTargetDay(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return latest partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.targetDay = moment
          .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestPartnerCompanyAttendanceNotTargetDay(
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
      it(`should return null latest partner company attendance`, async () => {
        await partnerCompanyAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
          partnerCompany: Equal(partnerCompany.uuid),
        });
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.targetDay = moment
          .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
          .startOf('day')
          .toDate();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestPartnerCompanyAttendanceNotTargetDay(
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
  describe(`${PartnerCompanyAttendancesService.name} findFirstPartnerCompanyAttendance spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(
            `2024-01-${String(v + 1).padStart(2, '0')}T06:00:00.888Z`,
          );
          body.affiliatedCompany = partnerCompany.name;
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return first partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findFirstPartnerCompanyAttendance(params);
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-01T06:00:00.888Z'),
        );
      });
      it(`should return null first partner company attendance`, async () => {
        await partnerCompanyAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
          partnerCompany: Equal(partnerCompany.uuid),
        });
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findFirstPartnerCompanyAttendance(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return first partner company attendance`, async () => {
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findFirstPartnerCompanyAttendance(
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
      it(`should return null first partner company attendance`, async () => {
        await partnerCompanyAttendancesRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
          partnerCompany: Equal(partnerCompany.uuid),
        });
        const params = new FindPartnerCompanyAttendanceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findFirstPartnerCompanyAttendance(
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
  describe(`${PartnerCompanyAttendancesService.name} updatePartnerCompanyAttendanceApprove spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceList: PartnerCompanyAttendance[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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

      partnerCompanyAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update partner company attendance`, async () => {
        const result = await service.updatePartnerCompanyAttendanceApprove(
          partnerCompanyAttendanceList[3],
        );
        const afterUpdate = await partnerCompanyAttendancesRepository.findOne({
          where: {
            uuid: partnerCompanyAttendanceList[3].uuid,
          },
        });
        Object.entries(result).forEach(([key, value]) => {
          if (key.includes('edAt')) return;
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update partner company attendance`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyAttendanceApprove(
              partnerCompanyAttendanceList[3],
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate = await partnerCompanyAttendancesRepository.findOne({
          where: {
            uuid: partnerCompanyAttendanceList[3].uuid,
          },
        });
        Object.entries(result).forEach(([key, value]) => {
          if (key.includes('edAt')) return;
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${PartnerCompanyAttendancesService.name} updatePartnerCompanyAttendanceApproveList spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceList: PartnerCompanyAttendance[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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

      partnerCompanyAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update partner company attendance`, async () => {
        const partnerCompanyAttendanceUUIDList =
          partnerCompanyAttendanceList.map((item) => item.uuid);
        const result = await service.updatePartnerCompanyAttendanceApproveList(
          partnerCompanyAttendanceUUIDList,
        );
        expect(result).toEqual(partnerCompanyAttendanceUUIDList.length);
        const afterUpdate = await partnerCompanyAttendancesRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update partner company attendance`, async () => {
        const partnerCompanyAttendanceUUIDList =
          partnerCompanyAttendanceList.map((item) => item.uuid);
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyAttendanceApproveList(
              partnerCompanyAttendanceUUIDList,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toEqual(partnerCompanyAttendanceUUIDList.length);
        const afterUpdate = await partnerCompanyAttendancesRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
  });
  describe(`${PartnerCompanyAttendancesService.name} updatePartnerCompanyAttendanceRole spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceList: PartnerCompanyAttendance[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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

      partnerCompanyAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update partner company attendance`, async () => {
        const updateParams = new UpdateAttendanceRoleDefaultDto();
        updateParams.role = USER_TYPE.CO_OWNER;
        await service.updatePartnerCompanyAttendanceRole(
          partnerCompanyAttendanceList[3],
          updateParams,
        );
        const afterUpdate = await partnerCompanyAttendancesRepository.findOne({
          where: {
            uuid: partnerCompanyAttendanceList[3].uuid,
          },
        });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update partner company attendance`, async () => {
        const updateParams = new UpdateAttendanceRoleDefaultDto();
        updateParams.role = USER_TYPE.CO_OWNER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyAttendanceRole(
              partnerCompanyAttendanceList[3],
              updateParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate = await partnerCompanyAttendancesRepository.findOne({
          where: {
            uuid: partnerCompanyAttendanceList[3].uuid,
          },
        });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${PartnerCompanyAttendancesService.name} updateLeaveWorkTime`, () => {
    const dataSize = 10;
    let userList: createTestUserResult[];
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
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

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = userList[0].uuid;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-01-30T06:00:00.888Z`);
          body.affiliatedCompany = '(주)리모';
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.attendanceApproved = true;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = (userList[v] as User).uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update leave work time`, async () => {
        const resultList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const leaveWorkBodyParams =
              new UpdatePartnerCompanyLeaveWorkTimeBodyDto();
            leaveWorkBodyParams.leaveWorkTime = new Date(
              `2024-01-30T15:00:00.888Z`,
            );
            leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
            leaveWorkBodyParams.partnerCompanyUUID = partnerCompany.uuid;
            leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
            const leaveWorkParams = new UpdatePartnerCompanyLeaveWorkTimeDto();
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
      it(`should return BadRequestException`, async () => {
        await partnerCompanyAttendancesRepository.update(
          { partnerCompany: partnerCompany.uuid },
          { attendanceApproved: false },
        );
        const leaveWorkBodyParams =
          new UpdatePartnerCompanyLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.partnerCompanyUUID = partnerCompany.uuid;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        const leaveWorkParams = new UpdatePartnerCompanyLeaveWorkTimeDto();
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
      it(`should return NotFoundException`, async () => {
        const leaveWorkBodyParams =
          new UpdatePartnerCompanyLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.partnerCompanyUUID = partnerCompany.uuid;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        const leaveWorkParams = new UpdatePartnerCompanyLeaveWorkTimeDto();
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
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company attendance.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update leave work time`, async () => {
        const resultList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const leaveWorkBodyParams =
              new UpdatePartnerCompanyLeaveWorkTimeBodyDto();
            leaveWorkBodyParams.leaveWorkTime = new Date(
              `2024-01-30T15:00:00.888Z`,
            );
            leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
            leaveWorkBodyParams.partnerCompanyUUID = partnerCompany.uuid;
            leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
            const leaveWorkParams = new UpdatePartnerCompanyLeaveWorkTimeDto();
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
      it(`should return BadRequestException`, async () => {
        await partnerCompanyAttendancesRepository.update(
          { partnerCompany: partnerCompany.uuid },
          { attendanceApproved: false },
        );
        const leaveWorkBodyParams =
          new UpdatePartnerCompanyLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.partnerCompanyUUID = partnerCompany.uuid;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        const leaveWorkParams = new UpdatePartnerCompanyLeaveWorkTimeDto();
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
          `${BAD_REQUEST_RESPONSE_MESSAGE} attendance approval is needed.`,
        );
      });
      it(`should return NotFoundException`, async () => {
        const leaveWorkBodyParams =
          new UpdatePartnerCompanyLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.partnerCompanyUUID = partnerCompany.uuid;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        const leaveWorkParams = new UpdatePartnerCompanyLeaveWorkTimeDto();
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
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company attendance.`,
        );
      });
    });
  });
  describe(`${PartnerCompanyAttendancesService.name} createPartnerCompanyAttendance spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendance: PartnerCompanyAttendance;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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

      const attendanceBody = new CreatePartnerCompanyAttendanceBodyDto({
        attendanceTime: new Date(),
        affiliatedCompany: partnerCompany.name,
        attendanceApproved: false,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        role: USER_TYPE.COMMON_MEMBER,
        partnerCompanyUUID: partnerCompany.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const params = new CreatePartnerCompanyAttendanceDto();
      params.body = attendanceBody;
      params.userUUID = user.uuid;
      partnerCompanyAttendance = await service.createPartnerCompanyAttendance(
        params,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success remove partner company attendance`, async () => {
        const result = await service.removePartnerCompanyAttendance(
          partnerCompanyAttendance,
        );
        expect(result.uuid).toEqual(partnerCompanyAttendance.uuid);
        const afterRemovePartnerCompanyAttendance =
          await partnerCompanyAttendancesRepository.findOne({
            where: {
              uuid: partnerCompanyAttendance.uuid,
            },
          });
        expect(afterRemovePartnerCompanyAttendance).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success remove partner company attendance`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.removePartnerCompanyAttendance(
              partnerCompanyAttendance,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(partnerCompanyAttendance.uuid);
        const afterRemovePartnerCompanyAttendance =
          await partnerCompanyAttendancesRepository.findOne({
            where: {
              uuid: partnerCompanyAttendance.uuid,
            },
          });
        expect(afterRemovePartnerCompanyAttendance).toBeNull();
      });
    });
  });
  describe(`${PartnerCompanyAttendancesService.name} searchPartnerCompanyAttendance spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let user2: createTestUserResult;
    let user3: createTestUserResult;
    let partnerCompany: PartnerCompany;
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

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = partnerCompany.name;
          body.attendanceApproved = true;
          body.role = USER_TYPE.COMMON_MEMBER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = partnerCompany.name;
          body.attendanceApproved = true;
          body.role = USER_TYPE.OWNER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user2.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreatePartnerCompanyAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = partnerCompany.name;
          body.attendanceApproved = true;
          body.role = USER_TYPE.MANAGER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreatePartnerCompanyAttendanceDto();
          params.body = body;
          params.userUUID = user3.uuid;
          return service.createPartnerCompanyAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success search partner company attendance COMMON_MEMBER`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER;
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await service.searchPartnerCompanyAttendance(
          params,
          query,
          false,
        );
        expect(result.count).toEqual(1);
        result.partnerCompanyAttendance.forEach((item) => {
          expect(item.role).toEqual(USER_TYPE.COMMON_MEMBER);
          expect(item.user).toBeDefined();
          expect(item.team).toBeDefined();
        });
      });
      it(`should return success search partner company attendance ADMINISTRATOR`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.count = 100;
        query.page = 1;
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await service.searchPartnerCompanyAttendance(
          params,
          query,
          false,
        );
        expect(result.count).toEqual(2);
        result.partnerCompanyAttendance.forEach((item) => {
          expect(item.role).not.toEqual(USER_TYPE.COMMON_MEMBER);
          expect(item.user).toBeDefined();
          expect(item.team).toBeDefined();
        });
      });
      it(`should return success search partner company attendance with team filter`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.count = 100;
        query.page = 1;
        query.teamUUID = [teamList[1].uuid];
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ALL;
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await service.searchPartnerCompanyAttendance(
          params,
          query,
          false,
        );
        expect(result.count).toEqual(3);
        result.partnerCompanyAttendance.forEach((item) => {
          expect(item.team.uuid).toEqual(query.teamUUID[0]);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success search partner company attendance COMMON_MEMBER`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER;
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchPartnerCompanyAttendance(
              params,
              query,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);
        result.partnerCompanyAttendance.forEach(
          (item: PartnerCompanyAttendance) => {
            expect(item.role).toEqual(USER_TYPE.COMMON_MEMBER);
            expect(item.user).toBeDefined();
            expect(item.team).toBeDefined();
          },
        );
      });
      it(`should return success search partner company attendance ADMINISTRATOR`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.count = 100;
        query.page = 1;
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchPartnerCompanyAttendance(
              params,
              query,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(2);
        result.partnerCompanyAttendance.forEach(
          (item: PartnerCompanyAttendance) => {
            expect(item.role).not.toEqual(USER_TYPE.COMMON_MEMBER);
            expect(item.user).toBeDefined();
            expect(item.team).toBeDefined();
          },
        );
      });
      it(`should return success search partner company attendance with team filter`, async () => {
        const query = new GetAttendanceDefaultQueryDto();
        query.count = 100;
        query.page = 1;
        query.teamUUID = [teamList[1].uuid];
        query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ALL;
        query.targetDay = moment(new Date('2024-02-21'))
          .startOf('day')
          .toDate();
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchPartnerCompanyAttendance(
              params,
              query,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(3);
        result.partnerCompanyAttendance.forEach(
          (item: PartnerCompanyAttendance) => {
            expect(item.team.uuid).toEqual(query.teamUUID[0]);
          },
        );
      });
    });
  });
});
