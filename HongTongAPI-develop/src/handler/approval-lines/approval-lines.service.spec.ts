import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { approvalLinesProviders } from '../../group-providers/approval-lines.providers';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import {
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
  DATA_SOURCE,
  FCM,
  PROFILES_REPOSITORY,
  REDIS,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { UsersController } from '../users/users.controller';
import Redis from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { usersProviders } from '../../group-providers/users.providers';
import { createTestUser, delay } from '../../utils/TestUtil';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { ApprovalLinesService } from './approval-lines.service';
import { ApprovalLine } from './entities/approval-line.entity';
import {
  ApprovalLine as ApprovalLineSchema,
  ApprovalLineDocument,
} from './schemas/approval-line.schema';
import { ApprovalLinesModule } from './approval-lines.module';
import {
  CreateApprovalLineDto,
  CreateApprovalLineWithApprovalItemsDto,
} from './dto/create-approval-line.dto';
import { APPROVAL_LINE_CATEGORY } from './enum/approval-line-category.enum';
import {
  FindApprovalLineDto,
  FindApprovalLineQueryDto,
} from './dto/find-approval-line.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { ApprovalLineWithRelationSelect } from './constants/approval-line.relation-select';
import { UpdatePinStateApprovalLineDto } from './dto/update-approval-line.dto';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import { documentsProviders } from '../../group-providers/documents.providers';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import {
  ApprovalItem,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from '../documents/schemas/risk-assessment-document.schema';
import {
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
} from '../documents/schemas/first-risk-assessment-document.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { ApprovalLinesController } from './approval-lines.controller';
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
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('ApprovalLinesService', () => {
  let controller: ApprovalLinesController;
  let service: ApprovalLinesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let usersController: UsersController;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let tongPlacesService: TongPlacesService;

  let approvalItemsRepository: Repository<ApprovalItem>;
  let approvalLinesRepository: Repository<ApprovalLine>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;

  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;
  let riskAssessmentModel: Model<RiskAssessmentDocumentDocument>;
  let firstRiskAssessmentModel: Model<FirstRiskAssessmentDocumentDocument>;
  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController, ApprovalLinesController],
      providers: [
        ...approvalLinesProviders,
        ...usersProviders,
        ...documentsProviders,
        TongPlacesService,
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
        RemoLoggerModule.register(new Logger(ApprovalLinesModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();

    controller = module.get<ApprovalLinesController>(ApprovalLinesController);
    service = module.get<ApprovalLinesService>(ApprovalLinesService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    usersController = module.get<UsersController>(UsersController);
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
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);

    approvalItemsRepository = module.get<Repository<ApprovalItem>>(
      APPROVAL_ITEMS_REPOSITORY,
    );
    approvalLinesRepository = module.get<Repository<ApprovalLine>>(
      APPROVAL_LINES_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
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
    approvalItemModel = module.get<Model<ApprovalItemDocument>>(
      ApprovalItem.getModelInjectName(),
    );
    approvalLineModel = module.get<Model<ApprovalLineDocument>>(
      ApprovalLineSchema.getModelInjectName(),
    );
    riskAssessmentModel = module.get<Model<RiskAssessmentDocumentDocument>>(
      RiskAssessmentDocument.getModelInjectName(),
    );
    firstRiskAssessmentModel = module.get<
      Model<FirstRiskAssessmentDocumentDocument>
    >(FirstRiskAssessmentDocument.getModelInjectName());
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
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      firstRiskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentModel.deleteMany({ _id: { $ne: null } }),
    ]);
    await approvalItemsRepository.delete({ uuid: Not(IsNull()) });
    await approvalLinesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${ApprovalLinesService.name} createApprovalLine spec`, () => {
    let user;
    let tongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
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
      it(`should return success create approval line`, async () => {
        const params = new CreateApprovalLineDto({
          category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
          name: '세팅1',
          pinState: false,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: 'contractorUUID',
        });
        const result = await service.createApprovalLine(params);
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create approval line`, async () => {
        const params = new CreateApprovalLineDto({
          category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
          name: '세팅1',
          pinState: false,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createApprovalLine(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${ApprovalLinesService.name} findOneApprovalLine spec`, () => {
    const dataSize = 3;
    let user;
    let tongPlace;
    let approvalLineList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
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

      approvalLineList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateApprovalLineDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: `세팅${v + 1}`,
            pinState: false,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: 'contractorUUID',
          });
          return service.createApprovalLine(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find approval line`, async () => {
        const params = new FindApprovalLineDto({
          approvalLineUUID: approvalLineList[1].uuid,
        });
        const result = await service.findOneApprovalLine(params);
        Object.entries(approvalLineList[1]).forEach(([key, value]) => {
          if (key === 'approvalItemList') return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return success find approval line with resourceUUID`, async () => {
        const params = new FindApprovalLineDto({
          contractorUUID: 'contractorUUID',
        });
        const result = await service.findOneApprovalLine(params);
        expect(result).toBeDefined();
      });
      it(`NotFoundException approval line`, async () => {
        const params = new FindApprovalLineDto({
          approvalLineUUID: generateUUID(),
        });
        let isError = null;
        try {
          await service.findOneApprovalLine(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} approval list.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find approval line`, async () => {
        const params = new FindApprovalLineDto({
          approvalLineUUID: approvalLineList[1].uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneApprovalLine(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(approvalLineList[1]).forEach(([key, value]) => {
          if (key === 'approvalItemList') return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return success find approval line with resourceUUID`, async () => {
        const params = new FindApprovalLineDto({
          contractorUUID: 'contractorUUID',
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneApprovalLine(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
      });
      it(`NotFoundException approval line`, async () => {
        const params = new FindApprovalLineDto({
          approvalLineUUID: generateUUID(),
        });
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findOneApprovalLine(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} approval list.`,
        );
      });
    });
  });
  describe(`${ApprovalLinesService.name} findTongPlaceApprovalLine spec`, () => {
    const dataSize = 3;
    let user;
    let tongPlace;
    let tongPlace2;
    let approvalLineList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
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

      body.name = '성북';
      body.address = '서울 성북구';
      tongPlace2 = await tongPlacesService.createTongPlace(params);

      approvalLineList = await Promise.all([
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateApprovalLineDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: `세팅${v + 1}`,
            pinState: false,
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: 'contractorUUID',
          });
          return service.createApprovalLine(params);
        }),
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateApprovalLineDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: `세팅${v + 1}`,
            pinState: false,
            tongPlaceUUID: tongPlace.uuid,
            partnerCompanyUUID: 'partnerCompanyUUID',
          });
          return service.createApprovalLine(params);
        }),
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateApprovalLineDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: `세팅${v + 1}`,
            pinState: false,
            tongPlaceUUID: tongPlace2.uuid,
            contractorUUID: 'contractorUUID',
          });
          return service.createApprovalLine(params);
        }),
      ]);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place approval line`, async () => {
        const allApprovalLine = await approvalLinesRepository.find({
          select: ApprovalLineWithRelationSelect,
        });
        expect(allApprovalLine).toHaveLength(dataSize * 3);
        const params = new FindTongPlaceDto({
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findTongPlaceApprovalLine(params);
        expect(result).toHaveLength(dataSize * 2);
      });
      it(`should return success find tong place approval line with query`, async () => {
        const params = new FindTongPlaceDto({
          tongPlaceUUID: tongPlace2.uuid,
        });
        const query = new FindApprovalLineQueryDto({
          category: APPROVAL_LINE_CATEGORY.TBM,
          contractorUUID: 'contractorUUID',
        });
        const result = await service.findTongPlaceApprovalLine(params, query);
        expect(result).toHaveLength(dataSize);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place approval line`, async () => {
        const params = new FindTongPlaceDto({
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findTongPlaceApprovalLine(
              params,
              null,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(dataSize * 2);
      });
      it(`should return success find tong place approval line with query`, async () => {
        const params = new FindTongPlaceDto({
          tongPlaceUUID: tongPlace2.uuid,
        });
        const query = new FindApprovalLineQueryDto({
          category: APPROVAL_LINE_CATEGORY.TBM,
          contractorUUID: 'contractorUUID',
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findTongPlaceApprovalLine(
              params,
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(dataSize);
      });
    });
  });
  describe(`${ApprovalLinesService.name} updatePinStateApprovalLine spec`, () => {
    const dataSize = 3;
    let userList;
    let tongPlace;
    let approvalLineList;
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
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
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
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

      await Promise.all([
        ...Array.from({ length: 1 }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: '세팅1',
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
        ...Array.from({ length: 1 }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: '세팅1',
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
      ]);
      await Promise.all([
        ...Array.from({ length: dataSize - 1 }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: '세팅1',
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
        ...Array.from({ length: dataSize - 1 }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: '세팅1',
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
      ]);
      approvalLineList = await approvalLinesRepository.find({
        order: { category: 'ASC', pinState: 'ASC' },
      });
    });
    describe(`not queryRunner`, () => {
      it(`should return success update pin state`, async () => {
        const params = new UpdatePinStateApprovalLineDto({
          approvalLineUUID: approvalLineList[0].uuid,
          tongPlaceUUID: tongPlace.uuid,
          pinState: true,
        });
        const result = await service.updatePinStateApprovalLine(params);
        expect(result.uuid).toEqual(params.approvalLineUUID);
        expect(result.pinState).toEqual(params.pinState);
      });
      it(`BadRequestException one approval line must be pinned`, async () => {
        const params = new UpdatePinStateApprovalLineDto({
          approvalLineUUID: approvalLineList[2].uuid,
          tongPlaceUUID: tongPlace.uuid,
          pinState: false,
        });
        let isError = null;
        try {
          await service.updatePinStateApprovalLine(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} one approval line must be pinned.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update pin state`, async () => {
        const params = new UpdatePinStateApprovalLineDto({
          approvalLineUUID: approvalLineList[0].uuid,
          tongPlaceUUID: tongPlace.uuid,
          pinState: true,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePinStateApprovalLine(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(params.approvalLineUUID);
        expect(result.pinState).toEqual(params.pinState);
      });
      it(`BadRequestException one approval line must be pinned`, async () => {
        const params = new UpdatePinStateApprovalLineDto({
          approvalLineUUID: approvalLineList[2].uuid,
          tongPlaceUUID: tongPlace.uuid,
          pinState: false,
        });
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updatePinStateApprovalLine(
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
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} one approval line must be pinned.`,
        );
      });
    });
  });
  describe(`${ApprovalLinesService.name} removeApprovalLine spec`, () => {
    const dataSize = 3;
    let user;
    let tongPlace;
    let approvalLineList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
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

      approvalLineList = await Promise.all([
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateApprovalLineDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: `세팅${v + 1}`,
            pinState: false,
            tongPlaceUUID: tongPlace.uuid,
          });
          return service.createApprovalLine(params);
        }),
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateApprovalLineDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: `세팅${v + 1}`,
            pinState: false,
            tongPlaceUUID: tongPlace.uuid,
          });
          return service.createApprovalLine(params);
        }),
      ]);
    });
    describe(`not queryRunner`, () => {
      it(`should return success remove approval line`, async () => {
        const params = new FindApprovalLineDto({
          approvalLineUUID: approvalLineList[3].uuid,
        });
        const result = await service.removeApprovalLine(params);
        expect(result.deletedAt).not.toBeNull();
        const afterRemove = await approvalLinesRepository.find();
        expect(afterRemove).toHaveLength(dataSize * 2 - 1);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success remove approval line`, async () => {
        const params = new FindApprovalLineDto({
          approvalLineUUID: approvalLineList[3].uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.removeApprovalLine(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.deletedAt).not.toBeNull();
        const afterRemove = await approvalLinesRepository.find();
        expect(afterRemove).toHaveLength(dataSize * 2 - 1);
      });
    });
  });
});
