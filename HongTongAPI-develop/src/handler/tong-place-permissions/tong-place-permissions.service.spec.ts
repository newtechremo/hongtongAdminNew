import { Test, TestingModule } from '@nestjs/testing';
import { TongPlacePermissionsService } from './tong-place-permissions.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlacePermissionsModule } from './tong-place-permissions.module';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { RemoLogger } from '../../logger/RemoLogger';
import { UsersController } from '../users/users.controller';
import { TongPlacePermission } from './entities/tong-place-permission.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { generateUUID } from '../../utils/UUIDUtils';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { createTestUser } from '../../utils/TestUtil';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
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
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import {
  FindTongPlacePermissionDto,
  FindTongPlacePermissionListDto,
} from '../permissions/dto/find-permission.dto';
import { genNumberStringTwoPad } from '../../utils/StringUtil';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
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
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { Team } from '../teams/entities/team.entity';
import { TeamsService } from '../teams/teams.service';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TongPlacePermissionsService', () => {
  let service: TongPlacePermissionsService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let tongPlacesService: TongPlacesService;
  let redisService: RedisService;
  let multerService: MulterService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;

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
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacesRepository: Repository<TongPlace>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let teamsRepository: Repository<Team>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...tongPlacePermissionsProviders,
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
        RemoLoggerModule.register(new Logger(TongPlacePermissionsModule.name)),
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
    service = module.get<TongPlacePermissionsService>(
      TongPlacePermissionsService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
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

    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );

    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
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
    await teamPermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${TongPlacePermissionsService.name} createTongPlacePermission spec`, () => {
    let user;
    let tongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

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
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success create tong place permission`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;

        const result = await service.createTongPlacePermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.tongPlace).toEqual(params.tongPlaceUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(params.role);
      });
      it(`should return success create tong place permission provider is null`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;

        const result = await service.createTongPlacePermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.tongPlace).toEqual(params.tongPlaceUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(params.role);

        const permission = await tongPlacePermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            tongPlace: Equal(params.tongPlaceUUID),
          },
          relations: {
            provider: true,
          },
        });
        expect(permission.provider).toBeNull();
        expect(permission.user).toEqual(params.userUUID);
        expect(permission.tongPlace).toEqual(params.tongPlaceUUID);
        expect(permission.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(permission.role).toEqual(params.role);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = generateUUID();
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;

        let isError = null;
        try {
          await service.createTongPlacePermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException provider`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.providerUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;

        let isError = null;
        try {
          await service.createTongPlacePermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} provider.`,
        );
      });
      it(`should return NotFoundException tong place`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        params.role = USER_TYPE.OWNER;

        let isError = null;
        try {
          await service.createTongPlacePermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
      it(`should return success create viewer tong place permission`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        await service.createTongPlacePermission(params);

        params.role = USER_TYPE.VIEWER;
        await service.createTongPlacePermission(params);

        const tongPlacePermission = await tongPlacePermissionsRepository.find();
        expect(tongPlacePermission).toHaveLength(2);
      });
      it(`should throw BadRequestException when permission length 2`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        await service.createTongPlacePermission(params);

        params.role = USER_TYPE.VIEWER;
        await service.createTongPlacePermission(params);

        params.role = USER_TYPE.COMMON_MEMBER;
        let isError = null;
        try {
          await service.createTongPlacePermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two tong place permission.`,
        );
      });
      it(`should throw BadRequestException create other tong place permission not viewer`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        await service.createTongPlacePermission(params);

        params.role = USER_TYPE.MANAGER;
        let isError = null;
        try {
          await service.createTongPlacePermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${USER_TYPE.CO_OWNER} tong place permission.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create tong place permission`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTongPlacePermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.tongPlace).toEqual(params.tongPlaceUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(params.role);
      });
      it(`should return success create tong place permission provider is null`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTongPlacePermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.tongPlace).toEqual(params.tongPlaceUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(params.role);

        const permission = await tongPlacePermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            tongPlace: Equal(params.tongPlaceUUID),
          },
          relations: {
            provider: true,
          },
        });
        expect(permission.provider).toBeNull();
        expect(permission.user).toEqual(params.userUUID);
        expect(permission.tongPlace).toEqual(params.tongPlaceUUID);
        expect(permission.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(permission.role).toEqual(params.role);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = generateUUID();
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTongPlacePermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException provider`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.providerUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTongPlacePermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} provider.`,
        );
      });
      it(`should return NotFoundException tong place`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        params.role = USER_TYPE.OWNER;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTongPlacePermission(params, queryRunner);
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
      it(`should return success create viewer tong place permission`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTongPlacePermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.VIEWER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTongPlacePermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        const tongPlacePermission = await tongPlacePermissionsRepository.find();
        expect(tongPlacePermission).toHaveLength(2);
      });
      it(`should throw BadRequestException when permission length 2`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTongPlacePermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.VIEWER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTongPlacePermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.COMMON_MEMBER;
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTongPlacePermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two tong place permission.`,
        );
      });
      it(`should throw BadRequestException create other tong place permission not viewer`, async () => {
        const params = new CreateTongPlacePermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTongPlacePermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.MANAGER;
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTongPlacePermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${USER_TYPE.CO_OWNER} tong place permission.`,
        );
      });
    });
  });
  describe(`${TongPlacePermissionsService.name} findAllTongPlacePermission spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermission2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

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
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const permissionParams = new CreateTongPlacePermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.providerUUID = user.uuid;
      permissionParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermission = await service.createTongPlacePermission(
        permissionParams,
      );
      permissionParams.role = USER_TYPE.VIEWER;
      tongPlacePermission2 = await service.createTongPlacePermission(
        permissionParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all tong place permission`, async () => {
        const params = new FindTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findAllTongPlacePermission(params);
        expect(result).toHaveLength(2);
      });
      it(`should return null find tong place permission`, async () => {
        const params = new FindTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        const result = await service.findAllTongPlacePermission(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place permission`, async () => {
        const params = new FindTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllTongPlacePermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(2);
      });
      it(`should return null find tong place permission`, async () => {
        const params = new FindTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllTongPlacePermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(0);
      });
    });
  });
  describe(`${TongPlacePermissionsService.name} findOneTongPlacePermission spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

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
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const permissionParams = new CreateTongPlacePermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.providerUUID = user.uuid;
      permissionParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermission = await service.createTongPlacePermission(
        permissionParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place permission`, async () => {
        const params = new FindTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;
        const result = await service.findOneTongPlacePermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.tongPlace).toEqual(params.tongPlaceUUID);
        expect(result.role).toEqual(params.role);
      });
      it(`should return null find tong place permission`, async () => {
        const params = new FindTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        params.role = USER_TYPE.OWNER;
        const result = await service.findOneTongPlacePermission(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place permission`, async () => {
        const params = new FindTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.role = USER_TYPE.OWNER;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.tongPlace).toEqual(params.tongPlaceUUID);
        expect(result.role).toEqual(params.role);
      });
      it(`should return null find tong place permission`, async () => {
        const params = new FindTongPlacePermissionDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        params.role = USER_TYPE.OWNER;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
    });
  });
  describe(`${TongPlacePermissionsService.name} findTongPlacePermissionList spec`, () => {
    let owner;
    let coOwner;
    let manager;
    const dataSize = 30;
    let tongPlace;
    let tongPlacePermission;
    beforeEach(async () => {
      owner = await createTestUser(
        usersController,
        multerService,
        redisService,
      );
      coOwner = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01012315678',
        '123456',
      );
      manager = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01059991239',
        '123456',
      );
      const users = await Promise.all(
        Array.from({ length: dataSize }, (v, k) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `010123456${genNumberStringTwoPad(v, k)}`,
            '123456',
          );
        }),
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
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = owner.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const permissionParams = new CreateTongPlacePermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = owner.uuid;
      permissionParams.providerUUID = owner.uuid;
      permissionParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermission = await service.createTongPlacePermission(
        permissionParams,
      );
      permissionParams.role = USER_TYPE.CO_OWNER;
      permissionParams.userUUID = coOwner.uuid;
      permissionParams.providerUUID = owner.uuid;
      tongPlacePermission = await service.createTongPlacePermission(
        permissionParams,
      );
      permissionParams.role = USER_TYPE.MANAGER;
      permissionParams.userUUID = manager.uuid;
      permissionParams.providerUUID = owner.uuid;
      tongPlacePermission = await service.createTongPlacePermission(
        permissionParams,
      );
      await Promise.all(
        users.map((user) => {
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.MANAGER;
          permissionParams.userUUID = (user as any).uuid;
          permissionParams.providerUUID = owner.uuid;
          permissionParams.tongPlaceUUID = tongPlace.uuid;
          return service.createTongPlacePermission(permissionParams);
        }),
      );
    });
    it(`should return success find tong place permission list`, async () => {
      const params = new FindTongPlacePermissionListDto();
      params.tongPlaceUUID = tongPlace.uuid;
      params.roles = [USER_TYPE.OWNER];
      let result = await service.findTongPlacePermissionList(params);
      expect(result).not.toBeNull();
      expect(result.tongPlacePermissions.length).toEqual(1);
      result.tongPlacePermissions.forEach((permission) => {
        expect(permission.user).toBeDefined();
        expect(permission.provider).toBeDefined();
        expect((permission.provider as User).password).not.toBeDefined();
        expect((permission.provider as User).password).not.toBeDefined();
      });
      params.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER];
      result = await service.findTongPlacePermissionList(params);
      expect(result).not.toBeNull();
      expect(result.tongPlacePermissions.length).toEqual(2);
      params.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
      result = await service.findTongPlacePermissionList(params);
      expect(result).not.toBeNull();
      expect(result.tongPlacePermissions.length).toEqual(20);
      params.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
      params.page = 1;
      params.count = 20;
      result = await service.findTongPlacePermissionList(params);
      expect(result).not.toBeNull();
      expect(result.tongPlacePermissions.length).toEqual(20);
      params.roles = [USER_TYPE.OWNER, USER_TYPE.CO_OWNER, USER_TYPE.MANAGER];
      params.page = 1;
      params.count = 20;
      params.withCount = true;
      result = await service.findTongPlacePermissionList(params);
      expect(result).not.toBeNull();
      expect(result.tongPlacePermissions.length).toEqual(20);
      expect(result.totalCount).toBeDefined();
      expect(result.totalCount).toEqual(dataSize + 3);
    });
    it(`should return empty array`, async () => {
      const params = new FindTongPlacePermissionListDto();
      params.tongPlaceUUID = generateUUID();
      params.roles = [USER_TYPE.OWNER];
      const result = await service.findTongPlacePermissionList(params);
      expect(result).not.toBeNull();
      expect(result.tongPlacePermissions.length).toEqual(0);
    });
  });
  describe(`${TongPlacePermissionsService.name} updateTongPlacePermission spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    let provider;
    let jobTitle;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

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
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const permissionParams = new CreateTongPlacePermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermission = await service.createTongPlacePermission(
        permissionParams,
      );

      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01099999999',
      );

      const jobTitleParams = new CreateJobTitleDto({
        category: JOB_TITLE_CATEGORY.POSITION,
        position: '과장',
      });
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = provider.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update tong place permission`, async () => {
        const beforeTongPlacePermission =
          await tongPlacePermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              provider: true,
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeTongPlacePermission.provider).toBeNull();
        expect(beforeTongPlacePermission.jobTitle).toBeNull();
        expect(beforeTongPlacePermission.team).toBeNull();
        const params = new UpdatePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          providerUUID: provider.uuid,
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.updateTongPlacePermission(
          tongPlacePermission,
          params,
        );
        const afterTongPlacePermission =
          await tongPlacePermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              provider: true,
              jobTitle: true,
              team: true,
            },
          });
        expect(result.provider.uuid).toEqual(provider.uuid);
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team.uuid).toEqual(team.uuid);
        expect(afterTongPlacePermission.provider.uuid).toEqual(provider.uuid);
        expect(afterTongPlacePermission.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(afterTongPlacePermission.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(afterTongPlacePermission.uuid);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update tong place permission`, async () => {
        const beforeTongPlacePermission =
          await tongPlacePermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              provider: true,
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeTongPlacePermission.provider).toBeNull();
        expect(beforeTongPlacePermission.jobTitle).toBeNull();
        expect(beforeTongPlacePermission.team).toBeNull();
        const params = new UpdatePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          providerUUID: provider.uuid,
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateTongPlacePermission(
              tongPlacePermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterTongPlacePermission =
          await tongPlacePermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              provider: true,
              jobTitle: true,
              team: true,
            },
          });
        expect(result.provider.uuid).toEqual(provider.uuid);
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team.uuid).toEqual(team.uuid);
        expect(afterTongPlacePermission.provider.uuid).toEqual(provider.uuid);
        expect(afterTongPlacePermission.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(afterTongPlacePermission.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(afterTongPlacePermission.uuid);
      });
    });
  });
  describe(`${TongPlacePermissionsService.name} recoverTongPlacePermission spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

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
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const permissionParams = new CreateTongPlacePermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.providerUUID = user.uuid;
      permissionParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermission = await service.createTongPlacePermission(
        permissionParams,
      );

      await tongPlacePermissionsRepository.softRemove(tongPlacePermission);
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover tong place permission`, async () => {
        const result = await service.recoverTongPlacePermission(
          tongPlacePermission,
        );
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover tong place permission`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverTongPlacePermission(
              tongPlacePermission,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.deletedAt).toBeNull();
      });
    });
  });
  describe(`${TongPlacePermissionsService.name} accessibleTongPlace spec`, () => {
    let user;
    let user2;
    let tongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01099998888',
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
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const params = new CreateTongPlacePermissionDto();
      params.userUUID = user.uuid;
      params.providerUUID = user.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      params.role = USER_TYPE.OWNER;
      params.state = PERMISSION_STATE.ALLOWED;
      await service.createTongPlacePermission(params);

      const params2 = new CreateTongPlacePermissionDto();
      params2.userUUID = user2.uuid;
      params2.providerUUID = user.uuid;
      params2.tongPlaceUUID = tongPlace.uuid;
      params2.role = USER_TYPE.COMMON_MEMBER;
      params2.state = PERMISSION_STATE.REQUESTED;
      await service.createTongPlacePermission(params2);
    });
    describe(`not queryRunner`, () => {
      it(`should return success available tong place permission`, async () => {
        const result = await service.accessibleTongPlace(user.uuid);
        expect(result).toHaveLength(1);
        result.forEach((item) => {
          expect(item).toBeInstanceOf(TongPlace);
        });
      });
      it(`should return length 0 if permission state is not ALLOWED`, async () => {
        const result = await service.accessibleTongPlace(user2.uuid);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success available tong place permission`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.accessibleTongPlace(user.uuid, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(1);
        result.forEach((item) => {
          expect(item).toBeInstanceOf(TongPlace);
        });
      });
      it(`should return length 0 if permission state is not ALLOWED`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.accessibleTongPlace(user2.uuid, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(0);
      });
    });
  });
});
