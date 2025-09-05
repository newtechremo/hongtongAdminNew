import { Test, TestingModule } from '@nestjs/testing';
import { TongPlaceAttendanceCountsService } from './tong-place-attendance-counts.service';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlaceAttendanceCountsModule } from './tong-place-attendance-counts.module';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Redis } from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { UsersController } from '../users/users.controller';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlaceAttendanceCount } from './entities/tong-place-attendance-count.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  createTestUser,
  createTestUserResult,
  delay,
  isErrorNull,
} from '../../utils/TestUtil';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { CreateTongPlaceAttendanceCountDto } from '../attendance-counts/dto/create-attendance-counts.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindTongPlaceAttendanceCountDto } from '../attendance-counts/dto/find-attendance-counts.dto';
import { UpdateTongPlaceAttendanceCountDto } from '../attendance-counts/dto/update-attendance-counts.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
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
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { GetAttendanceCountsWithRangeDto } from '../attendance-counts/dto/get-attendance-counts-with-date.dto';
import * as moment from 'moment-timezone';
import { Team } from '../teams/entities/team.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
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
import { Contractor } from '../contractors/entities/contractor.entity';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TongPlaceAttendanceCountsService', () => {
  let service: TongPlaceAttendanceCountsService;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let tongPlacesService: TongPlacesService;

  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let contractorsRepository: Repository<Contractor>;

  let teamsRepository: Repository<Team>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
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
        ...tongPlaceAttendancesProviders,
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
          new Logger(TongPlaceAttendanceCountsModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    service = module.get<TongPlaceAttendanceCountsService>(
      TongPlaceAttendanceCountsService,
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
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);

    tongPlaceAttendanceCountsRepository = module.get<
      Repository<TongPlaceAttendanceCount>
    >(TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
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

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${TongPlaceAttendanceCountsService.name} createTongPlaceAttendanceCount spec`, () => {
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create tong place attendance count`, async () => {
        const params = new CreateTongPlaceAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.createTongPlaceAttendanceCount(params);
        expect(result.targetDayUTC).toEqual(
          moment(params.targetDay).startOf('day').toDate(),
        );
        expect(result.tongPlace).toEqual(tongPlace.uuid);
        expect(result.counting).toEqual(0);
      });
      it(`should return NotFoundException`, async () => {
        const params = new CreateTongPlaceAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await service.createTongPlaceAttendanceCount(params);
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
    });
    describe(`queryRunner`, () => {
      it(`should return success create tong place attendance count`, async () => {
        const params = new CreateTongPlaceAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTongPlaceAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDayUTC).toEqual(
          moment(params.targetDay).startOf('day').toDate(),
        );
        expect(result.tongPlace).toEqual(tongPlace.uuid);
        expect(result.counting).toEqual(0);
      });
      it(`should return NotFoundException`, async () => {
        const params = new CreateTongPlaceAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTongPlaceAttendanceCount(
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
    });
  });
  describe(`${TongPlaceAttendanceCountsService.name} findOneTongPlaceAttendanceCount spec`, () => {
    const dataSize = 10;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const params = new CreateTongPlaceAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T05:28:51.568Z`,
          );
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createTongPlaceAttendanceCount(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place attendance count`, async () => {
        const params = new FindTongPlaceAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneTongPlaceAttendanceCount(params);
        expect(result.targetDayUTC).toEqual(params.targetDayUTC);
      });
      it(`should return null not found tong place attendance count`, async () => {
        const params = new FindTongPlaceAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneTongPlaceAttendanceCount(params);
        expect(result).toBeNull();
      });
      it(`should return null not found tong place attendance count`, async () => {
        await tongPlaceAttendanceCountsRepository.delete({
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindTongPlaceAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneTongPlaceAttendanceCount(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place attendance count`, async () => {
        const params = new FindTongPlaceAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlaceAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDayUTC).toEqual(params.targetDayUTC);
      });
      it(`should return null not found tong place attendance count`, async () => {
        const params = new FindTongPlaceAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlaceAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return null not found tong place attendance count`, async () => {
        await tongPlaceAttendanceCountsRepository.delete({
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindTongPlaceAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlaceAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
    });
  });
  describe(`${TongPlaceAttendanceCountsService.name} updateTongPlaceAttendanceCount spec`, () => {
    const dataSize = 10;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const params = new CreateTongPlaceAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T05:28:51.568Z`,
          );
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createTongPlaceAttendanceCount(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update tong place attendance count`, async () => {
        const params = new UpdateTongPlaceAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 1;
        const result = await service.updateTongPlaceAttendanceCount(params);
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(1);
        const findCount = await tongPlaceAttendanceCountsRepository.findOne({
          where: {
            targetDay: params.targetDay,
          },
        });
        expect(findCount.counting).toEqual(1);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdateTongPlaceAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 10;

        let isError = null;
        try {
          await service.updateTongPlaceAttendanceCount(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance count.`,
        );
      });
      it(`should return success update minus tong place attendance count`, async () => {
        const params = new UpdateTongPlaceAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = -3;
        params.administratorCounting = -2;
        params.commonMemberCounting = -1;
        const result = await service.updateTongPlaceAttendanceCount(params);
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(-3);
        expect(result.administratorCounting).toEqual(-2);
        expect(result.commonMemberCounting).toEqual(-1);
        const findCount = await tongPlaceAttendanceCountsRepository.findOne({
          where: {
            targetDay: params.targetDay,
          },
        });
        expect(findCount.counting).toEqual(-3);
        expect(findCount.administratorCounting).toEqual(-2);
        expect(findCount.commonMemberCounting).toEqual(-1);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update tong place attendance count`, async () => {
        const params = new UpdateTongPlaceAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 1;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateTongPlaceAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(1);
        const findCount = await tongPlaceAttendanceCountsRepository.findOne({
          where: {
            targetDay: params.targetDay,
          },
        });
        expect(findCount.counting).toEqual(1);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdateTongPlaceAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 10;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateTongPlaceAttendanceCount(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place attendance count.`,
        );
      });
      it(`should return success update minus tong place attendance count`, async () => {
        const params = new UpdateTongPlaceAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = -3;
        params.administratorCounting = -2;
        params.commonMemberCounting = -1;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateTongPlaceAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(-3);
        expect(result.administratorCounting).toEqual(-2);
        expect(result.commonMemberCounting).toEqual(-1);
        const findCount = await tongPlaceAttendanceCountsRepository.findOne({
          where: {
            targetDay: params.targetDay,
          },
        });
        expect(findCount.counting).toEqual(-3);
        expect(findCount.administratorCounting).toEqual(-2);
        expect(findCount.commonMemberCounting).toEqual(-1);
      });
    });
  });
  describe(`${TongPlaceAttendanceCountsService.name} getTongPlaceAttendanceCountsWithRange spec`, () => {
    const dataSize = 10;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const params = new CreateTongPlaceAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T15:28:51.568Z`,
          );
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createTongPlaceAttendanceCount(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success get tong place attendance count with range`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceCountsWithRangeDto();
        query.startDate = new Date('2024-02-01');
        query.endDate = new Date('2024-02-28');
        const result = await service.getTongPlaceAttendanceCountsWithRange(
          params,
          query,
        );
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.count).not.toEqual(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place attendance count with range`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceCountsWithRangeDto();
        query.startDate = new Date('2024-02-01');
        query.endDate = new Date('2024-02-28');
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.getTongPlaceAttendanceCountsWithRange(
              params,
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.tongPlaceAttendanceCount).toBeDefined();
        expect(result.count).not.toEqual(0);
      });
    });
  });
});
