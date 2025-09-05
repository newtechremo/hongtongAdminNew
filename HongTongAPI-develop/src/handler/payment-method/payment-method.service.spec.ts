import { Test, TestingModule } from '@nestjs/testing';
import { PaymentMethodService } from './payment-method.service';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import { paymentMethodProvider } from './payment-method.provider';
import { PaymentMethodModule } from './payment-method.module';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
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
  PAYMENT_METHOD_REPOSITORY,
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
import { PaymentMethod } from './entities/payment-method.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { UsersService } from '../users/users.service';
import { redisProviders } from '../../redis/redis.provider';
import { cognitoProvider } from '../../aws/cognito.provider';
import { ProfilesService } from '../profiles/profiles.service';
import { ContractorsService } from '../contractors/contractors.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { RedisService } from '../../redis/redis.service';
import { Redis } from 'ioredis';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { UsersController } from '../users/users.controller';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { UserSignInSuccessResponse } from '../users/responses/user.success.response';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { TossBillingDto } from '../payments/dto/toss-billing.dto';
import { TossCardInBillingDto } from '../payments/dto/toss-card.dto';
import {
  TTossCardCode,
  TTossPaymentCardOwnerType,
  TTossPaymentCardType,
} from '../payments/constants/toss-card-constants';
import { validate as classValidatorValidate } from 'class-validator';
import {
  FindOnePaymentMethodWithTongPlaceUUIDDto,
  FindPaymentMethodWithContractorUUIDDto,
  FindPaymentMethodWithTongPlaceUUIDDto,
} from './dto/find-payment-method.dto';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { genNumberStringTwoPad } from '../../utils/StringUtil';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  DeletePaymentMethodWithContractorUUIDDto,
  DeletePaymentMethodWithTongPlaceUUIDDto,
} from './dto/delete-payment-method.dto';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { delay, Queue } from 'bullmq';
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
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { s3Provider } from '../../aws/s3.provider';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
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
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { Team } from '../teams/entities/team.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

async function createTestPaymentMethod(
  testBillingData: {
    authenticatedAt: string;
    customerKey: string;
    method: string;
    mId: string;
    billingKey: string;
    cardCompany: string;
    cardNumber: string;
    card: {
      ownerType: string;
      number: string;
      cardType: string;
      issuerCode: string;
      acquirerCode: string;
    };
  },
  testTongPlace: TongPlace,
  service: PaymentMethodService,
) {
  const tossCardBillingDto = new TossCardInBillingDto();
  tossCardBillingDto.cardType = testBillingData.card
    .cardType as TTossPaymentCardType;
  tossCardBillingDto.number = testBillingData.card.number;
  tossCardBillingDto.acquirerCode = testBillingData.card
    .acquirerCode as TTossCardCode;
  tossCardBillingDto.ownerType = testBillingData.card
    .ownerType as TTossPaymentCardOwnerType;
  tossCardBillingDto.issuerCode = testBillingData.card
    .issuerCode as TTossCardCode;
  tossCardBillingDto.installmentPlanMonths = 0;
  const tossBillingDto = new TossBillingDto();
  tossBillingDto.mid = testBillingData.mId;
  tossBillingDto.method = '카드';
  tossBillingDto.billingKey = testBillingData.billingKey;
  tossBillingDto.authenticatedAt = testBillingData.authenticatedAt;
  tossBillingDto.card = tossCardBillingDto;
  tossBillingDto.customerKey = testBillingData.customerKey;
  const createPaymentMethodDto = new CreatePaymentMethodDto();
  createPaymentMethodDto.tongPlace = testTongPlace;
  createPaymentMethodDto.method = tossBillingDto;
  createPaymentMethodDto.billingKey = testBillingData.billingKey;
  const paymentMethod = await service.createPaymentMethod(
    createPaymentMethodDto,
  );
  return { tossCardBillingDto, tossBillingDto, paymentMethod };
}

describe('PaymentMethodService', () => {
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let usersController: UsersController;
  let service: PaymentMethodService;
  let usersService: UsersService;
  let profilesService: ProfilesService;
  let contractorService: ContractorsService;
  let tongPlaceService: TongPlacesService;
  let redisService: RedisService;
  let redis: Redis;
  let multerService: MulterService;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let initializationProcessor: InitializationProcessor;
  let userRemoveProcessor: UserRemoveProcessor;
  let fcmProcessor: FCMProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
  let fcmQueue: Queue;
  let paymentMethodRepository: Repository<PaymentMethod>;
  let tongPlaceRepository: Repository<TongPlace>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;
  const testBillingData = {
    mId: 'tvivarepublica2',
    customerKey: '97aeaa3f-9843-4f24-a6d1-eaa6a4a5c57e',
    authenticatedAt: '2024-01-30T13:52:19+09:00',
    method: '카드',
    billingKey: 'SFHlf5ZyIlv2VAnK4ra303_oLP4tzS5-j9T_1ufcjzw=',
    cardCompany: '하나',
    cardNumber: '41620600****000*',
    card: {
      issuerCode: '21',
      acquirerCode: '21',
      number: '41620600****000*',
      cardType: '신용',
      ownerType: '개인',
    },
  };

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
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
        RemoLoggerModule.register(new Logger(PaymentMethodModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
      controllers: [UsersController],
      providers: [
        UsersService,
        ...s3Provider,
        ...redisProviders,
        ...cognitoProvider,
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...partnerCompanyPermissionsProviders,
        ...teamsProviders,
        ...teamPermissionsProviders,
        ...tongPlacesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...jobTitlesProviders,
        paymentMethodProvider,
        PaymentMethodService,
      ],
    }).compile();
    await module.init();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    usersController = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);
    tongPlaceService = module.get<TongPlacesService>(TongPlacesService);
    profilesService = module.get<ProfilesService>(ProfilesService);
    contractorService = module.get<ContractorsService>(ContractorsService);
    redisService = module.get<RedisService>(RedisService);
    redis = module.get<Redis>(REDIS);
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
    paymentMethodRepository = module.get<Repository<PaymentMethod>>(
      PAYMENT_METHOD_REPOSITORY,
    );
    tongPlaceRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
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
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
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

    service = module.get<PaymentMethodService>(PaymentMethodService);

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

    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${PaymentMethodService.name}.createPaymentMethod spec`, () => {
    let dummyUser:
      | { user: User; accessToken: string | null; refreshToken: string | null }
      | User;
    let testTongPlace: TongPlace;
    beforeEach(async () => {
      dummyUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = (
        dummyUser as unknown as UserSignInSuccessResponse
      ).user.uuid;
      testTongPlace = await tongPlaceService.createTongPlace(params);
    });
    it('should be defined', async () => {
      const { tossCardBillingDto, tossBillingDto, paymentMethod } =
        await createTestPaymentMethod(testBillingData, testTongPlace, service);
      const isTossCardInBillingDtoErrors = await classValidatorValidate(
        tossCardBillingDto,
      );
      const isTossBillingDtoErrors = await classValidatorValidate(
        tossBillingDto,
      );
      expect(isTossCardInBillingDtoErrors).toBeInstanceOf(Array);
      expect(isTossCardInBillingDtoErrors.length).toEqual(0);
      expect(isTossBillingDtoErrors).toBeInstanceOf(Array);
      expect(isTossBillingDtoErrors.length).toEqual(0);
      expect(paymentMethod).toBeDefined();
      expect(paymentMethod.tongPlace).toEqual(testTongPlace.uuid);
      const exist = await paymentMethodRepository.findOne({
        where: { uuid: paymentMethod.uuid },
        relations: {
          tongPlace: true,
        },
      });
      expect(exist).toBeDefined();
      expect(exist.tongPlace).toBeDefined();
      expect(exist.tongPlace).toEqual(testTongPlace);
    });
  });
  describe(`${PaymentMethodService.name}.findOnePaymentMethodWithTongPlaceUUID spec`, () => {
    let dummyUser:
      | { user: User; accessToken: string | null; refreshToken: string | null }
      | User;
    let testTongPlace: TongPlace;
    beforeEach(async () => {
      dummyUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = (
        dummyUser as unknown as UserSignInSuccessResponse
      ).user.uuid;
      testTongPlace = await tongPlaceService.createTongPlace(params);
      await createTestPaymentMethod(testBillingData, testTongPlace, service);
    });
    it('should return found payment method(Not include billingKey)', async () => {
      const findOnePaymentMethodWithTongPlaceUUIDDto =
        new FindOnePaymentMethodWithTongPlaceUUIDDto();
      findOnePaymentMethodWithTongPlaceUUIDDto.uuid = testTongPlace.uuid;
      const foundPaymentMethod =
        await service.findOnePaymentMethodWithTongPlaceUUID(
          findOnePaymentMethodWithTongPlaceUUIDDto,
        );
      expect(foundPaymentMethod).toBeDefined();
      expect(foundPaymentMethod.billingKey).not.toBeDefined();
      expect(foundPaymentMethod.tongPlace).toBeDefined();
      expect(foundPaymentMethod.tongPlace).toEqual(testTongPlace);
    });
    it('should return found payment method(include billingKey)', async () => {
      const findOnePaymentMethodWithTongPlaceUUIDDto =
        new FindOnePaymentMethodWithTongPlaceUUIDDto();
      findOnePaymentMethodWithTongPlaceUUIDDto.uuid = testTongPlace.uuid;
      const foundPaymentMethod =
        await service.findOnePaymentMethodWithTongPlaceUUID(
          findOnePaymentMethodWithTongPlaceUUIDDto,
          false,
        );
      expect(foundPaymentMethod).toBeDefined();
      expect(foundPaymentMethod.billingKey).toBeDefined();
      expect(foundPaymentMethod.tongPlace).toBeDefined();
      expect(foundPaymentMethod.tongPlace).toEqual(testTongPlace);
    });
  });
  describe(`${PaymentMethodService.name}.findPaymentMethodWithTongPlaceUUID spec`, () => {
    let dummyUser:
      | { user: User; accessToken: string | null; refreshToken: string | null }
      | User;
    let testTongPlace: TongPlace;
    beforeEach(async () => {
      dummyUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = (
        dummyUser as unknown as UserSignInSuccessResponse
      ).user.uuid;
      testTongPlace = await tongPlaceService.createTongPlace(params);
      await createTestPaymentMethod(testBillingData, testTongPlace, service);
    });
    it('should return found payment method list(Not include billingKey)', async () => {
      const findPaymentMethodWithTongPlaceUUIDDto =
        new FindPaymentMethodWithTongPlaceUUIDDto();
      findPaymentMethodWithTongPlaceUUIDDto.uuid = testTongPlace.uuid;
      const foundPaymentMethod =
        await service.findPaymentMethodWithTongPlaceUUID(
          findPaymentMethodWithTongPlaceUUIDDto,
        );
      expect(foundPaymentMethod).toBeDefined();
      expect(foundPaymentMethod.length).toEqual(1);
      expect(foundPaymentMethod[0].billingKey).not.toBeDefined();
      expect(foundPaymentMethod[0].tongPlace).toBeDefined();
      expect(foundPaymentMethod[0].tongPlace).toEqual(testTongPlace);
    });
    it('should return found payment method list(include billingKey)', async () => {
      const findPaymentMethodWithTongPlaceUUIDDto =
        new FindPaymentMethodWithTongPlaceUUIDDto();
      findPaymentMethodWithTongPlaceUUIDDto.uuid = testTongPlace.uuid;
      const foundPaymentMethod =
        await service.findPaymentMethodWithTongPlaceUUID(
          findPaymentMethodWithTongPlaceUUIDDto,
          false,
        );
      expect(foundPaymentMethod).toBeDefined();
      expect(foundPaymentMethod.length).toEqual(1);
      expect(foundPaymentMethod[0].billingKey).toBeDefined();
      expect(foundPaymentMethod[0].tongPlace).toBeDefined();
      expect(foundPaymentMethod[0].tongPlace).toEqual(testTongPlace);
    });
  });
  describe(`${PaymentMethodService.name}.findPaymentMethodFromContractorUUID spec`, () => {
    let dummyUser: Awaited<
      | { user: User; accessToken: string | null; refreshToken: string | null }
      | User
    >[];
    let testTongPlace: TongPlace[];
    let testContractor: Contractor[];
    const testContractorDataSize = 3;
    const testDummyUserDataSize = testContractorDataSize;
    const testTongPlaceDataSize = 10;
    const expectIncludePaymentMethodCount = 3;
    beforeEach(async () => {
      dummyUser = await Promise.all(
        Array.from({ length: testDummyUserDataSize }, (k, v) =>
          createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `010-1234-56${genNumberStringTwoPad(k, v)}`,
          ),
        ),
      );
      testTongPlace = await Promise.all(
        Array.from({ length: testTongPlaceDataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = '강서23 마포 상암';
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
          body.contractorName = `(주)리모${genNumberStringTwoPad(k, v)}`;
          body.contractorBusinessRegisterNumber = `123-56-789${genNumberStringTwoPad(
            k,
            v,
          )}`;
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = (
            dummyUser[0] as unknown as UserSignInSuccessResponse
          ).user.uuid;
          return params;
        }).map((params) => tongPlaceService.createTongPlace(params)),
      );
      testContractor = await Promise.all(
        Array.from({ length: testContractorDataSize }, (k, v) => {
          const createContractorBodyDto = new CreateContractorBodyDto();
          createContractorBodyDto.name = `(주)리모${genNumberStringTwoPad(
            k,
            v,
          )}`;
          createContractorBodyDto.businessRegisterNumber = `123-456-78${genNumberStringTwoPad(
            k,
            v,
          )}`;
          const createContractorDto = new CreateContractorDto();
          createContractorDto.ownerUUID = (
            dummyUser[v] as unknown as UserSignInSuccessResponse
          ).user.uuid;
          createContractorDto.body = createContractorBodyDto;
          return contractorService.createContractor(createContractorDto);
        }),
      );
      await Promise.all(
        testContractor.map((contractor, index) => {
          contractor.tongPlaceList = Promise.resolve(
            testTongPlace.slice(index, index + expectIncludePaymentMethodCount),
          );
          return contractor.save();
        }),
      );
      await Promise.all(
        testTongPlace.map((tongPlace) =>
          createTestPaymentMethod(testBillingData, tongPlace, service),
        ),
      );
    });
    it('should return found payment method list(Not include billingKey)', async () => {
      const findPaymentMethodWithContractorUUIDDto =
        new FindPaymentMethodWithContractorUUIDDto();
      const contractor = await testTongPlace[0].contractor;
      findPaymentMethodWithContractorUUIDDto.uuid = contractor.uuid;
      const foundPaymentMethod =
        await service.findPaymentMethodFromContractorUUID(
          findPaymentMethodWithContractorUUIDDto,
        );
      expect(foundPaymentMethod).toBeDefined();
      expect(foundPaymentMethod.length).toEqual(
        expectIncludePaymentMethodCount,
      );
      expect(foundPaymentMethod[0].billingKey).not.toBeDefined();
      expect(foundPaymentMethod[0].tongPlace).toBeDefined();
    });
    it('should return found payment method list(include billingKey)', async () => {
      const findPaymentMethodWithContractorUUIDDto =
        new FindPaymentMethodWithContractorUUIDDto();
      const contractor = await testTongPlace[0].contractor;
      findPaymentMethodWithContractorUUIDDto.uuid = contractor.uuid;
      const foundPaymentMethod =
        await service.findPaymentMethodFromContractorUUID(
          findPaymentMethodWithContractorUUIDDto,
          false,
        );
      expect(foundPaymentMethod).toBeDefined();
      expect(foundPaymentMethod.length).toEqual(
        expectIncludePaymentMethodCount,
      );
      expect(foundPaymentMethod[0].billingKey).toBeDefined();
      expect(foundPaymentMethod[0].tongPlace).toBeDefined();
    });
    it('should return empty array when not found contractor or paymentMethod', async () => {
      const findPaymentMethodWithContractorUUIDDto =
        new FindPaymentMethodWithContractorUUIDDto();
      findPaymentMethodWithContractorUUIDDto.uuid = generateUUID();
      const [foundPublicPaymentMethod, foundPrivatePaymentMethod] =
        await Promise.all([
          service.findPaymentMethodFromContractorUUID(
            findPaymentMethodWithContractorUUIDDto,
            false,
          ),
          service.findPaymentMethodFromContractorUUID(
            findPaymentMethodWithContractorUUIDDto,
            true,
          ),
        ]);
      expect(foundPublicPaymentMethod).toBeDefined();
      expect(foundPublicPaymentMethod.length).toEqual(0);
      expect(foundPrivatePaymentMethod).toBeDefined();
      expect(foundPrivatePaymentMethod.length).toEqual(0);
    });
  });
  describe(`${PaymentMethodService.name}.deletePaymentMethodWithTongPlaceUUID spec`, () => {
    let dummyUser:
      | { user: User; accessToken: string | null; refreshToken: string | null }
      | User;
    let testTongPlace: TongPlace;
    let testPaymentMethod: PaymentMethod;
    beforeEach(async () => {
      dummyUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = (
        dummyUser as unknown as UserSignInSuccessResponse
      ).user.uuid;
      testTongPlace = await tongPlaceService.createTongPlace(params);
      const { paymentMethod } = await createTestPaymentMethod(
        testBillingData,
        testTongPlace,
        service,
      );
      testPaymentMethod = paymentMethod;
    });
    it('should return true(when delete success)', async () => {
      const deletePaymentMethodWithTongPlaceUUIDDto =
        new DeletePaymentMethodWithTongPlaceUUIDDto();
      deletePaymentMethodWithTongPlaceUUIDDto.tongPlaceUUID =
        testTongPlace.uuid;
      deletePaymentMethodWithTongPlaceUUIDDto.paymentMethodUUID =
        testPaymentMethod.uuid;
      const deleteResult = await service.deletePaymentMethodWithTongPlaceUUID(
        deletePaymentMethodWithTongPlaceUUIDDto,
      );
      expect(deleteResult).toBeDefined();
      expect(deleteResult).toEqual(true);
    });

    it('should return false(when delete fail or not exist)', async () => {
      const deletePaymentMethodWithTongPlaceUUIDDto =
        new DeletePaymentMethodWithTongPlaceUUIDDto();
      deletePaymentMethodWithTongPlaceUUIDDto.tongPlaceUUID =
        testTongPlace.uuid;
      deletePaymentMethodWithTongPlaceUUIDDto.paymentMethodUUID =
        generateUUID();
      const deleteResult = await service.deletePaymentMethodWithTongPlaceUUID(
        deletePaymentMethodWithTongPlaceUUIDDto,
      );
      expect(deleteResult).toBeDefined();
      expect(deleteResult).toEqual(false);
    });
  });
  describe.only(`${PaymentMethodService.name}.deletePaymentMethodFromContractorUUID spec`, () => {
    let dummyUser: Awaited<
      | { user: User; accessToken: string | null; refreshToken: string | null }
      | User
    >[];
    let testTongPlace: TongPlace[];
    let testContractor: Contractor[];
    const testContractorDataSize = 3;
    const testDummyUserDataSize = testContractorDataSize;
    const testTongPlaceDataSize = 10;
    const expectIncludePaymentMethodCount = 3;
    beforeEach(async () => {
      dummyUser = await Promise.all(
        Array.from({ length: testDummyUserDataSize }, (k, v) =>
          createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `010-1234-56${genNumberStringTwoPad(k, v)}`,
          ),
        ),
      );
      testTongPlace = await Promise.all(
        Array.from({ length: testTongPlaceDataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = '강서23 마포 상암';
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
          body.contractorName = `(주)리모${genNumberStringTwoPad(k, v)}`;
          body.contractorBusinessRegisterNumber = `123-56-789${genNumberStringTwoPad(
            k,
            v,
          )}`;
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = (
            dummyUser[0] as unknown as UserSignInSuccessResponse
          ).user.uuid;
          return params;
        }).map((params) => tongPlaceService.createTongPlace(params)),
      );
      testContractor = await Promise.all(
        Array.from({ length: testContractorDataSize }, (k, v) => {
          const createContractorBodyDto = new CreateContractorBodyDto();
          createContractorBodyDto.name = `(주)리모${genNumberStringTwoPad(
            k,
            v,
          )}`;
          createContractorBodyDto.businessRegisterNumber = `123-456-78${genNumberStringTwoPad(
            k,
            v,
          )}`;
          const createContractorDto = new CreateContractorDto();
          createContractorDto.ownerUUID = (
            dummyUser[v] as unknown as UserSignInSuccessResponse
          ).user.uuid;
          createContractorDto.body = createContractorBodyDto;
          return contractorService.createContractor(createContractorDto);
        }),
      );
      await Promise.all(
        testContractor.map((contractor, index) => {
          contractor.tongPlaceList = Promise.resolve(
            testTongPlace.slice(
              index ? index : index * expectIncludePaymentMethodCount,
              index + expectIncludePaymentMethodCount,
            ),
          );
          return contractor.save();
        }),
      );
      await Promise.all(
        testTongPlace.map((tongPlace) =>
          createTestPaymentMethod(testBillingData, tongPlace, service),
        ),
      );
    });
    it('should return deleted Count', async () => {
      const deletePaymentMethodWithContractorUUIDDto =
        new DeletePaymentMethodWithContractorUUIDDto();
      const contractor = await testTongPlace[0].contractor;
      deletePaymentMethodWithContractorUUIDDto.contractorUUID = contractor.uuid;
      const deleteResult = await service.deletePaymentMethodFromContractorUUID(
        deletePaymentMethodWithContractorUUIDDto,
      );
      expect(deleteResult).toBeDefined();
      expect(deleteResult).toEqual(expectIncludePaymentMethodCount);
    });
    it('should return deleted Count 0', async () => {
      const deletePaymentMethodWithContractorUUIDDto =
        new DeletePaymentMethodWithContractorUUIDDto();
      const contractor = await testTongPlace[0].contractor;
      deletePaymentMethodWithContractorUUIDDto.contractorUUID = generateUUID();
      const deleteResult = await service.deletePaymentMethodFromContractorUUID(
        deletePaymentMethodWithContractorUUIDDto,
      );
      expect(deleteResult).toBeDefined();
      expect(deleteResult).toEqual(0);
    });
  });
});
