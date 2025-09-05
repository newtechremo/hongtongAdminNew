import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, Equal, In, IsNull, Not, Repository } from 'typeorm';
import { ExecutionContext, ForbiddenException, Logger } from '@nestjs/common';
import {
  isBeyondAuthority,
  isManageAllowedRole,
  isNotAllowedOwnerRestrictCondition,
} from './ManageRoleRestrictChecker';
import { UpsertContractorPermissionDto } from '../handler/contractor-permissions/dto/upsert-contractor-permission.dto';
import { PERMISSION_STATE } from '../settings/QuotaManager';
import { ContractorPermissionsController } from '../handler/contractor-permissions/contractor-permissions.controller';
import { TongPlacesController } from '../handler/tong-places/tong-places.controller';
import { ContractorPermissionsService } from '../handler/contractor-permissions/contractor-permissions.service';
import Redis from 'ioredis';
import { PaymentProcessor } from '../handler/scehdule-queue/payment.processor';
import { Queue } from 'bullmq';
import { UsersController } from '../handler/users/users.controller';
import { JobTitlesController } from '../handler/job-titles/job-titles.controller';
import { TeamsController } from '../handler/teams/teams.controller';
import { ContractorsService } from '../handler/contractors/contractors.service';
import { PaymentMethodService } from '../handler/payment-method/payment-method.service';
import { PaymentsService } from '../handler/payments/payments.service';
import { SubscribePlansService } from '../handler/subscribe-plans/subscribe-plans.service';
import { TongPlacePermissionsService } from '../handler/tong-place-permissions/tong-place-permissions.service';
import { TongPlacesService } from '../handler/tong-places/tong-places.service';
import { RedisService } from '../redis/redis.service';
import { MulterService } from '../aws/multerStorageService/MulterStorageService';
import { ContractorPermission } from '../handler/contractor-permissions/entities/contractor-permission.entity';
import { Contractor } from '../handler/contractors/entities/contractor.entity';
import { Profile } from '../handler/profiles/entities/profile.entity';
import { User } from '../handler/users/entities/user.entity';
import { ContractorPermissionProfile } from '../handler/contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlace } from '../handler/tong-places/entities/tong-place.entity';
import { TongPlacePermission } from '../handler/tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../handler/tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { PaymentMethod } from '../handler/payment-method/entities/payment-method.entity';
import { SubscribePlan } from '../handler/subscribe-plans/entities/subscribe-plan.entity';
import { Team } from '../handler/teams/entities/team.entity';
import { TeamPermission } from '../handler/team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../handler/team-permission-profiles/entities/team-permission-profile.entity';
import { JobTitle } from '../handler/job-titles/entities/job-title.entity';
import { usersProviders } from '../group-providers/users.providers';
import { profilesProviders } from '../group-providers/profiles.providers';
import { contractorsProviders } from '../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../group-providers/contractor-permissions.providers';
import { teamsProviders } from '../group-providers/teams.providers';
import { jobTitlesProviders } from '../group-providers/job-titles.providers';
import { tongPlacesProviders } from '../group-providers/tong-places.providers';
import { DatabaseModule } from '../database/database.module';
import { RemoLoggerModule } from '../logger/RemoLogger.module';
import { ContractorPermissionsModule } from '../handler/contractor-permissions/contractor-permissions.module';
import { ScheduleQueueModule } from '../handler/scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../handler/payment-method/payment-method.module';
import { PaymentsModule } from '../handler/payments/payments.module';
import { SubscribePlansModule } from '../handler/subscribe-plans/subscribe-plans.module';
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
} from '../constants/ProvideConstants';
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
import { createTestUser, delay, isErrorNull } from './TestUtil';
import { AuthorizationHeaderDTO } from '../base/refresh-token.dto';
import { verifyJWT } from './JWTUtil';
import { TAuthGuardDataTypes } from '../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../handler/tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../handler/tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../handler/tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../handler/tong-places/enum/tong-place-type.enum';
import { CreateTongPlacePermissionDto } from '../handler/permissions/dto/create-permission.dto';
import { USER_TYPE } from '../handler/users/enum/user-type.enum';
import {
  CreateJobTitleDto,
  JobTitleCreator,
} from '../handler/job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CREATOR } from '../handler/job-titles/enum/job-title-category.enum';
import { CreateContractorTeamBodyDto } from '../handler/contractor-teams/dto/create-contractor-team.dto';
import { FindContractorPermissionParamsDto } from '../handler/contractor-permissions/dto/find-contractor-permission.dto';
import { ManageContractorPermissionBodyDto } from '../handler/contractor-permissions/dto/manage-contractor-permission.dto';
import { FORBIDDEN_RESPONSE_MESSAGE } from '../constants/ErrorDescriptionConstants';
import { AttendanceProcessor } from '../handler/scehdule-queue/attendance.processor';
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
import { TongPlaceStateProcessor } from '../handler/scehdule-queue/tong-place-state.processor';
import { TongPlaceJobTitle } from '../handler/tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../handler/contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../handler/tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../handler/partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../handler/contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../handler/partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { InitializationProcessor } from '../handler/scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../handler/scehdule-queue/user-remove.processor';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../handler/scehdule-queue/fcm.processor';
import { AwsModule } from '../aws/aws.module';
import { RemoThrottlerModule } from '../handler/throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../handler/message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../handler/http.module';
import App = app.App;

describe('ManageRoleRestrictCheck functions spec', () => {
  let controller: ContractorPermissionsController;
  let tongPlacesController: TongPlacesController;
  let service: ContractorPermissionsService;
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
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...contractorPermissionsProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
        ...tongPlacesProviders,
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
        RemoLoggerModule.register(new Logger(ContractorPermissionsModule.name)),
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
    controller = module.get<ContractorPermissionsController>(
      ContractorPermissionsController,
    );
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    jobTitleController = module.get(JobTitlesController);
    teamsController = module.get(TeamsController);
    service = module.get<ContractorPermissionsService>(
      ContractorPermissionsService,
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

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permission profile
    await teamPermissionProfileRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitleRepository.delete({ uuid: Not(IsNull()) });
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
  describe(`isNotAllowedOwnerRestrictCondition spec`, () => {
    const dataSize = 1;
    let ownerSignIn;
    let coOwner;
    let manager;
    let tongPlaceList;
    let contractorList;
    let jobTitleList;
    let contractorTeamList;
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
          false,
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
          params.ownerUUID = ownerSignIn.user.uuid;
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
    });
    it(`should return true`, async () => {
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
      const requesterUUID = ownerSignIn.user.uuid;
      const params = new FindContractorPermissionParamsDto();
      params.contractorUUID = contractorList[0].uuid;
      const bodyParams = new ManageContractorPermissionBodyDto();
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.MANAGER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      const upsertContractorPermissionDto = new UpsertContractorPermissionDto();
      upsertContractorPermissionDto.contractorUUID = params.contractorUUID;
      upsertContractorPermissionDto.providerUUID = requesterUUID;
      Object.entries(bodyParams).forEach(([key, value]) => {
        if (
          key === 'role' ||
          key === 'userUUID' ||
          key === 'jobTitleUUID' ||
          key === 'teamUUID'
        ) {
          if (value !== undefined) {
            upsertContractorPermissionDto[key] = value as any;
          }
        }
      });
      upsertContractorPermissionDto.state =
        requesterUUID === upsertContractorPermissionDto.userUUID
          ? upsertContractorPermissionDto.role
            ? PERMISSION_STATE.ALLOWED
            : undefined
          : upsertContractorPermissionDto.role
          ? PERMISSION_STATE.REQUESTED
          : undefined;
      const isNotAllowedResult = isNotAllowedOwnerRestrictCondition(
        upsertContractorPermissionDto,
        [],
        bodyParams,
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(true);
    });
    it(`should return false`, async () => {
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
      const requesterUUID = ownerSignIn.user.uuid;
      const params = new FindContractorPermissionParamsDto();
      params.contractorUUID = contractorList[0].uuid;
      const bodyParams = new ManageContractorPermissionBodyDto();
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.OWNER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      const upsertContractorPermissionDto = new UpsertContractorPermissionDto();
      upsertContractorPermissionDto.contractorUUID = params.contractorUUID;
      upsertContractorPermissionDto.providerUUID = requesterUUID;
      Object.entries(bodyParams).forEach(([key, value]) => {
        if (
          key === 'role' ||
          key === 'userUUID' ||
          key === 'jobTitleUUID' ||
          key === 'teamUUID'
        ) {
          if (value !== undefined) {
            upsertContractorPermissionDto[key] = value as any;
          }
        }
      });
      upsertContractorPermissionDto.state =
        requesterUUID === upsertContractorPermissionDto.userUUID
          ? upsertContractorPermissionDto.role
            ? PERMISSION_STATE.ALLOWED
            : undefined
          : upsertContractorPermissionDto.role
          ? PERMISSION_STATE.REQUESTED
          : undefined;
      let isNotAllowedResult = isNotAllowedOwnerRestrictCondition(
        upsertContractorPermissionDto,
        ['Owner' as any, 'Owner' as any],
        bodyParams,
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(false);
      upsertContractorPermissionDto.userUUID = manager.user.uuid;
      upsertContractorPermissionDto.providerUUID = requesterUUID;
      isNotAllowedResult = isNotAllowedOwnerRestrictCondition(
        upsertContractorPermissionDto,
        ['Owner' as any],
        bodyParams,
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(false);
      upsertContractorPermissionDto.contractorUUID = params.contractorUUID;
      upsertContractorPermissionDto.userUUID = ownerSignIn.user.uuid;
      upsertContractorPermissionDto.providerUUID = requesterUUID;
      upsertContractorPermissionDto.role = USER_TYPE.OWNER;
      isNotAllowedResult = isNotAllowedOwnerRestrictCondition(
        upsertContractorPermissionDto,
        ['Owner' as any],
        bodyParams,
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(false);
      upsertContractorPermissionDto.role = undefined;
      bodyParams.role = undefined;
      isNotAllowedResult = isNotAllowedOwnerRestrictCondition(
        upsertContractorPermissionDto,
        ['Owner' as any],
        bodyParams,
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(false);
    });
    it(`should throw Forbidden Exception(${FORBIDDEN_RESPONSE_MESSAGE} contractor must have at least one owner permission.)`, async () => {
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
      const requesterUUID = ownerSignIn.user.uuid;
      const params = new FindContractorPermissionParamsDto();
      params.contractorUUID = contractorList[0].uuid;
      const bodyParams = new ManageContractorPermissionBodyDto();
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.MANAGER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      const upsertContractorPermissionDto = new UpsertContractorPermissionDto();
      upsertContractorPermissionDto.contractorUUID = params.contractorUUID;
      upsertContractorPermissionDto.providerUUID = requesterUUID;
      Object.entries(bodyParams).forEach(([key, value]) => {
        if (
          key === 'role' ||
          key === 'userUUID' ||
          key === 'jobTitleUUID' ||
          key === 'teamUUID'
        ) {
          if (value !== undefined) {
            upsertContractorPermissionDto[key] = value as any;
          }
        }
      });
      upsertContractorPermissionDto.state =
        requesterUUID === upsertContractorPermissionDto.userUUID
          ? upsertContractorPermissionDto.role
            ? PERMISSION_STATE.ALLOWED
            : undefined
          : upsertContractorPermissionDto.role
          ? PERMISSION_STATE.REQUESTED
          : undefined;
      let isError = null;
      try {
        isNotAllowedOwnerRestrictCondition(
          upsertContractorPermissionDto,
          ['Owner' as any],
          bodyParams,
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
  describe(`isBeyondAuthority spec`, () => {
    const dataSize = 1;
    let ownerSignIn;
    let coOwner;
    let manager;
    let tongPlaceList;
    let contractorList;
    let jobTitleList;
    let contractorTeamList;
    let ownerContractorPermissionList;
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
          false,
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
          params.ownerUUID = ownerSignIn.user.uuid;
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
      ownerContractorPermissionList = await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace) => {
          const permission = tongPlacePermissionsRepository.findOne({
            where: { tongPlace: Equal(tongPlace.uuid), role: USER_TYPE.OWNER },
          });
          return permission;
        }),
      );
      await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace) => {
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
    });
    it(`should return true`, async () => {
      const decoded: any = verifyJWT(
        ownerSignIn.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      const contractorPermission = {};
      contractorPermission[contractorList[0].uuid] = [USER_TYPE.MANAGER];
      decoded.permission = {
        Contractor: contractorPermission,
      };
      decodedToken.user = decoded;
      const requesterUUID = manager.user.uuid;
      const params = new FindContractorPermissionParamsDto();
      params.contractorUUID = contractorList[0].uuid;
      const bodyParams = new ManageContractorPermissionBodyDto();
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.OWNER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      const upsertContractorPermissionDto = new UpsertContractorPermissionDto();
      upsertContractorPermissionDto.contractorUUID = params.contractorUUID;
      upsertContractorPermissionDto.providerUUID = requesterUUID;
      Object.entries(bodyParams).forEach(([key, value]) => {
        if (
          key === 'role' ||
          key === 'userUUID' ||
          key === 'jobTitleUUID' ||
          key === 'teamUUID'
        ) {
          if (value !== undefined) {
            upsertContractorPermissionDto[key] = value as any;
          }
        }
      });
      upsertContractorPermissionDto.state =
        requesterUUID === upsertContractorPermissionDto.userUUID
          ? upsertContractorPermissionDto.role
            ? PERMISSION_STATE.ALLOWED
            : undefined
          : upsertContractorPermissionDto.role
          ? PERMISSION_STATE.REQUESTED
          : undefined;
      const isNotAllowedResult = isBeyondAuthority(
        ownerContractorPermissionList[0],
        contractorPermission[contractorList[0].uuid],
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(true);
    });
    it(`should return false`, async () => {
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
      const requesterUUID = ownerSignIn.user.uuid;
      const params = new FindContractorPermissionParamsDto();
      params.contractorUUID = contractorList[0].uuid;
      const bodyParams = new ManageContractorPermissionBodyDto();
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.OWNER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      const upsertContractorPermissionDto = new UpsertContractorPermissionDto();
      upsertContractorPermissionDto.contractorUUID = params.contractorUUID;
      upsertContractorPermissionDto.providerUUID = requesterUUID;
      Object.entries(bodyParams).forEach(([key, value]) => {
        if (
          key === 'role' ||
          key === 'userUUID' ||
          key === 'jobTitleUUID' ||
          key === 'teamUUID'
        ) {
          if (value !== undefined) {
            upsertContractorPermissionDto[key] = value as any;
          }
        }
      });
      upsertContractorPermissionDto.state =
        requesterUUID === upsertContractorPermissionDto.userUUID
          ? upsertContractorPermissionDto.role
            ? PERMISSION_STATE.ALLOWED
            : undefined
          : upsertContractorPermissionDto.role
          ? PERMISSION_STATE.REQUESTED
          : undefined;
      let isNotAllowedResult = isBeyondAuthority(
        ownerContractorPermissionList[0],
        contractorPermission[contractorList[0].uuid],
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(false);
      isNotAllowedResult = isBeyondAuthority(
        undefined,
        contractorPermission[contractorList[0].uuid],
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(false);
      isNotAllowedResult = isBeyondAuthority(ownerContractorPermissionList[0], [
        USER_TYPE.VIEWER,
      ]);
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(false);
      isNotAllowedResult = isBeyondAuthority(
        ownerContractorPermissionList[0],
        [],
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(false);
    });
  });
  describe(`isManageAllowedRole spec`, () => {
    const dataSize = 1;
    let ownerSignIn;
    let coOwner;
    let manager;
    let tongPlaceList;
    let contractorList;
    let jobTitleList;
    let contractorTeamList;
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
          false,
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
          params.ownerUUID = ownerSignIn.user.uuid;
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
    });
    it(`should return true`, async () => {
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
      const requesterUUID = ownerSignIn.user.uuid;
      const params = new FindContractorPermissionParamsDto();
      params.contractorUUID = contractorList[0].uuid;
      const bodyParams = new ManageContractorPermissionBodyDto();
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.MANAGER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      const upsertContractorPermissionDto = new UpsertContractorPermissionDto();
      upsertContractorPermissionDto.contractorUUID = params.contractorUUID;
      upsertContractorPermissionDto.providerUUID = requesterUUID;
      Object.entries(bodyParams).forEach(([key, value]) => {
        if (
          key === 'role' ||
          key === 'userUUID' ||
          key === 'jobTitleUUID' ||
          key === 'teamUUID'
        ) {
          if (value !== undefined) {
            upsertContractorPermissionDto[key] = value as any;
          }
        }
      });
      upsertContractorPermissionDto.state =
        requesterUUID === upsertContractorPermissionDto.userUUID
          ? upsertContractorPermissionDto.role
            ? PERMISSION_STATE.ALLOWED
            : undefined
          : upsertContractorPermissionDto.role
          ? PERMISSION_STATE.REQUESTED
          : undefined;
      let isNotAllowedResult = isManageAllowedRole(
        contractorPermission[contractorList[0].uuid],
        bodyParams.role,
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(true);
      bodyParams.role = USER_TYPE.CO_OWNER;
      isNotAllowedResult = isManageAllowedRole(
        [USER_TYPE.CO_OWNER],
        bodyParams.role,
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(true);
      bodyParams.role = USER_TYPE.MANAGER;
      isNotAllowedResult = isManageAllowedRole(
        [USER_TYPE.MANAGER],
        bodyParams.role,
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(true);
      bodyParams.role = USER_TYPE.VIEWER;
      isNotAllowedResult = isManageAllowedRole(
        [USER_TYPE.VIEWER],
        bodyParams.role,
      );
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(true);
    });
    it(`should return false`, async () => {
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
      const requesterUUID = ownerSignIn.user.uuid;
      const params = new FindContractorPermissionParamsDto();
      params.contractorUUID = contractorList[0].uuid;
      const bodyParams = new ManageContractorPermissionBodyDto();
      bodyParams.userUUID = ownerSignIn.user.uuid;
      bodyParams.role = USER_TYPE.MANAGER;
      bodyParams.jobTitleUUID = jobTitleList[0].uuid;
      const upsertContractorPermissionDto = new UpsertContractorPermissionDto();
      upsertContractorPermissionDto.contractorUUID = params.contractorUUID;
      upsertContractorPermissionDto.providerUUID = requesterUUID;
      Object.entries(bodyParams).forEach(([key, value]) => {
        if (
          key === 'role' ||
          key === 'userUUID' ||
          key === 'jobTitleUUID' ||
          key === 'teamUUID'
        ) {
          if (value !== undefined) {
            upsertContractorPermissionDto[key] = value as any;
          }
        }
      });
      upsertContractorPermissionDto.state =
        requesterUUID === upsertContractorPermissionDto.userUUID
          ? upsertContractorPermissionDto.role
            ? PERMISSION_STATE.ALLOWED
            : undefined
          : upsertContractorPermissionDto.role
          ? PERMISSION_STATE.REQUESTED
          : undefined;
      const isNotAllowedResult = isManageAllowedRole([], bodyParams.role);
      expect(isNotAllowedResult).not.toBeNull();
      expect(isNotAllowedResult).toEqual(false);
    });
  });
});
