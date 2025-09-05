import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../handler/users/users.service';
import { User } from '../handler/users/entities/user.entity';
import { ConfigService } from '@nestjs/config';
import { JWTAlgorithm } from '../utils/EnvValidator';
import { DatabaseModule } from '../database/database.module';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import { ExecutionContext, ForbiddenException, Logger } from '@nestjs/common';
import { UsersController } from '../handler/users/users.controller';
import {
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PAYMENT_METHOD_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../constants/ProvideConstants';
import { PaymentMethodModule } from '../handler/payment-method/payment-method.module';
import { redisProviders } from '../redis/redis.provider';
import { ProfilesService } from '../handler/profiles/profiles.service';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import { ContractorPermissionProfilesService } from '../handler/contractor-permission-profiles/contractor-permission-profiles.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacePermissionProfilesService } from '../handler/tong-place-permission-profiles/tong-place-permission-profiles.service';
import { RedisService } from '../redis/redis.service';
import { PaymentMethodService } from '../handler/payment-method/payment-method.service';
import { Redis } from 'ioredis';
import { PaymentMethod } from '../handler/payment-method/entities/payment-method.entity';
import { TongPlace } from '../handler/tong-places/entities/tong-place.entity';
import { Profile } from '../handler/profiles/entities/profile.entity';
import { Contractor } from '../handler/contractors/entities/contractor.entity';
import { ContractorPermission } from '../handler/contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../handler/contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlacePermission } from '../handler/tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../handler/tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { RoleGuard } from './RoleGuard';
import { createTestUser, delay, isErrorNull } from '../utils/TestUtil';
import { CreateTongPlaceBodyDto } from '../handler/tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../handler/tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../handler/tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../handler/tong-places/enum/tong-place-type.enum';
import { UserSignInSuccessResponse } from '../handler/users/responses/user.success.response';
import { verifyJWT } from '../utils/JWTUtil';
import { removeBearerStringFromAuthorization } from '../utils/StringUtil';
import { AccessTokenSubjectEnum } from '../enums/accessTokenSubjectEnum';
import { createMock } from '@golevelup/ts-jest';
import { USER_TYPE } from '../handler/users/enum/user-type.enum';
import { PERMISSION_STATE } from '../settings/QuotaManager';
import { RoleGuardDTOFactory, TRole } from './dto/role-guard.dto';
import { CreateContractorPermissionDto } from '../handler/permissions/dto/create-permission.dto';
import { jobTitlesProvider } from '../handler/job-titles/job-titles.provider';
import { permissionsProviders } from '../group-providers/permissions.providers';
import { PermissionsService } from '../handler/permissions/permissions.service';
import { PartnerCompanyPermissionsService } from '../handler/partner-company-permissions/partner-company-permissions.service';
import { PartnerCompanyPermissionProfilesService } from '../handler/partner-company-permission-profiles/partner-company-permission-profiles.service';
import { TongPlacesController } from '../handler/tong-places/tong-places.controller';
import { ScheduleQueueModule } from '../handler/scehdule-queue/schedule-queue.module';
import { PaymentsModule } from '../handler/payments/payments.module';
import { SubscribePlansModule } from '../handler/subscribe-plans/subscribe-plans.module';
import { attendancesProviders } from '../group-providers/attendances.provider';
import { MulterService } from '../aws/multerStorageService/MulterStorageService';
import { teamsProviders } from '../group-providers/teams.providers';
import { ContractorsController } from '../handler/contractors/contractors.controller';
import { AuthorizationHeaderDTO } from '../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../types/AuthGuardDataTypes';
import { PartnerCompaniesService } from '../handler/partner-companies/partner-companies.service';
import { PartnerCompany } from '../handler/partner-companies/entities/partner-company.entity';
import { PartnerCompanyPermission } from '../handler/partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../handler/partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyJoinToTongPlacesService } from '../handler/partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { partnerCompanyJoinToTongPlacesProviders } from '../group-providers/partner-company-join-to-tong-places.providers';
import { MongodbModule } from '../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import { documentsProviders } from '../group-providers/documents.providers';
import { PaymentProcessor } from '../handler/scehdule-queue/payment.processor';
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
import { AttendanceProcessor } from '../handler/scehdule-queue/attendance.processor';
import { Queue } from 'bullmq';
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
import { TongPlaceStateProcessor } from '../handler/scehdule-queue/tong-place-state.processor';
import { Team } from '../handler/teams/entities/team.entity';
import { TongPlaceTeam } from '../handler/tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../handler/partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../handler/contractor-teams/entities/contractor-team.entity';
import { usersProviders } from '../group-providers/users.providers';
import { app } from 'firebase-admin';
import { CreateTongPlacesTransactionService } from '../handler/create-tong-places-transaction/create-tong-places-transaction.service';
import { FCMProcessor } from '../handler/scehdule-queue/fcm.processor';
import { InitializationProcessor } from '../handler/scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../handler/scehdule-queue/user-remove.processor';
import { AwsModule } from '../aws/aws.module';
import { RemoThrottlerModule } from '../handler/throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../handler/message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../handler/http.module';
import App = app.App;

describe('RoleGuard spec', () => {
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let usersController: UsersController;
  let contractorsController: ContractorsController;
  let tongPlacesController: TongPlacesController;
  let service: PaymentMethodService;
  let usersService: UsersService;
  let profilesService: ProfilesService;
  let permissionsService: PermissionsService;
  let contractorService: ContractorsService;
  let contractorPermissionsService: ContractorPermissionsService;
  let contractorPermissionProfilesService: ContractorPermissionProfilesService;
  let partnerCompaniesService: PartnerCompaniesService;
  let partnerCompanyPermissionsService: PartnerCompanyPermissionsService;
  let partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService;
  let tongPlaceService: TongPlacesService;
  let tongPlacePermissionsService: TongPlacePermissionsService;
  let tongPlacePermissionProfilesService: TongPlacePermissionProfilesService;
  let partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService;
  let redisService: RedisService;
  let multerService: MulterService;
  let redis: Redis;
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
  let paymentMethodRepository: Repository<PaymentMethod>;
  let tongPlaceRepository: Repository<TongPlace>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;

  let teamsRepository: Repository<Team>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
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
  const DummyIsOperatingNormallyInfo = {
    isOperatingNormally: true,
    status: null,
  };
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
      controllers: [
        TongPlacesController,
        UsersController,
        ContractorsController,
      ],
      providers: [
        UsersService,
        ...documentsProviders,
        ...permissionsProviders,
        ...redisProviders,
        ...usersProviders,
        ...partnerCompanyJoinToTongPlacesProviders,
        ...jobTitlesProvider,
        ...attendancesProviders,
        ...teamsProviders,
        CreateTongPlacesTransactionService,
        ProfilesService,
        ContractorsService,
        ContractorPermissionsService,
        ContractorPermissionProfilesService,
        TongPlacesService,
        TongPlacePermissionsService,
        TongPlacePermissionProfilesService,
        PartnerCompaniesService,
        PartnerCompanyJoinToTongPlacesService,
        ConfigService,
        RedisService,
        PaymentMethodService,
      ],
    }).compile();
    await module.init();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    usersController = module.get<UsersController>(UsersController);
    contractorsController = module.get<ContractorsController>(
      ContractorsController,
    );
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    usersService = module.get<UsersService>(UsersService);
    tongPlaceService = module.get<TongPlacesService>(TongPlacesService);
    profilesService = module.get<ProfilesService>(ProfilesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    contractorService = module.get<ContractorsService>(ContractorsService);
    contractorPermissionsService = module.get<ContractorPermissionsService>(
      ContractorPermissionsService,
    );
    contractorPermissionProfilesService =
      module.get<ContractorPermissionProfilesService>(
        ContractorPermissionProfilesService,
      );
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    partnerCompanyPermissionsService =
      module.get<PartnerCompanyPermissionsService>(
        PartnerCompanyPermissionsService,
      );
    partnerCompanyPermissionProfilesService =
      module.get<PartnerCompanyPermissionProfilesService>(
        PartnerCompanyPermissionProfilesService,
      );
    tongPlacePermissionsService = module.get<TongPlacePermissionsService>(
      TongPlacePermissionsService,
    );
    tongPlacePermissionProfilesService =
      module.get<TongPlacePermissionProfilesService>(
        TongPlacePermissionProfilesService,
      );
    partnerCompanyJoinToTongPlacesService =
      module.get<PartnerCompanyJoinToTongPlacesService>(
        PartnerCompanyJoinToTongPlacesService,
      );
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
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
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    service = module.get<PaymentMethodService>(PaymentMethodService);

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
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });

    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });

    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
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
  describe('RoleGuard spec', () => {
    let roleGuard: RoleGuard;
    let dummyUser:
      | {
          user: User;
          accessToken: string | null;
          refreshToken: string | null;
        }
      | User;
    let hasBeyondOrganizationRoleUser:
      | {
          user: User;
          accessToken: string | null;
          refreshToken: string | null;
        }
      | User;
    let hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUser:
      | {
          user: User;
          accessToken: string | null;
          refreshToken: string | null;
        }
      | User;
    let testTongPlace;
    let testPartnerCompany;
    let testContractor;
    const phone = '01000001234';
    const password = '123456';
    const hasBeyondOrganizationRoleUserPhone = '01000111234';
    const hasBeyondOrganizationRoleUserPassword = '123456';
    const hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUserPhone =
      '01012345678';
    const hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUserPassword =
      '123456';
    let accessTokenWithPermission;
    let accessTokenWIthOnlyConractorPermission;
    let accessTokenWithPartnerCompanyPermission;
    beforeEach(async () => {
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      roleGuard = new RoleGuard(
        tongPlaceService,
        permissionsService,
        contractorPermissionsService,
        contractorPermissionProfilesService,
        partnerCompanyPermissionsService,
        partnerCompanyPermissionProfilesService,
        tongPlacePermissionsService,
        tongPlacePermissionProfilesService,
        partnerCompanyJoinToTongPlacesService,
      );
      const createdUsers = await Promise.all([
        createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          phone,
          password,
        ),
        createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          hasBeyondOrganizationRoleUserPhone,
          hasBeyondOrganizationRoleUserPassword,
        ),
        createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUserPhone,
          hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUserPassword,
        ),
      ]);
      dummyUser = createdUsers[0];
      hasBeyondOrganizationRoleUser = createdUsers[1];
      hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUser = createdUsers[2];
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
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = (dummyUser as any).accessToken;
      const decoded: any = verifyJWT(
        (dummyUser as any).accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const createContractorMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });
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

      // dummyUser의 tongPlacePermission(OWNER) 생성됨
      testTongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        createContractorMockContext.switchToHttp().getRequest() as any,
      );
      await tongPlacePermissionsRepository.update(
        {
          tongPlace: Equal(testTongPlace.uuid),
          user: Equal(
            (
              dummyUser as {
                user: User;
                accessToken: string;
                refreshToken: string;
              }
            ).user.uuid,
          ),
        },
        { state: PERMISSION_STATE.ALLOWED },
      );
      const existContractorPermissions =
        await contractorPermissionsRepository.update(
          {
            uuid: Not(IsNull()),
          },
          { state: PERMISSION_STATE.ALLOWED },
        );
      testPartnerCompany = await partnerCompaniesService.createPartnerCompany({
        body: {
          name: '테스트 훌랄라 협력사',
          businessRegisterNumber: '21341231231',
          tongPlaceUUID: testTongPlace.uuid,
        },
        ownerUUID: (
          hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUser as unknown as UserSignInSuccessResponse
        ).user.uuid,
      });
      const testPartnerCompanyPermission =
        await partnerCompanyPermissionsService.createPartnerCompanyPermission({
          role: USER_TYPE.OWNER,
          state: PERMISSION_STATE.ALLOWED,
          userUUID: (
            hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUser as unknown as UserSignInSuccessResponse
          ).user.uuid,
          providerUUID: (
            hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUser as unknown as UserSignInSuccessResponse
          ).user.uuid,
          partnerCompanyUUID: testPartnerCompany.uuid,
        });
      const testJoinPartnerCompany =
        await partnerCompanyJoinToTongPlacesService.createPartnerCompanyJoinToTongPlace(
          {
            partnerCompanyUUID: testPartnerCompany.uuid,
            tongPlaceUUID: testTongPlace.uuid,
          },
        );
      testContractor = await contractorsRepository.findOne({
        where: { uuid: Not(IsNull()) },
      });
      const contractorPermissionParams = new CreateContractorPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.CO_OWNER,
        userUUID: (
          hasBeyondOrganizationRoleUser as unknown as UserSignInSuccessResponse
        ).user.uuid,
        providerUUID: (dummyUser as unknown as UserSignInSuccessResponse).user
          .uuid,
        contractorUUID: testContractor.uuid,
      });
      await contractorPermissionsService.createContractorPermission(
        contractorPermissionParams,
      );
      await contractorPermissionProfilesService.createContractorPermissionProfile(
        {
          state: PERMISSION_STATE.ALLOWED,
          userUUID: (
            hasBeyondOrganizationRoleUser as unknown as UserSignInSuccessResponse
          ).user.uuid,
          contractorUUID: testContractor.uuid,
        },
      );
      const [
        dummyUserSignInResult,
        hasBeyondOrganizationUserSignInResult,
        hasBeyondPartnerCompanyWhenResourceTypeTongPlaceSignInResult,
      ] = await Promise.all([
        usersController.signInUser({
          phone,
          password,
        }),
        usersController.signInUser({
          phone: hasBeyondOrganizationRoleUserPhone,
          password: hasBeyondOrganizationRoleUserPassword,
        }),
        usersController.signInUser({
          phone: hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUserPhone,
          password:
            hasBeyondPartnerCompanyWhenResourceTypeTongPlaceUserPassword,
        }),
      ]);
      accessTokenWithPermission = dummyUserSignInResult.accessToken;
      accessTokenWIthOnlyConractorPermission =
        hasBeyondOrganizationUserSignInResult.accessToken;
      accessTokenWithPartnerCompanyPermission =
        hasBeyondPartnerCompanyWhenResourceTypeTongPlaceSignInResult.accessToken;
    });
    it('should return true when TongPlace ResourceType(User has beyond role) ', async () => {
      jest.spyOn(roleGuard, 'getRequiredRoles').mockImplementation(() => [
        RoleGuardDTOFactory.build('body', 'tongPlaceUUID', TongPlace, {
          TongPlace: { roles: ['OWNER', 'CO_OWNER'], hierarchyStrength: 0 },
        }),
        RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
          Contractor: { roles: ['OWNER'], hierarchyStrength: 0 },
          TongPlace: { roles: ['CO_OWNER'], hierarchyStrength: 1 },
        }),
      ]);
      const authorization = `Bearer ${accessTokenWithPermission}`;
      const verified: any = verifyJWT(
        removeBearerStringFromAuthorization(authorization),
        process.env.JWT_SECRET,
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          issuer: process.env.HOST,
          algorithms: [process.env.JWT_ALG as JWTAlgorithm],
        },
      );
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: authorization,
              },
              params: {
                tongPlaceUUID: testTongPlace.uuid,
              },
              body: {
                tongPlaceUUID: testTongPlace.uuid,
              },
              decodedToken: {
                isPassAuthGuard: {
                  AuthGuard: true,
                },
                user: verified,
              },
              isOperatingNormallyInfo: DummyIsOperatingNormallyInfo,
            };
          },
        }),
      });
      const isAllowed = await roleGuard.canActivate(mockExecutionContext);
      expect(isAllowed).toBe(true);
    });
    it('should return true when TongPlace ResourceType(User has beyond organization role(has ContractorPermission related TongPlace)) ', async () => {
      jest.spyOn(roleGuard, 'getRequiredRoles').mockImplementation(() => [
        RoleGuardDTOFactory.build('body', 'tongPlaceUUID', TongPlace, {
          TongPlace: { roles: ['OWNER', 'CO_OWNER'], hierarchyStrength: 0 },
        }),
        RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
          Contractor: { roles: ['CO_OWNER'], hierarchyStrength: 0 },
          TongPlace: { roles: ['CO_OWNER'], hierarchyStrength: 1 },
        }),
      ]);
      const authorization = `Bearer ${accessTokenWIthOnlyConractorPermission}`;
      const verified: any = verifyJWT(
        removeBearerStringFromAuthorization(authorization),
        process.env.JWT_SECRET,
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          issuer: process.env.HOST,
          algorithms: [process.env.JWT_ALG as JWTAlgorithm],
        },
      );
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: authorization,
              },
              params: {
                tongPlaceUUID: testTongPlace.uuid,
              },
              body: {
                tongPlaceUUID: testTongPlace.uuid,
              },
              decodedToken: {
                isPassAuthGuard: {
                  AuthGuard: true,
                },
                user: verified,
              },
              isOperatingNormallyInfo: DummyIsOperatingNormallyInfo,
            };
          },
        }),
      });
      const isAllowed = await roleGuard.canActivate(mockExecutionContext);
      expect(isAllowed).toBe(true);
    });
    it('should return true when TongPlace ResourceType(User has beyond organization role(has PartnerCompanyPermission related TongPlace)) ', async () => {
      jest.spyOn(roleGuard, 'getRequiredRoles').mockImplementation(() => [
        RoleGuardDTOFactory.build('body', 'tongPlaceUUID', TongPlace, {
          TongPlace: { roles: ['OWNER', 'CO_OWNER'], hierarchyStrength: 0 },
        }),
        RoleGuardDTOFactory.build('params', 'tongPlaceUUID', TongPlace, {
          Contractor: { roles: ['CO_OWNER'], hierarchyStrength: 0 },
          PartnerCompany: { roles: [USER_TYPE.OWNER], hierarchyStrength: 1 },
          TongPlace: { roles: ['CO_OWNER'], hierarchyStrength: 2 },
        }),
      ]);
      const authorization = `Bearer ${accessTokenWithPartnerCompanyPermission}`;
      const verified: any = verifyJWT(
        removeBearerStringFromAuthorization(authorization),
        process.env.JWT_SECRET,
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          issuer: process.env.HOST,
          algorithms: [process.env.JWT_ALG as JWTAlgorithm],
        },
      );
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: authorization,
              },
              params: {
                tongPlaceUUID: testTongPlace.uuid,
              },
              body: {
                tongPlaceUUID: testTongPlace.uuid,
              },
              decodedToken: {
                isPassAuthGuard: {
                  AuthGuard: true,
                },
                user: verified,
              },
              isOperatingNormallyInfo: DummyIsOperatingNormallyInfo,
            };
          },
        }),
      });
      const isAllowed = await roleGuard.canActivate(mockExecutionContext);
      expect(isAllowed).toBe(true);
    });
    it('should return true when PartnerCompany ResourceType(User has beyond role) ', async () => {
      jest.spyOn(roleGuard, 'getRequiredRoles').mockImplementation(() => [
        RoleGuardDTOFactory.build(
          'body',
          'partnerCompanyUUID',
          PartnerCompany,
          {
            PartnerCompany: {
              roles: ['OWNER', 'CO_OWNER'],
              hierarchyStrength: 0,
            },
          },
        ),
        RoleGuardDTOFactory.build(
          'params',
          'partnerCompanyUUID',
          PartnerCompany,
          {
            PartnerCompany: { roles: ['OWNER'], hierarchyStrength: 0 },
            TongPlace: { roles: ['CO_OWNER'], hierarchyStrength: 1 },
          },
        ),
      ]);
      const authorization = `Bearer ${accessTokenWithPartnerCompanyPermission}`;
      const verified: any = verifyJWT(
        removeBearerStringFromAuthorization(authorization),
        process.env.JWT_SECRET,
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          issuer: process.env.HOST,
          algorithms: [process.env.JWT_ALG as JWTAlgorithm],
        },
      );
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: authorization,
              },
              params: {
                partnerCompanyUUID: testPartnerCompany.uuid,
              },
              body: {
                partnerCompanyUUID: testPartnerCompany.uuid,
              },
              decodedToken: {
                isPassAuthGuard: {
                  AuthGuard: true,
                },
                user: verified,
              },
              isOperatingNormallyInfo: DummyIsOperatingNormallyInfo,
            };
          },
        }),
      });
      const isAllowed = await roleGuard.canActivate(mockExecutionContext);
      expect(isAllowed).toBe(true);
    });
    it('should return true when PartnerCompany ResourceType(User has beyond organization role(has ContractorPermission related PartnerCompany)) ', async () => {
      jest.spyOn(roleGuard, 'getRequiredRoles').mockImplementation(() => [
        RoleGuardDTOFactory.build(
          'body',
          'partnerCompanyUUID',
          PartnerCompany,
          {
            PartnerCompany: {
              roles: ['OWNER', 'CO_OWNER'],
              hierarchyStrength: 0,
            },
          },
        ),
        RoleGuardDTOFactory.build(
          'params',
          'partnerCompanyUUID',
          PartnerCompany,
          {
            Contractor: { roles: [USER_TYPE.OWNER], hierarchyStrength: 0 },
            PartnerCompany: { roles: ['OWNER'], hierarchyStrength: 1 },
            TongPlace: { roles: ['CO_OWNER'], hierarchyStrength: 2 },
          },
        ),
      ]);
      const authorization = `Bearer ${accessTokenWithPermission}`;
      const verified: any = verifyJWT(
        removeBearerStringFromAuthorization(authorization),
        process.env.JWT_SECRET,
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          issuer: process.env.HOST,
          algorithms: [process.env.JWT_ALG as JWTAlgorithm],
        },
      );
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: authorization,
              },
              params: {
                partnerCompanyUUID: testPartnerCompany.uuid,
              },
              body: {
                partnerCompanyUUID: testPartnerCompany.uuid,
              },
              decodedToken: {
                isPassAuthGuard: {
                  AuthGuard: true,
                },
                user: verified,
              },
              isOperatingNormallyInfo: DummyIsOperatingNormallyInfo,
            };
          },
        }),
      });
      const isAllowed = await roleGuard.canActivate(mockExecutionContext);
      expect(isAllowed).toBe(true);
    });
    it('should return false when TongPlace ResourceType', async () => {
      const position = 'body';
      const parameterName = 'tongPlaceUUID';
      const role = {
        TongPlace: { roles: ['CO_OWNER' as TRole], hierarchyStrength: 0 },
      };
      jest
        .spyOn(roleGuard, 'getRequiredRoles')
        .mockImplementation(() => [
          RoleGuardDTOFactory.build(position, parameterName, TongPlace, role),
        ]);
      const authorization = `Bearer ${accessTokenWithPermission}`;
      const verified: any = verifyJWT(
        removeBearerStringFromAuthorization(authorization),
        process.env.JWT_SECRET,
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          issuer: process.env.HOST,
          algorithms: [process.env.JWT_ALG as JWTAlgorithm],
        },
      );
      const mockExecutionContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: {
                authorization: authorization,
              },
              body: {
                tongPlaceUUID: testTongPlace.uuid,
              },
              decodedToken: {
                isPassAuthGuard: {
                  AuthGuard: true,
                },
                user: verified,
              },
              isOperatingNormallyInfo: DummyIsOperatingNormallyInfo,
            };
          },
        }),
      });
      let isError = null;
      try {
        await roleGuard.canActivate(mockExecutionContext);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.response.message[0].failDescription).toEqual(
        `The API you requested only allows the following ${JSON.stringify(
          role,
        )} for the provided ${parameterName}:${
          testTongPlace.uuid
        } in the ${position}`,
      );
    });
  });
});
