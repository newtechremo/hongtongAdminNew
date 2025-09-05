import { UpsertTeamPermissionDto } from './../team-permissions/dto/upsert-team-permission.dto';
import { Test, TestingModule } from '@nestjs/testing';
import { TeamPermissionProfilesService } from './team-permission-profiles.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TeamPermissionProfilesModule } from './team-permission-profiles.module';
import {
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import Redis from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamsService } from '../teams/teams.service';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TeamPermissionProfile } from './entities/team-permission-profile.entity';
import { TeamPermissionsService } from '../team-permissions/team-permissions.service';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { createTestUser, delay } from '../../utils/TestUtil';
import { CreateTeamPermissionDto } from '../permissions/dto/create-permission.dto';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { CreateTeamPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { generateUUID } from '../../utils/UUIDUtils';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindTeamPermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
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
import { JobTitlesService } from '../job-titles/job-titles.service';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { UpdatePermissionProfileDto } from '../permissions/dto/update-permission-profile.dto';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { Queue } from 'bullmq';
import { app } from 'firebase-admin';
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
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TeamPermissionProfilesService', () => {
  let service: TeamPermissionProfilesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let teamsService: TeamsService;
  let teamPermissionsService: TeamPermissionsService;
  let jobTitlesService: JobTitlesService;

  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;

  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceCountsRepository: Repository<PartnerCompanyAttendanceCount>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;

  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;

  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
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
        ...documentsProviders,
        ...usersProviders,
        ...profilesProviders,
        ...teamsProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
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
        RemoLoggerModule.register(
          new Logger(TeamPermissionProfilesModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    service = module.get<TeamPermissionProfilesService>(
      TeamPermissionProfilesService,
    );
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
    teamPermissionsService = module.get<TeamPermissionsService>(
      TeamPermissionsService,
    );
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);

    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    contractorAttendanceCountsRepository = module.get<
      Repository<ContractorAttendanceCount>
    >(CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY);
    contractorAttendanceInfosRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);

    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);
    tongPlaceAttendanceCountsRepository = module.get<
      Repository<TongPlaceAttendanceCount>
    >(TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY);

    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);

    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyAttendancesRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    partnerCompanyAttendanceInfosRepository = module.get<
      Repository<PartnerCompanyAttendanceInfo>
    >(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY);
    partnerCompanyAttendanceCountsRepository = module.get<
      Repository<PartnerCompanyAttendanceCount>
    >(PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY);

    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);

    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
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

    // attendance count
    await tongPlaceAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceCountsRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });

    // attendance, attendance info
    await contractorAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceInfosRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendancesRepository.delete({ uuid: Not(IsNull()) });

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permissionProfile
    await teamPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${TeamPermissionProfilesService.name} createTeamPermissionProfile spec`, () => {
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
      teamPermission = await teamPermissionsService.createTeamPermission(
        permissionParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success create permission profile`, async () => {
        const params = new CreateTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.createTeamPermissionProfile(params);
        expect(result).toBeDefined();
        Object.entries(teamPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.teamUUID).toEqual(team.uuid);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateTeamPermissionProfileDto({
          userUUID: generateUUID(),
          teamUUID: team.uuid,
        });

        let isError = null;
        try {
          await service.createTeamPermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException team`, async () => {
        const params = new CreateTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: generateUUID(),
        });

        let isError = null;
        try {
          await service.createTeamPermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} team.`);
      });
      it(`should return NotFoundException team permission`, async () => {
        const params = new CreateTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });

        await teamPermissionsRepository.delete({
          user: Equal(user.uuid),
          team: Equal(team.uuid),
        });

        let isError = null;
        try {
          await service.createTeamPermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} team permission.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create permission profile`, async () => {
        const params = new CreateTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTeamPermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        Object.entries(teamPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.teamUUID).toEqual(team.uuid);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateTeamPermissionProfileDto({
          userUUID: generateUUID(),
          teamUUID: team.uuid,
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTeamPermissionProfile(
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
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException team`, async () => {
        const params = new CreateTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: generateUUID(),
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTeamPermissionProfile(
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
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} team.`);
      });
      it(`should return NotFoundException team permission`, async () => {
        const params = new CreateTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });

        await teamPermissionsRepository.delete({
          user: Equal(user.uuid),
          team: Equal(team.uuid),
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTeamPermissionProfile(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} team permission.`,
        );
      });
    });
  });
  describe(`${TeamPermissionProfilesService.name} findOneTeamPermissionProfile spec`, () => {
    let user;
    let team;
    let teamPermission;
    let teamPermissionProfile;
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
      teamPermission = await teamPermissionsService.createTeamPermission(
        permissionParams,
      );

      const permissionProfileParams = new CreateTeamPermissionProfileDto({
        userUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermissionProfile = await service.createTeamPermissionProfile(
        permissionProfileParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find team permission profile`, async () => {
        const params = new FindTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.findOneTeamPermissionProfile(params);
        Object.entries(teamPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.teamUUID).toEqual(team.uuid);
      });
      it(`should return null find team permission profile`, async () => {
        const params = new FindTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        await teamPermissionProfilesRepository.delete({
          userUUID: Equal(user.uuid),
          teamUUID: Equal(team.uuid),
        });
        const result = await service.findOneTeamPermissionProfile(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find team permission profile`, async () => {
        const params = new FindTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTeamPermissionProfile(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(teamPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.teamUUID).toEqual(team.uuid);
      });
      it(`should return null find team permission profile`, async () => {
        const params = new FindTeamPermissionProfileDto({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        await teamPermissionProfilesRepository.delete({
          userUUID: Equal(user.uuid),
          teamUUID: Equal(team.uuid),
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTeamPermissionProfile(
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
  describe(`${TeamPermissionProfilesService.name} findAllUsersTeamPermissionProfile spec`, () => {
    let user;
    let team;
    let team2;
    let teamPermission;
    let teamPermission2;
    let teamPermissionProfile;
    let teamPermissionProfile2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const createTeamParams = new CreateTeamDto();
      createTeamParams.body = body;
      createTeamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(createTeamParams);
      body.name = '드론팀';
      team2 = await teamsService.createTeam(createTeamParams);

      const permissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: user.uuid,
        providerUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermission = await teamPermissionsService.createTeamPermission(
        permissionParams,
      );
      permissionParams.teamUUID = team2.uuid;
      teamPermission2 = await teamPermissionsService.createTeamPermission(
        permissionParams,
      );

      const permissionProfileParams = new CreateTeamPermissionProfileDto({
        userUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermissionProfile = await service.createTeamPermissionProfile(
        permissionProfileParams,
      );
      permissionProfileParams.teamUUID = team2.uuid;
      teamPermissionProfile2 = await service.createTeamPermissionProfile(
        permissionProfileParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all user's team permission profile`, async () => {
        const params = new FindTeamPermissionProfileDto({
          userUUID: user.uuid,
        });
        const result = await service.findAllUserTeamPermissionProfiles(params);
        expect(result).toHaveLength(2);
        result.forEach((item) => {
          expect(item.userUUID).toEqual(user.uuid);
        });
      });
      it(`should return null find team permission profile`, async () => {
        const params = new FindTeamPermissionProfileDto({
          userUUID: generateUUID(),
        });
        const result = await service.findAllUserTeamPermissionProfiles(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all user's team permission profile`, async () => {
        const params = new FindTeamPermissionProfileDto({
          userUUID: user.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllUserTeamPermissionProfiles(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(2);
        result.forEach((item) => {
          expect(item.userUUID).toEqual(user.uuid);
        });
      });
      it(`should return null find team permission profile`, async () => {
        const params = new FindTeamPermissionProfileDto({
          userUUID: generateUUID(),
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllUserTeamPermissionProfiles(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(0);
      });
    });
  });
  describe(`${TeamPermissionProfilesService.name} upsertTeamPermission spec`, () => {
    let user;
    let team;
    let teamPermission;
    let teamPermissionProfile;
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
      teamPermission = await teamPermissionsService.createTeamPermission(
        permissionParams,
      );

      const permissionProfileParams = new CreateTeamPermissionProfileDto({
        userUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermissionProfile = await service.createTeamPermissionProfile(
        permissionProfileParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success upsert team permission`, async () => {
        const params = new UpsertTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        teamPermission = await teamPermissionsService.upsertTeamPermission(
          teamPermission,
          null,
          params,
        );
        const result = await service.upsertTeamPermission(
          teamPermissionProfile,
          teamPermission,
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'teamUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should create team permission`, async () => {
        await teamPermissionProfilesRepository.delete({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const params = new UpsertTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.upsertTeamPermission(
          null,
          teamPermission,
          params,
        );
        expect(result).toBeInstanceOf(TeamPermissionProfile);
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'teamUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success upsert team permission`, async () => {
        const params = new UpsertTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        teamPermission = await teamPermissionsService.upsertTeamPermission(
          teamPermission,
          null,
          params,
        );
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertTeamPermission(
              teamPermissionProfile,
              teamPermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'teamUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should create team permission`, async () => {
        await teamPermissionProfilesRepository.delete({
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const params = new UpsertTeamPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertTeamPermission(
              null,
              teamPermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeInstanceOf(TeamPermissionProfile);
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'teamUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${TeamPermissionProfilesService.name} updateTeamPermissionProfile spec`, () => {
    let user;
    let team;
    let teamPermission;
    let teamPermissionProfile;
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
        providerUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermission = await teamPermissionsService.createTeamPermission(
        permissionParams,
      );

      const permissionProfileParams = new CreateTeamPermissionProfileDto({
        userUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermissionProfile = await service.createTeamPermissionProfile(
        permissionProfileParams,
      );

      const jobTitleParams = new CreateJobTitleDto({
        category: JOB_TITLE_CATEGORY.POSITION,
        position: '과장',
      });
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update team permission profile`, async () => {
        const beforeTeamPermissionProfile =
          await teamPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              team: Equal(team.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeTeamPermissionProfile.jobTitle).toBeNull();

        const params = new UpdatePermissionProfileDto({
          address: '업데이트 주소',
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.updateTeamPermissionProfile(
          teamPermissionProfile,
          params,
        );
        const afterTeamPermissionProfile =
          await teamPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              team: Equal(team.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            if (key.includes('UUID')) return;
            expect(result[key]).toEqual(value);
            expect(afterTeamPermissionProfile[key]).toEqual(value);
          }
        });
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(afterTeamPermissionProfile.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.uuid).toEqual(teamPermissionProfile.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePermissionProfileDto();
        params.address = '업데이트 주소';

        let isError = null;
        try {
          await service.updateTeamPermissionProfile(null, params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} team permission profile.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update team permission profile`, async () => {
        const beforeTeamPermissionProfile =
          await teamPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              team: Equal(team.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeTeamPermissionProfile.jobTitle).toBeNull();

        const params = new UpdatePermissionProfileDto({
          address: '업데이트 주소',
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateTeamPermissionProfile(
              teamPermissionProfile,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterTeamPermissionProfile =
          await teamPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              team: Equal(team.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            if (key.includes('UUID')) return;
            expect(result[key]).toEqual(value);
            expect(afterTeamPermissionProfile[key]).toEqual(value);
          }
        });
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(afterTeamPermissionProfile.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.uuid).toEqual(teamPermissionProfile.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePermissionProfileDto();
        params.address = '업데이트 주소';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateTeamPermissionProfile(
                null,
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
          `${NOT_FOUND_RESPONSE_MESSAGE} team permission profile.`,
        );
      });
    });
  });
  describe(`${TeamPermissionProfilesService.name} recoverTeamPermissionProfile spec`, () => {
    let user;
    let team;
    let teamPermission;
    let teamPermissionProfile;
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
      teamPermission = await teamPermissionsService.createTeamPermission(
        permissionParams,
      );

      const permissionProfileParams = new CreateTeamPermissionProfileDto({
        userUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermissionProfile = await service.createTeamPermissionProfile(
        permissionProfileParams,
      );

      await teamPermissionProfilesRepository.softRemove(teamPermissionProfile);
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover team permission profile`, async () => {
        const result = await service.recoverTeamPermissionProfile(
          teamPermissionProfile,
        );
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover team permission profile`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverTeamPermissionProfile(
              teamPermissionProfile,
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
