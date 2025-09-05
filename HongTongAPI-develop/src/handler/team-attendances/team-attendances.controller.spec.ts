import { Test, TestingModule } from '@nestjs/testing';
import { TeamAttendancesController } from './team-attendances.controller';
import { TeamAttendancesService } from './team-attendances.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { TeamAttendance } from './entities/team-attendance.entity';
import {
  DATA_SOURCE,
  REDIS,
  TEAM_ATTENDANCES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TeamAttendancesModule } from './team-attendances.module';
import { teamAttendancesProvider } from './team-attendances.provider';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { Redis } from 'ioredis';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('TeamAttendancesController', () => {
  let controller: TeamAttendancesController;
  let service: TeamAttendancesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let redis: Redis;

  let teamAttendancesRepository: Repository<TeamAttendance>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [TeamAttendancesController],
      providers: [TeamAttendancesService, ...teamAttendancesProvider],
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
        RemoLoggerModule.register(new Logger(TeamAttendancesModule.name)),
        GlobalHttpModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    controller = module.get<TeamAttendancesController>(
      TeamAttendancesController,
    );
    service = module.get<TeamAttendancesService>(TeamAttendancesService);
    dataSource = module.get<DataSource>(DATA_SOURCE);

    redis = module.get<Redis>(REDIS);
    teamAttendancesRepository = module.get<Repository<TeamAttendance>>(
      TEAM_ATTENDANCES_REPOSITORY,
    );
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await teamAttendancesRepository.delete({ uuid: Not(IsNull()) });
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
