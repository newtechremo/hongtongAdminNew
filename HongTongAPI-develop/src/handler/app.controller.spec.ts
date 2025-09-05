import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Redis } from 'ioredis';
import { redisProviders } from '../redis/redis.provider';
import { DATA_SOURCE, FCM, REDIS } from '../constants/ProvideConstants';
import { PaymentProcessor } from './scehdule-queue/payment.processor';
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
} from '../constants/QueueNameConstants';
import { ScheduleQueueModule } from './scehdule-queue/schedule-queue.module';
import { DataSource } from 'typeorm';
import { AttendanceProcessor } from './scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from './scehdule-queue/tong-place-state.processor';
import { InitializationProcessor } from './scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from './scehdule-queue/user-remove.processor';
import { FCMProcessor } from './scehdule-queue/fcm.processor';
import * as moment from 'moment-timezone';
import { app } from 'firebase-admin';
import { TIME_ZONE } from './tong-places/enum/tong-place-time-zone';
import { DatabaseModule } from '../database/database.module';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import App = app.App;

describe('AppController', () => {
  let appController: AppController;
  let module: TestingModule;
  let redis: Redis;
  let fcmApp: App;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let initializationProcessor: InitializationProcessor;
  let userRemoveProcessor: UserRemoveProcessor;
  let fcmProcessor: FCMProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
  let fcmQueue: Queue;
  let dataSource: DataSource;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService, ...redisProviders],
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
        ScheduleQueueModule.register(),
      ],
    }).compile();
    await module.init();
    appController = module.get<AppController>(AppController);
    dataSource = module.get<DataSource>(DATA_SOURCE);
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
    redis = module.get<Redis>(REDIS);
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
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await module.close();
  });

  describe('root', () => {
    it('should return "Hello World!"', async () => {
      const result = await appController.getHello();
      expect(result).toMatch(/Hello World!/);
    });
    it('should success', () => {
      const currentDate = new Date('2025-01-14T15:01:59.999Z');
      const seoulDate = moment
        .tz(currentDate, TIME_ZONE['Asia/Seoul'])
        .startOf('day')
        .toDate();
      const london0Date = moment(seoulDate).utc(true).toDate();
      const utc0Date = moment(currentDate).utc(true).toDate();
      console.log('Seoul Date:', seoulDate);
      console.log('UTC Date:', london0Date);
      console.log('UTC0 Date:', utc0Date);
      console.log('UTC Date:', london0Date.getTimezoneOffset());
      console.log('UTC0 Date:', utc0Date.getTimezoneOffset());
      expect(seoulDate).toBeDefined();
    });
  });
});
