import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsService } from './payments.service';
import { DatabaseModule } from '../../database/database.module';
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
  PAYMENTS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  SUBSCRIBE_PLAN_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { UsersController } from '../users/users.controller';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { ContractorsService } from '../contractors/contractors.service';
import { RedisService } from '../../redis/redis.service';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { BadRequestException, Logger } from '@nestjs/common';
import { TongPlacesModule } from '../tong-places/tong-places.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from './payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { delay, Queue } from 'bullmq';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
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
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { SubscribePlansService } from '../subscribe-plans/subscribe-plans.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { createTestUser, isErrorNull } from '../../utils/TestUtil';
import { CreateSubscribePlanDto } from '../subscribe-plans/dto/create-subscribe-plan.dto';
import { SubscriptionDuration } from '../subscribe-plans/enums/subscribe-plan.enum';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse } from '../../toss-client/responses/get-toss-billing-key-with-customer-or-auth-key-success.response';
import { TossCardInBillingDto } from './dto/toss-card.dto';
import { TossCardCodeEnum } from './enum/toss-card-code.enum';
import {
  TossPaymentCardOwnerTypeEnum,
  TossPaymentCardTypeEnum,
} from './enum/toss-card-type.enum';
import {
  RequestBillingAuthResponseEnum,
  RequestBillingKeyParamsDto,
  RequestBillingKeyQueryDto,
} from './dto/request-billing-key.dto';
import {
  RemoPaymentPlanChangeStatusEnum,
  RemoPaymentProgressStatusEnum,
} from './constants/remo-payment-type-constants';
import { OrderSubscribePlanDto } from '../tong-places/dto/order-subscribe-plan.dto';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { OrderSubscribePlanHandlerResultCodeEnum } from './enum/order-subscribe-plan-handler.enum';
import { Payment } from './entities/payment.entity';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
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

describe(`${PaymentsService.name} spec`, () => {
  let service: PaymentsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let fcmApp: App;
  let logger: RemoLogger;
  let redis: Redis;
  let tongPlaceController: TongPlacesController;
  let usersController: UsersController;
  let contractorsService: ContractorsService;
  let paymentMethodService: PaymentMethodService;
  let paymentsService: PaymentsService;
  let subscribePlansService: SubscribePlansService;
  let tongPlacesService: TongPlacesService;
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
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let paymentMethodRepository: Repository<PaymentMethod>;
  let paymentsRepository: Repository<Payment>;
  let subscribePlanRepository: Repository<SubscribePlan>;

  let teamsRepository: Repository<Team>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [TongPlacesController, UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...tongPlacesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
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
        RemoLoggerModule.register(new Logger(TongPlacesModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    service = module.get<PaymentsService>(PaymentsService);

    tongPlaceController =
      module.get<TongPlacesController>(TongPlacesController);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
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
    usersController = module.get<UsersController>(UsersController);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    paymentMethodService =
      module.get<PaymentMethodService>(PaymentMethodService);
    subscribePlansService = module.get<SubscribePlansService>(
      SubscribePlansService,
    );
    paymentsService = module.get<PaymentsService>(PaymentsService);
    redisService = module.get<RedisService>(RedisService);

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
    paymentMethodRepository = module.get<Repository<PaymentMethod>>(
      PAYMENT_METHOD_REPOSITORY,
    );
    paymentsRepository = module.get<Repository<Payment>>(PAYMENTS_REPOSITORY);
    subscribePlanRepository = module.get<Repository<SubscribePlan>>(
      SUBSCRIBE_PLAN_REPOSITORY,
    );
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
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
    await paymentsRepository.delete({ prevPayment: Not(IsNull()) });
    await paymentsRepository.delete({ nextPayment: Not(IsNull()) });
    await paymentsRepository.delete({ uuid: Not(IsNull()) });
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) }); // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  const beforeEachFunction = async (
    signInUser,
    testBasicSubscribePlan,
    testProSubscribePlan,
    tongPlaceList,
    dataSize: number,
  ) => {
    signInUser = await createTestUser(
      usersController,
      multerService,
      redisService,
      true,
    );
    const createSubscribePlanDto = new CreateSubscribePlanDto();
    createSubscribePlanDto.name = '테스트 Basic 플랜';
    createSubscribePlanDto.description = '테스트 결제 플랜 설명';
    createSubscribePlanDto.duration = SubscriptionDuration.Annual;
    createSubscribePlanDto.price = 10000;
    testBasicSubscribePlan = await subscribePlansService.createSubscribePlan(
      createSubscribePlanDto,
    );
    createSubscribePlanDto.name = '테스트 Pro 플랜';
    createSubscribePlanDto.price = 30000;
    testProSubscribePlan = await subscribePlansService.createSubscribePlan(
      createSubscribePlanDto,
    );
    tongPlaceList = await Promise.all(
      Array.from({ length: dataSize }, (k, v) => {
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
        body.addressDetail = `테헤란로${v}${v}길`;
        body.tongPlaceNumber = '070-2481-7821';
        body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
        body.constructionAmount = 15;
        const params = new CreateTongPlaceDto();
        params.body = body;
        params.ownerUUID = signInUser.user.uuid;
        return tongPlacesService.createTongPlace(params);
      }),
    );
    const headers = new AuthorizationHeaderDTO();
    headers.authorization = signInUser.accessToken;
    const decoded: any = verifyJWT(
      signInUser.accessToken,
      process.env.JWT_SECRET,
    );
    const decodedToken: TAuthGuardDataTypes = {};
    decodedToken.user = decoded;
    const successResponse =
      new GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse();
    successResponse.billingKey = 'testBillingKey123';
    successResponse.mid = 'testMerchantId';
    successResponse.customerKey = tongPlaceList[0].uuid;
    successResponse.method = '카드';
    successResponse.authenticatedAt = new Date().toISOString();
    successResponse.card = new TossCardInBillingDto();
    successResponse.card.number = '0666011100001111';
    successResponse.card.installmentPlanMonths = 0;
    successResponse.card.issuerCode = TossCardCodeEnum.W1;
    successResponse.card.cardType = TossPaymentCardTypeEnum.신용;
    successResponse.card.ownerType = TossPaymentCardOwnerTypeEnum.개인;
    successResponse.card.acquirerCode = TossCardCodeEnum.W1;
    jest.spyOn(paymentsService, 'requestBillingKey').mockImplementation(() => {
      return Promise.resolve(successResponse);
    });
    const testBillingKeyQuery = new RequestBillingKeyQueryDto();
    const testBillingKeyParams = new RequestBillingKeyParamsDto();
    testBillingKeyQuery.customerKey = tongPlaceList[0].uuid;
    testBillingKeyQuery.authKey = 'testAuth';
    testBillingKeyParams.responseStatus =
      RequestBillingAuthResponseEnum.success;
    await tongPlaceController.addPaymentMethod(
      testBillingKeyQuery,
      testBillingKeyParams,
    );
    return { testBasicSubscribePlan, testProSubscribePlan, tongPlaceList };
  };

  describe(`${PaymentsService.name} getNextPendingPaymentState spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlaceList;
    let testBasicSubscribePlan;
    let testProSubscribePlan;
    let testSubscribePlans;
    beforeEach(async () => {
      const __ret = await beforeEachFunction(
        signInUser,
        testBasicSubscribePlan,
        testProSubscribePlan,
        tongPlaceList,
        dataSize,
      );
      testBasicSubscribePlan = __ret.testBasicSubscribePlan;
      testProSubscribePlan = __ret.testProSubscribePlan;
      tongPlaceList = __ret.tongPlaceList;
    });
    it(`should return ${RemoPaymentPlanChangeStatusEnum.MAINTAIN}`, async () => {
      const params = new OrderSubscribePlanDto();
      params.tongPlace = tongPlaceList[0];
      params.subscribePlan = testBasicSubscribePlan;
      const payment = await service.orderSubscribePlan(params);
      params.subscribePlan = testBasicSubscribePlan;
      params.latestPayment = payment;
      const result = service.getNextPendingPaymentPlanChangeState(params);
      expect(result).toBeDefined();
      expect(result).toEqual(RemoPaymentPlanChangeStatusEnum.MAINTAIN);
    });
    it(`should return ${RemoPaymentPlanChangeStatusEnum['UP-GRADE']}`, async () => {
      const params = new OrderSubscribePlanDto();
      params.tongPlace = tongPlaceList[0];
      params.subscribePlan = testBasicSubscribePlan;
      let result = service.getNextPendingPaymentPlanChangeState(params);
      expect(result).toBeDefined();
      expect(result).toEqual(RemoPaymentPlanChangeStatusEnum['UP-GRADE']);
      const payment = await service.orderSubscribePlan(params);
      params.subscribePlan = testProSubscribePlan;
      params.latestPayment = payment;
      result = service.getNextPendingPaymentPlanChangeState(params);
      expect(result).toBeDefined();
      expect(result).toEqual(RemoPaymentPlanChangeStatusEnum['UP-GRADE']);
    });
    it(`should return ${RemoPaymentPlanChangeStatusEnum['DOWN-GRADE']}`, async () => {
      const params = new OrderSubscribePlanDto();
      params.tongPlace = tongPlaceList[0];
      params.subscribePlan = testBasicSubscribePlan;
      const result = service.getNextPendingPaymentPlanChangeState(params);
      expect(result).toBeDefined();
    });
  });

  describe(`${PaymentsService.name} updateSubscribePlanWhenLatestPaymentProgressStateIsReady spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlaceList;
    let testBasicSubscribePlan;
    let testProSubscribePlan;
    let testSubscribePlans;
    beforeEach(async () => {
      const __ret = await beforeEachFunction(
        signInUser,
        testBasicSubscribePlan,
        testProSubscribePlan,
        tongPlaceList,
        dataSize,
      );
      testBasicSubscribePlan = __ret.testBasicSubscribePlan;
      testProSubscribePlan = __ret.testProSubscribePlan;
      tongPlaceList = __ret.tongPlaceList;
    });
    it(`should return isCreate=false, isUpdate=true, resultCode=${OrderSubscribePlanHandlerResultCodeEnum.SUCCESS}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.READY,
        },
      );

      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      params.latestPayment = payment;
      const result =
        await service.updateSubscribePlanWhenLatestPaymentProgressStateIsReady(
          params,
        );
      expect(result).toBeDefined();
      expect(result.isCreate).toEqual(false);
      expect(result.isUpdate).toEqual(true);
      expect(result.updatedPayment).toBeDefined();
      expect(result.createdPayment).not.toBeDefined();
      expect(result.updatedPayment.remoPaymentProgressStatus).toEqual(
        RemoPaymentProgressStatusEnum.READY,
      );
      expect(result.updatedPayment.prevPayment).not.toBeDefined();
      expect(result.updatedPayment.nextPayment).not.toBeDefined();
      expect(result.updatedPayment).toEqual(payment);
      expect(result.resultCode).toEqual(
        OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      );
    });
    it(`should throw ${BadRequestException.name}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.READY,
        },
      );
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      let isError = null;
      try {
        await service.updateSubscribePlanWhenLatestPaymentProgressStateIsReady(
          params,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `In updateSubscribePlanWhenLatestPaymentProgressStateIsReady. ${BadRequestResponse}`,
      );
    });
  });
  describe(`${PaymentsService.name} upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlaceList;
    let testBasicSubscribePlan;
    let testProSubscribePlan;
    let testSubscribePlans;
    beforeEach(async () => {
      const __ret = await beforeEachFunction(
        signInUser,
        testBasicSubscribePlan,
        testProSubscribePlan,
        tongPlaceList,
        dataSize,
      );
      testBasicSubscribePlan = __ret.testBasicSubscribePlan;
      testProSubscribePlan = __ret.testProSubscribePlan;
      tongPlaceList = __ret.tongPlaceList;
    });
    it(`should return isCreate=false, isUpdate=true, resultCode=${OrderSubscribePlanHandlerResultCodeEnum.SUCCESS}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      const firstOrderNextOrderParams = new OrderSubscribePlanDto();
      firstOrderNextOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderNextOrderParams.tongPlace = tongPlaceList[0];
      const nextPayment = await service.orderSubscribePlan(
        firstOrderNextOrderParams,
      );
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.CANCELED,
          nextPayment,
        },
      );
      await paymentsRepository.update(
        { uuid: nextPayment.uuid },
        {
          prevPayment: payment,
        },
      );
      nextPayment.prevPayment = payment;
      payment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum.CANCELED;
      payment.nextPayment = nextPayment;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      params.latestPayment = payment;
      const result =
        await service.upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled(
          params,
        );
      expect(result).toBeDefined();
      expect(result.isCreate).toEqual(false);
      expect(result.isUpdate).toEqual(true);
      expect(result.updatedPayment).toBeDefined();
      expect(result.createdPayment).not.toBeDefined();
      expect(result.updatedPayment.remoPaymentProgressStatus).toEqual(
        RemoPaymentProgressStatusEnum.READY,
      );
      expect(result.updatedPayment.prevPayment).toEqual(payment);
      expect(result.resultCode).toEqual(
        OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      );
    });
    it(`should return isCreate=true, isUpdate=true, resultCode=${OrderSubscribePlanHandlerResultCodeEnum.SUCCESS}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.CANCELED,
        },
      );
      payment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum.CANCELED;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      params.latestPayment = payment;
      const result =
        await service.upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled(
          params,
        );
      expect(result).toBeDefined();
      expect(result.isCreate).toEqual(true);
      expect(result.isUpdate).toEqual(false);
      expect(result.updatedPayment).not.toBeDefined();
      expect(result.createdPayment).toBeDefined();
      expect(result.createdPayment.nextPayment).not.toBeDefined();
      expect(result.createdPayment.remoPaymentProgressStatus).toEqual(
        RemoPaymentProgressStatusEnum.READY,
      );
      expect(result.resultCode).toEqual(
        OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      );
    });
    it(`should throw ${BadRequestException.name}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.CANCELED,
        },
      );
      payment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum.CANCELED;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      let isError = null;
      try {
        await service.upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled(
          params,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `In upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled. ${BadRequestResponse}`,
      );
    });
  });
  describe(`${PaymentsService.name} saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlaceList;
    let testBasicSubscribePlan;
    let testProSubscribePlan;
    let testSubscribePlans;
    beforeEach(async () => {
      const __ret = await beforeEachFunction(
        signInUser,
        testBasicSubscribePlan,
        testProSubscribePlan,
        tongPlaceList,
        dataSize,
      );
      testBasicSubscribePlan = __ret.testBasicSubscribePlan;
      testProSubscribePlan = __ret.testProSubscribePlan;
      tongPlaceList = __ret.tongPlaceList;
    });
    it(`should return isCreate=true, isUpdate=true, resultCode=${OrderSubscribePlanHandlerResultCodeEnum.SUCCESS}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.FAILED,
        },
      );

      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.FAILED;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      params.latestPayment = payment;
      const result =
        await service.saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired(
          params,
        );
      expect(result).toBeDefined();
      expect(result.isCreate).toEqual(true);
      expect(result.isUpdate).toEqual(true);
      expect(result.updatedPayment).toBeDefined();
      expect(result.createdPayment).toBeDefined();
      expect(result.updatedPayment.remoPaymentProgressStatus).toEqual(
        RemoPaymentProgressStatusEnum.EXPIRED,
      );
      expect(result.createdPayment.remoPaymentProgressStatus).toEqual(
        RemoPaymentProgressStatusEnum.READY,
      );
      expect(result.updatedPayment.nextPayment).toEqual(result.createdPayment);
      expect(result.resultCode).toEqual(
        OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      );
    });
    it(`should return isCreate=true, isUpdate=true, resultCode=${OrderSubscribePlanHandlerResultCodeEnum.SUCCESS}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.EXPIRED,
        },
      );
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.EXPIRED;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      params.latestPayment = payment;
      const result =
        await service.saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired(
          params,
        );
      expect(result).toBeDefined();
      expect(result.isCreate).toEqual(true);
      expect(result.isUpdate).toEqual(true);
      expect(result.updatedPayment).toBeDefined();
      expect(result.createdPayment).toBeDefined();
      expect(result.updatedPayment.remoPaymentProgressStatus).toEqual(
        RemoPaymentProgressStatusEnum.EXPIRED,
      );
      expect(result.createdPayment.remoPaymentProgressStatus).toEqual(
        RemoPaymentProgressStatusEnum.READY,
      );
      expect(result.updatedPayment.nextPayment).toEqual(result.createdPayment);
      expect(result.resultCode).toEqual(
        OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      );
    });
    it(`should throw ${BadRequestException.name}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.FAILED,
        },
      );
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.FAILED;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      let isError = null;
      try {
        await service.saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired(
          params,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `In saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired. ${BadRequestResponse}`,
      );
    });
  });
  describe(`${PaymentsService.name} upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlaceList;
    let testBasicSubscribePlan;
    let testProSubscribePlan;
    let testSubscribePlans;
    beforeEach(async () => {
      const __ret = await beforeEachFunction(
        signInUser,
        testBasicSubscribePlan,
        testProSubscribePlan,
        tongPlaceList,
        dataSize,
      );
      testBasicSubscribePlan = __ret.testBasicSubscribePlan;
      testProSubscribePlan = __ret.testProSubscribePlan;
      tongPlaceList = __ret.tongPlaceList;
    });
    it(`should return isCreate=false, isUpdate=true, resultCode=${OrderSubscribePlanHandlerResultCodeEnum.SUCCESS}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      const firstOrderNextOrderParams = new OrderSubscribePlanDto();
      firstOrderNextOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderNextOrderParams.tongPlace = tongPlaceList[0];
      const nextPayment = await service.orderSubscribePlan(
        firstOrderNextOrderParams,
      );
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.DONE,
          nextPayment,
        },
      );
      await paymentsRepository.update(
        { uuid: nextPayment.uuid },
        {
          prevPayment: payment,
        },
      );
      nextPayment.prevPayment = payment;
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.DONE;
      payment.nextPayment = nextPayment;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      params.latestPayment = payment;
      const result =
        await service.upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone(
          params,
        );
      expect(result).toBeDefined();
      expect(result.isCreate).toEqual(false);
      expect(result.isUpdate).toEqual(true);
      expect(result.updatedPayment).toBeDefined();
      expect(result.createdPayment).not.toBeDefined();
      expect(result.updatedPayment.remoPaymentProgressStatus).toEqual(
        RemoPaymentProgressStatusEnum.READY,
      );
      expect(result.updatedPayment.prevPayment).toEqual(payment);
      expect(result.resultCode).toEqual(
        OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      );
    });
    it(`should return isCreate=true, isUpdate=true, resultCode=${OrderSubscribePlanHandlerResultCodeEnum.SUCCESS}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.DONE,
        },
      );
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.DONE;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      params.latestPayment = payment;
      const result =
        await service.upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone(
          params,
        );
      expect(result).toBeDefined();
      expect(result.isCreate).toEqual(true);
      expect(result.isUpdate).toEqual(true);
      expect(result.updatedPayment).toBeDefined();
      expect(result.createdPayment).toBeDefined();
      expect(result.updatedPayment.nextPayment).toEqual(result.createdPayment);
      expect(result.resultCode).toEqual(
        OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      );
    });
    it(`should throw ${BadRequestException.name}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.DONE,
        },
      );
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.DONE;
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      let isError = null;
      try {
        await service.upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone(
          params,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `In upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone. ${BadRequestResponse}`,
      );
    });
  });
  describe(`${PaymentsService.name} revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgress spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlaceList;
    let testBasicSubscribePlan;
    let testProSubscribePlan;
    let testSubscribePlans;
    beforeEach(async () => {
      const __ret = await beforeEachFunction(
        signInUser,
        testBasicSubscribePlan,
        testProSubscribePlan,
        tongPlaceList,
        dataSize,
      );
      testBasicSubscribePlan = __ret.testBasicSubscribePlan;
      testProSubscribePlan = __ret.testProSubscribePlan;
      tongPlaceList = __ret.tongPlaceList;
    });
    it(`should return isCreate=false, isUpdate=false, resultCode=${OrderSubscribePlanHandlerResultCodeEnum['IN-PROGRESS']}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus:
            RemoPaymentProgressStatusEnum['IN-PROGRESS'],
        },
      );
      payment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum['IN-PROGRESS'];
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      params.latestPayment = payment;
      const result =
        await service.revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgress(
          params,
        );
      expect(result).toBeDefined();
      expect(result.isUpdate).toEqual(false);
      expect(result.isCreate).toEqual(false);
      expect(result.resultCode).toEqual(
        OrderSubscribePlanHandlerResultCodeEnum['IN-PROGRESS'],
      );
    });
    it(`should throw ${BadRequestException.name}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus:
            RemoPaymentProgressStatusEnum['IN-PROGRESS'],
        },
      );
      payment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum['IN-PROGRESS'];
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      let isError = null;
      try {
        await service.revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgress(
          params,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `In revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgress. ${BadRequestResponse}`,
      );
    });
  });
  describe(`${PaymentsService.name} revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgressRefund spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlaceList;
    let testBasicSubscribePlan;
    let testProSubscribePlan;
    let testSubscribePlans;
    beforeEach(async () => {
      const __ret = await beforeEachFunction(
        signInUser,
        testBasicSubscribePlan,
        testProSubscribePlan,
        tongPlaceList,
        dataSize,
      );
      testBasicSubscribePlan = __ret.testBasicSubscribePlan;
      testProSubscribePlan = __ret.testProSubscribePlan;
      tongPlaceList = __ret.tongPlaceList;
    });
    it(`should return isCreate=false, isUpdate=false, resultCode=${OrderSubscribePlanHandlerResultCodeEnum['IN-PROGRESS']}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus:
            RemoPaymentProgressStatusEnum['IN-PROGRESS-REFUND'],
        },
      );
      payment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum['IN-PROGRESS-REFUND'];
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      params.latestPayment = payment;
      const result =
        await service.revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgressRefund(
          params,
        );
      expect(result).toBeDefined();
      expect(result.isUpdate).toEqual(false);
      expect(result.isCreate).toEqual(false);
      expect(result.resultCode).toEqual(
        OrderSubscribePlanHandlerResultCodeEnum['IN-PROGRESS-REFUND'],
      );
    });
    it(`should throw ${BadRequestException.name}`, async () => {
      const firstOrderParams = new OrderSubscribePlanDto();
      firstOrderParams.subscribePlan = testBasicSubscribePlan;
      firstOrderParams.tongPlace = tongPlaceList[0];
      const payment = await service.orderSubscribePlan(firstOrderParams);
      await paymentsRepository.update(
        { uuid: payment.uuid },
        {
          remoPaymentProgressStatus:
            RemoPaymentProgressStatusEnum['IN-PROGRESS-REFUND'],
        },
      );
      payment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum['IN-PROGRESS-REFUND'];
      const params = new OrderSubscribePlanDto();
      params.subscribePlan = testBasicSubscribePlan;
      params.tongPlace = tongPlaceList[0];
      let isError = null;
      try {
        await service.revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgressRefund(
          params,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `In revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgressRefund. ${BadRequestResponse}`,
      );
    });
  });
});
