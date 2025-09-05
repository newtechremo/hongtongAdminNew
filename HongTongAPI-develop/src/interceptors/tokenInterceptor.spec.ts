import {
  PROFILES_REPOSITORY,
  USERS_REPOSITORY,
} from './../constants/ProvideConstants';
import { CallHandler, ExecutionContext, Logger } from '@nestjs/common';
import { HttpServer } from '@nestjs/common/interfaces/http/http-server.interface';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import Redis from 'ioredis';
import mongoose from 'mongoose';
import { join } from 'path';
import * as process from 'process';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../aws/multerStorageService/MulterStorageService';
import { DATA_SOURCE, REDIS } from '../constants/ProvideConstants';
import { DatabaseModule } from '../database/database.module';
import { profilesProviders } from '../group-providers/profiles.providers';
import { usersProviders } from '../group-providers/users.providers';
import { Profile } from '../handler/profiles/entities/profile.entity';
import { User } from '../handler/users/entities/user.entity';
import { UsersController } from '../handler/users/users.controller';
import { RemoLogger } from '../logger/RemoLogger';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { RedisService } from '../redis/redis.service';
import { createTestUser } from '../utils/TestUtil';
import { TokenInterceptor } from './tokenInterceptor';
import { AuthorizationHeaderDTO } from '../base/refresh-token.dto';
import { decodeJWT, verifyJWT } from '../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { UsersService } from '../handler/users/users.service';
import { of } from 'rxjs';
import { AwsModule } from '../aws/aws.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../handler/http.module';
import { GlobalConfigModule } from '../handler/config.module';

describe(`${TokenInterceptor.name} spec`, () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let httpServer: HttpServer;
  let app: NestExpressApplication;
  let tokenInterceptor: TokenInterceptor;

  let usersController: UsersController;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersService: UsersService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [...usersProviders, ...profilesProviders],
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
        AwsModule,
        RemoLoggerModule.register(new Logger(`${TokenInterceptor.name} spec`)),
      ],
    }).compile();

    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    app = module.createNestApplication<NestExpressApplication>();
    app.useGlobalInterceptors(tokenInterceptor);
    httpServer = app.getHttpAdapter();
    usersController = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);
    redisService = module.get<RedisService>(RedisService);
    redis = module.get<Redis>(REDIS);
    multerService = module.get<MulterService>(MulterService);
    tokenInterceptor = new TokenInterceptor(usersService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
    await app.close();
  });

  describe(`should return token with result`, () => {
    let signInUser;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
    });
    it(`success`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });

      const callHandler: CallHandler = {
        handle: () => of({ result: 'result' }),
      };
      const result = await (
        await tokenInterceptor.intercept(mockContext, callHandler)
      ).toPromise();
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();

      const afterInterceptorAccessToken = await decodeJWT(result.accessToken);
      expect(
        (afterInterceptorAccessToken as any).user.password,
      ).not.toBeDefined();
      expect((afterInterceptorAccessToken as any).user.uuid).toEqual(
        signInUser.user.uuid,
      );
      expect((afterInterceptorAccessToken as any).user.profile).toBeDefined();
    });
    it(`throw error`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });

      const callHandler: CallHandler = {
        handle: () => {
          throw new Error('MockError');
        },
      };
      let isError = null;
      try {
        await (
          await tokenInterceptor.intercept(mockContext, callHandler)
        ).toPromise();
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
    });
  });
});
