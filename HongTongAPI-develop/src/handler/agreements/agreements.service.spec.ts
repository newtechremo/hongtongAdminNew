import {
  AGREEMENTS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  PROFILES_REPOSITORY,
  REDIS,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Test, TestingModule } from '@nestjs/testing';
import { AgreementsService } from './agreements.service';
import Redis from 'ioredis';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { UsersController } from '../users/users.controller';
import { agreementsProviders } from '../../group-providers/agreements.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { AgreementsModule } from './agreements.module';
import { Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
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
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { sheetName, SheetNameKoKrType } from './templates/sheetName';
import { CreateAgreementDto } from './dto/create-agreement.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { FILE_ENUM } from '../files/enum/file.enum';
import { plainToInstance } from 'class-transformer';
import { AgreementTemplate } from './dto/agreement-template.dto';
import { FindAgreementDto } from './dto/find-agreement.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { Agreement } from './entities/agreement.entity';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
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
import { delay } from '../../utils/TestUtil';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('AgreementsService', () => {
  let service: AgreementsService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let usersController: UsersController;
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

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let agreementsRepository: Repository<Agreement>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [...agreementsProviders, ...usersProviders],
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
        RemoLoggerModule.register(new Logger(AgreementsModule.name)),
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

    service = module.get<AgreementsService>(AgreementsService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    usersController = module.get<UsersController>(UsersController);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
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
    agreementsRepository = module.get<Repository<Agreement>>(
      AGREEMENTS_REPOSITORY,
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
    await agreementsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${AgreementsService.name} getAgreementForm`, () => {
    it(`should return success return agreement form`, async () => {
      const result = await service.getAgreementForm();
      const keys: SheetNameKoKrType[] = Object.keys(
        result,
      ) as SheetNameKoKrType[];
      const sheetNameValues = Object.values(sheetName['ko-KR']);
      for (const key of keys) {
        expect(sheetNameValues.includes(key)).toBeTruthy();
      }
    });
  });
  describe(`${AgreementsService.name} createAgreement`, () => {
    describe(`not queryRunner`, () => {
      it(`should return success create agreement`, async () => {
        const params = new CreateAgreementDto({
          fileUUID: 'fileUUID',
          userUUID: 'userUUID',
          resource: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          resourcePermissionProfileUUID: 'tongPlacePermissionProfileUUID',
          type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
          agreementJson: plainToInstance(AgreementTemplate, {
            title: 'string',
            locale: 'ko-KR',
            sectors: [
              {
                sector: 'string',
                title: 'string',
                agreementItems: [
                  {
                    agreementType: 'select',
                    agreementResults: [
                      {
                        value: true,
                      },
                    ],
                  },
                ],
              },
            ],
          }),
        });
        const result = await service.createAgreement(params);
        Object.entries(params).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create agreement`, async () => {
        const params = new CreateAgreementDto({
          fileUUID: 'fileUUID',
          userUUID: 'userUUID',
          resource: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          resourcePermissionProfileUUID: 'tongPlacePermissionProfileUUID',
          type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
          agreementJson: plainToInstance(AgreementTemplate, {
            title: 'string',
            locale: 'ko-KR',
            sectors: [
              {
                sector: 'string',
                title: 'string',
                agreementItems: [
                  {
                    agreementType: 'select',
                    agreementResults: [
                      {
                        value: true,
                      },
                    ],
                  },
                ],
              },
            ],
          }),
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.createAgreement(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${AgreementsService.name} findAgreement`, () => {
    let agreement;
    const fileUUID = generateUUID();
    beforeEach(async () => {
      const params = new CreateAgreementDto({
        fileUUID: fileUUID,
        userUUID: 'userUUID',
        resource: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
        resourcePermissionProfileUUID: 'tongPlacePermissionProfileUUID',
        type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
        agreementJson: plainToInstance(AgreementTemplate, {
          title: 'string',
          locale: 'ko-KR',
          sectors: [
            {
              sector: 'string',
              title: 'string',
              agreementItems: [
                {
                  agreementType: 'select',
                  agreementResults: [
                    {
                      value: true,
                    },
                  ],
                },
              ],
            },
          ],
        }),
      });
      agreement = await service.createAgreement(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find agreement`, async () => {
        const params = new FindAgreementDto({
          fileUUID: fileUUID,
        });
        const result = await service.findOneAgreement(params);
        expect(result.fileUUID).toEqual(params.fileUUID);
        expect(result.uuid).toEqual(agreement.uuid);
      });
      it(`should return null when not found agreement`, async () => {
        const params = new FindAgreementDto({
          fileUUID: generateUUID(),
        });
        const result = await service.findOneAgreement(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find agreement`, async () => {
        const params = new FindAgreementDto({
          fileUUID: fileUUID,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findOneAgreement(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.fileUUID).toEqual(params.fileUUID);
        expect(result.uuid).toEqual(agreement.uuid);
      });
      it(`should return null when not found agreement`, async () => {
        const params = new FindAgreementDto({
          fileUUID: generateUUID(),
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findOneAgreement(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
    });
  });
});
