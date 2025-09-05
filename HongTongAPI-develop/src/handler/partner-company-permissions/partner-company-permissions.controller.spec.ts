import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyPermissionsController } from './partner-company-permissions.controller';
import { PartnerCompanyPermissionsService } from './partner-company-permissions.service';
import { DataSource, In, IsNull, Not, Repository } from 'typeorm';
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
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PAYMENT_METHOD_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  SUBSCRIBE_PLAN_REPOSITORY,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyPermission } from './entities/partner-company-permission.entity';
import { ExecutionContext, ForbiddenException, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompanyPermissionsModule } from './partner-company-permissions.module';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { JobTitlesController } from '../job-titles/job-titles.controller';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TeamsController } from '../teams/teams.controller';
import { UsersController } from '../users/users.controller';
import { ContractorPermissionsController } from '../contractor-permissions/contractor-permissions.controller';
import { Redis } from 'ioredis';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { delay, Queue } from 'bullmq';
import { ContractorsService } from '../contractors/contractors.service';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { PaymentsService } from '../payments/payments.service';
import { SubscribePlansService } from '../subscribe-plans/subscribe-plans.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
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
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  CreateJobTitleDto,
  JobTitleCreator,
} from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CREATOR } from '../job-titles/enum/job-title-category.enum';
import { CreateContractorTeamBodyDto } from '../contractor-teams/dto/create-contractor-team.dto';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { CreatePartnerCompanyBodyDto } from '../partner-companies/dto/create-partner-company.dto';
import { genNumberStringThreePad } from '../../utils/StringUtil';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { CreateAccountDto } from '../users/dto/create-account.dto';
import { FindPartnerCompanyPermissionParamsDto } from './dto/find-partner-company-permission.dto';
import { ManagePartnerCompanyPermissionBodyDto } from './dto/manage-partner-company-permission.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { FORBIDDEN_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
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
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('PartnerCompanyPermissionsController', () => {
  let controller: PartnerCompanyPermissionsController;
  let contractorPermissionsController: ContractorPermissionsController;
  let tongPlacesController: TongPlacesController;
  let partnerCompaniesController: PartnerCompaniesController;
  let service: PartnerCompanyPermissionsService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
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
  let usersController: UsersController;
  let jobTitleController: JobTitlesController;
  let teamsController: TeamsController;

  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let paymentMethodService: PaymentMethodService;
  let paymentsService: PaymentsService;
  let subscribePlansService: SubscribePlansService;
  let tongPlacePermissionsService: TongPlacePermissionsService;
  let tongPlacesService: TongPlacesService;
  let redisService: RedisService;
  let multerService: MulterService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let paymentMethodRepository: Repository<PaymentMethod>;
  let subscribePlanRepository: Repository<SubscribePlan>;
  let teamsRepository: Repository<Team>;
  let teamPermissionRepository: Repository<TeamPermission>;
  let teamPermissionProfileRepository: Repository<TeamPermissionProfile>;
  let jobTitleRepository: Repository<JobTitle>;
  let partnerCompanyRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        JobTitlesController,
        TongPlacesController,
        TeamsController,
        UsersController,
        ContractorPermissionsController,
        PartnerCompaniesController,
        PartnerCompanyPermissionsController,
      ],
      providers: [
        ...permissionsProviders,
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...contractorPermissionsProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
        ...tongPlacesProviders,
        ...partnerCompaniesProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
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
          new Logger(PartnerCompanyPermissionsModule.name),
        ),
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
    controller = module.get<PartnerCompanyPermissionsController>(
      PartnerCompanyPermissionsController,
    );
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    jobTitleController = module.get(JobTitlesController);
    teamsController = module.get(TeamsController);
    partnerCompaniesController = module.get(PartnerCompaniesController);
    contractorPermissionsController = module.get(
      ContractorPermissionsController,
    );
    service = module.get<PartnerCompanyPermissionsService>(
      PartnerCompanyPermissionsService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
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
    paymentMethodService =
      module.get<PaymentMethodService>(PaymentMethodService);
    paymentsService = module.get<PaymentsService>(PaymentsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    subscribePlansService = module.get<SubscribePlansService>(
      SubscribePlansService,
    );
    tongPlacePermissionsService = module.get(TongPlacePermissionsService);
    tongPlacesService = module.get(TongPlacesService);
    contractorsService = module.get(ContractorsService);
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
    teamPermissionRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfileRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
    jobTitleRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    partnerCompanyRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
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
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionProfileRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyRepository.delete({
      uuid: Not(IsNull()),
    });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitleRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${PartnerCompanyPermissionsController.name} managePartnerCompanyPermission spec`, () => {
    const dataSize = 3;
    let ownerSignIn: createTestUserResult;
    let coOwner: createTestUserResult;
    let manager: createTestUserResult;
    let tongPlaceList;
    let contractorList;
    let jobTitleList;
    let contractorTeamList;
    let partnerCompanies;
    const testJobTitleNameList = ['과장', '차장', '부장', '전무', '상무'];
    beforeEach(async () => {
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      const testUserCreateResult = await Promise.all([
        createTestUser(usersController, multerService, redisService, true),
        createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01012345678',
          '123456',
        ),
        createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01059991239',
          '123456',
        ),
      ]);
      ownerSignIn = testUserCreateResult[0];
      coOwner = testUserCreateResult[1];
      manager = testUserCreateResult[2];
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = ownerSignIn.accessToken;
      const decoded: any = verifyJWT(
        ownerSignIn.accessToken,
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
      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const headers = new AuthorizationHeaderDTO();
          if (v === 0) headers.authorization = ownerSignIn.accessToken;
          if (v === 1) headers.authorization = coOwner.accessToken;
          if (v === 2) headers.authorization = manager.accessToken;
          const decoded: any = verifyJWT(
            headers.authorization,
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
          body.contractorBusinessRegisterNumber = `123-56-78${genNumberStringThreePad(
            k,
            v,
          )}`;
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          if (v === 0) params.ownerUUID = ownerSignIn.user.uuid;
          if (v === 1) params.ownerUUID = coOwner.user.uuid;
          if (v === 2) params.ownerUUID = manager.user.uuid;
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
          return tongPlacesController.createTongPlace(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace) => {
          if (tongPlace.uuid === tongPlaceList[0].uuid) return;
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.OWNER;
          permissionParams.userUUID = ownerSignIn.user.uuid;
          permissionParams.providerUUID = ownerSignIn.user.uuid;
          permissionParams.tongPlaceUUID = tongPlace.uuid;
          return tongPlacePermissionsService.createTongPlacePermission(
            permissionParams,
          );
        }),
      );
      await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace) => {
          if (tongPlace.uuid === tongPlaceList[2].uuid) return;
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.MANAGER;
          permissionParams.userUUID = manager.user.uuid;
          permissionParams.providerUUID = ownerSignIn.user.uuid;
          permissionParams.tongPlaceUUID = tongPlace.uuid;
          return tongPlacePermissionsService.createTongPlacePermission(
            permissionParams,
          );
        }),
      );

      tongPlaceList = await tongPlacesRepository.find({
        where: { uuid: In(tongPlaceList.map((tongPlace) => tongPlace.uuid)) },
      });
      contractorList = await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace) => {
          return tongPlace.contractor;
        }),
      );
      jobTitleList = await Promise.all(
        Array.from({ length: 5 }, (k, v) => {
          const body = new CreateJobTitleDto();
          body.category = 0;
          body.position = testJobTitleNameList[v];
          body.contractorUUID = contractorList[0].uuid;
          const param = new JobTitleCreator();
          param.creator = JOB_TITLE_CREATOR.CONTRACTOR;

          return jobTitleController.createJobTitle(body, param);
        }),
      );
      contractorTeamList = await Promise.all(
        Array.from({ length: 1 }, (k, v) => {
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = ownerSignIn.accessToken;
          const decoded: any = verifyJWT(
            ownerSignIn.accessToken,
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
          const params = new CreateContractorTeamBodyDto({
            name: `안전팀${v}`,
            contractorUUID: contractorList[0].uuid,
          });
          return teamsController.createContractorTeam(
            params,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      partnerCompanies = await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace, index: number) => {
          const body = new CreatePartnerCompanyBodyDto();
          body.name = `(주)모리${genNumberStringThreePad(0, index)}`;
          body.businessRegisterNumber = `123-456-${genNumberStringThreePad(
            0,
            index,
          )}`;
          body.tongPlaceUUID = tongPlace.uuid;
          body.contractorUUID = contractorList[0].uuid;
          const files = {
            logoImg: [
              {
                fieldname: 'logoImg',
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
          return partnerCompaniesController.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it('should return successfully modified permission', async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = ownerSignIn.accessToken;
      const decoded: any = verifyJWT(
        ownerSignIn.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      const contractorPermission = {};
      contractorPermission[contractorList[0].uuid] = [USER_TYPE.OWNER];
      decoded.permission = {
        Contractor: contractorPermission,
      };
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
      const params = new FindPartnerCompanyPermissionParamsDto();
      params.partnerCompanyUUID = partnerCompanies[0].uuid;
      const bodyParams = new ManagePartnerCompanyPermissionBodyDto();
      bodyParams.tongPlaceUUID = tongPlaceList[0].uuid;
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.OWNER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      const tongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.find({
          where: {
            userUUID: ownerSignIn.user.uuid,
          },
        });
      const phoneDto = new CreateAccountDto();
      phoneDto.phone = '010-5021-2304';
      phoneDto.locale = 'ko-KR';
      bodyParams.phone = phoneDto;
      const modifiedPermission =
        await controller.managePartnerCompanyPermission(
          params,
          bodyParams,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(modifiedPermission).toBeDefined();
      expect(modifiedPermission.partnerCompanyPermission.role).toEqual(
        bodyParams.role,
      );
      expect(modifiedPermission.partnerCompanyPermission.state).toEqual(
        PERMISSION_STATE.ALLOWED,
      );
      expect(modifiedPermission.partnerCompanyPermissionProfile).toBeDefined();
      expect(modifiedPermission.profile).toBeDefined();
    });
    it('should return successfully modified permission', async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = ownerSignIn.accessToken;
      const decoded: any = verifyJWT(
        ownerSignIn.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      const contractorPermission = {};
      contractorPermission[contractorList[0].uuid] = [USER_TYPE.OWNER];
      const partnerCompanyPermission = {};
      partnerCompanyPermission[partnerCompanies[1].uuid] = [
        USER_TYPE.COMMON_MEMBER,
      ];
      decoded.permission = {
        Contractor: contractorPermission,
        PartnerCompany: partnerCompanyPermission,
      };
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
      const params = new FindPartnerCompanyPermissionParamsDto();
      params.partnerCompanyUUID = partnerCompanies[0].uuid;
      const bodyParams = new ManagePartnerCompanyPermissionBodyDto();
      bodyParams.tongPlaceUUID = tongPlaceList[0].uuid;
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.OWNER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      const phoneDto = new CreateAccountDto();
      phoneDto.phone = '010-5021-2304';
      phoneDto.locale = 'ko-KR';
      bodyParams.phone = phoneDto;
      const modifiedPermission =
        await controller.managePartnerCompanyPermission(
          params,
          bodyParams,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(modifiedPermission).toBeDefined();
      expect(modifiedPermission.partnerCompanyPermission.role).toEqual(
        bodyParams.role,
      );
      expect(modifiedPermission.partnerCompanyPermission.state).toEqual(
        PERMISSION_STATE.ALLOWED,
      );
      expect(modifiedPermission.partnerCompanyPermissionProfile).toBeDefined();
      expect(modifiedPermission.profile).toBeDefined();
    });
    it(`should throw Forbidden Exception(${FORBIDDEN_RESPONSE_MESSAGE} Not exist allowed permissions. for manage ${USER_TYPE.CO_OWNER})`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = manager.accessToken;
      const decoded: any = verifyJWT(
        manager.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      const partnerCompanyPermission = {};
      partnerCompanyPermission[partnerCompanies[0].uuid] = [USER_TYPE.MANAGER];
      decoded.permission = {
        PartnerCompany: partnerCompanyPermission,
      };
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
      const params = new FindPartnerCompanyPermissionParamsDto();
      params.partnerCompanyUUID = partnerCompanies[0].uuid;
      const bodyParams = new ManagePartnerCompanyPermissionBodyDto();
      bodyParams.userUUID = coOwner.user.uuid;
      bodyParams.role = USER_TYPE.CO_OWNER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      let isError = null;
      try {
        await controller.managePartnerCompanyPermission(
          params,
          bodyParams,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.message).toEqual(
        `${FORBIDDEN_RESPONSE_MESSAGE} Not exist allowed permissions. for manage ${bodyParams.role}`,
      );
    });
    it(`should throw Forbidden Exception(${FORBIDDEN_RESPONSE_MESSAGE} Not exist allowed permissions. for manage ${USER_TYPE.CO_OWNER})`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = manager.accessToken;
      const decoded: any = verifyJWT(
        manager.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      const partnerCompanyPermission = {};
      partnerCompanyPermission[partnerCompanies[0].uuid] = [];
      decoded.permission = {
        PartnerCompany: partnerCompanyPermission,
      };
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
      const params = new FindPartnerCompanyPermissionParamsDto();
      params.partnerCompanyUUID = partnerCompanies[0].uuid;
      const bodyParams = new ManagePartnerCompanyPermissionBodyDto();
      bodyParams.userUUID = coOwner.user.uuid;
      bodyParams.role = USER_TYPE.CO_OWNER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      let isError = null;
      try {
        await controller.managePartnerCompanyPermission(
          params,
          bodyParams,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.message).toEqual(
        `${FORBIDDEN_RESPONSE_MESSAGE} Not exist allowed permissions. for manage ${bodyParams.role}`,
      );
    });
    it(`should throw Forbidden Exception(${FORBIDDEN_RESPONSE_MESSAGE} organization resource must have at least one owner permission.)`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = ownerSignIn.accessToken;
      const decoded: any = verifyJWT(
        ownerSignIn.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      const contractorPermission = {};
      contractorPermission[contractorList[0].uuid] = [USER_TYPE.OWNER];
      const partnerCompanyPermission = {};
      partnerCompanyPermission[partnerCompanies[0].uuid] = [USER_TYPE.MANAGER];
      decoded.permission = {
        Contractor: contractorPermission,
        PartnerCompany: partnerCompanyPermission,
      };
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
      const params = new FindPartnerCompanyPermissionParamsDto();
      params.partnerCompanyUUID = partnerCompanies[0].uuid;
      const bodyParams = new ManagePartnerCompanyPermissionBodyDto();
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.MANAGER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      let isError = null;
      try {
        await controller.managePartnerCompanyPermission(
          params,
          bodyParams,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ForbiddenException);
      expect(isError.message).toEqual(
        `${FORBIDDEN_RESPONSE_MESSAGE} organization resource must have at least one owner permission.`,
      );
    });
  });
});
