import { Test, TestingModule } from '@nestjs/testing';
import { TeamPermissionsService } from './team-permissions.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { TeamPermission } from './entities/team-permission.entity';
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
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TeamPermissionsModule } from './team-permissions.module';
import { Redis } from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { UsersController } from '../users/users.controller';
import { Team } from '../teams/entities/team.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TeamsService } from '../teams/teams.service';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { createTestUser, delay } from '../../utils/TestUtil';
import { CreateTeamPermissionDto } from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { generateUUID } from '../../utils/UUIDUtils';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindTeamPermissionDto } from '../permissions/dto/find-permission.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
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
import { documentsProviders } from '../../group-providers/documents.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { Queue } from 'bullmq';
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
import { app } from 'firebase-admin';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TeamPermissionsService', () => {
  let service: TeamPermissionsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let fcmApp: App;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;

  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamsRepository: Repository<Team>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let jobTitlesRepository: Repository<JobTitle>;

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
      controllers: [UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...teamsProviders,
        ...teamPermissionsProviders,
        ...documentsProviders,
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
        RemoLoggerModule.register(new Logger(TeamPermissionsModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    service = module.get<TeamPermissionsService>(TeamPermissionsService);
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
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);

    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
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
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${TeamPermissionsService.name} createTeamPermission spec`, () => {
    let user;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const createTeamParams = new CreateTeamDto();
      createTeamParams.body = body;
      createTeamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(createTeamParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create team permission`, async () => {
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: user.uuid,
          providerUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.createTeamPermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.team).toEqual(params.teamUUID);
        expect(result.state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(result.role).toEqual(USER_TYPE.OWNER);
      });
      it(`should return success create team permission provider is null`, async () => {
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.createTeamPermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.team).toEqual(params.teamUUID);
        expect(result.state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(result.role).toEqual(USER_TYPE.OWNER);

        const permission = await teamPermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            team: Equal(params.teamUUID),
          },
          relations: {
            provider: true,
          },
        });
        expect(permission.provider).toBeNull();
        expect(result.user).toEqual(params.userUUID);
        expect(result.team).toEqual(params.teamUUID);
        expect(result.state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(result.role).toEqual(USER_TYPE.OWNER);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: generateUUID(),
          teamUUID: team.uuid,
        });

        let isError = null;
        try {
          await service.createTeamPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException provider`, async () => {
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: user.uuid,
          providerUUID: generateUUID(),
          teamUUID: team.uuid,
        });

        let isError = null;
        try {
          await service.createTeamPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} provider.`,
        );
      });
      it(`should return NotFoundException team`, async () => {
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: user.uuid,
          teamUUID: generateUUID(),
        });

        let isError = null;
        try {
          await service.createTeamPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} team.`);
      });
      it(`should return success create viewer contractor permission`, async () => {
        const params = new CreateTeamPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.teamUUID = team.uuid;
        await service.createTeamPermission(params);

        params.role = USER_TYPE.VIEWER;
        await service.createTeamPermission(params);

        const teamPermission = await teamPermissionsRepository.find();
        expect(teamPermission).toHaveLength(2);
      });
      it(`should throw BadRequestException when permission length 2`, async () => {
        const params = new CreateTeamPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.teamUUID = team.uuid;
        await service.createTeamPermission(params);

        params.role = USER_TYPE.VIEWER;
        await service.createTeamPermission(params);

        params.role = USER_TYPE.COMMON_MEMBER;
        let isError = null;
        try {
          await service.createTeamPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two team permission.`,
        );
      });
      it(`should throw BadRequestException create other contractor permission not viewer`, async () => {
        const params = new CreateTeamPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.teamUUID = team.uuid;
        await service.createTeamPermission(params);

        params.role = USER_TYPE.MANAGER;
        let isError = null;
        try {
          await service.createTeamPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${USER_TYPE.CO_OWNER} team permission.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create team permission`, async () => {
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: user.uuid,
          providerUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTeamPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.team).toEqual(params.teamUUID);
        expect(result.state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(result.role).toEqual(USER_TYPE.OWNER);
      });
      it(`should return success create team permission provider is null`, async () => {
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTeamPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.team).toEqual(params.teamUUID);
        expect(result.state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(result.role).toEqual(USER_TYPE.OWNER);

        const permission = await teamPermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            team: Equal(params.teamUUID),
          },
          relations: {
            provider: true,
          },
        });
        expect(permission.provider).toBeNull();
        expect(result.user).toEqual(params.userUUID);
        expect(result.team).toEqual(params.teamUUID);
        expect(result.state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(result.role).toEqual(USER_TYPE.OWNER);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: generateUUID(),
          teamUUID: team.uuid,
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTeamPermission(params, queryRunner);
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
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: user.uuid,
          providerUUID: generateUUID(),
          teamUUID: team.uuid,
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTeamPermission(params, queryRunner);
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
      it(`should return NotFoundException team`, async () => {
        const params = new CreateTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: user.uuid,
          teamUUID: generateUUID(),
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTeamPermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} team.`);
      });
      it(`should return success create viewer contractor permission`, async () => {
        const params = new CreateTeamPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.teamUUID = team.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTeamPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.VIEWER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTeamPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        const teamPermission = await teamPermissionsRepository.find();
        expect(teamPermission).toHaveLength(2);
      });
      it(`should throw BadRequestException when permission length 2`, async () => {
        const params = new CreateTeamPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.teamUUID = team.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTeamPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.VIEWER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTeamPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.COMMON_MEMBER;
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTeamPermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two team permission.`,
        );
      });
      it(`should throw BadRequestException create other contractor permission not viewer`, async () => {
        const params = new CreateTeamPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.teamUUID = team.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createTeamPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.MANAGER;
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTeamPermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${USER_TYPE.CO_OWNER} team permission.`,
        );
      });
    });
  });
  describe(`${TeamPermissionsService.name} findAllTeamPermission spec`, () => {
    let user;
    let team;
    let teamPermission;
    let teamPermission2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const createTeamParams = new CreateTeamDto();
      createTeamParams.body = body;
      createTeamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(createTeamParams);

      const permissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: user.uuid,
        providerUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermission = await service.createTeamPermission(permissionParams);
      permissionParams.role = USER_TYPE.VIEWER;
      teamPermission2 = await service.createTeamPermission(permissionParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all team permission`, async () => {
        const params = new FindTeamPermissionDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.findAllTeamPermission(params);
        expect(result).toHaveLength(2);
      });
      it(`should return null find team permission`, async () => {
        const params = new FindTeamPermissionDto({
          userUUID: user.uuid,
          teamUUID: generateUUID(),
        });
        const result = await service.findAllTeamPermission(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all team permission`, async () => {
        const params = new FindTeamPermissionDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllTeamPermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(2);
      });
      it(`should return null find team permission`, async () => {
        const params = new FindTeamPermissionDto({
          userUUID: user.uuid,
          teamUUID: generateUUID(),
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllTeamPermission(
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
  describe(`${TeamPermissionsService.name} findOneTeamPermission spec`, () => {
    let user;
    let team;
    let teamPermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const createTeamParams = new CreateTeamDto();
      createTeamParams.body = body;
      createTeamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(createTeamParams);

      const permissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: user.uuid,
        providerUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermission = await service.createTeamPermission(permissionParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find team permission`, async () => {
        const params = new FindTeamPermissionDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
          role: USER_TYPE.OWNER,
        });
        const result = await service.findOneTeamPermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.team).toEqual(params.teamUUID);
        expect(result.role).toEqual(params.role);
      });
      it(`should return null find team permission`, async () => {
        const params = new FindTeamPermissionDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
          role: USER_TYPE.OWNER,
        });
        await teamPermissionsRepository.delete({
          user: Equal(user.uuid),
          team: Equal(team.uuid),
        });
        const result = await service.findOneTeamPermission(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find team permission`, async () => {
        const params = new FindTeamPermissionDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
          role: USER_TYPE.OWNER,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTeamPermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.team).toEqual(params.teamUUID);
        expect(result.role).toEqual(params.role);
      });
      it(`should return null find team permission`, async () => {
        const params = new FindTeamPermissionDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
          role: USER_TYPE.OWNER,
        });
        await teamPermissionsRepository.delete({
          user: Equal(user.uuid),
          team: Equal(team.uuid),
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTeamPermission(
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
  describe(`${TeamPermissionsService.name} updateTeamPermission spec`, () => {
    let user;
    let team;
    let teamPermission;
    let provider;
    let jobTitle;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const createTeamParams = new CreateTeamDto();
      createTeamParams.body = body;
      createTeamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(createTeamParams);

      const permissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermission = await service.createTeamPermission(permissionParams);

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
    });
    describe(`not queryRunner`, () => {
      it(`should return success update team permission`, async () => {
        const beforeTeamPermission = await teamPermissionsRepository.findOne({
          where: {
            user: Equal(user.uuid),
            team: Equal(team.uuid),
          },
          relations: {
            provider: true,
            jobTitle: true,
          },
        });
        expect(beforeTeamPermission.provider).toBeNull();
        expect(beforeTeamPermission.jobTitle).toBeNull();
        const params = new UpdatePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          providerUUID: provider.uuid,
          jobTitleUUID: jobTitle.uuid,
        });
        const result = await service.updateTeamPermission(
          teamPermission,
          params,
        );
        const afterTeamPermission = await teamPermissionsRepository.findOne({
          where: {
            user: Equal(user.uuid),
            team: Equal(team.uuid),
          },
          relations: {
            provider: true,
            jobTitle: true,
          },
        });
        expect(result.provider.uuid).toEqual(provider.uuid);
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team).toEqual(team.uuid);
        expect(afterTeamPermission.provider.uuid).toEqual(provider.uuid);
        expect(afterTeamPermission.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(afterTeamPermission.team).toEqual(team.uuid);
        expect(result.uuid).toEqual(teamPermission.uuid);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update team permission`, async () => {
        const beforeTeamPermission = await teamPermissionsRepository.findOne({
          where: {
            user: Equal(user.uuid),
            team: Equal(team.uuid),
          },
          relations: {
            provider: true,
            jobTitle: true,
          },
        });
        expect(beforeTeamPermission.provider).toBeNull();
        expect(beforeTeamPermission.jobTitle).toBeNull();
        const params = new UpdatePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          providerUUID: provider.uuid,
          jobTitleUUID: jobTitle.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateTeamPermission(
              teamPermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterTeamPermission = await teamPermissionsRepository.findOne({
          where: {
            user: Equal(user.uuid),
            team: Equal(team.uuid),
          },
          relations: {
            provider: true,
            jobTitle: true,
          },
        });
        expect(result.provider.uuid).toEqual(provider.uuid);
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team).toEqual(team.uuid);
        expect(afterTeamPermission.provider.uuid).toEqual(provider.uuid);
        expect(afterTeamPermission.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(afterTeamPermission.team).toEqual(team.uuid);
        expect(result.uuid).toEqual(teamPermission.uuid);
      });
    });
  });
  describe(`${TeamPermissionsService.name} recoverTeamPermission spec`, () => {
    let user;
    let team;
    let teamPermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const createTeamParams = new CreateTeamDto();
      createTeamParams.body = body;
      createTeamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(createTeamParams);

      const permissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: user.uuid,
        providerUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermission = await service.createTeamPermission(permissionParams);

      await teamPermissionsRepository.softRemove(teamPermission);
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover team permission`, async () => {
        const result = await service.recoverTeamPermission(teamPermission);
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover team permission`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverTeamPermission(
              teamPermission,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.deletedAt).toBeNull();
      });
    });
  });
});
