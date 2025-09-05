import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyJoinToTongPlaceController } from './partner-company-join-to-tong-place.controller';
import { DataSource } from 'typeorm';
import { Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompanyJoinToTongPlaceModule } from './partner-company-join-to-tong-place.module';
import { DATA_SOURCE, REDIS } from '../../constants/ProvideConstants';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('PartnerCompanyJoinToTongPlaceController', () => {
  let controller: PartnerCompanyJoinToTongPlaceController;
  let module: TestingModule;
  let dataSource: DataSource;

  let redis: Redis;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [PartnerCompanyJoinToTongPlaceController],
      providers: [...partnerCompanyJoinToTongPlacesProviders],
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
          new Logger(PartnerCompanyJoinToTongPlaceModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    controller = module.get<PartnerCompanyJoinToTongPlaceController>(
      PartnerCompanyJoinToTongPlaceController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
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
