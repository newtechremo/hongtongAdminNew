import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompaniesController } from './partner-companies.controller';
import { PartnerCompaniesService } from './partner-companies.service';
import { DataSource, Equal, In, IsNull, Not, Repository } from 'typeorm';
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
import { PartnerCompany } from './entities/partner-company.entity';
import {
  BadRequestException,
  ConflictException,
  ExecutionContext,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import Redis from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from './dto/create-partner-company.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { createJsonWebToken, verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { AccessTokenSubjectEnum } from '../../enums/accessTokenSubjectEnum';
import { AccessTokenExpiresInEnum } from '../../enums/accessTokenExpiresInEnum';
import { ContractorsService } from '../contractors/contractors.service';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { JobTitlesController } from '../job-titles/job-titles.controller';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TeamsController } from '../teams/teams.controller';
import { PartnerCompanyPermissionsController } from '../partner-company-permissions/partner-company-permissions.controller';
import { TongPlacePermissionsController } from '../tong-place-permissions/tong-place-permissions.controller';
import { ContractorsController } from '../contractors/contractors.controller';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { ContractorsModule } from '../contractors/contractors.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { delay, Queue } from 'bullmq';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { PaymentsService } from '../payments/payments.service';
import { SubscribePlansService } from '../subscribe-plans/subscribe-plans.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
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
import { FindResourcePermissionsQueryDto } from '../tong-places/dto/find-tong-place.dto';
import {
  FindOwnerParticipatedTongPlacePermissionListParamDto,
  FindPartnerCompanyDto,
} from './dto/find-partner-company.dto';
import { genNumberStringThreePad } from '../../utils/StringUtil';
import { CreateContractorTeamBodyDto } from '../contractor-teams/dto/create-contractor-team.dto';
import { JOB_TITLE_CREATOR } from '../job-titles/enum/job-title-category.enum';
import {
  CreateJobTitleDto,
  JobTitleCreator,
} from '../job-titles/dto/create-job-title.dto';
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  UpdatePartnerCompanyDto,
  UpdatePartnerCompanyNameBodyDto,
} from './dto/update-partner-company.dto';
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
} from './schemas/partner-company.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { CreatePartnerCompanyJoinToTongPlaceDto } from '../partner-company-join-to-tong-place/dto/create-partner-company-join-to-tong-place.dto';
import {
  GetTongPlaceQueryDto,
  SEARCH_TONG_PLACE_SORTING_KEY,
} from '../tong-places/dto/getTongPlaceByKeywordQuery.dto';
import { PermissionsService } from '../permissions/permissions.service';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
  SORT_DIRECTION_ENUM,
} from '../../settings/QuotaManager';
import { TongPlacePermissionDefaultSelect } from '../tong-place-permissions/constants/tong-place-permission.default-select';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('PartnerCompaniesController', () => {
  let controller: PartnerCompaniesController;
  let service: PartnerCompaniesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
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

  let usersController: UsersController;
  let tongPlacesController: TongPlacesController;
  let teamsController: TeamsController;
  let jobTitleController: JobTitlesController;

  let contractorsService: ContractorsService;
  let partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService;
  let paymentMethodService: PaymentMethodService;
  let paymentsService: PaymentsService;
  let subscribePlansService: SubscribePlansService;
  let tongPlacesService: TongPlacesService;
  let tongPlacePermissionsService: TongPlacePermissionsService;
  let permissionsService: PermissionsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let partnerCompanyJoinToTongPlacesRepository: Repository<PartnerCompanyJoinToTongPlace>;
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
        PartnerCompaniesController,
        PartnerCompanyPermissionsController,
        TongPlacePermissionsController,
        ContractorsController,
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...tongPlacesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...partnerCompaniesProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...partnerCompanyJoinToTongPlacesProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
        ...attendancesProviders,
        ...permissionsProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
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
        RemoLoggerModule.register(new Logger(ContractorsModule.name)),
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
    controller = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    service = module.get<PartnerCompaniesService>(PartnerCompaniesService);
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
    teamsController = module.get(TeamsController);
    jobTitleController = module.get(JobTitlesController);

    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompanyJoinToTongPlacesService =
      module.get<PartnerCompanyJoinToTongPlacesService>(
        PartnerCompanyJoinToTongPlacesService,
      );
    paymentMethodService =
      module.get<PaymentMethodService>(PaymentMethodService);
    paymentsService = module.get<PaymentsService>(PaymentsService);
    subscribePlansService = module.get<SubscribePlansService>(
      SubscribePlansService,
    );
    tongPlacesService = module.get(TongPlacesService);
    tongPlacePermissionsService = module.get(TongPlacePermissionsService);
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
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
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
    await partnerCompanyJoinToTongPlacesRepository.delete({
      uuid: Not(IsNull()),
    });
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
    await partnerCompaniesRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${PartnerCompaniesController.name} createPartnerCompany spec`, () => {
    let signInUser;
    let tongPlace;
    beforeEach(async () => {
      signInUser = await createTestUser(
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
      params.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
    });
    it(`should return success create partner company`, async () => {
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
      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      body.tongPlaceUUID = tongPlace.uuid;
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
      const result = await controller.createPartnerCompany(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      const defaultTeams = await partnerCompanyTeamsRepository.find({
        where: { partnerCompany: Equal(result.uuid) },
      });
      expect(defaultTeams.length).toEqual(2);
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID') || key.includes('Img')) return;
        expect(result[key]).toEqual(value);
      });
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      expect(result.logoImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumberImg).toBeDefined();
      const join = await partnerCompanyJoinToTongPlacesRepository.find();
      expect(join).not.toHaveLength(0);
      expect(join[0].partnerCompany).toEqual(result.uuid);
      expect(join[0].tongPlace).toEqual(tongPlace.uuid);

      const mongoPartnerCompany = await partnerCompanyModel.findOne({
        uuid: result.uuid,
      });
      expect(mongoPartnerCompany).toBeDefined();
      expect(mongoPartnerCompany.uuid).toEqual(result.uuid);
    });
    it(`should return success create partner company not files`, async () => {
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
      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      body.tongPlaceUUID = tongPlace.uuid;
      const files = {};
      const result = await controller.createPartnerCompany(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID') || key.includes('Img')) return;
        expect(result[key]).toEqual(value);
      });
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      expect(result.logoImg).toBeNull();
      expect(result.businessRegisterNumberImg).toBeNull();
      const join = await partnerCompanyJoinToTongPlacesRepository.find();
      expect(join).not.toHaveLength(0);
      expect(join[0].partnerCompany).toEqual(result.uuid);
      expect(join[0].tongPlace).toEqual(tongPlace.uuid);
    });
    it(`should return NotFoundException`, async () => {
      const invalidToken = createJsonWebToken(
        {
          user: {
            uuid: generateUUID(),
          },
        },
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          expiresIn: AccessTokenExpiresInEnum.ACCESS_TOKEN,
        },
      );
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = invalidToken;
      const decoded: any = verifyJWT(invalidToken, process.env.JWT_SECRET);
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
      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      body.tongPlaceUUID = tongPlace.uuid;
      const files = {};
      let isError = null;
      try {
        await controller.createPartnerCompany(
          body,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
    });
    it.skip(`should return ConflictException`, async () => {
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
      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      body.tongPlaceUUID = tongPlace.uuid;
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

      await controller.createPartnerCompany(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      let isError = null;
      try {
        await controller.createPartnerCompany(
          body,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ConflictException);
      expect(isError.message).toEqual(
        `${CONFLICT_RESPONSE_MESSAGE} create partner company.`,
      );
    });
    it(`should return success create partner company with contractor`, async () => {
      const contractorBodyParams = new CreateContractorBodyDto();
      contractorBodyParams.name = '(주)리모';
      contractorBodyParams.businessRegisterNumber = '123456789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBodyParams;
      contractorParams.ownerUUID = signInUser.user.uuid;
      const contractor = await contractorsService.createContractor(
        contractorParams,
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
      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      body.contractorUUID = contractor.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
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

      const result = await controller.createPartnerCompany(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID') || key.includes('Img')) return;
        expect(result[key]).toEqual(value);
      });
      expect(result.contractor).toBeDefined();
    });
  });
  describe(`${PartnerCompaniesController.name} findPartnerCompany spec`, () => {
    let signInUser;
    let tongPlace;
    let partnerCompany;
    beforeEach(async () => {
      signInUser = await createTestUser(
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
      params.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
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
      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      partnerCompanyBody.tongPlaceUUID = tongPlace.uuid;
      const files = {};
      partnerCompany = await controller.createPartnerCompany(
        partnerCompanyBody,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success find partner company info`, async () => {
      const params = new FindPartnerCompanyDto();
      params.partnerCompanyUUID = partnerCompany.uuid;
      const result = await controller.findPartnerCompany(params);
      expect(result.uuid).toEqual(partnerCompany.uuid);
    });
  });
  describe(`${PartnerCompaniesController.name} updatePartnerCompany spec`, () => {
    let signInUser;
    let partnerCompany;
    let tongPlace;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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
      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      partnerCompanyBody.tongPlaceUUID = tongPlace.uuid;
      partnerCompany = await controller.createPartnerCompany(
        partnerCompanyBody,
        {},
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success update partner company`, async () => {
      const params = new UpdatePartnerCompanyDto();
      params.address = '서울 강남구';
      params.latitude = 37.5283169;
      params.longitude = 126.9294254;
      const result = await controller.updatePartnerCompany(params);
      Object.entries(params).forEach(([key, value]) => {
        expect(result[key]).toEqual(value);
      });

      const mongoPartnerCompany = await partnerCompanyModel.findOne({
        uuid: partnerCompany.uuid,
      });
      expect(mongoPartnerCompany.partnerCompanyCoordinated).toBeDefined();
      expect(mongoPartnerCompany.partnerCompanyCoordinated).not.toBeNull();
      expect(
        mongoPartnerCompany.partnerCompanyCoordinated.coordinates,
      ).toBeDefined();
    });
    it(`BadRequestException include img params`, async () => {
      const params = new UpdatePartnerCompanyDto();
      params.logoImg = 'logoImg';

      let isError = null;
      try {
        await controller.updatePartnerCompany(params);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} logoImg or businessRegisterNumberImg update is not supported.`,
      );
    });
  });
  describe(`${PartnerCompaniesController.name} searchPartnerCompanyTongPlace spec`, () => {
    const dataSize = 10;
    let signInUser;
    let partnerCompany;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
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

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await service.createPartnerCompany(partnerCompanyParams);

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = '강서23 마포 상암';
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
          body.affiliatedCompany = 'test';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          return tongPlacesController.createTongPlace(
            body,
            {},
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );

      // 10개 tongPlace 중 5에만 partnerCompany 등록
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
    it(`should return success search partner company tong place`, async () => {
      await tongPlacesRepository.update(
        { uuid: tongPlaceList[2].uuid },
        {
          state: TongPlaceStateEnum.IN_OPERATION,
          allowState: PERMISSION_STATE.ALLOWED,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      await tongPlacesRepository.update(
        { uuid: tongPlaceList[1].uuid },
        {
          state: TongPlaceStateEnum.STOPPED,
          allowState: PERMISSION_STATE.ALLOWED,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      const query = new GetTongPlaceQueryDto();
      query.page = 1;
      query.count = 20;
      query.state = ['ALL'];
      const params = new FindPartnerCompanyDto();
      params.partnerCompanyUUID = partnerCompany.uuid;

      let result = await controller.searchPartnerCompanyTongPlace(
        query,
        params,
      );
      expect(result.partnerCompany.uuid).toEqual(partnerCompany.uuid);
      expect(result.count).toEqual(dataSize / 2);
      result.tongPlace.forEach((item) => {
        expect(item.owner).toBeDefined();
        expect(item.owner.name).toBeDefined();
        expect(item.owner.jobTitle).toBeDefined();
      });

      query.state = [TongPlaceStateEnum.STOPPED, TongPlaceStateEnum.COMPLETED];
      query.sortingKey = SEARCH_TONG_PLACE_SORTING_KEY.name;
      query.sortDirection = SORT_DIRECTION_ENUM.ASC;
      result = await controller.searchPartnerCompanyTongPlace(query, params);
      expect(result.count).toEqual(1);
      result.tongPlace.forEach((item) => {
        expect(query.state).toContain(item.state);
        expect(item.owner).toBeDefined();
        expect(item.owner.name).toBeDefined();
        expect(item.owner.jobTitle).toBeDefined();
      });
      query.allowState = PERMISSION_STATE.DISALLOWED;
      result = await controller.searchPartnerCompanyTongPlace(query, params);
      expect(result.count).toEqual(0);
    });
  });
  describe(`${PartnerCompaniesController.name} findPartnerCompanyOwnerAndCoOwnerAndManager spec`, () => {
    const dataSize = 3;
    let ownerSignIn;
    let coOwner;
    let manager;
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
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.VIEWER;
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
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.VIEWER;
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
          return controller.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it("should return PartnerCompany's owner & CoOwner permission list", async () => {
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
      const findPartnerCompanyDto = new FindPartnerCompanyDto();
      findPartnerCompanyDto.partnerCompanyUUID = partnerCompanies[0].uuid;
      const findTongPlaceQueryDto = new FindResourcePermissionsQueryDto();
      findTongPlaceQueryDto.withCount = true;
      const result =
        await controller.findPartnerCompanyOwnerAndCoOwnerAndManager(
          findPartnerCompanyDto,
          findTongPlaceQueryDto,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result).toBeDefined();
      expect(result.partnerCompanyPermissions.length).toEqual(1);
      expect(result.totalCount).toEqual(1);
    });
  });
  describe(`${PartnerCompaniesController.name} findOwnerParticipatedTongPlacePermissionList`, () => {
    const dataSize = 3;
    let ownerSignIn;
    let coOwner;
    let manager;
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
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.VIEWER;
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
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.VIEWER;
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
          return controller.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it('should return found list', async () => {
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
      const findOwnerParticipatedTongPlacePermissionListParamDto =
        new FindOwnerParticipatedTongPlacePermissionListParamDto();
      findOwnerParticipatedTongPlacePermissionListParamDto.partnerCompanyUUID =
        partnerCompanies[0].uuid;
      findOwnerParticipatedTongPlacePermissionListParamDto.userUUID =
        ownerSignIn.user.uuid;
      const findTongPlaceQueryDto = new FindResourcePermissionsQueryDto();
      findTongPlaceQueryDto.withCount = true;
      const result =
        await controller.findOwnerParticipatedTongPlacePermissionList(
          findOwnerParticipatedTongPlacePermissionListParamDto,
          findTongPlaceQueryDto,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result).toBeDefined();
      expect(result.tongPlacePermissionProfiles).toBeDefined();
      const tongPlacePermissions = await tongPlacePermissionsRepository.find({
        select: TongPlacePermissionDefaultSelect,
      });
      expect(result.totalCount).toBeDefined();
    });
  });
  describe(`${PartnerCompaniesController.name} updatePartnerCompanyName`, () => {
    const dataSize = 3;
    let ownerSignIn;
    let coOwner;
    let manager;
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
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.VIEWER;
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
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.VIEWER;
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
          return controller.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it('should return updated partnerCompany', async () => {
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
      const params = new FindPartnerCompanyDto();
      params.partnerCompanyUUID = partnerCompanies[0].uuid;
      const bodyParams = new UpdatePartnerCompanyNameBodyDto();
      bodyParams.name = '테스트 협력사 수정';
      const findOwnerParticipatedTongPlacePermissionListParamDto =
        new FindOwnerParticipatedTongPlacePermissionListParamDto();
      findOwnerParticipatedTongPlacePermissionListParamDto.partnerCompanyUUID =
        partnerCompanies[0].uuid;
      findOwnerParticipatedTongPlacePermissionListParamDto.userUUID =
        ownerSignIn.user.uuid;
      const findTongPlaceQueryDto = new FindResourcePermissionsQueryDto();
      findTongPlaceQueryDto.withCount = true;
      const result = await controller.updatePartnerCompanyName(
        params,
        bodyParams,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.partnerCompany).toBeDefined();
      expect(result.partnerCompany.name).toEqual(bodyParams.name);
    });
  });
});
