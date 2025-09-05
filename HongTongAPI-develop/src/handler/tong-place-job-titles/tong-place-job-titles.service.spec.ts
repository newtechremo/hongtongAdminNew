import { Test, TestingModule } from '@nestjs/testing';
import { TongPlaceJobTitlesService } from './tong-place-job-titles.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { TongPlaceJobTitle } from './entities/tong-place-job-title.entity';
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
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlaceJobTitlesModule } from './tong-place-job-titles.module';
import { Redis } from 'ioredis';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { UsersController } from '../users/users.controller';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { RedisService } from '../../redis/redis.service';
import { User } from '../users/entities/user.entity';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { CreateTongPlaceJobTitleDto } from './dto/create-tong-place-job-title.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { instanceToPlain } from 'class-transformer';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { FindTongPlaceJobTitleDto } from './dto/find-tong-place-job-title.dto';
import { createTestUser } from '../../utils/TestUtil';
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
import { GetTongPlaceJobTitleQueryDto } from './dto/getTongPlaceJobTitleByKeywordQuery.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';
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
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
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
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TongPlaceJobTitlesService', () => {
  let service: TongPlaceJobTitlesService;
  let module: TestingModule;
  let fcmApp: App;

  let dataSource: DataSource;
  let logger: RemoLogger;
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
  let tongPlacesService: TongPlacesService;
  let jobTitlesService: JobTitlesService;
  let redisService: RedisService;
  let multerService: MulterService;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let tongPlacesRepository: Repository<TongPlace>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let jobTitlesRepository: Repository<JobTitle>;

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
        ...tongPlacesProviders,
        ...tongPlaceJobTitlesProviders,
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
        RemoLoggerModule.register(new Logger(TongPlaceJobTitlesModule.name)),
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
    service = module.get<TongPlaceJobTitlesService>(TongPlaceJobTitlesService);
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
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);

    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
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
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${TongPlaceJobTitlesService.name} createTongPlaceJobTitle spec`, () => {
    let user;
    let tongPlace;
    let jobTitle;
    let jobTitleParams;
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
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create tong place job title`, async () => {
        const params = new CreateTongPlaceJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await service.createTongPlaceJobTitle(params);
        expect(result.jobTitle).toBeDefined();
        expect(result.tongPlace).toBeDefined();
      });
      it(`should return NotFoundException job title`, async () => {
        const params = new CreateTongPlaceJobTitleDto();
        params.jobTitleUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await service.createTongPlaceJobTitle(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} job title.`,
        );
      });
      it(`should return NotFoundException tong place`, async () => {
        const params = new CreateTongPlaceJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await service.createTongPlaceJobTitle(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
      it(`should return success create tong place job title when different tong place`, async () => {
        const body = new CreateTongPlaceBodyDto();
        body.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
        body.name = '성북 길음';
        body.placeImg = 'image2.png';
        body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
        body.contractorName = '(주)리모2';
        body.contractorBusinessRegisterNumber = '123-56-789442';
        body.constructionStartDate = new Date('2023-12-13');
        body.constructionEndDate = new Date('2024-10-01');
        body.address = '서울특별시 성북구';
        body.addressDetail = '길음로';
        body.tongPlaceNumber = '070-2481-7822';
        body.constructionType = TONG_PLACE_TYPE.ARCHITECTURE;
        body.constructionAmount = 20;
        const createTongPlaceParams = new CreateTongPlaceDto();
        createTongPlaceParams.body = body;
        createTongPlaceParams.ownerUUID = user.uuid;
        const tongPlace2 = await tongPlacesService.createTongPlace(
          createTongPlaceParams,
        );

        const params = new CreateTongPlaceJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        await service.createTongPlaceJobTitle(params);

        params.tongPlaceUUID = tongPlace2.uuid;
        await service.createTongPlaceJobTitle(params);

        const tongPlaceJobTitles = await tongPlaceJobTitlesRepository.find({
          relations: {
            tongPlace: true,
            jobTitle: true,
          },
        });
        tongPlaceJobTitles.forEach((item) => {
          const plain = instanceToPlain(item);
          expect(plain.__jobTitle__.uuid).toEqual(jobTitle.uuid);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create tong place job title`, async () => {
        const params = new CreateTongPlaceJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTongPlaceJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.jobTitle).toBeDefined();
        expect(result.tongPlace).toBeDefined();
      });
      it(`should return NotFoundException job title`, async () => {
        const params = new CreateTongPlaceJobTitleDto();
        params.jobTitleUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTongPlaceJobTitle(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} job title.`,
        );
      });
      it(`should return NotFoundException tong place`, async () => {
        const params = new CreateTongPlaceJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTongPlaceJobTitle(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
      it(`should return success create tong place job title when different tong place`, async () => {
        const body = new CreateTongPlaceBodyDto();
        body.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
        body.name = '성북 길음';
        body.placeImg = 'image2.png';
        body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
        body.contractorName = '(주)리모2';
        body.contractorBusinessRegisterNumber = '123-56-789442';
        body.constructionStartDate = new Date('2023-12-13');
        body.constructionEndDate = new Date('2024-10-01');
        body.address = '서울특별시 성북구';
        body.addressDetail = '길음로';
        body.tongPlaceNumber = '070-2481-7822';
        body.constructionType = TONG_PLACE_TYPE.ARCHITECTURE;
        body.constructionAmount = 20;
        const createTongPlaceParams = new CreateTongPlaceDto();
        createTongPlaceParams.body = body;
        createTongPlaceParams.ownerUUID = user.uuid;
        const tongPlace2 = await tongPlacesService.createTongPlace(
          createTongPlaceParams,
        );

        const params = new CreateTongPlaceJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTongPlaceJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.tongPlaceUUID = tongPlace2.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTongPlaceJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        const tongPlaceJobTitles = await tongPlaceJobTitlesRepository.find({
          relations: {
            tongPlace: true,
            jobTitle: true,
          },
        });
        tongPlaceJobTitles.forEach((item) => {
          const plain = instanceToPlain(item);
          expect(plain.__jobTitle__.uuid).toEqual(jobTitle.uuid);
        });
      });
    });
  });
  describe(`${TongPlaceJobTitlesService.name} findTongPlaceJobTitle spec`, () => {
    const dataSize = 5;
    let user;
    let tongPlace;
    let jobTitleList;
    let tongPlaceJobTitleList;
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
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const jobTitleParams = new CreateJobTitleDto();
          jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
          jobTitleParams.position = `과장${v}`;
          return jobTitlesService.createJobTitle(jobTitleParams);
        }),
      );

      tongPlaceJobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const tongPlaceJobTitleParams = new CreateTongPlaceJobTitleDto();
          tongPlaceJobTitleParams.jobTitleUUID = jobTitleList[v].uuid;
          tongPlaceJobTitleParams.tongPlaceUUID = tongPlace.uuid;
          return service.createTongPlaceJobTitle(tongPlaceJobTitleParams);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place job title`, async () => {
        const params = new FindTongPlaceJobTitleDto();
        params.tongPlaceJobTitleUUID = tongPlaceJobTitleList[3].uuid;
        const result = await service.findTongPlaceJobTitle(params);
        const tongPlaceJobTitle = await tongPlaceJobTitlesRepository.findOne({
          where: {
            uuid: params.tongPlaceJobTitleUUID,
          },
        });

        expect(result.uuid).toEqual(tongPlaceJobTitle.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindTongPlaceJobTitleDto();
        params.tongPlaceJobTitleUUID = generateUUID();

        let isError = null;
        try {
          await service.findTongPlaceJobTitle(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place job title.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place job title`, async () => {
        const params = new FindTongPlaceJobTitleDto();
        params.tongPlaceJobTitleUUID = tongPlaceJobTitleList[3].uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findTongPlaceJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        const tongPlaceJobTitle = await tongPlaceJobTitlesRepository.findOne({
          where: {
            uuid: params.tongPlaceJobTitleUUID,
          },
        });

        expect(result.uuid).toEqual(tongPlaceJobTitle.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindTongPlaceJobTitleDto();
        params.tongPlaceJobTitleUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findTongPlaceJobTitle(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place job title.`,
        );
      });
    });
  });
  describe(`${TongPlaceJobTitlesService.name} getTongPlaceJobTitle spec`, () => {
    const dataSize = 25;
    let user;
    let tongPlace;
    let jobTitleList;
    let tongPlaceJobTitleList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = `강서23 마포 상암`;
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = `(주)리모`;
      body.contractorBusinessRegisterNumber = `1234567890`;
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

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const jobTitleParams = new CreateJobTitleDto();
          jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
          jobTitleParams.position = `과장${v}`;
          return jobTitlesService.createJobTitle(jobTitleParams);
        }),
      );

      tongPlaceJobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const tongPlaceJobTitleParams = new CreateTongPlaceJobTitleDto();
          tongPlaceJobTitleParams.tongPlaceUUID = tongPlace.uuid;
          tongPlaceJobTitleParams.jobTitleUUID = jobTitleList[v].uuid;
          return service.createTongPlaceJobTitle(tongPlaceJobTitleParams);
        }),
      );
    });
    it(`should return success get tong place job title`, async () => {
      const query = new GetTongPlaceJobTitleQueryDto();
      query.tongPlaceUUID = tongPlace.uuid;
      query.page = 1;
      query.count = 20;
      query.keyword = '과';

      const result = await service.getTongPlaceJobTitle(query);
      expect(result.jobTitle).toHaveLength(query.count);

      const originalJobTitleList = await Promise.all(
        Array.from({ length: result.jobTitle.length }, (k, v) => {
          return jobTitlesRepository.findOne({
            where: {
              position: result.jobTitle[v].position,
            },
          });
        }),
      );
      const tongPlaceJobTitleList = await Promise.all(
        Array.from({ length: result.jobTitle.length }, (k, v) => {
          return tongPlaceJobTitlesRepository.findOne({
            where: {
              jobTitle: {
                position: result.jobTitle[v].position,
              },
            },
            relations: {
              jobTitle: true,
            },
          });
        }),
      );

      for (let i = 0; i < result.jobTitle.length; i++) {
        expect(result.jobTitle[i].uuid).toEqual(originalJobTitleList[i].uuid);
        expect(result.jobTitle[i].uuid).not.toEqual(
          tongPlaceJobTitleList[i].uuid,
        );
        expect(result.jobTitle[i].position).toMatch(/과/);
      }
    });
  });
});
