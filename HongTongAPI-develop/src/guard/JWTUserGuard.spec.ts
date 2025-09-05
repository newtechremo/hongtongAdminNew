import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { User } from '../handler/users/entities/user.entity';
import { RemoLogger } from '../logger/RemoLogger';
import { ConfigService } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import {
  BadRequestException,
  ExecutionContext,
  HttpStatus,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import {
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../constants/ProvideConstants';
import { JWTUserGuard } from './JWTUserGuard';
import {
  createTestUser,
  createTestUserResult,
  delay,
  generateExpiredAccessToken,
  generateNotBeforeAccessToken,
  isErrorNull,
  isFulfilled,
  isRejected,
} from '../utils/TestUtil';
import { UsersController } from '../handler/users/users.controller';
import { createMock } from '@golevelup/ts-jest';
import { UsersService } from '../handler/users/users.service';
import { Profile } from '../handler/profiles/entities/profile.entity';
import { ProfilesService } from '../handler/profiles/profiles.service';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  UN_AUTHORIZED_REQUEST_DESCRIPTION,
} from '../constants/ErrorDescriptionConstants';
import { Redis } from 'ioredis';
import { redisProviders } from '../redis/redis.provider';
import { RedisService } from '../redis/redis.service';
import { MulterService } from '../aws/multerStorageService/MulterStorageService';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from '../handler/contractors/schemas/contractor.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../handler/partner-companies/schemas/partner-company.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../handler/tong-places/schemas/tongPlace.schema';
import { documentsProviders } from '../group-providers/documents.providers';
import { usersProviders } from '../group-providers/users.providers';
import { InitializationProcessor } from '../handler/scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../handler/scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../handler/scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../handler/scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../handler/scehdule-queue/tong-place-state.processor';
import { FCMProcessor } from '../handler/scehdule-queue/fcm.processor';
import { Queue } from 'bullmq';
import { app } from 'firebase-admin';
import {
  ATTENDANCE_PROCESSOR,
  BULL_ATTENDANCE_QUEUE,
  BULL_FCM_QUEUE,
  BULL_INITIALIZATION_QUEUE,
  BULL_QUEUE,
  BULL_TONG_PLACE_STATE_QUEUE,
  BULL_USER_REMOVE_QUEUE,
  FCM_PROCESSOR,
  INITIALIZATION_PROCESSOR,
  PAYMENT_PROCESSOR,
  TONG_PLACE_STATE_PROCESSOR,
  USER_REMOVE_PROCESSOR,
} from '../constants/QueueNameConstants';
import { ScheduleQueueModule } from '../handler/scehdule-queue/schedule-queue.module';
import { ApprovalItem } from '../handler/approval-items/entities/approval-item.entity';
import { ApprovalLine } from '../handler/approval-lines/entities/approval-line.entity';
import { Team } from '../handler/teams/entities/team.entity';
import { TongPlacePermission } from '../handler/tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../handler/tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { ContractorPermission } from '../handler/contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../handler/contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermission } from '../handler/partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../handler/partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlace } from '../handler/tong-places/entities/tong-place.entity';
import { Contractor } from '../handler/contractors/entities/contractor.entity';
import { PartnerCompany } from '../handler/partner-companies/entities/partner-company.entity';
import { AwsModule } from '../aws/aws.module';
import { RemoThrottlerModule } from '../handler/throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../handler/message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../handler/http.module';
import { GlobalConfigModule } from '../handler/config.module';
import App = app.App;

describe('JWTUserGuard spec', () => {
  let dataSource: DataSource;
  let module: TestingModule;
  let usersController: UsersController;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let approvalItemsRepository: Repository<ApprovalItem>;
  let approvalLinesRepository: Repository<ApprovalLine>;
  let teamsRepository: Repository<Team>;

  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;

  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;

  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let logger: RemoLogger;
  let redis: Redis;
  let fcmApp: App;
  let initializationProcessor: InitializationProcessor;
  let userRemoveProcessor: UserRemoveProcessor;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let fcmProcessor: FCMProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
  let fcmQueue: Queue;
  let redisService: RedisService;
  let multerService: MulterService;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        UsersService,
        ProfilesService,
        ...redisProviders,
        ...usersProviders,
        ...documentsProviders,
        RedisService,
        ConfigService,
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
        ThrottlerModule.forRoot([{ name: 'second', ttl: 60 * 60, limit: 3 }]),
        GlobalHttpModule,
        AwsModule,
        RemoLoggerModule.register(new Logger('JWTUserGuard spec')),
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    usersController = module.get<UsersController>(UsersController);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    fcmApp = module.get<App>(FCM);
    paymentProcessor = module.get<PaymentProcessor>(PAYMENT_PROCESSOR);
    attendanceProcessor = module.get<AttendanceProcessor>(ATTENDANCE_PROCESSOR);
    tongPlaceStateProcessor = module.get<TongPlaceStateProcessor>(
      TONG_PLACE_STATE_PROCESSOR,
    );
    initializationProcessor = module.get<InitializationProcessor>(
      INITIALIZATION_PROCESSOR,
    );
    userRemoveProcessor = module.get<UserRemoveProcessor>(
      USER_REMOVE_PROCESSOR,
    );
    fcmProcessor = module.get<FCMProcessor>(FCM_PROCESSOR);
    initializationQueue = module.get(BULL_INITIALIZATION_QUEUE);
    userRemoveQueue = module.get(BULL_USER_REMOVE_QUEUE);
    paymentQueue = module.get<Queue>(BULL_QUEUE);
    attendanceQueue = module.get<Queue>(BULL_ATTENDANCE_QUEUE);
    tongPlaceStateQueue = module.get<Queue>(BULL_TONG_PLACE_STATE_QUEUE);
    fcmQueue = module.get<Queue>(BULL_FCM_QUEUE);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    approvalItemsRepository = module.get<Repository<ApprovalItem>>(
      APPROVAL_ITEMS_REPOSITORY,
    );
    approvalLinesRepository = module.get<Repository<ApprovalLine>>(
      APPROVAL_LINES_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);

    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);

    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);

    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);

    contractorModel = module.get<Model<ContractorDocument>>(
      ContractorSchema.getModelInjectName(),
    );
    partnerCompanyModel = module.get<Model<PartnerCompanyDocument>>(
      PartnerCompanySchema.getModelInjectName(),
    );
    tongPlaceModel = module.get<Model<TongPlaceDocument>>(
      TongPlaceSchema.getModelInjectName(),
    );
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await fcmApp.delete();
    await Promise.all([
      paymentQueue.close(),
      attendanceQueue.close(),
      tongPlaceStateQueue.close(),
      userRemoveQueue.close(),
      initializationQueue.close(),
      fcmQueue.close(),
    ]);
    await delay(300);
    await Promise.all([
      paymentProcessor.worker.close(),
      attendanceProcessor.worker.close(),
      tongPlaceStateProcessor.worker.close(),
      userRemoveProcessor.worker.close(),
      initializationProcessor.worker.close(),
      fcmProcessor.worker.close(),
    ]);
    await approvalItemsRepository.delete({ uuid: Not(IsNull()) });
    await approvalLinesRepository.delete({ uuid: Not(IsNull()) });
    // permission, permission profile
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await Promise.all([
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe('JWTAuthGuard spec', () => {
    let jwtAuthGuard: JWTUserGuard;
    let signInResult: createTestUserResult;

    beforeEach(async () => {
      jwtAuthGuard = new JWTUserGuard(usersRepository, logger);
      signInResult = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
    });

    it('should return true', async () => {
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: `Bearer ${signInResult.accessToken}`,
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
            authorization: `Bearer ${signInResult.accessToken + 'ddd'}`,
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
      RejectedList.forEach((reject: PromiseRejectedResult) => {
        expect(reject.status).toBe('rejected');
        expect(reject.reason).toBeInstanceOf(BadRequestException);
      });
    });
    it('should throw UnauthorizedException(cause TokenExpired)', async () => {
      const authorization = `Bearer ${signInResult.accessToken}`;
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
    it('should throw BadRequestException(cause Token NotBefore, etc)', async () => {
      const authorization = `Bearer ${signInResult.accessToken}`;
      const nbfAccessToken = generateNotBeforeAccessToken(authorization);
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: `Bearer ${nbfAccessToken}`,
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
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toBe(
        `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
      );
      expect(isError.status).toBe(HttpStatus.BAD_REQUEST);
    });
    it('should throw InternalServerException(DB Error)', async () => {
      jest
        .spyOn(jwtAuthGuard, 'findOneForTokenVerify')
        .mockImplementation(() => {
          const error: any = new Error();
          error.name = 'MYSQL UnKnown error';
          error.errno = 1;
          throw error;
        });
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: `Bearer ${signInResult.accessToken}`,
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
      expect(isError).toBeInstanceOf(InternalServerErrorException);
      expect(isError.status).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
      expect(isError.message).toBe(`${INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE}`);
    });
    it('should throw BadRequestException(removed account accessToken)', async () => {
      await usersRepository.delete({
        uuid: signInResult.user.uuid,
      });
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: `Bearer ${signInResult.accessToken}`,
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
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toBe(
        `${BAD_REQUEST_RESPONSE_MESSAGE} Invalid authorization`,
      );
      expect(isError.status).toBe(HttpStatus.BAD_REQUEST);
    });
  });
});
