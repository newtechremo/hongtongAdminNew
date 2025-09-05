import { Test, TestingModule } from '@nestjs/testing';
import { TeamAttendanceCountsService } from './team-attendance-counts.service';
import { Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TeamAttendanceCountsController } from './team-attendance-counts.controller';
import { TeamAttendanceCountsModule } from './team-attendance-counts.module';
import { teamAttendanceCountsProvider } from './team-attendance-counts.provider';
import { DataSource } from 'typeorm';
import { DATA_SOURCE, REDIS } from '../../constants/ProvideConstants';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('TeamAttendanceCountsService', () => {
  let service: TeamAttendanceCountsService;
  let module: TestingModule;
  let dataSource: DataSource;

  let redis: Redis;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [TeamAttendanceCountsController],
      providers: [TeamAttendanceCountsService, ...teamAttendanceCountsProvider],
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
        RemoLoggerModule.register(new Logger(TeamAttendanceCountsModule.name)),
        GlobalHttpModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<TeamAttendanceCountsService>(
      TeamAttendanceCountsService,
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
    expect(service).toBeDefined();
  });
});
