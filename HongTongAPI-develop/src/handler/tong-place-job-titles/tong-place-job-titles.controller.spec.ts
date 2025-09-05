import { Test, TestingModule } from '@nestjs/testing';
import { TongPlaceJobTitlesController } from './tong-place-job-titles.controller';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { TongPlaceJobTitle } from './entities/tong-place-job-title.entity';
import { Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlaceJobTitlesModule } from './tong-place-job-titles.module';
import {
  DATA_SOURCE,
  REDIS,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('TongPlaceJobTitlesController', () => {
  let controller: TongPlaceJobTitlesController;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;

  let redis: Redis;
  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [TongPlaceJobTitlesController],
      providers: [...tongPlaceJobTitlesProviders],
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
        RemoLoggerModule.register(new Logger(TongPlaceJobTitlesModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    controller = module.get<TongPlaceJobTitlesController>(
      TongPlaceJobTitlesController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);

    redis = module.get<Redis>(REDIS);

    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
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
