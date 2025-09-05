import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { RemoLogger } from '../logger/RemoLogger';
import { DatabaseModule } from '../database/database.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import {
  BadRequestException,
  ExecutionContext,
  HttpStatus,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { DATA_SOURCE } from '../constants/ProvideConstants';
import {
  generateExpiredAccessToken,
  isErrorNull,
  isFulfilled,
  isRejected,
} from '../utils/TestUtil';
import { createMock } from '@golevelup/ts-jest';
import { UN_AUTHORIZED_REQUEST_DESCRIPTION } from '../constants/ErrorDescriptionConstants';
import { JWTTemporaryAuthGuard } from './JWTTemporaryAuthGuard';
import { createTemporaryJsonWebToken } from '../utils/JWTUtil';
import { AccessTokenSubjectEnum } from '../enums/accessTokenSubjectEnum';
import { TemporaryTokenExpiresInEnum } from '../enums/accessTokenExpiresInEnum';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../aws/aws.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../handler/http.module';
import { GlobalConfigModule } from '../handler/config.module';

describe('JWTUserGuard spec', () => {
  let dataSource: DataSource;
  let module: TestingModule;
  let logger: RemoLogger;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [],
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
        ThrottlerModule.forRoot([{ name: 'second', ttl: 60 * 60, limit: 3 }]),
        GlobalHttpModule,
        RemoLoggerModule.register(new Logger('JWTUserGuard spec')),
        AwsModule,
      ],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe('JWTTemporaryAuthGuard spec', () => {
    let jwtAuthGuard: JWTTemporaryAuthGuard;
    let temporaryAccessToken;

    beforeEach(async () => {
      jwtAuthGuard = new JWTTemporaryAuthGuard(logger);
      temporaryAccessToken = createTemporaryJsonWebToken(
        {
          code: '12345',
          phone: '01011112222',
        },
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          expiresIn: TemporaryTokenExpiresInEnum.ACCESS_TOKEN,
        },
      );
    });

    it('should return true', async () => {
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: `Bearer ${temporaryAccessToken}`,
              },
            };
          },
        }),
      });
      const result = await jwtAuthGuard.canActivate(mockExecutionContext);
      expect(result).toBeDefined();
      expect(result).toBe(true);
    });
    it('should throw Exception(invalid authorization)', async () => {
      const headersParams = [
        {
          headers: {},
        },
        {
          headers: {
            authorization: undefined,
          },
        },
        {
          headers: {
            authorization: '',
          },
        },
        {
          headers: {
            authorization: 'Bearer ',
          },
        },
        {
          headers: {
            authorization: `Bearer ${temporaryAccessToken + 'ddd'}`,
          },
        },
      ];
      const mockExecutionContextParams = headersParams.map((param) => {
        return createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => param,
          }),
        });
      });
      const results: any = await Promise.allSettled(
        mockExecutionContextParams.map((context) =>
          jwtAuthGuard.canActivate(context),
        ),
      );
      const FulfilledList = results.filter(isFulfilled);
      const RejectedList = results.filter(isRejected);
      expect(results).toBeDefined();
      expect(FulfilledList).toBeDefined();
      expect(FulfilledList.length).toBe(0);
      expect(RejectedList).toBeDefined();
      expect(RejectedList.length).toBe(results.length);
      RejectedList.forEach((reject) => {
        expect(reject.status).toBe('rejected');
        expect(reject.reason).toBeInstanceOf(BadRequestException);
      });
    });
    it('should throw UnauthorizedException(cause TokenExpired)', async () => {
      const authorization = `Bearer ${temporaryAccessToken}`;
      const expiredAccessToken = generateExpiredAccessToken(authorization);
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: `Bearer ${expiredAccessToken}`,
              },
            };
          },
        }),
      });
      let isError = null;
      try {
        await jwtAuthGuard.canActivate(mockExecutionContext);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).toBeDefined();
      expect(isError).toBeInstanceOf(UnauthorizedException);
      expect(isError.message).toBe(UN_AUTHORIZED_REQUEST_DESCRIPTION);
      expect(isError.status).toBe(HttpStatus.UNAUTHORIZED);
    });
  });
});
