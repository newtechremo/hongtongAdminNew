import { Test, TestingModule } from '@nestjs/testing';
import { ContractorAttendancesService } from './contractor-attendances.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { ContractorAttendance } from './entities/contractor-attendance.entity';
import {
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorAttendancesModule } from './contractor-attendances.module';
import { Redis } from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { ContractorsService } from '../contractors/contractors.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { RedisService } from '../../redis/redis.service';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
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
  CreateContractorAttendanceBodyDto,
  CreateContractorAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import {
  UpdateContractorLeaveWorkTimeBodyDto,
  UpdateContractorLeaveWorkTimeDto,
} from '../attendances/dto/update-leave-work-time.dto';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { FindContractorAttendanceDto } from '../attendances/dto/find-attendance.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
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
import { FindAttendanceForAddContractorAnnouncementDto } from '../attendances/dto/find-attendance-for-add-announcement.dto';
import * as moment from 'moment-timezone';
import { TIME_ZONE } from '../tong-places/enum/tong-place-time-zone';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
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
} from '../../constants/QueueNameConstants';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('ContractorAttendancesService', () => {
  let service: ContractorAttendancesService;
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
  let contractorsService: ContractorsService;
  let tongPlacesService: TongPlacesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let redisService: RedisService;
  let multerService: MulterService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let tongPlacesRepository: Repository<TongPlace>;
  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;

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
        ...contractorAttendancesProviders,
        ...tongPlacesProviders,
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
        RemoLoggerModule.register(new Logger(ContractorAttendancesModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    service = module.get<ContractorAttendancesService>(
      ContractorAttendancesService,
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
    contractorsService = module.get<ContractorsService>(ContractorsService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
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
    await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${ContractorAttendancesService.name} createContractorAttendance spec`, () => {
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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
      it(`should return success create contractor attendance`, async () => {
        const body = new CreateContractorAttendanceBodyDto({
          attendanceTime: new Date(),
          affiliatedCompany: contractor.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.COMMON_MEMBER,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const params = new CreateContractorAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;
        const result = await service.createContractorAttendance(params);
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return NotFoundException user`, async () => {
        const body = new CreateContractorAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.contractorUUID = contractor.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreateContractorAttendanceDto();
        params.body = body;
        params.userUUID = generateUUID();

        let isError = null;
        try {
          await service.createContractorAttendance(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException contractor`, async () => {
        const body = new CreateContractorAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.contractorUUID = generateUUID();
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreateContractorAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await service.createContractorAttendance(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        );
      });
      it(`should return NotFoundException jobTitle`, async () => {
        const body = new CreateContractorAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = generateUUID();
        body.contractorUUID = contractor.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreateContractorAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await service.createContractorAttendance(params);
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
      it(`should return success create contractor attendance`, async () => {
        const body = new CreateContractorAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.contractorUUID = contractor.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreateContractorAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorAttendance(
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
        const body = new CreateContractorAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.contractorUUID = contractor.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreateContractorAttendanceDto();
        params.body = body;
        params.userUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createContractorAttendance(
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
      it(`should return NotFoundException contractor`, async () => {
        const body = new CreateContractorAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.contractorUUID = generateUUID();
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreateContractorAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createContractorAttendance(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        );
      });
      it(`should return NotFoundException jobTitle`, async () => {
        const body = new CreateContractorAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompany = '(주)리모';
        body.teamUUID = team.uuid;
        body.jobTitleUUID = generateUUID();
        body.contractorUUID = contractor.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const params = new CreateContractorAttendanceDto();
        params.body = body;
        params.userUUID = user.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createContractorAttendance(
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
  describe(`${ContractorAttendancesService.name} findContractorAttendance spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let user2: createTestUserResult;
    let contractor: Contractor;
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

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createContractorAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user2.uuid;
          return service.createContractorAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          targetDayUTC: moment(new Date(`2024-02-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          contractorUUID: contractor.uuid,
          attendanceApproved: false,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findContractorAttendance(params);
        expect(result).toHaveLength(2);
        result.forEach((item) => {
          expect(item.attendanceApproved).toEqual(params.attendanceApproved);
          expect(item.attendanceDateUTC).toEqual(params.targetDayUTC);
        });
      });
      it(`should return length 0 array find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          targetDayUTC: moment(new Date(`2024-03-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          contractorUUID: contractor.uuid,
          attendanceApproved: false,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findContractorAttendance(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          targetDayUTC: moment(new Date(`2024-02-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          contractorUUID: contractor.uuid,
          attendanceApproved: false,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findContractorAttendance(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(2);
        result.forEach((item: ContractorAttendance) => {
          expect(item.attendanceApproved).toEqual(params.attendanceApproved);
          expect(item.attendanceDateUTC).toEqual(params.targetDayUTC);
        });
      });
      it(`should return length 0 array find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          targetDayUTC: moment(new Date(`2024-03-21T01:17:44.031Z`))
            .startOf('day')
            .toDate(),
          contractorUUID: contractor.uuid,
          attendanceApproved: false,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findContractorAttendance(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(0);
      });
    });
  });
  describe(`${ContractorAttendancesService.name} findLatestContractorAttendance spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceList: ContractorAttendance[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createContractorAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findLatestContractorAttendance(params);
        expect(result.attendanceTime).toEqual(
          new Date('2024-02-24T01:17:44.031Z'),
        );
      });
      it(`should return null find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: null,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findLatestContractorAttendance(params);
        expect(result).toBeNull();
      });
      it(`add attendanceApproved option`, async () => {
        await contractorAttendancesRepository.update(
          { uuid: contractorAttendanceList[3].uuid },
          { attendanceApproved: true },
        );
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: true,
        });
        const result = await service.findLatestContractorAttendance(params);
        expect(result.uuid).toEqual(contractorAttendanceList[3].uuid);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestContractorAttendance(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.attendanceTime).toEqual(
          new Date('2024-02-24T01:17:44.031Z'),
        );
      });
      it(`should return null find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: null,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestContractorAttendance(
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
        await contractorAttendancesRepository.update(
          { uuid: contractorAttendanceList[3].uuid },
          { attendanceApproved: true },
        );
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
          attendanceApproved: true,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findLatestContractorAttendance(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(contractorAttendanceList[3].uuid);
      });
    });
  });
  describe(`${ContractorAttendancesService.name} findLatestContractorAttendanceNotTargetDay spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(
            `2024-01-${String(v + 1).padStart(2, '0')}T06:00:00.888Z`,
          );
          body.affiliatedCompany = contractor.name;
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createContractorAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
          targetDay: moment
            .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
            .startOf('day')
            .toDate(),
        });
        const result = await service.findLatestContractorAttendanceNotTargetDay(
          params,
        );
        expect(result.attendanceTime).toEqual(
          new Date('2024-01-09T06:00:00.888Z'),
        );
      });
      it(`should return null find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: null,
          tongPlaceUUID: tongPlace.uuid,
          targetDay: moment
            .tz(new Date('2024-01-10T06:00:00.888Z'), tongPlace.timeZoneLocale)
            .startOf('day')
            .toDate(),
        });
        const result = await service.findLatestContractorAttendanceNotTargetDay(
          params,
        );
        expect(result).toBeNull();
      });
    });
  });
  describe(`${ContractorAttendancesService.name} findFirstContractorAttendance spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createContractorAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findFirstContractorAttendance(params);
        expect(result.attendanceTime).toEqual(
          new Date('2024-02-20T01:17:44.031Z'),
        );
      });
      it(`should return null find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: null,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findFirstContractorAttendance(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findFirstContractorAttendance(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.attendanceTime).toEqual(
          new Date('2024-02-20T01:17:44.031Z'),
        );
      });
      it(`should return null find contractor attendance`, async () => {
        const params = new FindContractorAttendanceDto({
          userUUID: user.uuid,
          contractorUUID: null,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findFirstContractorAttendance(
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
  describe(`${ContractorAttendancesService.name} updateContractorAttendanceApprove spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceList: ContractorAttendance[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createContractorAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor attendance`, async () => {
        const result = await service.updateContractorAttendanceApprove(
          contractorAttendanceList[3],
        );
        const afterUpdate = await contractorAttendancesRepository.findOne({
          where: {
            uuid: contractorAttendanceList[3].uuid,
          },
        });
        Object.entries(result).forEach(([key, value]) => {
          if (key.includes('edAt')) return;
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor attendance`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorAttendanceApprove(
              contractorAttendanceList[3],
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate = await contractorAttendancesRepository.findOne({
          where: {
            uuid: contractorAttendanceList[3].uuid,
          },
        });
        Object.entries(result).forEach(([key, value]) => {
          if (key.includes('edAt')) return;
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${ContractorAttendancesService.name} updateContractorAttendanceApprove spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceList: ContractorAttendance[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createContractorAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor attendance`, async () => {
        const contractorAttendanceUUIDList = contractorAttendanceList.map(
          (item) => item.uuid,
        );
        const result = await service.updateContractorAttendanceApproveList(
          contractorAttendanceUUIDList,
        );
        expect(result).toEqual(contractorAttendanceUUIDList.length);
        const afterUpdate = await contractorAttendancesRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor attendance`, async () => {
        const contractorAttendanceUUIDList = contractorAttendanceList.map(
          (item) => item.uuid,
        );
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorAttendanceApproveList(
              contractorAttendanceUUIDList,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toEqual(contractorAttendanceUUIDList.length);
        const afterUpdate = await contractorAttendancesRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
  });
  describe(`${ContractorAttendancesService.name} updateContractorAttendanceRole spec`, () => {
    const dataSize = 5;
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceList: ContractorAttendance[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = '(주)리모';
          body.attendanceApproved = false;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createContractorAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor attendance`, async () => {
        const updateParams = new UpdateAttendanceRoleDefaultDto({
          role: USER_TYPE.CO_OWNER,
        });
        await service.updateContractorAttendanceRole(
          contractorAttendanceList[3],
          updateParams,
        );
        const afterUpdate = await contractorAttendancesRepository.findOne({
          where: {
            uuid: contractorAttendanceList[3].uuid,
          },
        });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor attendance`, async () => {
        const updateParams = new UpdateAttendanceRoleDefaultDto({
          role: USER_TYPE.CO_OWNER,
        });
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorAttendanceRole(
              contractorAttendanceList[3],
              updateParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate = await contractorAttendancesRepository.findOne({
          where: {
            uuid: contractorAttendanceList[3].uuid,
          },
        });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${ContractorAttendancesService.name} updateLeaveWorkTime spec`, () => {
    const dataSize = 10;
    let userList: createTestUserResult[];
    let contractor: Contractor;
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

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = userList[0].uuid;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = (userList[0] as User).uuid;
      team = await teamsService.createTeam(teamParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-01-30T06:00:00.888Z`);
          body.affiliatedCompany = '(주)리모';
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.attendanceApproved = true;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = (userList[v] as User).uuid;
          return service.createContractorAttendance(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update leave work time`, async () => {
        const resultList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const leaveWorkBodyParams =
              new UpdateContractorLeaveWorkTimeBodyDto();
            leaveWorkBodyParams.leaveWorkTime = new Date(
              `2024-01-30T15:00:00.888Z`,
            );
            leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
            leaveWorkBodyParams.contractorUUID = contractor.uuid;
            leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
            const leaveWorkParams = new UpdateContractorLeaveWorkTimeDto();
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
        await contractorAttendancesRepository.update(
          { contractor: contractor.uuid },
          { attendanceApproved: false },
        );
        const leaveWorkBodyParams = new UpdateContractorLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.contractorUUID = contractor.uuid;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        const leaveWorkParams = new UpdateContractorLeaveWorkTimeDto();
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
        const leaveWorkBodyParams = new UpdateContractorLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.contractorUUID = contractor.uuid;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        const leaveWorkParams = new UpdateContractorLeaveWorkTimeDto();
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
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update leave work time`, async () => {
        const resultList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const leaveWorkBodyParams =
              new UpdateContractorLeaveWorkTimeBodyDto();
            leaveWorkBodyParams.leaveWorkTime = new Date(
              `2024-01-30T15:00:00.888Z`,
            );
            leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
            leaveWorkBodyParams.contractorUUID = contractor.uuid;
            leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
            const leaveWorkParams = new UpdateContractorLeaveWorkTimeDto();
            leaveWorkParams.body = leaveWorkBodyParams;
            leaveWorkParams.userUUID = (userList[v] as User).uuid;
            return executeQueryWithTransaction(
              dataSource,
              async (queryRunner) => {
                return service.updateLeaveWorkTime(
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
        await contractorAttendancesRepository.update(
          { contractor: contractor.uuid },
          { attendanceApproved: false },
        );
        const leaveWorkBodyParams = new UpdateContractorLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.contractorUUID = contractor.uuid;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        const leaveWorkParams = new UpdateContractorLeaveWorkTimeDto();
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
        const leaveWorkBodyParams = new UpdateContractorLeaveWorkTimeBodyDto();
        leaveWorkBodyParams.leaveWorkTime = new Date(
          `2024-01-30T15:00:00.888Z`,
        );
        leaveWorkBodyParams.note = ATTENDANCE_NOTE.USER_OUT;
        leaveWorkBodyParams.contractorUUID = contractor.uuid;
        leaveWorkBodyParams.tongPlaceUUID = tongPlace.uuid;
        const leaveWorkParams = new UpdateContractorLeaveWorkTimeDto();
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
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance.`,
        );
      });
    });
  });
  describe(`${ContractorAttendancesService.name} removeContractorAttendance spec`, () => {
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendance: ContractorAttendance;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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

      const attendanceBody = new CreateContractorAttendanceBodyDto({
        attendanceTime: new Date(),
        affiliatedCompany: contractor.name,
        attendanceApproved: false,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        role: USER_TYPE.COMMON_MEMBER,
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const params = new CreateContractorAttendanceDto();
      params.body = attendanceBody;
      params.userUUID = user.uuid;
      contractorAttendance = await service.createContractorAttendance(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success remove contractor attendance`, async () => {
        const result = await service.removeContractorAttendance(
          contractorAttendance,
        );
        expect(result.uuid).toEqual(contractorAttendance.uuid);
        const afterRemoveTongPlaceAttendance =
          await contractorAttendancesRepository.findOne({
            where: {
              uuid: contractorAttendance.uuid,
            },
          });
        expect(afterRemoveTongPlaceAttendance).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success remove contractor attendance`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.removeContractorAttendance(
              contractorAttendance,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(contractorAttendance.uuid);
        const afterRemoveTongPlaceAttendance =
          await contractorAttendancesRepository.findOne({
            where: {
              uuid: contractorAttendance.uuid,
            },
          });
        expect(afterRemoveTongPlaceAttendance).toBeNull();
      });
    });
  });
  describe(`${ContractorAttendancesService.name} findTodayAttendancesWithOutRelation spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let user2: createTestUserResult;
    let user3: createTestUserResult;
    let contractor: Contractor;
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
        '01099998888',
      );
      user3 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01055558888',
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = contractor.name;
          body.attendanceApproved = true;
          body.role = USER_TYPE.COMMON_MEMBER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createContractorAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = moment
            .tz(TIME_ZONE['Asia/Seoul'])
            .subtract(dataSize - (v + 1), 'day')
            .toDate();
          body.affiliatedCompany = contractor.name;
          body.attendanceApproved = true;
          body.role = USER_TYPE.OWNER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user2.uuid;
          return service.createContractorAttendance(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = moment
            .tz(TIME_ZONE['America/Los_Angeles'])
            .subtract(dataSize - (v + 1), 'day')
            .toDate();
          body.affiliatedCompany = contractor.name;
          body.attendanceApproved = true;
          body.role = USER_TYPE.MANAGER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user3.uuid;
          return service.createContractorAttendance(params);
        }),
      );
    });
    describe(`queryRunner`, () => {
      it(`should return today's attendance information for user2 and user3.`, async () => {
        const params = new FindAttendanceForAddContractorAnnouncementDto();
        params.contractorUUID = contractor.uuid;
        params.targetUserUUIDList = [user.uuid, user2.uuid, user3.uuid];
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findTodayAttendancesWithOutRelation(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        expect(result).toBeInstanceOf(Array);
        expect(result.length).toEqual(2);
        expect(
          result.find(
            (attendance: ContractorAttendance) => attendance.user === user.uuid,
          ),
        ).toBeUndefined();
        expect(
          result.find(
            (attendance: ContractorAttendance) =>
              attendance.user === user2.uuid,
          ),
        ).toBeDefined();
        expect(
          result.find(
            (attendance: ContractorAttendance) =>
              attendance.user === user3.uuid,
          ),
        ).toBeDefined();
        // let isOnlyToday = true;
        // result.forEach((attendance: ContractorAttendance) => {
        //   // if (attendance.attendanceDateUTC !== format(new Date(), 'yyyy-MM-dd'))
        //   if (
        //     new Date(attendance.attendanceDateUTC) !==
        //     moment(new Date()).startOf('day').toDate()
        //   )
        //     isOnlyToday = false;
        // });
        // expect(isOnlyToday).toEqual(true);

        result.forEach((attendance: ContractorAttendance) => {
          expect(attendance.attendanceDateUTC).toEqual(
            moment(new Date()).startOf('day').toDate(),
          );
        });
      });
    });
  });
});
