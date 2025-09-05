import { Test, TestingModule } from '@nestjs/testing';
import { OrganizationQuotaController } from './organization-quota.controller';
import { OrganizationQuotaService } from './organization-quota.service';
import { atomicQuotaProvider } from '../atomic-quota/atomic-quota.provider';
import { subscribePlanAtomicQuotaProvider } from '../subscribe-plan-atomic-quota/subscribe-plan-atomic-quota.provider';
import { serviceQuotaProvider } from '../service-quota/service-quota.provider';
import { organizationQuotaProvider } from './organization-quota.provider';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import { OrganizationQuotaModule } from './organization-quota.module';
import { DataSource } from 'typeorm';
import { DATA_SOURCE, REDIS } from '../../constants/ProvideConstants';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';

describe('OrganizationQuotaController', () => {
  let controller: OrganizationQuotaController;
  let module: TestingModule;
  let dataSource: DataSource;
  let redis: Redis;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [OrganizationQuotaController],
      providers: [
        atomicQuotaProvider,
        subscribePlanAtomicQuotaProvider,
        serviceQuotaProvider,
        organizationQuotaProvider,
        OrganizationQuotaService,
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
        RemoLoggerModule.register(new Logger(OrganizationQuotaModule.name)),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    dataSource = module.get<DataSource>(DATA_SOURCE);
    controller = module.get<OrganizationQuotaController>(
      OrganizationQuotaController,
    );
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
    expect(controller).toBeDefined();
  });
});
