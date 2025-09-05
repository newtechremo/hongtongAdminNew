import { TimeoutInterceptor } from './global.timeout.interceptor';
import {
  ExecutionContext,
  HttpStatus,
  Logger,
  RequestTimeoutException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import { DataSource } from 'typeorm';
import { DATA_SOURCE, LOGGER } from '../constants/ProvideConstants';
import { NestExpressApplication } from '@nestjs/platform-express';
import { RemoLogger } from '../logger/RemoLogger';
import { createMock } from '@golevelup/ts-jest';
import { throwError, TimeoutError } from 'rxjs';
import { Request } from 'express';
import { HttpServer } from '@nestjs/common/interfaces/http/http-server.interface';
import { RESOURCE_ENUM } from '../settings/QuotaManager';
import { isErrorNull } from '../utils/TestUtil';
import { DatabaseModule } from '../database/database.module';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../aws/aws.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../handler/http.module';
import { GlobalConfigModule } from '../handler/config.module';

describe(`${TimeoutInterceptor.name} spec`, () => {
  let module: TestingModule;
  let datasource: DataSource;
  let app: NestExpressApplication;
  let callHandler;
  let timeoutInterceptor: TimeoutInterceptor;
  let httpServer: HttpServer;
  beforeEach(async () => {
    module = await Test.createTestingModule({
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
        ThrottlerModule.forRoot([
          {
            name: 'default',
            ttl: 60 * 60,
            limit: 3,
          },
        ]),
        GlobalHttpModule,
        AwsModule,
        RemoLoggerModule.register(
          new Logger(`${TimeoutInterceptor.name} spec`),
        ),
      ],
      providers: [],
    }).compile();
    callHandler = {
      handle: jest.fn(),
    };
    app = module.createNestApplication<NestExpressApplication>();
    const logger = app.get<RemoLogger>(LOGGER);
    httpServer = app.getHttpAdapter();
    timeoutInterceptor = new TimeoutInterceptor(logger, httpServer);
    app.useGlobalInterceptors(timeoutInterceptor);
    datasource = module.get<DataSource>(DATA_SOURCE);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await datasource.destroy();
    await mongoose.disconnect();
    await module.close();
    await app.close();
  });
  it(`should throw ${RequestTimeoutException.name}`, async () => {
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

    callHandler.handle.mockReturnValue(throwError(() => new TimeoutError()));
    const task = new Promise((resolve, reject) => {
      timeoutInterceptor.intercept(mockContext, callHandler).subscribe({
        error: (err) => {
          return reject(err);
        },
      });
    });

    let isError: any = null;
    try {
      await task;
    } catch (e) {
      isError = e;
    }
    isError = isErrorNull(isError);
    expect(isError).not.toBeNull();
    expect(isError).toBeInstanceOf(RequestTimeoutException);
    expect(isError.message).toBe('Request Timeout');
    expect(isError.status).toBe(HttpStatus.REQUEST_TIMEOUT);
  });
  it(`should throw original error`, async () => {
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

    callHandler.handle.mockReturnValue(throwError(() => new TypeError()));
    const task = new Promise((resolve, reject) => {
      timeoutInterceptor.intercept(mockContext, callHandler).subscribe({
        error: (err) => {
          return reject(err);
        },
      });
    });

    let isError: any = null;
    try {
      await task;
    } catch (e) {
      isError = e;
    }
    isError = isErrorNull(isError);
    expect(isError).not.toBeNull();
    expect(isError).toBeInstanceOf(TypeError);
    expect(isError.message).toBe('');
  });
  it(`should throw original error with url`, async () => {
    const mockRequest = {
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
      body: {
        // request body
      },
      params: {
        // route params
      },
      query: {
        // query params
      },
      protocol: 'http',
      secure: false,
      ip: '127.0.0.1',
      hostname: 'localhost',
      url: `${RESOURCE_ENUM['/ai-apis']}`,
      path: `${RESOURCE_ENUM['/ai-apis']}`,
      method: 'GET',
      route: {
        path: `${RESOURCE_ENUM['/ai-apis']}`,
        stack: [], // route middleware stack
      },
    };
    const mockContext = createMock<ExecutionContext>({
      switchToHttp: () => ({
        getRequest: (): Request | any => {
          return mockRequest;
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
    jest
      .spyOn(httpServer, 'getRequestUrl')
      .mockImplementation(() => mockRequest.url);
    callHandler.handle.mockReturnValue(throwError(() => new TypeError()));

    const task = new Promise((resolve, reject) => {
      timeoutInterceptor.intercept(mockContext, callHandler).subscribe({
        error: (err) => {
          return reject(err);
        },
      });
    });

    let isError: any = null;
    try {
      await task;
    } catch (e) {
      isError = e;
    }
    isError = isErrorNull(isError);
    expect(isError).not.toBeNull();
    expect(isError).toBeInstanceOf(TypeError);
    expect(isError.message).toBe('');
  });
});
