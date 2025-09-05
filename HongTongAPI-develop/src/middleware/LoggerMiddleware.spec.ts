import { LoggerMiddleware } from './LoggerMiddleware';
import { createMock } from '@golevelup/ts-jest';
import { ExecutionContext, Logger } from '@nestjs/common';
import { RemoLogger } from '../logger/RemoLogger';
import { Test, TestingModule } from '@nestjs/testing';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import { DataSource } from 'typeorm';
import { DatabaseModule } from '../database/database.module';
import { DATA_SOURCE } from '../constants/ProvideConstants';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../aws/aws.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../handler/http.module';
import { GlobalConfigModule } from '../handler/config.module';

describe('LoggerMiddleware spec', () => {
  let module: TestingModule;
  let logger;
  let datasource;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [],
      imports: [
        GlobalConfigModule,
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
        await RemoLoggerModule.register(new Logger('LoggerMiddleware spec')),
      ],
    }).compile();
    datasource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get(RemoLogger);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await datasource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  it('should exported & defined', function () {
    expect(LoggerMiddleware).toBeDefined();
  });
  it('use spec', async () => {
    const loggerMiddleware = new LoggerMiddleware(logger);
    expect(loggerMiddleware).toBeDefined();
    expect(loggerMiddleware).toBeInstanceOf(LoggerMiddleware);
    expect(loggerMiddleware.use).toBeDefined();
    const mockContext = createMock<ExecutionContext>({
      switchToHttp: () => ({
        getRequest: () => {
          return {
            headers: {
              authorization: `Bearer test`,
              'user-agent': 'LocalHost jest',
              connection: 'test',
              accept: 'test',
              'accept-encoding': 'g-zip',
              'cache-control': {
                maxAge: 6000,
              },
              proxy: '127.0.0.1',
            },
          };
        },
        getResponse: () => {
          return {
            headers: {
              authorization: `Bearer test`,
              'user-agent': 'LocalHost jest',
              connection: 'test',
              accept: 'test',
              'accept-encoding': 'g-zip',
              'cache-control': {
                maxAge: 6000,
              },
              proxy: '127.0.0.1',
            },
          };
        },
      }),
    });
    const nextMock = jest.fn();
    const httpContext = mockContext.switchToHttp();
    loggerMiddleware.use(
      httpContext.getRequest() as any,
      httpContext.getResponse() as any,
      nextMock,
    );
    expect(nextMock).toBeCalled();
  });
});
