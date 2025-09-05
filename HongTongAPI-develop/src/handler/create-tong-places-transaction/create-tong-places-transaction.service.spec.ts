import { Logger, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import { app } from 'firebase-admin';
import Redis from 'ioredis';
import mongoose, { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import {
  CONTRACTORS_REPOSITORY,
  CREATE_TONG_PLACES_TRANSACTION_REPOSITORY,
  DATA_SOURCE,
  FCM,
  PROFILES_REPOSITORY,
  REDIS,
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
import { DatabaseModule } from '../../database/database.module';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { createTongPlacesTransactionProviders } from '../../group-providers/create-tong-places-transaction.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { createTestUser } from '../../utils/TestUtil';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { ContractorsService } from '../contractors/contractors.service';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { Profile } from '../profiles/entities/profile.entity';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { User } from '../users/entities/user.entity';
import { UsersController } from '../users/users.controller';
import { CreateTongPlacesTransactionModule } from './create-tong-places-transaction.module';
import { CreateTongPlacesTransactionService } from './create-tong-places-transaction.service';
import { CreateCreateTongPlaceTransactionDto } from './dto/create-create-tong-place-transaction.dto';
import { CreateTongPlacesTransactionEntity } from './entities/create-tong-places-transaction.entity';
import { SearchCreateTongPlaceTransactionQueryDto } from './dto/search-create-tong-place-transaction.dto';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { FindCreateTongPlaceTransactionDto } from './dto/find-create-tong-place-transaction.dto';
import { UpdateCreateTongPlaceTransactionDto } from './dto/update-create-tong-place-transaction.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { sortingStateNumber } from './utils/sortingStateNumber';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('CreateTongPlacesTransactionService', () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let fcmApp: App;
  let logger: RemoLogger;
  let redis: Redis;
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

  let service: CreateTongPlacesTransactionService;
  let contractorsService: ContractorsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let createTongPlacesTransactionsRepository: Repository<CreateTongPlacesTransactionEntity>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        ...createTongPlacesTransactionProviders,
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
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
          new Logger(CreateTongPlacesTransactionModule.name),
        ),
        GlobalHttpModule,
        ScheduleQueueModule.register(),
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    fcmApp = module.get<App>(FCM);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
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
    service = module.get<CreateTongPlacesTransactionService>(
      CreateTongPlacesTransactionService,
    );
    contractorsService = module.get<ContractorsService>(ContractorsService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    createTongPlacesTransactionsRepository = module.get<
      Repository<CreateTongPlacesTransactionEntity>
    >(CREATE_TONG_PLACES_TRANSACTION_REPOSITORY);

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

    await createTongPlacesTransactionsRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${CreateTongPlacesTransactionService.name} createTongPlaceTransaction spec`, () => {
    let user;
    let contractor;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create createTongPlacesTransaction`, async () => {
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

        const params = new CreateCreateTongPlaceTransactionDto();
        params.contractorUUID = contractor.uuid;
        params.requesterUUID = user.uuid;
        params.createParams = body;

        const result = await service.createTongPlaceTransaction(params);
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.requesterUUID).toEqual(user.uuid);
        Object.entries(body).forEach(([key, value]) => {
          expect(result.createParams[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create createTongPlacesTransaction`, async () => {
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

        const params = new CreateCreateTongPlaceTransactionDto();
        params.contractorUUID = contractor.uuid;
        params.requesterUUID = user.uuid;
        params.createParams = body;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.createTongPlaceTransaction(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.requesterUUID).toEqual(user.uuid);
        Object.entries(body).forEach(([key, value]) => {
          expect(result.createParams[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${CreateTongPlacesTransactionService.name} findOneCreateTongPlaceTransaction spec`, () => {
    let user;
    let contractor;
    let createTongPlaceTransaction;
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
      const params = new CreateCreateTongPlaceTransactionDto();
      params.contractorUUID = contractor.uuid;
      params.requesterUUID = user.uuid;
      params.createParams = body;
      createTongPlaceTransaction = await service.createTongPlaceTransaction(
        params,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find createTongPlacesTransaction`, async () => {
        const params = new FindCreateTongPlaceTransactionDto();
        params.tongPlaceTransactionUUID = createTongPlaceTransaction.uuid;

        const result = await service.findOneCreateTongPlaceTransaction(params);
        expect(result.uuid).toEqual(createTongPlaceTransaction.uuid);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find createTongPlacesTransaction`, async () => {
        const params = new FindCreateTongPlaceTransactionDto();
        params.tongPlaceTransactionUUID = createTongPlaceTransaction.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneCreateTongPlaceTransaction(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(createTongPlaceTransaction.uuid);
      });
    });
  });
  describe(`${CreateTongPlacesTransactionService.name} findCreateTongPlaceTransaction spec`, () => {
    let user;
    let contractor;
    let createTongPlaceTransaction;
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
      const params = new CreateCreateTongPlaceTransactionDto();
      params.contractorUUID = contractor.uuid;
      params.requesterUUID = user.uuid;
      params.createParams = body;
      createTongPlaceTransaction = await service.createTongPlaceTransaction(
        params,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find createTongPlacesTransaction`, async () => {
        const params = new FindCreateTongPlaceTransactionDto();
        params.requesterUUID = user.uuid;

        const result = await service.findCreateTongPlaceTransaction(params);
        expect(result).toHaveLength(1);
        expect(result[0].requesterUUID).toEqual(params.requesterUUID);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find createTongPlacesTransaction`, async () => {
        const params = new FindCreateTongPlaceTransactionDto();
        params.requesterUUID = user.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findCreateTongPlaceTransaction(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(1);
        expect(result[0].requesterUUID).toEqual(params.requesterUUID);
      });
    });
  });
  describe(`${CreateTongPlacesTransactionService.name} updateCreateTongPlaceTransaction spec`, () => {
    let user;
    let contractor;
    let createTongPlaceTransaction;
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
      const params = new CreateCreateTongPlaceTransactionDto();
      params.contractorUUID = contractor.uuid;
      params.requesterUUID = user.uuid;
      params.createParams = body;
      createTongPlaceTransaction = await service.createTongPlaceTransaction(
        params,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find createTongPlacesTransaction`, async () => {
        const params = new UpdateCreateTongPlaceTransactionDto({
          allowState: PERMISSION_STATE.ALLOWED,
          allowStateSorting: sortingStateNumber(PERMISSION_STATE.ALLOWED),
          allowedAt: new Date('2024-08-13'),
          reviewerUUID: user.uuid,
        });
        const result = await service.updateCreateTongPlaceTransaction(
          createTongPlaceTransaction,
          params,
        );
        const afterUpdate =
          await createTongPlacesTransactionsRepository.findOne({
            where: { uuid: createTongPlaceTransaction.uuid },
          });
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID') || value === null || value === undefined)
            return;
          expect(result[key]).toEqual(value);
          expect(afterUpdate[key]).toEqual(value);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdateCreateTongPlaceTransactionDto({
          allowState: PERMISSION_STATE.ALLOWED,
          allowStateSorting: sortingStateNumber(PERMISSION_STATE.ALLOWED),
          allowedAt: new Date('2024-08-13'),
          reviewerUUID: user.uuid,
        });

        let isError = null;
        try {
          await service.updateCreateTongPlaceTransaction(null, params);
        } catch (e) {
          isError = e;
        }
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} create tong place transaction.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find createTongPlacesTransaction`, async () => {
        const params = new UpdateCreateTongPlaceTransactionDto({
          allowState: PERMISSION_STATE.ALLOWED,
          allowStateSorting: sortingStateNumber(PERMISSION_STATE.ALLOWED),
          allowedAt: new Date('2024-08-13'),
          reviewerUUID: user.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateCreateTongPlaceTransaction(
              createTongPlaceTransaction,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate =
          await createTongPlacesTransactionsRepository.findOne({
            where: { uuid: createTongPlaceTransaction.uuid },
          });
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID') || value === null || value === undefined)
            return;
          expect(result[key]).toEqual(value);
          expect(afterUpdate[key]).toEqual(value);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdateCreateTongPlaceTransactionDto({
          allowState: PERMISSION_STATE.ALLOWED,
          allowStateSorting: sortingStateNumber(PERMISSION_STATE.ALLOWED),
          allowedAt: new Date('2024-08-13'),
          reviewerUUID: user.uuid,
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateCreateTongPlaceTransaction(
                null,
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} create tong place transaction.`,
        );
      });
    });
  });
  describe(`${CreateTongPlacesTransactionService.name} updateCreateTongPlaceTransactionImg spec`, () => {
    let user;
    let contractor;
    let createTongPlaceTransaction;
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
      const params = new CreateCreateTongPlaceTransactionDto();
      params.contractorUUID = contractor.uuid;
      params.requesterUUID = user.uuid;
      params.createParams = body;
      createTongPlaceTransaction = await service.createTongPlaceTransaction(
        params,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find createTongPlacesTransaction`, async () => {
        const result = await service.updateCreateTongPlaceTransactionImg(
          createTongPlaceTransaction,
          'placeImgUrl',
          'businessRegisterNumberImgUrl',
        );
        const afterUpdate =
          await createTongPlacesTransactionsRepository.findOne({
            where: { uuid: createTongPlaceTransaction.uuid },
          });
        expect((result.createParams as any).placeImg).toEqual('placeImgUrl');
        expect((result.createParams as any).businessRegisterNumberImg).toEqual(
          'businessRegisterNumberImgUrl',
        );
        expect((afterUpdate.createParams as any).placeImg).toEqual(
          'placeImgUrl',
        );
        expect(
          (afterUpdate.createParams as any).businessRegisterNumberImg,
        ).toEqual('businessRegisterNumberImgUrl');
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find createTongPlacesTransaction`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateCreateTongPlaceTransactionImg(
              createTongPlaceTransaction,
              'placeImgUrl',
              null,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate =
          await createTongPlacesTransactionsRepository.findOne({
            where: { uuid: createTongPlaceTransaction.uuid },
          });
        expect((result.createParams as any).placeImg).toEqual('placeImgUrl');
        expect(
          (result.createParams as any).businessRegisterNumberImg,
        ).toBeNull();
        expect((afterUpdate.createParams as any).placeImg).toEqual(
          'placeImgUrl',
        );
        expect(
          (afterUpdate.createParams as any).businessRegisterNumberImg,
        ).toBeNull();
      });
    });
  });
  describe(`${CreateTongPlacesTransactionService.name} searchCreateTongPlaceTransactions spec`, () => {
    const dataSize = 10;
    let user;
    let user2;
    let contractor;
    let contractor2;
    let createTongPlacesTransaction;
    let createTongPlacesTransaction2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01099998888',
      );
      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const contractorBody2 = new CreateContractorBodyDto();
      contractorBody2.name = '(주)리모2';
      contractorBody2.businessRegisterNumber = '123-56-78945';
      const contractorParams2 = new CreateContractorDto();
      contractorParams2.body = contractorBody2;
      contractorParams2.ownerUUID = user2.uuid;
      contractor2 = await contractorsService.createContractor(
        contractorParams2,
      );

      createTongPlacesTransaction = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서23 마포 상암${v}`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
          body.contractorName = '(주)리모';
          body.contractorBusinessRegisterNumber = '123-56-78944';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateCreateTongPlaceTransactionDto();
          params.contractorUUID = contractor.uuid;
          params.requesterUUID = user.uuid;
          params.createParams = body;
          return service.createTongPlaceTransaction(params);
        }),
      );
      createTongPlacesTransaction2 = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서23 마포 상암${v}`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
          body.contractorName = '(주)리모2';
          body.contractorBusinessRegisterNumber = '123-56-78945';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateCreateTongPlaceTransactionDto();
          params.contractorUUID = contractor2.uuid;
          params.requesterUUID = user2.uuid;
          params.createParams = body;
          return service.createTongPlaceTransaction(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success search create tong place transaction`, async () => {
        const query = new SearchCreateTongPlaceTransactionQueryDto();
        query.page = 1;
        query.count = 50;
        let result = await service.searchCreateTongPlaceTransactions(query);
        expect(result.count).toEqual(dataSize * 2);

        query.contractorUUID = contractor.uuid;
        result = await service.searchCreateTongPlaceTransactions(query);
        expect(result.count).toEqual(dataSize);

        // query.keyword = '강서23 마포 상암4';
        // result = await service.searchCreateTongPlaceTransactions(query);
        // expect(result.count).toEqual(1);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success search create tong place transaction`, async () => {
        const query = new SearchCreateTongPlaceTransactionQueryDto();
        query.page = 1;
        query.count = 50;
        let result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchCreateTongPlaceTransactions(
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(dataSize * 2);

        query.contractorUUID = contractor.uuid;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchCreateTongPlaceTransactions(
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(dataSize);

        // query.keyword = '강서23 마포 상암4';
        // result = await executeQueryWithTransaction(
        //   dataSource,
        //   async (queryRunner) => {
        //     return await service.searchCreateTongPlaceTransactions(
        //       query,
        //       queryRunner,
        //     );
        //   },
        //   getSerializedErrorHandler(logger),
        // );
        // expect(result.count).toEqual(1);
      });
    });
  });
});
