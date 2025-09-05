import {
  BadRequestException,
  ExecutionContext,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import { app } from 'firebase-admin';
import Redis from 'ioredis';
import mongoose, { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import {
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  CREATE_TONG_PLACES_TRANSACTION_REPOSITORY,
  DATA_SOURCE,
  FCM,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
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
import { DatabaseModule } from '../../database/database.module';
import { createTongPlacesTransactionProviders } from '../../group-providers/create-tong-places-transaction.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { createTestUser } from '../../utils/TestUtil';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorsService } from '../contractors/contractors.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { Profile } from '../profiles/entities/profile.entity';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { User } from '../users/entities/user.entity';
import { UsersController } from '../users/users.controller';
import {
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
} from './../../constants/ProvideConstants';
import { CreateTongPlacesTransactionController } from './create-tong-places-transaction.controller';
import { CreateTongPlacesTransactionModule } from './create-tong-places-transaction.module';
import { CreateTongPlacesTransactionEntity } from './entities/create-tong-places-transaction.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateCreateTongPlaceTransactionDto } from './dto/create-create-tong-place-transaction.dto';
import { CreateTongPlacesTransactionService } from './create-tong-places-transaction.service';
import { SearchCreateTongPlaceTransactionQueryDto } from './dto/search-create-tong-place-transaction.dto';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { ChangeTongPlaceTransactionAllowStateBodyDto } from './dto/update-create-tong-place-transaction.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { sortingStateNumber } from './utils/sortingStateNumber';
import { Team } from '../teams/entities/team.entity';
import { teamsProviders } from '../../group-providers/teams.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { CreateContractorPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { CreateContractorPermissionDto } from '../permissions/dto/create-permission.dto';
import { PermissionsService } from '../permissions/permissions.service';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { FindCreateTongPlaceTransactionDto } from './dto/find-create-tong-place-transaction.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('CreateTongPlacesTransactionController', () => {
  let controller: CreateTongPlacesTransactionController;
  let module: TestingModule;
  let dataSource: DataSource;
  let fcmApp: App;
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
  let service: CreateTongPlacesTransactionService;
  let contractorsService: ContractorsService;
  let permissionsService: PermissionsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let teamsRepository: Repository<Team>;
  let createTongPlacesTransactionsRepository: Repository<CreateTongPlacesTransactionEntity>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        CreateTongPlacesTransactionController,
        UsersController,
        TongPlacesController,
      ],
      providers: [
        ...createTongPlacesTransactionProviders,
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...teamsProviders,
        ...permissionsProviders,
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
        RemoLoggerModule.register(
          new Logger(CreateTongPlacesTransactionModule.name),
        ),
        GlobalHttpModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    controller = module.get<CreateTongPlacesTransactionController>(
      CreateTongPlacesTransactionController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    fcmApp = module.get<App>(FCM);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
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
    service = module.get<CreateTongPlacesTransactionService>(
      CreateTongPlacesTransactionService,
    );
    contractorsService = module.get<ContractorsService>(ContractorsService);
    permissionsService = module.get<PermissionsService>(PermissionsService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    createTongPlacesTransactionsRepository = module.get<
      Repository<CreateTongPlacesTransactionEntity>
    >(CREATE_TONG_PLACES_TRANSACTION_REPOSITORY);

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

    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await createTongPlacesTransactionsRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${CreateTongPlacesTransactionController.name} searchBackOfficeCreateTongPlaceTransactions spec`, () => {
    const dataSize = 10;
    let user;
    let user2;
    let contractor;
    let contractor2;
    let createTongPlacesTransaction;
    let createTongPlacesTransaction2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01099998888',
      );
      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const contractorBody2 = new CreateContractorBodyDto();
      contractorBody2.name = '(주)리모2';
      contractorBody2.businessRegisterNumber = '123-56-78945';
      const contractorParams2 = new CreateContractorDto();
      contractorParams2.body = contractorBody2;
      contractorParams2.ownerUUID = user2.uuid;
      contractor2 = await contractorsService.createContractor(
        contractorParams2,
      );

      createTongPlacesTransaction = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서23 마포 상암${v}`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
          body.contractorName = '(주)리모';
          body.contractorBusinessRegisterNumber = '123-56-78944';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateCreateTongPlaceTransactionDto();
          params.contractorUUID = contractor.uuid;
          params.requesterUUID = user.uuid;
          params.createParams = body;
          return service.createTongPlaceTransaction(params);
        }),
      );
      createTongPlacesTransaction2 = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서23 마포 상암${v}`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
          body.contractorName = '(주)리모2';
          body.contractorBusinessRegisterNumber = '123-56-78945';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateCreateTongPlaceTransactionDto();
          params.contractorUUID = contractor2.uuid;
          params.requesterUUID = user2.uuid;
          params.createParams = body;
          return service.createTongPlaceTransaction(params);
        }),
      );
    });
    it(`should return success search create tong place transaction`, async () => {
      const query = new SearchCreateTongPlaceTransactionQueryDto();
      query.page = 1;
      query.count = 50;
      query.isAdmin = true;
      let result = await controller.searchBackOfficeCreateTongPlaceTransactions(
        query,
      );
      expect(result.count).toEqual(dataSize * 2);

      query.contractorUUID = contractor.uuid;
      result = await controller.searchBackOfficeCreateTongPlaceTransactions(
        query,
      );
      expect(result.count).toEqual(dataSize);

      // query.keyword = '강서23 마포 상암4';
      // result = await controller.searchBackOfficeCreateTongPlaceTransactions(
      //   query,
      // );
      // expect(result.count).toEqual(1);
    });
    it(`throw ForbiddenException when not admin`, async () => {
      const query = new SearchCreateTongPlaceTransactionQueryDto();
      query.page = 1;
      query.count = 50;

      let isError = null;
      try {
        await controller.searchBackOfficeCreateTongPlaceTransactions(query);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.message).toEqual(FORBIDDEN_RESPONSE_MESSAGE);
    });
  });
  describe(`${CreateTongPlacesTransactionController.name} searchContractorCreateTongPlaceTransactions spec`, () => {
    const dataSize = 10;
    let user;
    let user2;
    let contractor;
    let contractor2;
    let createTongPlacesTransaction;
    let createTongPlacesTransaction2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01099998888',
      );
      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const contractorBody2 = new CreateContractorBodyDto();
      contractorBody2.name = '(주)리모2';
      contractorBody2.businessRegisterNumber = '123-56-78945';
      const contractorParams2 = new CreateContractorDto();
      contractorParams2.body = contractorBody2;
      contractorParams2.ownerUUID = user2.uuid;
      contractor2 = await contractorsService.createContractor(
        contractorParams2,
      );

      createTongPlacesTransaction = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서23 마포 상암${v}`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
          body.contractorName = '(주)리모';
          body.contractorBusinessRegisterNumber = '123-56-78944';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateCreateTongPlaceTransactionDto();
          params.contractorUUID = contractor.uuid;
          params.requesterUUID = user.uuid;
          params.createParams = body;
          return service.createTongPlaceTransaction(params);
        }),
      );
      createTongPlacesTransaction2 = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서23 마포 상암${v}`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
          body.contractorName = '(주)리모2';
          body.contractorBusinessRegisterNumber = '123-56-78945';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateCreateTongPlaceTransactionDto();
          params.contractorUUID = contractor2.uuid;
          params.requesterUUID = user2.uuid;
          params.createParams = body;
          return service.createTongPlaceTransaction(params);
        }),
      );
    });
    it(`should return success search create tong place transaction`, async () => {
      const query = new SearchCreateTongPlaceTransactionQueryDto();
      query.page = 1;
      query.count = 50;
      query.contractorUUID = contractor.uuid;
      const result =
        await controller.searchContractorCreateTongPlaceTransactions(query);
      expect(result.count).toEqual(dataSize);

      // query.keyword = '강서23 마포 상암4';
      // result = await controller.searchContractorCreateTongPlaceTransactions(
      //   query,
      // );
      // expect(result.count).toEqual(1);
    });
    it(`throw BadRequestException when not contractorUUID`, async () => {
      const query = new SearchCreateTongPlaceTransactionQueryDto();
      query.page = 1;
      query.count = 50;

      let isError = null;
      try {
        await controller.searchContractorCreateTongPlaceTransactions(query);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID is required.`,
      );
    });
  });
  describe(`${CreateTongPlacesTransactionController.name} changeBackOfficeTongPlaceAllowState spec`, () => {
    let signInUser;
    let reviewer;
    let contractor;
    let createTongPlaceTransaction;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      reviewer = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01099998888',
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest
        .spyOn(tongPlaceStateProcessor, 'processTongPlaceStateQueue')
        .mockImplementation(() => {
          return Promise.resolve({
            message: 'tongPlaceStateProcessor success mocking.',
          });
        });
      jest.spyOn(multerService, 'copyPrivateFile').mockImplementation(() => {
        return Promise.resolve('copy file');
      });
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
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const files = {
        placeImg: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        businessRegisterNumberImg: [
          {
            fieldname: 'businessRegisterNumberImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      const result = await tongPlacesController.createTongPlacesTransaction(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      contractor = result.existOrCreatedContractor;
      createTongPlaceTransaction = result.createTongPlacesTransaction;
    });
    it(`should return allowed contractor and tongPlace`, async () => {
      const params = new ChangeTongPlaceTransactionAllowStateBodyDto();
      params.contractorUUID = contractor.uuid;
      params.tongPlaceTransactionUUID = createTongPlaceTransaction.uuid;
      params.allowState = PERMISSION_STATE.ALLOWED;

      const headers = new AuthorizationHeaderDTO();
      headers.authorization = reviewer.accessToken;
      const decoded: any = verifyJWT(
        reviewer.accessToken,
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

      const result = await controller.changeBackOfficeTongPlaceAllowState(
        params,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.contractor).toBeInstanceOf(Contractor);
      expect(result.contractor.allowState).toEqual(params.allowState);
      expect(result.tongPlace).toBeInstanceOf(TongPlace);
      expect(result.tongPlace.allowState).toEqual(params.allowState);
      expect(result.tongPlace.allowStateSorting).toEqual(
        sortingStateNumber(params.allowState),
      );

      const [
        existContractor,
        contractorPermission,
        contractorPermissionProfile,
        tongPlace,
        tongPlacePermission,
        tongPlacePermissionProfile,
        existCreateTongPlaceTransaction,
      ] = await Promise.all([
        contractorsRepository.find(),
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
        createTongPlacesTransactionsRepository.find(),
      ]);
      expect(existContractor[0].allowState).toEqual(PERMISSION_STATE.ALLOWED);
      expect(contractorPermission).toHaveLength(1);
      contractorPermission.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
      });
      contractorPermissionProfile.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
      });
      expect(tongPlace[0].allowState).toEqual(params.allowState);
      expect(tongPlace[0].allowStateSorting).toEqual(
        sortingStateNumber(params.allowState),
      );
      expect(tongPlacePermission).toHaveLength(1);
      tongPlacePermission.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
      });
      tongPlacePermissionProfile.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
      });
      expect(existCreateTongPlaceTransaction[0].allowState).toEqual(
        params.allowState,
      );
      expect(existCreateTongPlaceTransaction[0].allowStateSorting).toEqual(
        sortingStateNumber(params.allowState),
      );
      expect(existCreateTongPlaceTransaction[0].allowedAt).toBeDefined();
      expect(existCreateTongPlaceTransaction[0].deniedAt).toBeNull();
    });
    it(`should return disallowed contractor and tongPlace`, async () => {
      const params = new ChangeTongPlaceTransactionAllowStateBodyDto();
      params.contractorUUID = contractor.uuid;
      params.tongPlaceTransactionUUID = createTongPlaceTransaction.uuid;
      params.allowState = PERMISSION_STATE.DISALLOWED;

      const headers = new AuthorizationHeaderDTO();
      headers.authorization = reviewer.accessToken;
      const decoded: any = verifyJWT(
        reviewer.accessToken,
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

      const result = await controller.changeBackOfficeTongPlaceAllowState(
        params,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.contractor).toBeInstanceOf(Contractor);
      expect(result.contractor.allowState).toEqual(params.allowState);
      expect(result.tongPlace).toBeNull();

      const [
        existContractor,
        contractorPermission,
        contractorPermissionProfile,
        tongPlace,
        tongPlacePermission,
        tongPlacePermissionProfile,
        existCreateTongPlaceTransaction,
      ] = await Promise.all([
        contractorsRepository.find(),
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
        createTongPlacesTransactionsRepository.find(),
      ]);
      expect(existContractor[0].allowState).toEqual(params.allowState);
      expect(contractorPermission).toHaveLength(1);
      contractorPermission.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
      });
      contractorPermissionProfile.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
      });
      expect(tongPlace).toHaveLength(0);
      expect(tongPlacePermission).toHaveLength(0);
      expect(tongPlacePermissionProfile).toHaveLength(0);
      expect(existCreateTongPlaceTransaction[0].allowState).toEqual(
        params.allowState,
      );
      expect(existCreateTongPlaceTransaction[0].allowStateSorting).toEqual(
        sortingStateNumber(params.allowState),
      );
      expect(existCreateTongPlaceTransaction[0].allowedAt).toBeNull();
      expect(existCreateTongPlaceTransaction[0].deniedAt).toBeDefined();
    });
  });
  describe(`${CreateTongPlacesTransactionController.name} changeExistingContractorTongPlaceAllowState spec`, () => {
    let signInUser; // contractor OWNER
    let reviewer;
    let co_owner;
    let contractor;
    let createTongPlaceTransaction;
    let firstTongPlace;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      reviewer = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01099998888',
      );
      co_owner = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01055558888',
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest
        .spyOn(tongPlaceStateProcessor, 'processTongPlaceStateQueue')
        .mockImplementation(() => {
          return Promise.resolve({
            message: 'tongPlaceStateProcessor success mocking.',
          });
        });
      jest.spyOn(multerService, 'copyPrivateFile').mockImplementation(() => {
        return Promise.resolve('copy file');
      });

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
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const files = {
        placeImg: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        businessRegisterNumberImg: [
          {
            fieldname: 'businessRegisterNumberImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      const result = await tongPlacesController.createTongPlacesTransaction(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      contractor = result.existOrCreatedContractor;
      createTongPlaceTransaction = result.createTongPlacesTransaction;

      const params = new ChangeTongPlaceTransactionAllowStateBodyDto();
      params.contractorUUID = contractor.uuid;
      params.tongPlaceTransactionUUID = createTongPlaceTransaction.uuid;
      params.allowState = PERMISSION_STATE.ALLOWED;
      const allowedResult =
        await controller.changeBackOfficeTongPlaceAllowState(
          params,
          mockContext.switchToHttp().getRequest() as any,
        );
      contractor = allowedResult.contractor;
      firstTongPlace = allowedResult.tongPlace;
    });
    // contractor OWNER가 현장을 만들고 승인한 경우
    it(`contractor owner create tong place`, async () => {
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
      body.name = '강서23 마포 상암2';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구2';
      body.addressDetail = '테헤란로77길2';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const files = {
        placeImg: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        businessRegisterNumberImg: [
          {
            fieldname: 'businessRegisterNumberImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      const transactionResult =
        await tongPlacesController.createTongPlacesTransaction(
          body,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );

      const params = new ChangeTongPlaceTransactionAllowStateBodyDto();
      params.allowState = PERMISSION_STATE.ALLOWED;
      params.contractorUUID = transactionResult.existOrCreatedContractor.uuid;
      params.tongPlaceTransactionUUID =
        transactionResult.createTongPlacesTransaction.uuid;
      const result =
        await controller.changeExistingContractorTongPlaceAllowState(
          params,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result.contractor.allowState).toEqual(params.allowState);
      expect(result.tongPlace.allowState).toEqual(params.allowState);
      expect(result.tongPlace.allowStateSorting).toEqual(
        sortingStateNumber(params.allowState),
      );

      const [
        existContractor,
        contractorPermission,
        contractorPermissionProfile,
        tongPlace,
        tongPlacePermission,
        tongPlacePermissionProfile,
        existCreateTongPlaceTransaction,
      ] = await Promise.all([
        contractorsRepository.find(),
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
        createTongPlacesTransactionsRepository.find(),
      ]);
      expect(existContractor).toHaveLength(1);
      expect(contractorPermission).toHaveLength(1);
      expect(contractorPermissionProfile).toHaveLength(1);
      contractorPermission.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
      });
      contractorPermissionProfile.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
      });
      expect(tongPlace).toHaveLength(2);
      expect(tongPlacePermission).toHaveLength(2);
      expect(tongPlacePermissionProfile).toHaveLength(2);
      tongPlace.forEach((item) => {
        expect(item.allowState).toEqual(params.allowState);
        expect(item.allowStateSorting).toEqual(
          sortingStateNumber(params.allowState),
        );
      });
      tongPlacePermission.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
        expect(item.role).toEqual(USER_TYPE.OWNER);
      });
      tongPlacePermissionProfile.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
      });
      expect(existCreateTongPlaceTransaction).toHaveLength(2);
      existCreateTongPlaceTransaction.forEach((item) => {
        expect(item.allowState).toEqual(params.allowState);
        expect(item.allowStateSorting).toEqual(
          sortingStateNumber(params.allowState),
        );
      });
    });
    // contractor OWNER가 아닌 사람이 현장을 만들고 contractor OWNER가 승인한 경우
    it(`other user create tong place and contractor owner approve`, async () => {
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

      const headers_coOwner = new AuthorizationHeaderDTO();
      headers_coOwner.authorization = co_owner.accessToken;
      const decoded_coOwner: any = verifyJWT(
        co_owner.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken_coOwner: TAuthGuardDataTypes = {};
      decodedToken_coOwner.user = decoded_coOwner;
      const mockContext_coOwner = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: headers_coOwner,
              decodedToken: decodedToken_coOwner,
            };
          },
        }),
      });

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암2';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구2';
      body.addressDetail = '테헤란로77길2';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const files = {
        placeImg: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        businessRegisterNumberImg: [
          {
            fieldname: 'businessRegisterNumberImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      const transactionResult =
        await tongPlacesController.createTongPlacesTransaction(
          body,
          files,
          mockContext_coOwner.switchToHttp().getRequest() as any,
        );

      const params = new ChangeTongPlaceTransactionAllowStateBodyDto();
      params.allowState = PERMISSION_STATE.ALLOWED;
      params.contractorUUID = transactionResult.existOrCreatedContractor.uuid;
      params.tongPlaceTransactionUUID =
        transactionResult.createTongPlacesTransaction.uuid;
      const result =
        await controller.changeExistingContractorTongPlaceAllowState(
          params,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result.contractor.allowState).toEqual(params.allowState);
      expect(result.tongPlace.allowState).toEqual(params.allowState);
      expect(result.tongPlace.allowStateSorting).toEqual(
        sortingStateNumber(params.allowState),
      );

      const [
        existContractor,
        contractorPermission,
        contractorPermissionProfile,
        tongPlace,
        tongPlacePermission,
        tongPlacePermissionProfile,
        existCreateTongPlaceTransaction,
      ] = await Promise.all([
        contractorsRepository.find(),
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
        createTongPlacesTransactionsRepository.find(),
      ]);
      expect(existContractor).toHaveLength(1);
      expect(contractorPermission).toHaveLength(2);
      expect(contractorPermissionProfile).toHaveLength(2);
      contractorPermission.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
        if (item.user === signInUser.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (item.user === co_owner.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        }
      });
      contractorPermissionProfile.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
      });
      expect(tongPlace).toHaveLength(2);
      expect(tongPlacePermission).toHaveLength(3);
      expect(tongPlacePermissionProfile).toHaveLength(3);
      tongPlace.forEach((item) => {
        expect(item.allowState).toEqual(params.allowState);
        expect(item.allowStateSorting).toEqual(
          sortingStateNumber(params.allowState),
        );
      });
      tongPlacePermission.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
        if (
          item.user === signInUser.user.uuid &&
          tongPlace === firstTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === signInUser.user.uuid &&
          item.tongPlace === result.tongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === co_owner.user.uuid &&
          item.tongPlace === result.tongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        }
      });
      tongPlacePermissionProfile.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
      });
      expect(existCreateTongPlaceTransaction).toHaveLength(2);
      existCreateTongPlaceTransaction.forEach((item) => {
        expect(item.allowState).toEqual(params.allowState);
        expect(item.allowStateSorting).toEqual(
          sortingStateNumber(params.allowState),
        );
      });
    });
    // contractor OWNER가 아닌 사람이 현장을 만들고 contractor 관리자가 승인한 경우
    it(`other user create tong place and contractor administrator approve`, async () => {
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

      const headers_coOwner = new AuthorizationHeaderDTO();
      headers_coOwner.authorization = co_owner.accessToken;
      const decoded_coOwner: any = verifyJWT(
        co_owner.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken_coOwner: TAuthGuardDataTypes = {};
      decodedToken_coOwner.user = decoded_coOwner;
      const mockContext_coOwner = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: headers_coOwner,
              decodedToken: decodedToken_coOwner,
            };
          },
        }),
      });

      const headers_reviewer = new AuthorizationHeaderDTO();
      headers_reviewer.authorization = reviewer.accessToken;
      const decoded_reviewer: any = verifyJWT(
        reviewer.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken_reviewer: TAuthGuardDataTypes = {};
      decodedToken_reviewer.user = decoded_reviewer;
      const mockContext_reviewer = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: headers_reviewer,
              decodedToken: decodedToken_reviewer,
            };
          },
        }),
      });

      await permissionsService.contractorPermissionAndPermissionProfile(
        new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: reviewer.user.uuid,
          providerUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        }),
        new CreateContractorPermissionProfileDto({
          userUUID: reviewer.user.uuid,
          contractorUUID: contractor.uuid,
          state: PERMISSION_STATE.ALLOWED,
          affiliation: contractor.name,
        }),
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암2';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구2';
      body.addressDetail = '테헤란로77길2';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const files = {
        placeImg: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        businessRegisterNumberImg: [
          {
            fieldname: 'businessRegisterNumberImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      const transactionResult =
        await tongPlacesController.createTongPlacesTransaction(
          body,
          files,
          mockContext_coOwner.switchToHttp().getRequest() as any,
        );

      const params = new ChangeTongPlaceTransactionAllowStateBodyDto();
      params.allowState = PERMISSION_STATE.ALLOWED;
      params.contractorUUID = transactionResult.existOrCreatedContractor.uuid;
      params.tongPlaceTransactionUUID =
        transactionResult.createTongPlacesTransaction.uuid;
      const result =
        await controller.changeExistingContractorTongPlaceAllowState(
          params,
          mockContext_reviewer.switchToHttp().getRequest() as any,
        );
      expect(result.contractor.allowState).toEqual(params.allowState);
      expect(result.tongPlace.allowState).toEqual(params.allowState);
      expect(result.tongPlace.allowStateSorting).toEqual(
        sortingStateNumber(params.allowState),
      );

      const [
        existContractor,
        contractorPermission,
        contractorPermissionProfile,
        tongPlace,
        tongPlacePermission,
        tongPlacePermissionProfile,
        existCreateTongPlaceTransaction,
      ] = await Promise.all([
        contractorsRepository.find(),
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
        createTongPlacesTransactionsRepository.find(),
      ]);
      expect(existContractor).toHaveLength(1);
      expect(contractorPermission).toHaveLength(3);
      expect(contractorPermissionProfile).toHaveLength(3);
      contractorPermission.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
        if (item.user === signInUser.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (item.user === co_owner.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (item.user === reviewer.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.MANAGER);
        }
      });
      contractorPermissionProfile.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
      });
      expect(tongPlace).toHaveLength(2);
      expect(tongPlacePermission).toHaveLength(4);
      expect(tongPlacePermissionProfile).toHaveLength(4);
      tongPlace.forEach((item) => {
        expect(item.allowState).toEqual(params.allowState);
        expect(item.allowStateSorting).toEqual(
          sortingStateNumber(params.allowState),
        );
      });
      tongPlacePermission.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
        if (
          item.user === signInUser.user.uuid &&
          tongPlace === firstTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === signInUser.user.uuid &&
          item.tongPlace === result.tongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === co_owner.user.uuid &&
          item.tongPlace === result.tongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === reviewer.user.uuid &&
          item.tongPlace === result.tongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        }
      });
      tongPlacePermissionProfile.forEach((item) => {
        expect(item.state).toEqual(params.allowState);
      });
      expect(existCreateTongPlaceTransaction).toHaveLength(2);
      existCreateTongPlaceTransaction.forEach((item) => {
        expect(item.allowState).toEqual(params.allowState);
        expect(item.allowStateSorting).toEqual(
          sortingStateNumber(params.allowState),
        );
      });
    });
    // 현장 승인을 거절한 경우
    it(`other user create tong place and contractor administrator disallowed`, async () => {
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

      const headers_coOwner = new AuthorizationHeaderDTO();
      headers_coOwner.authorization = co_owner.accessToken;
      const decoded_coOwner: any = verifyJWT(
        co_owner.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken_coOwner: TAuthGuardDataTypes = {};
      decodedToken_coOwner.user = decoded_coOwner;
      const mockContext_coOwner = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: headers_coOwner,
              decodedToken: decodedToken_coOwner,
            };
          },
        }),
      });

      const headers_reviewer = new AuthorizationHeaderDTO();
      headers_reviewer.authorization = reviewer.accessToken;
      const decoded_reviewer: any = verifyJWT(
        reviewer.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken_reviewer: TAuthGuardDataTypes = {};
      decodedToken_reviewer.user = decoded_reviewer;
      const mockContext_reviewer = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: headers_reviewer,
              decodedToken: decodedToken_reviewer,
            };
          },
        }),
      });

      await permissionsService.contractorPermissionAndPermissionProfile(
        new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: reviewer.user.uuid,
          providerUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        }),
        new CreateContractorPermissionProfileDto({
          userUUID: reviewer.user.uuid,
          contractorUUID: contractor.uuid,
          state: PERMISSION_STATE.ALLOWED,
          affiliation: contractor.name,
        }),
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암2';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구2';
      body.addressDetail = '테헤란로77길2';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const files = {
        placeImg: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        businessRegisterNumberImg: [
          {
            fieldname: 'businessRegisterNumberImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      const transactionResult =
        await tongPlacesController.createTongPlacesTransaction(
          body,
          files,
          mockContext_coOwner.switchToHttp().getRequest() as any,
        );

      const params = new ChangeTongPlaceTransactionAllowStateBodyDto();
      params.allowState = PERMISSION_STATE.DISALLOWED;
      params.contractorUUID = transactionResult.existOrCreatedContractor.uuid;
      params.tongPlaceTransactionUUID =
        transactionResult.createTongPlacesTransaction.uuid;
      const result =
        await controller.changeExistingContractorTongPlaceAllowState(
          params,
          mockContext_reviewer.switchToHttp().getRequest() as any,
        );
      expect(result.contractor.allowState).toEqual(PERMISSION_STATE.ALLOWED); // 이미 승인된 시공사
      expect(result.tongPlace).toBeNull();

      const [
        existContractor,
        contractorPermission,
        contractorPermissionProfile,
        tongPlace,
        tongPlacePermission,
        tongPlacePermissionProfile,
        existCreateTongPlaceTransaction,
      ] = await Promise.all([
        contractorsRepository.find(),
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
        createTongPlacesTransactionsRepository.find(),
      ]);
      expect(existContractor).toHaveLength(1);
      expect(contractorPermission).toHaveLength(3);
      expect(contractorPermissionProfile).toHaveLength(3);
      contractorPermission.forEach((item) => {
        if (item.user === signInUser.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        } else if (item.user === co_owner.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
          expect(item.state).toEqual(params.allowState);
        } else if (item.user === reviewer.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.MANAGER);
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        }
      });
      contractorPermissionProfile.forEach((item) => {
        if (item.userUUID === co_owner.user.uuid) {
          expect(item.state).toEqual(params.allowState);
        } else {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        }
      });
      expect(tongPlace).toHaveLength(1);
      expect(tongPlacePermission).toHaveLength(1); // 최초 시공사에서 승인받았던 permission.
      expect(tongPlacePermissionProfile).toHaveLength(1);
      expect(existCreateTongPlaceTransaction).toHaveLength(2);
      existCreateTongPlaceTransaction.forEach((item) => {
        if (item.requesterUUID === co_owner.user.uuid) {
          expect(item.allowState).toEqual(params.allowState);
          expect(item.allowStateSorting).toEqual(
            sortingStateNumber(params.allowState),
          );
        } else {
          expect(item.allowState).toEqual(PERMISSION_STATE.ALLOWED);
          expect(item.allowStateSorting).toEqual(
            sortingStateNumber(PERMISSION_STATE.ALLOWED),
          );
        }
      });
    });
  });
  describe(`${CreateTongPlacesTransactionController.name} findContractorCreateTongPlaceTransaction spec`, () => {
    const dataSize = 10;
    let user;
    let user2;
    let contractor;
    let createTongPlacesTransaction;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01099998888',
      );
      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      createTongPlacesTransaction = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서23 마포 상암${v}`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
          body.contractorName = '(주)리모';
          body.contractorBusinessRegisterNumber = '123-56-78944';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateCreateTongPlaceTransactionDto();
          params.contractorUUID = contractor.uuid;
          params.requesterUUID = user.uuid;
          params.createParams = body;
          return service.createTongPlaceTransaction(params);
        }),
      );
    });
    it(`should return success contractor createTongPlaceTransaction`, async () => {
      const query = new FindCreateTongPlaceTransactionDto({
        contractorUUID: contractor.uuid,
        allowState: PERMISSION_STATE.REQUESTED,
      });
      const result =
        await controller.findContractorRequestedCreateTongPlaceTransaction(
          query,
        );
      expect(result).toEqual(dataSize);
    });
    it(`should return 0 contractor createTongPlaceTransaction`, async () => {
      const query = new FindCreateTongPlaceTransactionDto({
        contractorUUID: generateUUID(),
        allowState: PERMISSION_STATE.REQUESTED,
      });
      const result =
        await controller.findContractorRequestedCreateTongPlaceTransaction(
          query,
        );
      expect(result).toEqual(0);
    });
  });
  describe(`${CreateTongPlacesTransactionController.name} searchUserCreateTongPlaceTransactions spec`, () => {
    const dataSize = 10;
    let signInUser;
    let contractor;
    let createTongPlacesTransaction;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      createTongPlacesTransaction = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서23 마포 상암${v}`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
          body.contractorName = '(주)리모';
          body.contractorBusinessRegisterNumber = '123-56-78944';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateCreateTongPlaceTransactionDto();
          params.contractorUUID = contractor.uuid;
          params.requesterUUID = signInUser.user.uuid;
          params.createParams = body;
          return service.createTongPlaceTransaction(params);
        }),
      );
    });
    it(`should return success search requester tong place transaction`, async () => {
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
      const result = await controller.searchUserCreateTongPlaceTransactions(
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.length).toEqual(dataSize);
      result.forEach((item) => {
        expect(item.contractor).toBeDefined();
      });
    });
  });
});
