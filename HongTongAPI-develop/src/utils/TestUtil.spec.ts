import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { AuthTemporaryAuthorizationCodeController } from '../handler/auth-temporary-authorization-code/auth-temporary-authorization-code.controller';
import {
  certificateTestAuthorization,
  createTestAuthorization,
  createTestAuthorizationWithParams,
  createTestAuthorizationWithParamsAndExpired,
  createTestUser,
  dummyValidCreateAuthTemporaryAuthorizationCodeParams,
  isErrorNull,
} from './TestUtil';
import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { AuthTemporaryAuthorizationCode } from '../handler/auth-temporary-authorization-code/entities/auth-temporary-authorization-code.entity';
import { AuthTemporaryAuthorizationCodeService } from '../handler/auth-temporary-authorization-code/auth-temporary-authorization-code.service';
import { DatabaseModule } from '../database/database.module';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import {
  AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY,
  DATA_SOURCE,
  PROFILES_REPOSITORY,
  REDIS,
  USERS_REPOSITORY,
} from '../constants/ProvideConstants';
import { CreateAuthTemporaryAuthorizationCodeDto } from '../handler/auth-temporary-authorization-code/dto/create-auth-temporary-authorization-code.dto';
import { AUTHORIZATION_PURPOSE_ENUM } from '../handler/auth-temporary-authorization-code/enum/authorization-purpose.enum';
import { Redis } from 'ioredis';
import { RedisService } from '../redis/redis.service';
import { UsersController } from '../handler/users/users.controller';
import { User } from '../handler/users/entities/user.entity';
import { Profile } from '../handler/profiles/entities/profile.entity';
import { authTemporaryAuthorizationCodesProviders } from '../group-providers/auth-temporary-authorization-code.providers';
import { usersProviders } from '../group-providers/users.providers';
import { MulterService } from '../aws/multerStorageService/MulterStorageService';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../aws/aws.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { emergencySirensProviders } from '../group-providers/emergency-sirens.providers';
import { ScheduleQueueModule } from '../handler/scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../handler/payment-method/payment-method.module';
import { PaymentsModule } from '../handler/payments/payments.module';
import { SubscribePlansModule } from '../handler/subscribe-plans/subscribe-plans.module';
import { MessageGateWayModule } from '../handler/message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../handler/throttlers/remo-throttler.module';
import { GlobalHttpModule } from '../handler/http.module';
import { GlobalConfigModule } from '../handler/config.module';

describe('TestUtil spec', () => {
  let authTemporaryAuthorizationCodeController: AuthTemporaryAuthorizationCodeController;
  let dataSource: DataSource;
  let module: TestingModule;
  let httpService: HttpService;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;

  let authTemporaryAuthorizationCodeRepository: Repository<AuthTemporaryAuthorizationCode>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [AuthTemporaryAuthorizationCodeController, UsersController],
      providers: [
        AuthTemporaryAuthorizationCodeService,
        ...authTemporaryAuthorizationCodesProviders,
        ...usersProviders,
        ...emergencySirensProviders,
      ],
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
        RemoThrottlerModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        MessageGateWayModule,
        RemoLoggerModule.register(
          new Logger('AuthTemporaryAuthorizationCodeController spec'),
        ),
      ],
    }).compile();
    authTemporaryAuthorizationCodeController =
      module.get<AuthTemporaryAuthorizationCodeController>(
        AuthTemporaryAuthorizationCodeController,
      );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    httpService = module.get<HttpService>(HttpService);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);

    authTemporaryAuthorizationCodeRepository = module.get<
      Repository<AuthTemporaryAuthorizationCode>
    >(AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await authTemporaryAuthorizationCodeRepository.delete({
      uuid: Not(IsNull()),
    });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe('isErrorNull spec', () => {
    it('should throw Error', () => {
      let isError = null;
      try {
        isErrorNull(isError);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeDefined();
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(Error);
      expect(isError.message).toBe('isError not falsy. so failed test.');
    });
  });
  describe(`createTestAuthorization`, () => {
    it(`should return create auth code`, async () => {
      const result = await createTestAuthorization(
        httpService,
        redisService,
        authTemporaryAuthorizationCodeController,
      );
      expect(result.authorizationCode).toBeDefined();
      expect(result.authorizationCode.phone).toEqual(
        dummyValidCreateAuthTemporaryAuthorizationCodeParams.phone,
      );
    });
  });
  describe(`createTestAuthorizationWithParams`, () => {
    it(`should return create auth code`, async () => {
      const param: CreateAuthTemporaryAuthorizationCodeDto = {
        phone: '01033334444',
        locale: 'ko-KR',
      };
      const purpose: AUTHORIZATION_PURPOSE_ENUM =
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP;
      const result = await createTestAuthorizationWithParams(
        httpService,
        redisService,
        authTemporaryAuthorizationCodeController,
        param,
        purpose,
      );
      expect(result.authorizationCode).toBeDefined();
      expect(result.authorizationCode.phone).toEqual(param.phone);
      expect(result.authorizationCode.purpose).toEqual(purpose);
    });
  });
  describe(`createTestAuthorizationWithParamsAndExpired`, () => {
    it(`should return create auth code`, async () => {
      const param: CreateAuthTemporaryAuthorizationCodeDto = {
        phone: '01033334444',
        locale: 'ko-KR',
      };
      const result = await createTestAuthorizationWithParamsAndExpired(
        httpService,
        redisService,
        authTemporaryAuthorizationCodeController,
        param,
        authTemporaryAuthorizationCodeRepository,
        10,
      );
      expect(result.authorizationCode).toBeDefined();
      expect(result.authorizationCode.phone).toEqual(param.phone);
    });
  });
  describe(`certificateTestAuthorization`, () => {
    let code;
    beforeEach(async () => {
      code = await createTestAuthorization(
        httpService,
        redisService,
        authTemporaryAuthorizationCodeController,
      );
    });
    it(`should return success certificate`, async () => {
      const result = await certificateTestAuthorization(
        code.authorizationCode,
        authTemporaryAuthorizationCodeController,
        redisService,
      );
      expect(result.certifiedAt).not.toBeNull();
    });
  });
  describe(`createTestUser`, () => {
    it(`should return success create test user`, async () => {
      const result = (await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
      )) as User;
      expect(result.phone).toEqual('01011112222');
      expect(result.profile).toBeDefined();
    });
    it(`should return success create and sign in test user`, async () => {
      const result = (await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      )) as any;
      expect(result.user).toBeDefined();
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });
  });
});
