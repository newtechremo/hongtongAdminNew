import { Test, TestingModule } from '@nestjs/testing';
import { ContractorsController } from './contractors.controller';
import { ContractorsService } from './contractors.service';
import { DataSource, Equal, In, IsNull, Not, Repository } from 'typeorm';
import { Contractor } from './entities/contractor.entity';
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
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { ContractorsModule } from './contractors.module';
import { JobTitlesController } from '../job-titles/job-titles.controller';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TeamsController } from '../teams/teams.controller';
import { UsersController } from '../users/users.controller';
import { ContractorPermissionsController } from '../contractor-permissions/contractor-permissions.controller';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { PartnerCompanyPermissionsController } from '../partner-company-permissions/partner-company-permissions.controller';
import { TongPlacePermissionsController } from '../tong-place-permissions/tong-place-permissions.controller';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { Queue } from 'bullmq';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { PaymentsService } from '../payments/payments.service';
import { SubscribePlansService } from '../subscribe-plans/subscribe-plans.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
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
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { Redis } from 'ioredis';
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
  delay,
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
import { genNumberStringThreePad } from '../../utils/StringUtil';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  CreateJobTitleDto,
  JobTitleCreator,
} from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CREATOR } from '../job-titles/enum/job-title-category.enum';
import { CreateContractorTeamBodyDto } from '../contractor-teams/dto/create-contractor-team.dto';
import { CreatePartnerCompanyBodyDto } from '../partner-companies/dto/create-partner-company.dto';
import {
  FindResourcePermissionsQueryDto,
  FindTongPlaceDto,
  SearchResourcePermissionsWithKeywordQueryDto,
} from '../tong-places/dto/find-tong-place.dto';
import {
  FindContractorDto,
  FindOneContractorPermissionParamDto,
  FindOwnerParticipatedTongPlacePermissionListParamDto,
} from './dto/find-contractor.dto';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
  SORT_DIRECTION_ENUM,
} from '../../settings/QuotaManager';
import { TongPlacePermissionProfilesService } from '../tong-place-permission-profiles/tong-place-permission-profiles.service';
import { CreateTongPlacePermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { instanceToPlain } from 'class-transformer';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import {
  GetTongPlaceQueryDto,
  SEARCH_TONG_PLACE_SORTING_KEY,
} from '../tong-places/dto/getTongPlaceByKeywordQuery.dto';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import {
  ContractorDocument,
  ContractorSchema,
} from './schemas/contractor.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from './dto/create-contractor.dto';
import { UpdateContractorDto } from './dto/update-contractor.dto';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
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
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('ContractorsController', () => {
  let controller: ContractorsController;
  let service: ContractorsService;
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
  let contractorPermissionsController: ContractorPermissionsController;
  let tongPlacesController: TongPlacesController;
  let partnerCompaniesController: PartnerCompaniesController;
  let usersController: UsersController;
  let jobTitleController: JobTitlesController;
  let teamsController: TeamsController;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let paymentMethodService: PaymentMethodService;
  let paymentsService: PaymentsService;
  let subscribePlansService: SubscribePlansService;
  let tongPlacePermissionsService: TongPlacePermissionsService;
  let tongPlacePermissionProfilesService: TongPlacePermissionProfilesService;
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
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
        ...attendancesProviders,
        ...permissionsProviders,
        ...permissionsProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
        ...partnerCompaniesProviders,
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
    controller = module.get<ContractorsController>(ContractorsController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    jobTitleController = module.get(JobTitlesController);
    teamsController = module.get(TeamsController);
    partnerCompaniesController = module.get(PartnerCompaniesController);
    contractorPermissionsController = module.get(
      ContractorPermissionsController,
    );
    service = module.get<ContractorsService>(ContractorsService);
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
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    subscribePlansService = module.get<SubscribePlansService>(
      SubscribePlansService,
    );
    tongPlacePermissionsService = module.get(TongPlacePermissionsService);
    tongPlacePermissionProfilesService = module.get(
      TongPlacePermissionProfilesService,
    );
    tongPlacesService = module.get(TongPlacesService);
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

    // permission, permission profile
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

    // resource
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
  describe(`${ContractorsController.name} updateContractor spec`, () => {
    let user: createTestUserResult;
    let contractor;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = body;
      contractorParams.ownerUUID = user.uuid;
      contractor = await service.createContractor(contractorParams);
    });
    it(`should return success update contractor`, async () => {
      await contractorsRepository.update(
        { uuid: contractor.uuid },
        { allowState: PERMISSION_STATE.ALLOWED },
      );
      const params = new UpdateContractorDto();
      params.contractorUUID = contractor.uuid;
      params.address = '서울 강남구';
      params.latitude = 37.5283169;
      params.longitude = 126.9294254;
      const result = await controller.updateContractor(params);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(result[key]).toEqual(value);
      });

      const mongoContractor = await contractorModel.findOne({
        uuid: contractor.uuid,
      });
      expect(mongoContractor.contractorCoordinated).toBeDefined();
      expect(mongoContractor.contractorCoordinated).not.toBeNull();
      expect(mongoContractor.contractorCoordinated.coordinates).toBeDefined();
    });
    it(`BadRequestException include img params`, async () => {
      await contractorsRepository.update(
        { uuid: contractor.uuid },
        { allowState: PERMISSION_STATE.ALLOWED },
      );
      const params = new UpdateContractorDto();
      params.logoImg = 'logoImg';

      let isError = null;
      try {
        await controller.updateContractor(params);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} logoImg or businessRegisterNumberImg update is not supported.`,
      );
    });
    it(`BadRequestException not allowed contractor`, async () => {
      const params = new UpdateContractorDto();
      params.contractorUUID = contractor.uuid;
      params.address = '서울 강남구';

      let isError = null;
      try {
        await controller.updateContractor(params);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} need allow.`,
      );
    });
  });
  describe(`${ContractorsController.name} searchContractorTongPlace spec`, () => {
    let provider: createTestUserResult;
    let user: createTestUserResult;
    let tongPlace;
    let tongPlace2;
    let contractor;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01044445555',
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });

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

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-01-01');
      body.constructionEndDate = new Date('2050-10-01');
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
      tongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      // 첫 시공사, 현장 권한 업데이트
      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      // 다른 유저의 기존 시공사로 현장 생성
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = user.accessToken;
      const decoded2: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
      const decodedToken2: TAuthGuardDataTypes = {};
      decodedToken2.user = decoded2;
      const mockContext2 = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: headers2,
              decodedToken: decodedToken2,
            };
          },
        }),
      });

      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '성북123';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2050-10-01');
      body.address = '서울특별시 성북구';
      body.addressDetail = '동소문로';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      tongPlace2 = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success search contractor tong place`, async () => {
      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          state: TongPlaceStateEnum.IN_OPERATION,
          allowState: PERMISSION_STATE.ALLOWED,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      await tongPlacesRepository.update(
        { uuid: tongPlace2.uuid },
        {
          state: TongPlaceStateEnum.STOPPED,
          allowState: PERMISSION_STATE.ALLOWED,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      const query = new GetTongPlaceQueryDto();
      query.page = 1;
      query.count = 20;
      query.state = [TongPlaceStateEnum.IN_OPERATION];
      const params = new FindContractorDto();
      params.contractorUUID = contractor.uuid;

      let result = await controller.searchContractorTongPlace(query, params);
      expect(result.contractor.uuid).toEqual(contractor.uuid);
      expect(result.count).toEqual(1);
      result.tongPlace.forEach((item) => {
        expect(item.state).toEqual(TongPlaceStateEnum.IN_OPERATION);
        expect(item.owner).toBeDefined();
        expect(item.owner.name).toBeDefined();
        expect(item.owner.jobTitle).toBeDefined();
      });

      query.state = [TongPlaceStateEnum.STOPPED, TongPlaceStateEnum.COMPLETED];
      query.sortingKey = SEARCH_TONG_PLACE_SORTING_KEY.name;
      query.sortDirection = SORT_DIRECTION_ENUM.ASC;
      result = await controller.searchContractorTongPlace(query, params);
      expect(result.count).toEqual(1);
      result.tongPlace.forEach((item) => {
        expect(query.state).toContain(item.state);
        expect(item.owner).toBeDefined();
        expect(item.owner.name).toBeDefined();
        expect(item.owner.jobTitle).toBeDefined();
      });
      query.allowState = PERMISSION_STATE.DISALLOWED;
      result = await controller.searchContractorTongPlace(query, params);
      expect(result.count).toEqual(0);
    });
  });
  describe(`${ContractorsController.name} changeExistingContractorTongPlaceAllowState spec`, () => {
    let provider: createTestUserResult;
    let user: createTestUserResult;
    let tongPlace;
    let tongPlace2;
    let contractor;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01044445555',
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
      tongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      // 첫 시공사, 현장 권한 업데이트 (OWNER: provider)
      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      // 다른 유저의 기존 시공사로 현장 생성
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = user.accessToken;
      const decoded2: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
      const decodedToken2: TAuthGuardDataTypes = {};
      decodedToken2.user = decoded2;
      const mockContext2 = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: headers2,
              decodedToken: decodedToken2,
            };
          },
        }),
      });

      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '성북123';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 성북구';
      body.addressDetail = '동소문로';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const files2 = {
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
      tongPlace2 = await tongPlacesController.createTongPlace(
        body,
        files2,
        mockContext2.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success update allowState`, async () => {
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
      const updateBody = new ChangeAllowStateBodyDto();
      updateBody.allowState = PERMISSION_STATE.ALLOWED;
      updateBody.contractorUUID = contractor.uuid;
      updateBody.tongPlaceUUID = tongPlace2.uuid;
      const result =
        await controller.changeExistingContractorTongPlaceAllowState(
          updateBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result.allowState).toEqual(updateBody.allowState);

      /**
       * provider가 tongPlace1 생성
       * user가 tongPlace2 생성 -> provider가 승인해주면서 tongPlace2에 대한 CO_OWNER 가짐
       */
      const [
        tongPlacePermission,
        tongPlacePermissionProfile,
        contractorPermission,
        contractorPermissionProfile,
      ] = await Promise.all([
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
      ]);
      expect(tongPlacePermission).toHaveLength(3);
      expect(contractorPermission).toHaveLength(2);
      tongPlacePermission.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        if (
          item.user === provider.user.uuid &&
          item.tongPlace === tongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === provider.user.uuid &&
          item.tongPlace === tongPlace2.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === user.user.uuid &&
          item.tongPlace === tongPlace2.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        }
      });
      tongPlacePermissionProfile.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
      });
      contractorPermission.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        if (item.user === provider.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (item.user === user.user.uuid) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        }
      });
      contractorPermissionProfile.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
      });
    });
    it(`should return success update allowState DISALLOWED`, async () => {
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
      const updateBody = new ChangeAllowStateBodyDto();
      updateBody.allowState = PERMISSION_STATE.DISALLOWED;
      updateBody.contractorUUID = contractor.uuid;
      updateBody.tongPlaceUUID = tongPlace2.uuid;
      const result =
        await controller.changeExistingContractorTongPlaceAllowState(
          updateBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result.allowState).toEqual(updateBody.allowState);
      const [
        tongPlacePermission,
        tongPlacePermissionProfile,
        contractorPermission,
        contractorPermissionProfile,
      ] = await Promise.all([
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
      ]);
      tongPlacePermission.forEach((item) => {
        if (item.tongPlace === tongPlace.uuid) {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        } else if (item.tongPlace === tongPlace2.uuid) {
          expect(item.state).toEqual(updateBody.allowState);
        }
      });
      tongPlacePermissionProfile.forEach((item) => {
        if (item.tongPlace === tongPlace.uuid) {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        } else if (item.tongPlace === tongPlace2.uuid) {
          expect(item.state).toEqual(updateBody.allowState);
        }
      });
      contractorPermission.forEach((item) => {
        if (item.user === provider.user.uuid) {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        } else if (item.user === user.user.uuid) {
          expect(item.state).toEqual(updateBody.allowState);
        }
      });
      contractorPermissionProfile.forEach((item) => {
        if (item.user === provider.user.uuid) {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        } else if (item.user === user.user.uuid) {
          expect(item.state).toEqual(updateBody.allowState);
        }
      });
    });
  });
  describe(`${ContractorsController.name} changeExistingContractorTongPlaceAllowState owner create another tong place spec`, () => {
    let provider: createTestUserResult;
    let tongPlace;
    let tongPlace2;
    let contractor;
    beforeEach(async () => {
      provider = await createTestUser(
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
      jest
        .spyOn(tongPlaceStateProcessor, 'processTongPlaceStateQueue')
        .mockImplementation(() => {
          return Promise.resolve({
            message: 'tongPlaceStateProcessor success mocking.',
          });
        });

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
      tongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      // 첫 시공사, 현장 권한 업데이트
      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      // OWNER가 기존 시공사로 새로운 현장 생성
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '성북123';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 성북구';
      body.addressDetail = '동소문로';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const files2 = {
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
      tongPlace2 = await tongPlacesController.createTongPlace(
        body,
        files2,
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success update allowState`, async () => {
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
      const updateBody = new ChangeAllowStateBodyDto();
      updateBody.allowState = PERMISSION_STATE.ALLOWED;
      updateBody.contractorUUID = contractor.uuid;
      updateBody.tongPlaceUUID = tongPlace2.uuid;
      const result =
        await controller.changeExistingContractorTongPlaceAllowState(
          updateBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result.allowState).toEqual(updateBody.allowState);
      const [
        tongPlacePermission,
        tongPlacePermissionProfile,
        contractorPermission,
        contractorPermissionProfile,
      ] = await Promise.all([
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
      ]);
      expect(contractorPermission[0].role).toEqual(USER_TYPE.OWNER);
      tongPlacePermission.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(item.role).toEqual(USER_TYPE.OWNER);
      });
      tongPlacePermissionProfile.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
      });
      contractorPermission.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
      });
      contractorPermissionProfile.forEach((item) => {
        expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
      });
    });
  });
  describe(`${ContractorsController.name} findContractorOwnerAndCoOwnerAndManager spec`, () => {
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
          return partnerCompaniesController.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it("should return Contractor's owner & CoOwner permission list", async () => {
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
      const findContractorDto = new FindContractorDto();
      findContractorDto.contractorUUID = contractorList[0].uuid;
      const findTongPlaceQueryDto = new FindResourcePermissionsQueryDto();
      findTongPlaceQueryDto.withCount = true;
      const result = await controller.findContractorOwnerAndCoOwnerAndManager(
        findContractorDto,
        findTongPlaceQueryDto,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.contractorPermissions.length).toEqual(0);
      expect(result.ownerPermissions.length).toEqual(1);
      expect(result.totalCount).toEqual(1);
    });
  });
  describe(`${ContractorsController.name} findOneContractorOwnerAndCoOwnerAndManager spec`, () => {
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
          body.contractorName = `(주)리모${v}`;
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
          return partnerCompaniesController.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it("should return Contractor's owner & CoOwner permission", async () => {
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
      const findContractorDto = new FindOneContractorPermissionParamDto();
      findContractorDto.contractorUUID = contractorList.find(
        (contractor) => contractor.name === `(주)리모${0}`,
      ).uuid;
      findContractorDto.userUUID = ownerSignIn.user.uuid;
      const result =
        await controller.findOneContractorOwnerAndCoOwnerAndManager(
          findContractorDto,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result).toBeDefined();
      expect(result).not.toBeNull();
      expect(result.uuid).toBeDefined();
      expect(result.user).not.toBeNull();
      expect(result.user.uuid).toEqual(findContractorDto.userUUID);
      expect(result.role).toBeDefined();
      expect(result.contractor).toBeDefined();
      expect(result.contractor).not.toBeNull();
      expect(result.contractor.uuid).toEqual(findContractorDto.contractorUUID);
    });
  });
  describe(`${ContractorsController.name} findOwnerParticipatedTongPlacePermissionList`, () => {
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
          body.contractorName = `(주)리모${v}`;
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
          return partnerCompaniesController.createPartnerCompany(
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
      const updateResults = await Promise.all([
        partnerCompanyPermissionsRepository.update(
          { user: Equal(ownerSignIn.user.uuid) },
          { state: PERMISSION_STATE.ALLOWED },
        ),
        partnerCompanyPermissionProfilesRepository.update(
          { user: Equal(ownerSignIn.user.uuid) },
          { state: PERMISSION_STATE.ALLOWED },
        ),
        tongPlacePermissionsRepository.update(
          { user: Equal(ownerSignIn.user.uuid) },
          { state: PERMISSION_STATE.ALLOWED },
        ),
        tongPlacePermissionProfilesRepository.update(
          { userUUID: Equal(ownerSignIn.user.uuid) },
          { state: PERMISSION_STATE.ALLOWED },
        ),
      ]);
      const findOwnerParticipatedTongPlacePermissionListParamDto =
        new FindOwnerParticipatedTongPlacePermissionListParamDto();
      findOwnerParticipatedTongPlacePermissionListParamDto.contractorUUID =
        contractorList.find(
          (contractor: any) => contractor.name === '(주)리모0',
        ).uuid;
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
      /**
       * @TODO ALLOWED 인 것만 찾도록 수정 된거에 맞게 테스트 수정.
       */
      expect(result.tongPlacePermissionProfiles.length).toEqual(1);
      expect(result.tongPlacePermissionProfiles[0].roles).toBeInstanceOf(Array);
      expect(result.totalCount).toBeDefined();
      expect(result.totalCount).toEqual(1);
    });
  });
  describe.skip(`${ContractorsController.name} searchParticipatedUsers`, () => {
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
          body.contractorName = `(주)리모${v}`;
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
      const addTongPlaceList = await Promise.all(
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
          body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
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
      const ownerMultiplePermissions = await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace) => {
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

      await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace, index: number) => {
          const permissionParams = new CreateTongPlacePermissionProfileDto();
          permissionParams.userUUID = ownerSignIn.user.uuid;
          permissionParams.contractorUUID = permissionParams.tongPlaceUUID =
            tongPlace.uuid;
          permissionParams.contractorUUID = contractorList[index].uuid;
          return tongPlacePermissionProfilesService.createTongPlacePermissionProfile(
            permissionParams,
          );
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
      await Promise.all(
        ownerMultiplePermissions.map((ownerPermission) => {
          return tongPlacePermissionsService.upsertTongPlacePermission(
            undefined,
            null,
            {
              tongPlaceUUID: ownerPermission.tongPlace.uuid
                ? ownerPermission.tongPlace.uuid
                : ownerPermission.tongPlace,
              role: 'OWNER',
              userUUID: ownerPermission.user.uuid
                ? ownerPermission.user.uuid
                : ownerPermission.user,
              providerUUID: ownerPermission.user.uuid,
              state: PERMISSION_STATE.ALLOWED,
              jobTitleUUID: jobTitleList[0].uuid,
              teamUUID: contractorTeamList[0].uuid,
            },
          );
        }),
      );
      const plainOwnerMultiplePermissions = instanceToPlain(
        ownerMultiplePermissions,
      );
      const second = await Promise.all(
        plainOwnerMultiplePermissions.map((ownerPermission) => {
          return tongPlacePermissionProfilesService.upsertTongPlacePermission(
            undefined,
            null,
            {
              tongPlaceUUID: ownerPermission.tongPlace.uuid
                ? ownerPermission.tongPlace.uuid
                : ownerPermission.tongPlace,
              role: 'OWNER',
              userUUID: ownerPermission.user.uuid
                ? ownerPermission.user.uuid
                : ownerPermission.user,
              providerUUID: ownerPermission.user.uuid,
              state: PERMISSION_STATE.ALLOWED,
              jobTitleUUID: jobTitleList[0].uuid,
              teamUUID: contractorTeamList[0].uuid,
            },
          );
        }),
      );
      await Promise.all(
        plainOwnerMultiplePermissions.map((ownerPermission) => {
          return tongPlacePermissionProfilesService.upsertTongPlacePermission(
            undefined,
            null,
            {
              tongPlaceUUID: ownerPermission.tongPlace.uuid
                ? ownerPermission.tongPlace.uuid
                : ownerPermission.tongPlace,
              role: 'MANAGER',
              userUUID: ownerPermission.user.uuid
                ? ownerPermission.user.uuid
                : ownerPermission.user,
              providerUUID: ownerPermission.user.uuid,
              state: PERMISSION_STATE.ALLOWED,
              jobTitleUUID: jobTitleList[0].uuid,
              teamUUID: contractorTeamList[0].uuid,
            },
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
      const findContractorDto = new FindContractorDto();
      findContractorDto.contractorUUID = contractorList.find(
        (contractor: any) => contractor.name === '(주)리모0',
      ).uuid;
      const searchResourcePermissionsWithKeywordQueryDto =
        new SearchResourcePermissionsWithKeywordQueryDto();
      searchResourcePermissionsWithKeywordQueryDto.withCount = true;
      searchResourcePermissionsWithKeywordQueryDto.keyword = '김';
      const result = await controller.searchParticipatedUsers(
        findContractorDto,
        searchResourcePermissionsWithKeywordQueryDto,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.tongPlacePermissionProfiles).toBeDefined();
      expect(result.tongPlacePermissionProfiles.length).toEqual(1);
    });
  });
});
