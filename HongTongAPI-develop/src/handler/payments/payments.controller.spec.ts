import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { ConfigService } from '@nestjs/config';
import { tossClientProvider } from '../../toss-client/toss-client.provider';
import { paymentsProvider } from './payments.provider';
import { DatabaseModule } from '../../database/database.module';
import { DataSource } from 'typeorm';
import { DATA_SOURCE } from '../../constants/ProvideConstants';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('PaymentsController', () => {
  let controller: PaymentsController;
  let module: TestingModule;
  let dataSource: DataSource;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [PaymentsController],
      providers: [
        tossClientProvider,
        paymentsProvider,
        PaymentsService,
        ConfigService,
      ],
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
        GlobalHttpModule,
        AwsModule,
      ],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    controller = module.get<PaymentsController>(PaymentsController);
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
