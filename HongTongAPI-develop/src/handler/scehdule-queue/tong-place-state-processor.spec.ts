import { addDays } from 'date-fns';
import { Test, TestingModule } from '@nestjs/testing';
import { Job, JobsOptions, Queue } from 'bullmq';
import Redis from 'ioredis';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorsController } from '../contractors/contractors.controller';
import { Contractor } from '../contractors/entities/contractor.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { User } from '../users/entities/user.entity';
import { UsersController } from '../users/users.controller';
import { AttendanceProcessor } from './attendance.processor';
import { PaymentProcessor } from './payment.processor';
import {
  generateTongPlaceStateJobOptions,
  TongPlaceStateJobItemType,
  TongPlaceStateProcessor,
} from './tong-place-state.processor';
import mongoose, { Model } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { DatabaseModule } from '../../database/database.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ExecutionContext, Logger } from '@nestjs/common';
import { ScheduleQueueModule } from './schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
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
} from '../../constants/QueueNameConstants';
import { createTestUser, delay } from '../../utils/TestUtil';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { generateTongPlaceStateJobId } from '../../utils/UUIDUtils';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { teamsProviders } from '../../group-providers/teams.providers';
import { Team } from '../teams/entities/team.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { InitializationProcessor } from './initialization.processor';
import { UserRemoveProcessor } from './user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from './fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe(`${TongPlaceStateProcessor.name} spec`, () => {
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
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
  let usersController: UsersController;
  let tongPlacesController: TongPlacesController;
  let contractorsController: ContractorsController;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;

  let teamsRepository: Repository<Team>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        UsersController,
        TongPlacesController,
        ContractorsController,
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...contractorsProviders,
        ...partnerCompaniesProviders,
        ...permissionsProviders,
        ...teamsProviders,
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
        RemoLoggerModule.register(new Logger(TongPlaceStateProcessor.name)),
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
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
    usersController = module.get<UsersController>(UsersController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    contractorsController = module.get<ContractorsController>(
      ContractorsController,
    );

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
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
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
    );
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
    );
    joinsRepository = module.get<Repository<PartnerCompanyJoinToTongPlace>>(
      PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
    );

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
    await Promise.all([
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permission profile
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`checkIsTongPlaceAllowed spec`, () => {
    it(`return true`, () => {
      const result = tongPlaceStateProcessor.checkIsTongPlaceAllowed(
        PERMISSION_STATE.ALLOWED,
      );
      expect(result).toBeTruthy();
    });
    it(`return false`, () => {
      let result = tongPlaceStateProcessor.checkIsTongPlaceAllowed(
        PERMISSION_STATE.REQUESTED,
      );
      expect(result).toBeFalsy();

      result = tongPlaceStateProcessor.checkIsTongPlaceAllowed(
        PERMISSION_STATE.DISALLOWED,
      );
      expect(result).toBeFalsy();
    });
  });
  describe(`generateTongPlaceStateJobOptions`, () => {
    let signInUser;
    let provider;
    let newTongPlace;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
      );
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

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
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      newTongPlace = await tongPlacesController.createTongPlace(
        body,
        {},
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    it(`should return job options with delay`, async () => {
      const jobId = generateTongPlaceStateJobId(
        newTongPlace,
        newTongPlace.state,
      );
      const result = generateTongPlaceStateJobOptions(
        jobId,
        newTongPlace.state,
        newTongPlace.constructionStartDate,
        newTongPlace.constructionEndDate,
        new Date(),
      );
      expect(result.delay).not.toEqual(0);
    });
  });
  describe(`add tong place state job`, () => {
    let signInUser;
    let provider;
    let newTongPlace;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
      );
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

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
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
      body.constructionStartDate = addDays(new Date(), -10);
      body.constructionEndDate = addDays(new Date(), 10);
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      newTongPlace = await tongPlacesController.createTongPlace(
        body,
        {},
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    describe(`processTongPlaceStateQueue not approved tong place`, () => {
      it(`should return REQUESTED`, async () => {
        jest
          .spyOn(tongPlaceStateProcessor, 'updateProgress')
          .mockImplementation(async () => {
            return Promise.resolve(undefined);
          });
        const jobId = generateTongPlaceStateJobId(
          newTongPlace,
          newTongPlace.state,
        );
        const jobData: TongPlaceStateJobItemType = {
          tongPlace: newTongPlace,
          jobName: `${newTongPlace.name}-${newTongPlace.uuid}`,
        };
        const jobOptions: JobsOptions = {
          jobId,
          // delay: differenceInMilliseconds(now, tongPlace.constructionEndDate),
          delay: 1000 * 60,
          removeOnComplete: {
            age: 3600 * 24 * 365 * 3, // keep up to 3 year
            count: 1000, // keep up to 1000 jobs
          },
          removeOnFail: {
            age: 3600 * 24 * 365 * 3, // keep up to 3 year
            count: 1000,
          },
        };
        const job = new Job<
          TongPlaceStateJobItemType,
          TongPlaceStateJobItemType,
          string
        >(tongPlaceStateQueue, jobData.jobName, jobData, jobOptions, jobId);
        const { tongPlace, jobName } = job.data;
        const isTongPlaceAllowed =
          tongPlaceStateProcessor.checkIsTongPlaceAllowed(tongPlace.allowState);
        const notApprovedResult = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await tongPlaceStateProcessor.processTongPlaceStateQueue(
              tongPlace,
              job,
              isTongPlaceAllowed,
              jobName,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(notApprovedResult).toBeDefined();
        expect(notApprovedResult).not.toBeNull();
        expect(notApprovedResult.message).toEqual(
          `${tongPlace.name} not allowed.`,
        );
      });
      it(`should return DISALLOWED`, async () => {
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = provider.accessToken;
        const decoded: any = verifyJWT(
          provider.accessToken,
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
        const allowStateParams = new ChangeAllowStateBodyDto();
        allowStateParams.allowState = PERMISSION_STATE.DISALLOWED;
        allowStateParams.tongPlaceUUID = newTongPlace.uuid;
        await tongPlacesController.changeTongPlaceAllowState(
          allowStateParams,
          mockContext.switchToHttp().getRequest() as any,
        );
        newTongPlace = await tongPlacesRepository.findOne({
          where: { uuid: newTongPlace.uuid },
        });

        jest
          .spyOn(tongPlaceStateProcessor, 'updateProgress')
          .mockImplementation(async () => {
            return Promise.resolve(undefined);
          });
        const jobId = generateTongPlaceStateJobId(
          newTongPlace,
          newTongPlace.state,
        );
        const jobData: TongPlaceStateJobItemType = {
          tongPlace: newTongPlace,
          jobName: `${newTongPlace.name}-${newTongPlace.uuid}`,
        };
        const jobOptions: JobsOptions = {
          jobId,
          // delay: differenceInMilliseconds(now, tongPlace.constructionEndDate),
          delay: 1000 * 60,
          removeOnComplete: {
            age: 3600 * 24 * 365 * 3, // keep up to 3 year
            count: 1000, // keep up to 1000 jobs
          },
          removeOnFail: {
            age: 3600 * 24 * 365 * 3, // keep up to 3 year
            count: 1000,
          },
        };
        const job = new Job<
          TongPlaceStateJobItemType,
          TongPlaceStateJobItemType,
          string
        >(tongPlaceStateQueue, jobData.jobName, jobData, jobOptions, jobId);
        const { tongPlace, jobName } = job.data;
        const isTongPlaceAllowed =
          tongPlaceStateProcessor.checkIsTongPlaceAllowed(tongPlace.allowState);
        const notApprovedResult = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await tongPlaceStateProcessor.processTongPlaceStateQueue(
              tongPlace,
              job,
              isTongPlaceAllowed,
              jobName,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(notApprovedResult).toBeDefined();
        expect(notApprovedResult).not.toBeNull();
        expect(notApprovedResult.message).toEqual(
          `${tongPlace.name} not allowed.`,
        );
      });
    });
    describe(`processTongPlaceStateQueue approved tong place`, () => {
      it(`should return IN_OPERATION`, async () => {
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = provider.accessToken;
        const decoded: any = verifyJWT(
          provider.accessToken,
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
        const allowStateParams = new ChangeAllowStateBodyDto();
        allowStateParams.allowState = PERMISSION_STATE.ALLOWED;
        allowStateParams.tongPlaceUUID = newTongPlace.uuid;
        await tongPlacesController.changeTongPlaceAllowState(
          allowStateParams,
          mockContext.switchToHttp().getRequest() as any,
        );
        newTongPlace = await tongPlacesRepository.findOne({
          where: { uuid: newTongPlace.uuid },
        });

        jest
          .spyOn(tongPlaceStateProcessor, 'updateProgress')
          .mockImplementation(async () => {
            return Promise.resolve(undefined);
          });
        const jobId = generateTongPlaceStateJobId(
          newTongPlace,
          newTongPlace.state,
        );
        const jobData: TongPlaceStateJobItemType = {
          tongPlace: newTongPlace,
          jobName: `${newTongPlace.name}-${newTongPlace.uuid}`,
        };
        const jobOptions: JobsOptions = {
          jobId,
          // delay: differenceInMilliseconds(now, tongPlace.constructionEndDate),
          delay: 1000 * 60,
          removeOnComplete: {
            age: 3600 * 24 * 365 * 3, // keep up to 3 year
            count: 1000, // keep up to 1000 jobs
          },
          removeOnFail: {
            age: 3600 * 24 * 365 * 3, // keep up to 3 year
            count: 1000,
          },
        };
        const job = new Job<
          TongPlaceStateJobItemType,
          TongPlaceStateJobItemType,
          string
        >(tongPlaceStateQueue, jobData.jobName, jobData, jobOptions, jobId);
        const { tongPlace, jobName } = job.data;
        const isTongPlaceAllowed =
          tongPlaceStateProcessor.checkIsTongPlaceAllowed(tongPlace.allowState);
        const approvedResult = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await tongPlaceStateProcessor.processTongPlaceStateQueue(
              tongPlace,
              job,
              isTongPlaceAllowed,
              jobName,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(approvedResult).toBeDefined();
        expect(approvedResult).not.toBeNull();
        expect(approvedResult.message).toEqual(
          `${tongPlace.name} add COMPLETED queue.`,
        );
      });
    });
  });
});
