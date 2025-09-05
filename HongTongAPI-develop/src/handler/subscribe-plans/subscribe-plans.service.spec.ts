import { Test, TestingModule } from '@nestjs/testing';
import { SubscribePlansService } from './subscribe-plans.service';
import { subscribePlanProvider } from './subscribe-plan.provider';
import { DatabaseModule } from '../../database/database.module';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  DATA_SOURCE,
  REDIS,
  SUBSCRIBE_PLAN_REPOSITORY,
} from '../../constants/ProvideConstants';
import { SubscribePlan } from './entities/subscribe-plan.entity';
import { CreateSubscribePlanDto } from './dto/create-subscribe-plan.dto';
import { SubscriptionDuration } from './enums/subscribe-plan.enum';
import { FindSubscribePlanQueryDto } from './dto/find-subscribe-plan.dto';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';

describe('SubscribePlansService', () => {
  let service: SubscribePlansService;
  let module: TestingModule;
  let dataSource: DataSource;
  let redis: Redis;
  let subscribePlanRepository: Repository<SubscribePlan>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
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
    service = module.get<SubscribePlansService>(SubscribePlansService);
    subscribePlanRepository = module.get<Repository<SubscribePlan>>(
      SUBSCRIBE_PLAN_REPOSITORY,
    );
    redis = module.get<Redis>(REDIS);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${SubscribePlansService.name}.findAll spec`, () => {
    const dataSize = 10;
    let subscribePlanList;
    beforeEach(async () => {
      // const dummy = {};
      subscribePlanList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateSubscribePlanDto();
          params.name = `plan${v}`;
          params.description = `description${v}`;
          params.price = Number(`${v}0000`);
          params.duration = SubscriptionDuration.Monthly;
          return service.createSubscribePlan(params);
        }),
      );
    });

    it('should return all subscribe plan', async () => {
      const query = new FindSubscribePlanQueryDto();
      query.count = 100;
      query.page = 1;
      const result = await service.findAll(query);
      expect(result).toHaveLength(dataSize);
    });
  });
});
