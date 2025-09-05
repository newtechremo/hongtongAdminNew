import {
  DynamicModule,
  Global,
  Logger,
  MiddlewareConsumer,
  Module,
  NestModule,
} from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import {
  ATTENDANCE_QUEUE,
  ATTENDANCE_QUEUE_PREFIX,
  FCM_QUEUE,
  FCM_QUEUE_PREFIX,
  INITIALIZATION_QUEUE,
  INITIALIZATION_QUEUE_PREFIX,
  PAYMENT_QUEUE,
  PAYMENT_QUEUE_PREFIX,
  TONG_PLACE_STATE_QUEUE,
  TONG_PLACE_STATE_QUEUE_PREFIX,
  USER_REMOVE_QUEUE,
  USER_REMOVE_QUEUE_PREFIX,
} from '../../constants/QueueNameConstants';
import { ExpressAdapter } from '@bull-board/express';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { createBullBoard } from '@bull-board/api';
import { Queue } from 'bullmq';
import { BasicAuthMiddleware } from './basic-auth.middleware';
import { RedisOptions } from 'ioredis/built/redis/RedisOptions';
import { paymentProcessorProvide } from './payment-processor.provide';
import { attendanceProcessorProvide } from './attendance-processor.provide';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { contractorAttendanceInfosProviders } from '../../group-providers/contractor-attendance-infos.providers';
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';
import { tongPlaceAttendanceInfosProviders } from '../../group-providers/tong-place-attendance-infos.providers';
import { tongPlaceStateProcessorProvide } from './tong-place-state-processor.provide';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PaymentsService } from '../payments/payments.service';
import * as process from 'process';
import { initializationProcessorProvide } from './initialization-processor.provide';
import { userRemoveProcessorProvide } from './user-remove-processor.provide';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { riskCategoriesProviders } from '../../group-providers/risk-categories.providers';
import { UsersService } from '../users/users.service';
import { cognitoProvider } from '../../aws/cognito.provider';
import { ProfilesService } from '../profiles/profiles.service';
import { fcmProviders } from '../../group-providers/fcm.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { fcmProcessorProvider } from './fcm-processor.provider';
import {
  InjectAttendanceQueue,
  InjectFCMQueue,
  InjectInitializationQueue,
  InjectPaymentQueue,
  InjectTongPlaceStateQueue,
  InjectUserRemoveQueue,
} from '../../decorators/inject-queue.decorator';
import { TossClientModule } from '../../toss-client/toss-client.module';
import { ContractorsService } from '../contractors/contractors.service';

@Global()
@Module({})
export class ScheduleQueueModule implements NestModule {
  constructor(
    @InjectPaymentQueue() private readonly paymentQueue: Queue,
    @InjectAttendanceQueue() private readonly attendanceQueue: Queue,
    @InjectTongPlaceStateQueue() private readonly tongPlaceStateQueue: Queue,
    @InjectInitializationQueue() private readonly initializationQueue: Queue,
    @InjectUserRemoveQueue() private readonly userRemoveQueue: Queue,
    @InjectFCMQueue() private readonly fcmQueue: Queue,
  ) {}

  static register(): DynamicModule {
    const options: RedisOptions =
      process.env.NODE_ENV === 'development' ||
      process.env.NODE_ENV === 'production'
        ? {
            port: parseInt(process.env.REDIS_PORT, 10) || 6379, // Redis port
            host: process.env.REDIS_HOST, // Redis host
            username: 'default', // needs Redis >= 6
            db: parseInt(process.env.REDIS_DATABASE, 10), // Defaults to 0
          }
        : {
            port: parseInt(process.env.REDIS_PORT, 10) || 6379, // Redis port
            host: process.env.REDIS_HOST, // Redis host
            username: process.env.REDIS_USERNAME, // needs Redis >= 6
            password: process.env.REDIS_PASSWORD,
            db: parseInt(process.env.REDIS_DATABASE, 10), // Defaults to 0
          };
    const paymentQueue = BullModule.registerQueue({
      connection: options,
      name: PAYMENT_QUEUE,
      prefix: PAYMENT_QUEUE_PREFIX,
    });
    const attendanceQueue = BullModule.registerQueue({
      connection: options,
      name: ATTENDANCE_QUEUE,
      prefix: ATTENDANCE_QUEUE_PREFIX,
    });
    const tongPlaceStateQueue = BullModule.registerQueue({
      connection: options,
      name: TONG_PLACE_STATE_QUEUE,
      prefix: TONG_PLACE_STATE_QUEUE_PREFIX,
    });
    const initializationQueue = BullModule.registerQueue({
      connection: options,
      name: INITIALIZATION_QUEUE,
      prefix: INITIALIZATION_QUEUE_PREFIX,
    });
    const userRemoveQueue = BullModule.registerQueue({
      connection: options,
      name: USER_REMOVE_QUEUE,
      prefix: USER_REMOVE_QUEUE_PREFIX,
    });
    const fcmQueue = BullModule.registerQueue({
      connection: options,
      name: FCM_QUEUE,
      prefix: FCM_QUEUE_PREFIX,
    });
    if (!paymentQueue.providers || !paymentQueue.exports)
      throw new Error(`Unable to build ${PAYMENT_QUEUE}`);
    if (!attendanceQueue.providers || !attendanceQueue.exports)
      throw new Error(`Unable to build ${ATTENDANCE_QUEUE}`);
    if (!tongPlaceStateQueue.providers || !tongPlaceStateQueue.exports)
      throw new Error(`Unable to build ${TONG_PLACE_STATE_QUEUE}`);
    if (!initializationQueue.providers || !initializationQueue.exports)
      throw new Error(`Unable to build ${INITIALIZATION_QUEUE}`);
    if (!userRemoveQueue.providers || !userRemoveQueue.exports)
      throw new Error(`Unable to build ${USER_REMOVE_QUEUE}`);
    if (!fcmQueue.providers || !fcmQueue.exports)
      throw new Error(`Unable to build ${FCM_QUEUE}`);
    return {
      module: ScheduleQueueModule,
      imports: [
        TossClientModule,
        BullModule.forRoot({
          prefix: PAYMENT_QUEUE_PREFIX,
          connection: options,
          streams: {
            events: {
              maxLen: 10000 * 5,
            },
          },
          defaultJobOptions: {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 1000,
            },
            sizeLimit: 100000,
          },
        }),
        BullModule.forRoot({
          prefix: ATTENDANCE_QUEUE_PREFIX,
          connection: options,
          streams: {
            events: {
              maxLen: 10000 * 5,
            },
          },
          defaultJobOptions: {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 1000,
            },
            sizeLimit: 100000,
          },
        }),
        BullModule.forRoot({
          prefix: TONG_PLACE_STATE_QUEUE_PREFIX,
          connection: options,
          streams: {
            events: {
              maxLen: 10000 * 5,
            },
          },
          defaultJobOptions: {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 1000,
            },
            sizeLimit: 100000,
          },
        }),
        BullModule.forRoot({
          prefix: INITIALIZATION_QUEUE_PREFIX,
          connection: options,
          streams: {
            events: {
              maxLen: 10000 * 5,
            },
          },
          defaultJobOptions: {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 1000,
            },
            sizeLimit: 100000,
          },
        }),
        BullModule.forRoot({
          prefix: USER_REMOVE_QUEUE_PREFIX,
          connection: options,
          streams: {
            events: {
              maxLen: 10000 * 5,
            },
          },
          defaultJobOptions: {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 1000,
            },
            sizeLimit: 100000,
          },
        }),
        BullModule.forRoot({
          prefix: FCM_QUEUE_PREFIX,
          connection: options,
          streams: {
            events: {
              maxLen: 10000 * 5,
            },
          },
          defaultJobOptions: {
            backoff: {
              type: 'exponential',
              delay: 1000,
            },
            removeOnComplete: true,
            removeOnFail: {
              count: 100,
              age: 24 * 3600 * 30,
            },
            sizeLimit: 100000,
          },
        }),
        attendanceQueue,
        paymentQueue,
        tongPlaceStateQueue,
        initializationQueue,
        userRemoveQueue,
        fcmQueue,
        RemoLoggerModule.register(new Logger(ScheduleQueueModule.name)),
      ],
      // schedule queue에서는 group-providers가 아니라 provider를 사용 (순환참조 가능성 때문)
      providers: [
        ...fcmProviders,
        ...riskCategoriesProviders,
        ...attendancesProviders,
        ...attendanceCountsProviders,
        ...permissionsProviders,
        ...contractorAttendanceInfosProviders,
        ...partnerCompanyAttendanceInfosProviders,
        ...tongPlaceAttendanceInfosProviders,
        ...cognitoProvider,
        ProfilesService,
        PaymentsService,
        ContractorsService,
        TeamsService,
        JobTitlesService,
        UsersService,
        paymentProcessorProvide,
        attendanceProcessorProvide,
        tongPlaceStateProcessorProvide,
        initializationProcessorProvide,
        userRemoveProcessorProvide,
        fcmProcessorProvider,
        ...paymentQueue.providers,
        ...attendanceQueue.providers,
        ...tongPlaceStateQueue.providers,
        ...initializationQueue.providers,
        ...userRemoveQueue.providers,
        ...fcmQueue.providers,
      ],
      exports: [
        ...paymentQueue.exports,
        ...attendanceQueue.exports,
        ...tongPlaceStateQueue.exports,
        ...initializationQueue.exports,
        ...userRemoveQueue.exports,
        ...fcmQueue.exports,
      ],
    };
  }

  configure(consumer: MiddlewareConsumer) {
    const serverAdapter = new ExpressAdapter();
    serverAdapter.setBasePath('/queues');

    createBullBoard({
      queues: [
        new BullMQAdapter(this.paymentQueue),
        new BullMQAdapter(this.attendanceQueue),
        new BullMQAdapter(this.tongPlaceStateQueue),
        new BullMQAdapter(this.initializationQueue),
        new BullMQAdapter(this.userRemoveQueue),
        new BullMQAdapter(this.fcmQueue),
      ],
      serverAdapter,
    });

    consumer
      .apply(BasicAuthMiddleware, serverAdapter.getRouter())
      .forRoutes('/queues');
  }
}
