import { Test, TestingModule } from '@nestjs/testing';
import { ServiceQuotaService } from './service-quota.service';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import { ServiceQuotaModule } from './service-quota.module';
import { atomicQuotaProvider } from '../atomic-quota/atomic-quota.provider';
import { subscribePlanAtomicQuotaProvider } from '../subscribe-plan-atomic-quota/subscribe-plan-atomic-quota.provider';
import { serviceQuotaProvider } from './service-quota.provider';
import { DataSource } from 'typeorm';
import { DATA_SOURCE, REDIS } from '../../constants/ProvideConstants';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';

describe('ServiceQuotaService', () => {
  let service: ServiceQuotaService;
  let module: TestingModule;
  let dataSource: DataSource;

  let redis: Redis;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        atomicQuotaProvider,
        subscribePlanAtomicQuotaProvider,
        serviceQuotaProvider,
        ServiceQuotaService,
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
        RemoLoggerModule.register(new Logger(ServiceQuotaModule.name)),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    service = module.get<ServiceQuotaService>(ServiceQuotaService);

    redis = module.get<Redis>(REDIS);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
