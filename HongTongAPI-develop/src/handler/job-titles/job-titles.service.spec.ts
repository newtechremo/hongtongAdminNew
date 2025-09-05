import { Test, TestingModule } from '@nestjs/testing';
import { JobTitlesService } from './job-titles.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { JobTitlesController } from './job-titles.controller';
import { jobTitlesProvider } from './job-titles.provider';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { JobTitleModule } from './job-titles.module';
import { BadRequestException, Logger } from '@nestjs/common';
import {
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  REDIS,
} from '../../constants/ProvideConstants';
import { JobTitle } from './entities/job-title.entity';
import { CreateJobTitleDto } from './dto/create-job-title.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindJobTitleDto } from './dto/find-job-title.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { JOB_TITLE_CATEGORY } from './enum/job-title-category.enum';
import { contractorJobTitlesProvider } from '../contractor-job-titles/contractor-job-titles.provider';
import { ContractorJobTitlesService } from '../contractor-job-titles/contractor-job-titles.service';
import { contractorsProvider } from '../contractors/contractors.provider';
import { tongPlaceJobTitlesProvider } from '../tong-place-job-titles/tong-place-job-titles.provider';
import { TongPlaceJobTitlesService } from '../tong-place-job-titles/tong-place-job-titles.service';
import { tongPlacesProvider } from '../tong-places/tong-places.provider';
import { jobTitleDefaultTemplatesProvider } from './job-title-default-templates.provider';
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
import Redis from 'ioredis';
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
import { delay } from '../../utils/TestUtil';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('JobTitlesService', () => {
  let service: JobTitlesService;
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
  let jobTitlesRepository: Repository<JobTitle>;
  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [JobTitlesController],
      providers: [
        JobTitlesService,
        ...jobTitlesProvider,
        ...jobTitleDefaultTemplatesProvider,
        ...contractorJobTitlesProvider,
        ...tongPlaceJobTitlesProvider,
        ...contractorsProvider,
        ...tongPlacesProvider,
        ...documentsProviders,
        ContractorJobTitlesService,
        TongPlaceJobTitlesService,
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
        RemoLoggerModule.register(new Logger(JobTitleModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();

    service = module.get<JobTitlesService>(JobTitlesService);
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
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${JobTitlesService.name} createJobTitle spec`, () => {
    describe(`not queryRunner`, () => {
      it(`should return success create CreateJobTitleDto`, async () => {
        const params = new CreateJobTitleDto();
        params.category = JOB_TITLE_CATEGORY.POSITION;
        params.position = '과장';

        const result = await service.createJobTitle(params);
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return success create with default and version`, async () => {
        const params = new CreateJobTitleDto();
        params.category = JOB_TITLE_CATEGORY.POSITION;
        params.position = '과장';
        params.default = true;
        params.version = 1;

        const result = await service.createJobTitle(params);
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create CreateJobTitleDto`, async () => {
        const params = new CreateJobTitleDto();
        params.category = JOB_TITLE_CATEGORY.POSITION;
        params.position = '과장';

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return success create with default and version`, async () => {
        const params = new CreateJobTitleDto();
        params.category = JOB_TITLE_CATEGORY.POSITION;
        params.position = '과장';
        params.default = true;
        params.version = 1;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createJobTitle(params, queryRunner);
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
  describe(`${JobTitlesService.name} findJobTitle spec`, () => {
    let jobTitleList;
    beforeEach(async () => {
      jobTitleList = await Promise.all(
        Array.from({ length: 5 }, (k, v) => {
          const params = new CreateJobTitleDto();
          params.category = JOB_TITLE_CATEGORY.POSITION;
          params.position = `팀장${v}`;
          return service.createJobTitle(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find with UUID`, async () => {
        const params = new FindJobTitleDto();
        params.jobTitleUUID = jobTitleList[3].uuid;

        const result = await service.findJobTitle(params);
        expect(result.uuid).toEqual(params.jobTitleUUID);
      });
      it(`should return success find with category`, async () => {
        const params = new FindJobTitleDto();
        params.category = JOB_TITLE_CATEGORY.POSITION;
        params.position = '팀장3';

        const result = await service.findJobTitle(params);
        expect(result.category).toEqual(params.category);
        expect(result.position).toEqual(params.position);
      });
      it(`should return null`, async () => {
        const params = new FindJobTitleDto();
        params.jobTitleUUID = generateUUID();

        const result = await service.findJobTitle(params);
        expect(result).toBeNull();
      });
      it(`should return BadRequestException not category`, async () => {
        const params = new FindJobTitleDto();
        params.position = '팀장3';

        let isError = null;
        try {
          await service.findJobTitle(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} category is needed.`,
        );
      });
      it(`should return BadRequestException not occupation and position`, async () => {
        const params = new FindJobTitleDto();
        params.category = JOB_TITLE_CATEGORY.POSITION;

        let isError = null;
        try {
          await service.findJobTitle(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} category need occupation or position.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find with UUID`, async () => {
        const params = new FindJobTitleDto();
        params.jobTitleUUID = jobTitleList[3].uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(params.jobTitleUUID);
      });
      it(`should return success find with category`, async () => {
        const params = new FindJobTitleDto();
        params.category = JOB_TITLE_CATEGORY.POSITION;
        params.position = '팀장3';

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.category).toEqual(params.category);
        expect(result.position).toEqual(params.position);
      });
      it(`should return null`, async () => {
        const params = new FindJobTitleDto();
        params.jobTitleUUID = generateUUID();

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return BadRequestException not category`, async () => {
        const params = new FindJobTitleDto();
        params.position = '팀장3';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findJobTitle(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} category is needed.`,
        );
      });
      it(`should return BadRequestException not occupation and position`, async () => {
        const params = new FindJobTitleDto();
        params.category = JOB_TITLE_CATEGORY.POSITION;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findJobTitle(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} category need occupation or position.`,
        );
      });
    });
  });
});
