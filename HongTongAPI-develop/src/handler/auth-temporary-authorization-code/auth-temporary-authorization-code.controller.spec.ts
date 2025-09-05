import { Test, TestingModule } from '@nestjs/testing';
import { AuthTemporaryAuthorizationCodeController } from './auth-temporary-authorization-code.controller';
import { AuthTemporaryAuthorizationCodeService } from './auth-temporary-authorization-code.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  BadRequestException,
  GoneException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY,
  DATA_SOURCE,
  REDIS,
} from '../../constants/ProvideConstants';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { AuthTemporaryAuthorizationCodeModule } from './auth-temporary-authorization-code.module';
import { AuthTemporaryAuthorizationCode } from './entities/auth-temporary-authorization-code.entity';
import { HttpService } from '@nestjs/axios';
import { SensSendSMSResponseBodyTypeV2 } from './types/SensType';
import { AxiosResponse } from 'axios';
import { CreateAuthTemporaryAuthorizationCodeDto } from './dto/create-auth-temporary-authorization-code.dto';
import { isNumber } from 'class-validator';
import { of } from 'rxjs';
import { UpdateAuthTemporaryAuthorizationCodeDto } from './dto/update-auth-temporary-authorization-code.dto';
import { addMinutes } from 'date-fns';
import { AUTHORIZATION_PURPOSE_ENUM } from './enum/authorization-purpose.enum';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { authTemporaryAuthorizationCodesProviders } from '../../group-providers/auth-temporary-authorization-code.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('AuthTemporaryAuthorizationCodeController', () => {
  let controller: AuthTemporaryAuthorizationCodeController;
  let service: AuthTemporaryAuthorizationCodeService;
  let module: TestingModule;
  let dataSource: DataSource;
  let httpService: HttpService;
  let redis: Redis;
  let redisService: RedisService;
  const data: SensSendSMSResponseBodyTypeV2 = {
    statusCode: '202',
    statusName: 'Accepted',
    requestId: '1111',
    requestTime: `${Date.now()}`,
  };
  const response: AxiosResponse<any> = {
    data,
    headers: {},
    config: { url: 'http://localhost:3000/mockUrl' } as any,
    status: 202,
    statusText: 'OK',
  };

  let authTemporaryAuthorizationCodesRepository: Repository<AuthTemporaryAuthorizationCode>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [AuthTemporaryAuthorizationCodeController],
      providers: [...authTemporaryAuthorizationCodesProviders],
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
          new Logger(AuthTemporaryAuthorizationCodeModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    controller = module.get<AuthTemporaryAuthorizationCodeController>(
      AuthTemporaryAuthorizationCodeController,
    );
    service = module.get<AuthTemporaryAuthorizationCodeService>(
      AuthTemporaryAuthorizationCodeService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    httpService = module.get<HttpService>(HttpService);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    authTemporaryAuthorizationCodesRepository = module.get<
      Repository<AuthTemporaryAuthorizationCode>
    >(AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY);
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await authTemporaryAuthorizationCodesRepository.delete({
      uuid: Not(IsNull()),
    });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${AuthTemporaryAuthorizationCodeController.name} create spec (phone)`, () => {
    const createParams: CreateAuthTemporaryAuthorizationCodeDto = {
      phone: '01011112222',
      locale: 'ko-KR',
    };
    it(`should return success created code (phone)`, async () => {
      jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
      jest
        .spyOn(redisService, 'putDataWithExpiredTime')
        .mockImplementation(() => Promise.resolve('OK'));
      const purpose: AUTHORIZATION_PURPOSE_ENUM =
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP;
      const result = await controller.create(purpose, createParams);
      expect(result).toBeDefined();
      expect(result.authorizationCode).toBeDefined();
      expect(result.authorizationCode.phone).toEqual(createParams.phone);
      expect(isNumber(parseInt(result.authorizationCode.code, 10))).toBe(true);
    });
    it('should throw BadRequestException When given invalid mobile phone number', async () => {
      jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
      jest
        .spyOn(redisService, 'putDataWithExpiredTime')
        .mockImplementation(() => Promise.resolve('OK'));
      const invalidParams: CreateAuthTemporaryAuthorizationCodeDto = {
        phone: '01110-5095-8857',
        locale: 'ko-KR',
      };
      const purpose: AUTHORIZATION_PURPOSE_ENUM =
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP;
      let isError = null;
      try {
        await controller.create(purpose, invalidParams);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeDefined();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `Bad request. phone(${invalidParams.phone}) must be a valid mobile phone number from ${invalidParams.locale}`,
      );
    });
    it('should throw BadRequestException When given invalid purpose', async () => {
      jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
      jest
        .spyOn(redisService, 'putDataWithExpiredTime')
        .mockImplementation(() => Promise.resolve('OK'));
      const purpose: any = 'invalid purpose params';
      let isError = null;
      try {
        await controller.create(purpose, createParams);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeDefined();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(`Bad request. ${purpose} is invalid`);
    });
  });
  describe(`${AuthTemporaryAuthorizationCodeController.name} certificate spec (phone)`, () => {
    const createParams: CreateAuthTemporaryAuthorizationCodeDto = {
      phone: '01011112222',
      locale: 'ko-KR',
    };
    let createdAuthTemporaryAuthorizationCode: {
      authorizationCode: AuthTemporaryAuthorizationCode | null;
    };
    beforeEach(async () => {
      jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
      jest
        .spyOn(redisService, 'putDataWithExpiredTime')
        .mockImplementation(() => Promise.resolve('OK'));
      createdAuthTemporaryAuthorizationCode = await controller.create(
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        createParams,
      );
      jest
        .spyOn(redisService, 'getData')
        .mockImplementation(() =>
          Promise.resolve(
            createdAuthTemporaryAuthorizationCode.authorizationCode.code,
          ),
        );
    });
    afterEach(async () => {
      await createdAuthTemporaryAuthorizationCode.authorizationCode.remove();
    });
    it('should return certificated code. success certificate', async () => {
      const params: UpdateAuthTemporaryAuthorizationCodeDto = {
        phone: '01011112222',
        code: createdAuthTemporaryAuthorizationCode.authorizationCode.code,
      };
      const certified = await controller.certificate(
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        params,
      );
      expect(certified).toBeDefined();
      expect(certified.code).toEqual(
        createdAuthTemporaryAuthorizationCode.authorizationCode.code,
      );
    });
    it('should throw NotFoundException. Not equal phone case', async () => {
      const params: UpdateAuthTemporaryAuthorizationCodeDto = {
        phone: '01033334444',
        code: createdAuthTemporaryAuthorizationCode.authorizationCode.code,
      };

      let isError = null;
      try {
        await controller.certificate(
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
          params,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeDefined();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual('Not found temporary authorization code');
    });
    it('should throw GoneException. found code but already expired', async () => {
      const current = new Date();
      jest.spyOn(service, 'generateExpiredDate').mockImplementation(() => {
        return addMinutes(current, 0);
      });
      jest
        .spyOn(redisService, 'getData')
        .mockImplementation(() =>
          Promise.resolve(
            createdAuthTemporaryAuthorizationCode.authorizationCode.code,
          ),
        );
      createdAuthTemporaryAuthorizationCode = await controller.create(
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        createParams,
      );
      const params: UpdateAuthTemporaryAuthorizationCodeDto = {
        phone: '01011112222',
        code: createdAuthTemporaryAuthorizationCode.authorizationCode.code,
      };

      let isError = null;
      try {
        await controller.certificate(
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
          params,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeDefined();
      expect(isError).toBeInstanceOf(GoneException);
      expect(isError.message).toEqual(
        `temporary authorization code expired at ${createdAuthTemporaryAuthorizationCode.authorizationCode.expired}`,
      );
    });
    it('should return BadRequestException', async () => {
      const params: UpdateAuthTemporaryAuthorizationCodeDto = {
        phone: '01011112222',
        email: 'test@co.kr',
        code: createdAuthTemporaryAuthorizationCode.authorizationCode.code,
      };

      let isError = null;
      try {
        await controller.certificate(
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
          params,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeDefined();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `Please enter only one method(email or phone) used to generate the authentication code`,
      );
    });
  });
});
