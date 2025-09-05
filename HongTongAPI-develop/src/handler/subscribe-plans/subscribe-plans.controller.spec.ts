import { Test, TestingModule } from '@nestjs/testing';
import { SubscribePlansController } from './subscribe-plans.controller';
import { SubscribePlansService } from './subscribe-plans.service';
import { subscribePlanProvider } from './subscribe-plan.provider';
import { DatabaseModule } from '../../database/database.module';
import { DataSource } from 'typeorm';
import { DATA_SOURCE, REDIS } from '../../constants/ProvideConstants';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';

describe('SubscribePlansController', () => {
  let controller: SubscribePlansController;
  let module: TestingModule;
  let redis: Redis;
  let dataSource: DataSource;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [SubscribePlansController],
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
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
      providers: [subscribePlanProvider, SubscribePlansService],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    controller = module.get<SubscribePlansController>(SubscribePlansController);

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
