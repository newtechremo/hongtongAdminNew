import { Test, TestingModule } from '@nestjs/testing';
import { ContractorJobTitlesController } from './contractor-job-titles.controller';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { ContractorJobTitle } from './entities/contractor-job-title.entity';
import { Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorJobTitlesModule } from './contractor-job-titles.module';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  DATA_SOURCE,
  REDIS,
} from '../../constants/ProvideConstants';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ContractorJobTitlesController', () => {
  let controller: ContractorJobTitlesController;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;

  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [ContractorJobTitlesController],
      providers: [...contractorJobTitlesProviders],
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
        RemoLoggerModule.register(new Logger(ContractorJobTitlesModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    controller = module.get<ContractorJobTitlesController>(
      ContractorJobTitlesController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);

    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
    );
    redis = module.get<Redis>(REDIS);
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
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
