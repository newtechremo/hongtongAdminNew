import { Test, TestingModule } from '@nestjs/testing';
import { TongPlacesService } from './tong-places.service';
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
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PAYMENT_METHOD_REPOSITORY,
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
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlacesController } from './tong-places.controller';
import { TongPlacesModule } from './tong-places.module';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlace } from './entities/tong-place.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from './dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from './enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from './enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from './enum/tong-place-type.enum';
import { generateUUID } from '../../utils/UUIDUtils';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { RemoLogger } from '../../logger/RemoLogger';
import { GetTongPlaceQueryDto } from './dto/getTongPlaceByKeywordQuery.dto';
import { FindTongPlaceDto } from './dto/find-tong-place.dto';
import { ContractorsService } from '../contractors/contractors.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { AddContractorToTongPlaceDto } from './dto/add-contractor-to-tong-place.dto';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { ConfigService } from '@nestjs/config';
import { createTestUser, isErrorNull } from '../../utils/TestUtil';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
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
import { TongPlaceStateEnum } from './enum/tong-place-state.enum';
import { addDays } from 'date-fns';
import { CreateSubscribePlanDto } from '../subscribe-plans/dto/create-subscribe-plan.dto';
import { SubscriptionDuration } from '../subscribe-plans/enums/subscribe-plan.enum';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse } from '../../toss-client/responses/get-toss-billing-key-with-customer-or-auth-key-success.response';
import { TossCardInBillingDto } from '../payments/dto/toss-card.dto';
import { TossCardCodeEnum } from '../payments/enum/toss-card-code.enum';
import {
  TossPaymentCardOwnerTypeEnum,
  TossPaymentCardTypeEnum,
} from '../payments/enum/toss-card-type.enum';
import {
  RequestBillingAuthResponseEnum,
  RequestBillingKeyParamsDto,
  RequestBillingKeyQueryDto,
} from '../payments/dto/request-billing-key.dto';
import { SubscribePlansService } from '../subscribe-plans/subscribe-plans.service';
import { PaymentsService } from '../payments/payments.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { RemoMulterModule } from '../../aws/multerModule';
import { ChangeAllowStateBodyDto } from './dto/change-allow-state.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import { TongPlaceDocument, TongPlaceSchema } from './schemas/tongPlace.schema';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { UserWithProfileWithOutPasswordSelect } from '../users/constants/user.relation-select';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { CreatePartnerCompanyJoinToTongPlaceDto } from '../partner-company-join-to-tong-place/dto/create-partner-company-join-to-tong-place.dto';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { Team } from '../teams/entities/team.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TongPlacesService', () => {
  let service: TongPlacesService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let controller: TongPlacesController;
  let usersController: UsersController;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService;
  let paymentMethodService: PaymentMethodService;
  let paymentsService: PaymentsService;
  let subscribePlansService: SubscribePlansService;
  let redisService: RedisService;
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
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyJoinToTongPlacesRepository: Repository<PartnerCompanyJoinToTongPlace>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let paymentMethodRepository: Repository<PaymentMethod>;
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
        ...tongPlacesProviders,
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...partnerCompaniesProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...partnerCompanyJoinToTongPlacesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
        ...permissionsProviders,
        RedisService,
        ConfigService,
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
        RemoMulterModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    controller = module.get<TongPlacesController>(TongPlacesController);
    service = module.get<TongPlacesService>(TongPlacesService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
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
    usersController = module.get<UsersController>(UsersController);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    partnerCompanyJoinToTongPlacesService =
      module.get<PartnerCompanyJoinToTongPlacesService>(
        PartnerCompanyJoinToTongPlacesService,
      );
    paymentMethodService =
      module.get<PaymentMethodService>(PaymentMethodService);
    subscribePlansService = module.get<SubscribePlansService>(
      SubscribePlansService,
    );
    paymentsService = module.get<PaymentsService>(PaymentsService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);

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
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyJoinToTongPlacesRepository = module.get<
      Repository<PartnerCompanyJoinToTongPlace>
    >(PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY);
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
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyJoinToTongPlacesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${TongPlacesService.name} createTongPlace spec`, () => {
    let user;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create tong place`, async () => {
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
        params.ownerUUID = user.uuid;

        const result = await service.createTongPlace(params);
        Object.entries(params.body).forEach(([key, value]) => {
          if (key.includes('contractor') && key.includes('Number')) return;
          expect(result[key]).toEqual(value);
        });
        Object.entries(result).forEach(([key]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException owner`, async () => {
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
        params.ownerUUID = generateUUID();

        let isError = null;
        try {
          await service.createTongPlace(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create tong place`, async () => {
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
        params.ownerUUID = user.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTongPlace(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params.body).forEach(([key, value]) => {
          if (key.includes('contractor') && key.includes('Number')) return;
          expect(result[key]).toEqual(value);
        });
        Object.entries(result).forEach(([key]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException owner`, async () => {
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
        params.ownerUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTongPlace(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
    });
  });
  describe(`${TongPlacesService.name} searchTongPlaceWithContractor spec`, () => {
    const dataSize = 10;
    let signInUser;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      await Promise.all(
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
          return service.createTongPlace(params);
        }),
      );
    });
    it(`should return all tong places`, async () => {
      const query = new GetTongPlaceQueryDto();
      query.count = 100;
      query.page = 1;
      const result = await service.searchTongPlaceWithContractor(query);
      expect(result.tongPlace).toHaveLength(dataSize);
      expect(result.count).toEqual(dataSize);
      result.tongPlace.forEach((item) => {
        Object.entries(item).forEach(([key]) => {
          expect(key).not.toMatch(/__/);
          expect(item.contractor).toBeDefined();
        });
      });
    });
    it(`should return keywordFilter tong places`, async () => {
      const query = new GetTongPlaceQueryDto();
      query.count = 100;
      query.page = 1;
      query.keyword = '88'; // 테헤란로 88길에서 88 검색
      const result = await service.searchTongPlaceWithContractor(query);
      expect(result.tongPlace).toHaveLength(1);
      expect(result.count).toEqual(1);
      expect(result.tongPlace[0].tongPlace.addressDetail).toMatch(/88/);
      Object.entries(result.tongPlace[0]).forEach(([key]) => {
        expect(key).not.toMatch(/__/);
      });
    });
  });
  describe(`${TongPlacesService.name} searchTongPlaceWithOwner spec`, () => {
    const dataSize = 10;
    let signInUser;
    let contractor;
    let partnerCompany;
    let tongPlaceList;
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

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = '강서23 마포 상암';
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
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
          return service.createTongPlace(params);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const addParams = new AddContractorToTongPlaceDto();
          addParams.contractor = contractor;
          addParams.tongPlace = tongPlaceList[v];
          return service.addContractorToTongPlace(addParams);
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize / 2 }, (k, v) => {
          const joinParams = new CreatePartnerCompanyJoinToTongPlaceDto();
          joinParams.tongPlaceUUID = tongPlaceList[v].uuid;
          joinParams.partnerCompanyUUID = partnerCompany.uuid;
          return partnerCompanyJoinToTongPlacesService.createPartnerCompanyJoinToTongPlace(
            joinParams,
          );
        }),
      );
    });
    it(`should return all tong places`, async () => {
      const query = new GetTongPlaceQueryDto();
      query.count = 100;
      query.page = 1;
      query.allowState = 'ALL';
      query.state = ['ALL'];
      const result = await service.searchTongPlaceWithOwner(query);
      expect(result.tongPlace).toHaveLength(dataSize);
      expect(result.count).toEqual(dataSize);
    });
    it(`contractor tong place search`, async () => {
      const query = new GetTongPlaceQueryDto();
      query.count = 100;
      query.page = 1;
      query.allowState = 'ALL';
      query.state = ['ALL'];
      const result = await service.searchTongPlaceWithOwner(
        query,
        contractor.uuid,
      );
      expect(result.tongPlace).toHaveLength(dataSize);
      expect(result.count).toEqual(dataSize);
    });
    it(`partner company tong place search`, async () => {
      const query = new GetTongPlaceQueryDto();
      query.count = 100;
      query.page = 1;
      query.allowState = 'ALL';
      query.state = ['ALL'];
      const result = await service.searchTongPlaceWithOwner(
        query,
        null,
        partnerCompany.uuid,
      );
      expect(result.tongPlace).toHaveLength(dataSize / 2);
      expect(result.count).toEqual(dataSize / 2);
    });
  });
  describe(`${TongPlacesService.name} findTongPlace spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, () => {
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
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlaceList[3].uuid;
        const result = await service.findTongPlace(params);
        expect(result.uuid).toEqual(tongPlaceList[3].uuid);
        Object.entries(result).forEach(([key]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = generateUUID();
        let isError = null;
        try {
          await service.findTongPlace(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlaceList[3].uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findTongPlace(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(tongPlaceList[3].uuid);
        Object.entries(result).forEach(([key]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = generateUUID();
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findTongPlace(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
    });
  });
  describe(`${TongPlacesService.name} findOneTongPlaceWithContractor spec`, () => {
    const dataSize = 10;
    let signInUser;
    let contractor;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '1234567890';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, () => {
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
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
      const addContractorParams = new AddContractorToTongPlaceDto();
      addContractorParams.contractor = contractor;
      addContractorParams.tongPlace = tongPlaceList[3];
      await service.addContractorToTongPlace(addContractorParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place with contractor`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlaceList[3].uuid;
        const result = await service.findOneTongPlaceWithContractor(params);
        expect(result).toBeDefined();
        expect(result.contractor).toBeDefined();
      });
      it(`should return success find tong place contractor is null`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlaceList[5].uuid;
        const result = await service.findOneTongPlaceWithContractor(params);
        expect(result).toBeDefined();
        const contractor = await result.contractor;
        expect(contractor).toBeNull();
      });
      it(`should return NotFoundException tong place`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await service.findOneTongPlaceWithContractor(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place with contractor`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlaceList[3].uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlaceWithContractor(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        expect(result.contractor).toBeDefined();
      });
      it(`should return success find tong place contractor is null`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlaceList[5].uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlaceWithContractor(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        const contractor = await result.contractor;
        expect(contractor).toBeNull();
      });
      it(`should return NotFoundException tong place`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findOneTongPlaceWithContractor(
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
    });
  });
  describe(`${TongPlacesService.name} addContractorToTongPlace spec`, () => {
    let user;
    let tongPlace;
    let contractor;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const tongPlaceBody = new CreateTongPlaceBodyDto();
      tongPlaceBody.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBody.name = '강서23 마포 상암';
      tongPlaceBody.placeImg = 'image.png';
      tongPlaceBody.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBody.contractorName = '(주)리모';
      tongPlaceBody.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBody.constructionStartDate = new Date('2023-12-13');
      tongPlaceBody.constructionEndDate = new Date('2024-10-01');
      tongPlaceBody.address = '서울특별시 강남구';
      tongPlaceBody.addressDetail = '테헤란로77길';
      tongPlaceBody.tongPlaceNumber = '070-2481-7821';
      tongPlaceBody.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBody.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBody;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await service.createTongPlace(tongPlaceParams);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.businessRegisterNumber = '123-456-789';
      contractorBody.name = '(주)리모';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success set contractor`, async () => {
        const params = new AddContractorToTongPlaceDto();
        params.tongPlace = tongPlace;
        params.contractor = contractor;

        const result = await service.addContractorToTongPlace(params);
        expect(result.contractor).toBeDefined();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success set contractor`, async () => {
        const params = new AddContractorToTongPlaceDto();
        params.tongPlace = tongPlace;
        params.contractor = contractor;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.addContractorToTongPlace(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractor).toBeDefined();
      });
    });
  });
  describe(`${TongPlacesService.name} updateTongPlaceStateFromFindAPI spec`, () => {
    const dataSize = 10;
    const defaultDate = new Date();
    const defaultBeforeOffset = -10;
    const defaultAfterOffset = 10;
    const defaultBeforeDate = addDays(defaultDate, defaultBeforeOffset);
    const defaultAfterDate = addDays(defaultDate, defaultAfterOffset);
    let signInUser;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, () => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = '강서23 마포 상암';
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
          body.contractorName = '(주)리모';
          body.contractorBusinessRegisterNumber = '123-56-78944';
          body.constructionStartDate = defaultBeforeDate;
          body.constructionEndDate = defaultAfterDate;
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    it('should return tongPlace what is modified state to In Operation', async () => {
      const parameterTongPlace = tongPlaceList[0];
      const tongPlace = await service.updateTongPlaceStateFromFindAPI(
        parameterTongPlace,
      );
      expect(tongPlace).not.toBeNull();
      expect(tongPlace.state).toEqual(TongPlaceStateEnum.IN_OPERATION);
    });
  });
  describe(`${TongPlacesService.name} setStateWhenStartDateAfterOrEqual & setStateWhenEndDateBeforeOrEqual & setStateWhenStartDateBetweenEndDate spec`, () => {
    const dataSize = 10;
    const defaultDate = new Date();
    const defaultBeforeOffset = -10;
    const defaultAfterOffset = 10;
    const defaultBeforeDate = addDays(defaultDate, defaultBeforeOffset);
    const defaultAfterDate = addDays(defaultDate, defaultAfterOffset);
    let signInUser;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, () => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = '강서23 마포 상암';
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
          body.contractorName = '(주)리모';
          body.contractorBusinessRegisterNumber = '123-56-78944';
          body.constructionStartDate = defaultBeforeDate;
          body.constructionEndDate = defaultAfterDate;
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    it('setStateWhenStartDateAfterOrEqual should return tongPlace what is modified state to In Operation', async () => {
      const parameterTongPlace = tongPlaceList[0];
      const tongPlace = service.setStateWhenStartDateAfterOrEqual(
        parameterTongPlace,
        defaultDate,
      );
      expect(tongPlace).not.toBeNull();
      expect(tongPlace.state).toEqual(TongPlaceStateEnum.IN_OPERATION);
    });
    it('setStateWhenStartDateAfterOrEqual should return tongPlace what is modified state NOT_STARTED', async () => {
      const parameterTongPlace = tongPlaceList[0];
      const notStartedDate = addDays(defaultDate, defaultBeforeOffset * 2);
      const tongPlace = service.setStateWhenStartDateAfterOrEqual(
        parameterTongPlace,
        notStartedDate,
      );
      expect(tongPlace).not.toBeNull();
      expect(tongPlace.state).toEqual(TongPlaceStateEnum.NOT_STARTED);
    });
    it('setStateWhenEndDateBeforeOrEqual should return tongPlace what is modified state to In Operation', async () => {
      const parameterTongPlace = tongPlaceList[0];
      const tongPlace = service.setStateWhenEndDateBeforeOrEqual(
        parameterTongPlace,
        defaultDate,
      );
      expect(tongPlace).not.toBeNull();
      expect(tongPlace.state).toEqual(TongPlaceStateEnum.IN_OPERATION);
    });
    it('setStateWhenEndDateBeforeOrEqual should return tongPlace what is modified state to COMPLETED', async () => {
      const parameterTongPlace = tongPlaceList[0];
      const completedDate = addDays(defaultDate, defaultAfterOffset * 2);
      const tongPlace = service.setStateWhenEndDateBeforeOrEqual(
        parameterTongPlace,
        completedDate,
      );
      expect(tongPlace).not.toBeNull();
      expect(tongPlace.state).toEqual(TongPlaceStateEnum.COMPLETED);
    });
    it('setStateWhenStartDateBetweenEndDate should return tongPlace what is modified state to In Operation', async () => {
      const parameterTongPlace = tongPlaceList[0];
      const tongPlace = service.setStateWhenEndDateBeforeOrEqual(
        parameterTongPlace,
        defaultDate,
      );
      expect(tongPlace).not.toBeNull();
      expect(tongPlace.state).toEqual(TongPlaceStateEnum.IN_OPERATION);
    });
    it('setStateWhenStartDateBetweenEndDate should return tongPlace what is modified state NOT_STARTED', async () => {
      const parameterTongPlace = tongPlaceList[0];
      const notStartedDate = addDays(defaultDate, defaultBeforeOffset * 2);
      const tongPlace = service.setStateWhenStartDateBetweenEndDate(
        parameterTongPlace,
        notStartedDate,
      );
      expect(tongPlace).not.toBeNull();
      expect(tongPlace.state).toEqual(TongPlaceStateEnum.NOT_STARTED);
    });
    it('setStateWhenStartDateBetweenEndDate should return tongPlace what is modified state to COMPLETED', async () => {
      const parameterTongPlace = tongPlaceList[0];
      const completedDate = addDays(defaultDate, defaultAfterOffset * 2);
      const tongPlace = service.setStateWhenEndDateBeforeOrEqual(
        parameterTongPlace,
        completedDate,
      );
      expect(tongPlace).not.toBeNull();
      expect(tongPlace.state).toEqual(TongPlaceStateEnum.COMPLETED);
    });
  });
  describe(`${TongPlacesService.name} orderSubscribePlan spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlaceList;
    let testSubscribePlan;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      const createSubscribePlanDto = new CreateSubscribePlanDto();
      createSubscribePlanDto.name = '테스트 결제 플랜';
      createSubscribePlanDto.description = '테스트 결제 플랜 설명';
      createSubscribePlanDto.duration = SubscriptionDuration.Annual;
      createSubscribePlanDto.price = 10000;
      testSubscribePlan = await subscribePlansService.createSubscribePlan(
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
          return service.createTongPlace(params);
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
      jest
        .spyOn(paymentsService, 'requestBillingKey')
        .mockImplementation(() => {
          return Promise.resolve(successResponse);
        });
      const testBillingKeyQuery = new RequestBillingKeyQueryDto();
      const testBillingKeyParams = new RequestBillingKeyParamsDto();
      testBillingKeyQuery.customerKey = tongPlaceList[0].uuid;
      testBillingKeyQuery.authKey = 'testAuth';
      testBillingKeyParams.responseStatus =
        RequestBillingAuthResponseEnum.success;
      await controller.addPaymentMethod(
        testBillingKeyQuery,
        testBillingKeyParams,
      );
    });
    it('should return payment', async () => {
      expect(true).toEqual(true);
    });
  });
  describe(`${TongPlacesService.name} changeAllowState spec`, () => {
    let user;
    let tongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const tongPlaceBody = new CreateTongPlaceBodyDto();
      tongPlaceBody.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBody.name = '강서23 마포 상암';
      tongPlaceBody.placeImg = 'image.png';
      tongPlaceBody.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBody.contractorName = '(주)리모';
      tongPlaceBody.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBody.constructionStartDate = new Date('2023-12-13');
      tongPlaceBody.constructionEndDate = new Date('2024-10-01');
      tongPlaceBody.address = '서울특별시 강남구';
      tongPlaceBody.addressDetail = '테헤란로77길';
      tongPlaceBody.tongPlaceNumber = '070-2481-7821';
      tongPlaceBody.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBody.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBody;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await service.createTongPlace(tongPlaceParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success change tong place allow state`, async () => {
        const params = new ChangeAllowStateBodyDto();
        params.allowState = PERMISSION_STATE.ALLOWED;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.changeAllowState(params);
        expect(result.allowState).toEqual(params.allowState);
        expect(result.allowStateSorting).toEqual(1);
      });
      it(`should return NotFoundException tong place`, async () => {
        const params = new ChangeAllowStateBodyDto();
        params.allowState = PERMISSION_STATE.ALLOWED;
        params.tongPlaceUUID = generateUUID();
        let isError = null;
        try {
          await service.changeAllowState(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success change tong place allow state`, async () => {
        const params = new ChangeAllowStateBodyDto();
        params.allowState = PERMISSION_STATE.DISALLOWED;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.changeAllowState(params);
        expect(result.allowState).toEqual(params.allowState);
        expect(result.allowStateSorting).toEqual(2);
      });
      it(`should return NotFoundException tong place`, async () => {
        const params = new ChangeAllowStateBodyDto();
        params.allowState = PERMISSION_STATE.ALLOWED;
        params.tongPlaceUUID = generateUUID();
        let isError = null;
        try {
          await service.changeAllowState(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
    });
  });
  describe(`${TongPlacesService.name} createTongPlaceInMongo spec`, () => {
    let user;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
    });
    it('should return created tongPlaceDocument', async () => {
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
      params.ownerUUID = user.uuid;
      const findOneUserOptions: FindOneOptions<User> = {
        select: UserWithProfileWithOutPasswordSelect,
        where: {
          uuid: params.ownerUUID,
        },
        relations: {
          profile: true,
        },
      };
      const owner = await usersRepository.findOne(findOneUserOptions);
      if (!owner) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
        });
      }

      const tongPlace = tongPlacesRepository.create();
      Object.entries(params.body).forEach(([key, value]) => {
        if (key.includes('contractor') && key.includes('Number')) return;
        tongPlace[key] = value;
      });
      tongPlace.owner = owner;
      await tongPlace.save();
      const result = await service.createTongPlaceInMongo(tongPlace);
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.name).toEqual(tongPlace.name);
      expect(result.uuid).toEqual(tongPlace.uuid);
    });
  });
  describe(`${TongPlacesService.name} upsertTongPlaceInMongo spec`, () => {
    const dataSize = 10;
    const defaultDate = new Date();
    const defaultBeforeOffset = -10;
    const defaultAfterOffset = 10;
    const defaultBeforeDate = addDays(defaultDate, defaultBeforeOffset);
    const defaultAfterDate = addDays(defaultDate, defaultAfterOffset);
    let signInUser;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, () => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = '강서23 마포 상암';
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
          body.contractorName = '(주)리모';
          body.contractorBusinessRegisterNumber = '123-56-78944';
          body.constructionStartDate = defaultBeforeDate;
          body.constructionEndDate = defaultAfterDate;
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    it('should return modified tongPlaceDocument', async () => {
      const modifyParams = {
        latitude: 80,
        longitude: 100,
        name: '수정된 현장.',
      };
      const parameterTongPlace = Object.assign({}, tongPlaceList[0]);
      parameterTongPlace.latitude = modifyParams.latitude;
      parameterTongPlace.longitude = modifyParams.longitude;
      parameterTongPlace.name = modifyParams.name;
      const tongPlace = await service.upsertTongPlaceInMongo(
        parameterTongPlace,
      );
      expect(tongPlace).not.toBeNull();
      expect(tongPlace._id).toBeDefined();
      expect(tongPlace.tongPlaceCoordinated).toBeDefined();
      const unsetTongPlace = Object.assign({}, parameterTongPlace);
      delete unsetTongPlace.latitude;
      delete unsetTongPlace.longitude;
      const unsetTongPlaceDocument = await service.upsertTongPlaceInMongo(
        unsetTongPlace,
      );
      expect(unsetTongPlaceDocument).toBeDefined();
      expect(
        unsetTongPlaceDocument.toJSON().tongPlaceCoordinated,
      ).not.toBeDefined();
    });
  });
});
