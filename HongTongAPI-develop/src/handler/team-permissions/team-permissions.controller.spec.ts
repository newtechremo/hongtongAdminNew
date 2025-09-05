import { Test, TestingModule } from '@nestjs/testing';
import { TeamPermissionsController } from './team-permissions.controller';
import { TeamPermissionsService } from './team-permissions.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { TeamPermission } from './entities/team-permission.entity';
import {
  DATA_SOURCE,
  TEAM_PERMISSIONS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TeamPermissionsModule } from './team-permissions.module';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('TeamPermissionsController', () => {
  let controller: TeamPermissionsController;
  let service: TeamPermissionsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let teamPermissionsRepository: Repository<TeamPermission>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [TeamPermissionsController],
      providers: [...teamPermissionsProviders],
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
        RemoLoggerModule.register(new Logger(TeamPermissionsModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    controller = module.get<TeamPermissionsController>(
      TeamPermissionsController,
    );
    service = module.get<TeamPermissionsService>(TeamPermissionsService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
