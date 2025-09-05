import { Test, TestingModule } from '@nestjs/testing';
import { TeamPermissionProfilesController } from './team-permission-profiles.controller';
import { TeamPermissionProfilesService } from './team-permission-profiles.service';
import { DataSource } from 'typeorm';
import { Logger } from '@nestjs/common';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TeamPermissionProfilesModule } from './team-permission-profiles.module';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('TeamPermissionProfilesController', () => {
  let controller: TeamPermissionProfilesController;
  let service: TeamPermissionProfilesService;
  let module: TestingModule;
  let dataSource: DataSource;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [TeamPermissionProfilesController],
      providers: [...teamPermissionProfilesProviders],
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
          new Logger(TeamPermissionProfilesModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    controller = module.get<TeamPermissionProfilesController>(
      TeamPermissionProfilesController,
    );
    service = module.get<TeamPermissionProfilesService>(
      TeamPermissionProfilesService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
