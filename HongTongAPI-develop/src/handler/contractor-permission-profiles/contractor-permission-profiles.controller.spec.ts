import { Test, TestingModule } from '@nestjs/testing';
import { ContractorPermissionProfilesController } from './contractor-permission-profiles.controller';
import { ContractorPermissionProfilesService } from './contractor-permission-profiles.service';
import { DataSource } from 'typeorm';
import { Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorPermissionProfilesModule } from './contractor-permission-profiles.module';
import { DATA_SOURCE, REDIS } from '../../constants/ProvideConstants';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ContractorPermissionProfilesController', () => {
  let controller: ContractorPermissionProfilesController;
  let service: ContractorPermissionProfilesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let redis: Redis;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [ContractorPermissionProfilesController],
      providers: [...contractorPermissionProfilesProviders],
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
          new Logger(ContractorPermissionProfilesModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    controller = module.get<ContractorPermissionProfilesController>(
      ContractorPermissionProfilesController,
    );
    service = module.get<ContractorPermissionProfilesService>(
      ContractorPermissionProfilesService,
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
