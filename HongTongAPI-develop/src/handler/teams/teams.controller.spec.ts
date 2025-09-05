import { TongPlacesService } from './../tong-places/tong-places.service';
import { Test, TestingModule } from '@nestjs/testing';
import { TeamsController } from './teams.controller';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Team } from './entities/team.entity';
import { ExecutionContext, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TeamsModule } from './teams.module';
import { Redis } from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { ContractorsService } from '../contractors/contractors.service';
import { UsersController } from '../users/users.controller';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { createTestUser, delay } from '../../utils/TestUtil';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateContractorTeamBodyDto } from '../contractor-teams/dto/create-contractor-team.dto';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  GetContractorTeamQueryDto,
  GetPartnerCompanyTeamQueryDto,
  GetTongPlaceTeamQueryDto,
} from './dto/getTeamByKeywordQuery.dto';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { CreateTongPlaceTeamBodyDto } from '../tong-place-teams/dto/create-tong-place-team.dto';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorTeamsProviders } from '../../group-providers/contractor-teams.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyTeamsProviders } from '../../group-providers/partner-company-teams.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { CreatePartnerCompanyTeamBodyDto } from '../partner-company-teams/dto/create-partner-company-team.dto';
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
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { UpdateContractorTeamInfoBodyDto } from './dto/update-team.dto';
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
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TeamsController', () => {
  let controller: TeamsController;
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
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;

  let teamsRepository: Repository<Team>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let contractorsRepository: Repository<Contractor>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let tongPlacesRepository: Repository<TongPlace>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [TeamsController, UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...contractorTeamsProviders,
        ...partnerCompaniesProviders,
        ...partnerCompanyTeamsProviders,
        ...teamsProviders,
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
        RemoLoggerModule.register(new Logger(TeamsModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    controller = module.get<TeamsController>(TeamsController);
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
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);

    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
    );
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );

    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
    );
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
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
    await teamPermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${TeamsController.name} createContractorTeam spec`, () => {
    let signInUser;
    let contractor;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = contractorBody;
      createContractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );
    });
    it(`should return success create team and contractor team, team permission`, async () => {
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

      const body = new CreateContractorTeamBodyDto();
      body.name = '안전팀';
      body.contractorUUID = contractor.uuid;
      const result = await controller.createContractorTeam(
        body,
        mockContext.switchToHttp().getRequest() as any,
      );

      const contractorTeam = await contractorTeamsRepository.findOne({
        where: {
          contractor: {
            uuid: contractor.uuid,
          },
          team: {
            uuid: result.uuid,
          },
        },
        relations: {
          team: true,
        },
      });
      Object.entries(result).forEach(([key, value]) => {
        expect(contractorTeam.team[key]).toEqual(value);
      });

      const [teamPermission, teamPermissionProfile] = await Promise.all([
        teamPermissionsRepository.find(),
        teamPermissionProfilesRepository.find(),
      ]);
      expect(teamPermission).toBeDefined();
      expect(teamPermissionProfile).toBeDefined();
      expect(teamPermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
      expect(teamPermission[0].role).toEqual(USER_TYPE.OWNER);
      expect(teamPermission[0].user).toEqual(signInUser.user.uuid);
      expect(teamPermission[0].team).toEqual(result.uuid);
      Object.entries(signInUser.user.profile).forEach(([key, value]) => {
        if (key.includes('id') || key.includes('edAt') || key === 'fileList')
          return;
        expect(teamPermissionProfile[0][key]).toEqual(value);
      });
    });
  });
  describe(`${TeamsController.name} createPartnerCompanyTeam spec`, () => {
    let signInUser;
    let partnerCompany;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const createPartnerCompanyParams = new CreatePartnerCompanyDto();
      createPartnerCompanyParams.body = partnerCompanyBody;
      createPartnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        createPartnerCompanyParams,
      );
    });
    it(`should return success create team and partner company team, team permission`, async () => {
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

      const body = new CreatePartnerCompanyTeamBodyDto();
      body.name = '안전팀';
      body.partnerCompanyUUID = partnerCompany.uuid;
      const result = await controller.createPartnerCompanyTeam(
        body,
        mockContext.switchToHttp().getRequest() as any,
      );

      const partnerCompanyTeam = await partnerCompanyTeamsRepository.findOne({
        where: {
          partnerCompany: {
            uuid: partnerCompany.uuid,
          },
          team: {
            uuid: result.uuid,
          },
        },
        relations: {
          team: true,
        },
      });
      Object.entries(result).forEach(([key, value]) => {
        expect(partnerCompanyTeam.team[key]).toEqual(value);
      });

      const [teamPermission, teamPermissionProfile] = await Promise.all([
        teamPermissionsRepository.find(),
        teamPermissionProfilesRepository.find(),
      ]);
      expect(teamPermission).toBeDefined();
      expect(teamPermissionProfile).toBeDefined();
      expect(teamPermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
      expect(teamPermission[0].role).toEqual(USER_TYPE.OWNER);
      expect(teamPermission[0].user).toEqual(signInUser.user.uuid);
      expect(teamPermission[0].team).toEqual(result.uuid);
      Object.entries(signInUser.user.profile).forEach(([key, value]) => {
        if (key.includes('id') || key.includes('edAt') || key === 'fileList')
          return;
        expect(teamPermissionProfile[0][key]).toEqual(value);
      });
    });
  });
  describe(`${TeamsController.name} createTongPlaceTeam spec`, () => {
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);
    });
    it(`should return success create team and tong place team, team permission`, async () => {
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

      const body = new CreateTongPlaceTeamBodyDto();
      body.name = '안전팀';
      body.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.createTongPlaceTeam(
        body,
        mockContext.switchToHttp().getRequest() as any,
      );

      const tongPlaceTeam = await tongPlaceTeamsRepository.findOne({
        where: {
          tongPlace: {
            uuid: tongPlace.uuid,
          },
          team: {
            uuid: result.uuid,
          },
        },
        relations: {
          team: true,
        },
      });
      Object.entries(result).forEach(([key, value]) => {
        expect(tongPlaceTeam.team[key]).toEqual(value);
      });

      const [teamPermission, teamPermissionProfile] = await Promise.all([
        teamPermissionsRepository.find(),
        teamPermissionProfilesRepository.find(),
      ]);
      expect(teamPermission).toBeDefined();
      expect(teamPermissionProfile).toBeDefined();
      expect(teamPermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
      expect(teamPermission[0].role).toEqual(USER_TYPE.OWNER);
      expect(teamPermission[0].user).toEqual(signInUser.user.uuid);
      expect(teamPermission[0].team).toEqual(result.uuid);
      Object.entries(signInUser.user.profile).forEach(([key, value]) => {
        if (key.includes('id') || key.includes('edAt') || key === 'fileList')
          return;
        expect(teamPermissionProfile[0][key]).toEqual(value);
      });
    });
  });
  describe(`${TeamsController.name} getContractorTeam spec`, () => {
    let signInUser;
    let contractor;
    let contractorTeamList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = contractorBody;
      createContractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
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

      contractorTeamList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const params = new CreateContractorTeamBodyDto({
            name: `안전팀${v}`,
            contractorUUID: contractor.uuid,
          });
          return controller.createContractorTeam(
            params,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it(`should return success find contractor team`, async () => {
      const query = new GetContractorTeamQueryDto();
      query.page = 1;
      query.count = 100;
      query.keyword = '0';
      query.contractorUUID = contractor.uuid;
      const result = await controller.getContractorTeam(query);
      expect(result.team[0].name).toMatch(/0/);
      expect(result.count).toEqual(1);
    });
  });
  describe(`${TeamsController.name} getPartnerCompanyTeam spec`, () => {
    let signInUser;
    let partnerCompany;
    let partnerCompanyTeamList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const createPartnerCompanyParams = new CreatePartnerCompanyDto();
      createPartnerCompanyParams.body = partnerCompanyBody;
      createPartnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        createPartnerCompanyParams,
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

      partnerCompanyTeamList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const params = new CreatePartnerCompanyTeamBodyDto({
            name: `안전팀${v}`,
            partnerCompanyUUID: partnerCompany.uuid,
          });
          return controller.createPartnerCompanyTeam(
            params,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it(`should return success find partner company team`, async () => {
      const query = new GetPartnerCompanyTeamQueryDto();
      query.page = 1;
      query.count = 100;
      query.keyword = '0';
      query.partnerCompanyUUID = partnerCompany.uuid;
      const result = await controller.getPartnerCompanyTeam(query);
      expect(result.team[0].name).toMatch(/0/);
      expect(result.count).toEqual(1);
    });
  });
  describe(`${TeamsController.name} getTongPlaceTeam spec`, () => {
    let signInUser;
    let tongPlace;
    let tongPlaceTeamList;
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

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

      tongPlaceTeamList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const params = new CreateTongPlaceTeamBodyDto({
            name: `안전팀${v}`,
            tongPlaceUUID: tongPlace.uuid,
          });
          return controller.createTongPlaceTeam(
            params,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it(`should return success find contractor team`, async () => {
      const query = new GetTongPlaceTeamQueryDto();
      query.page = 1;
      query.count = 100;
      query.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.getTongPlaceTeam(query);
      expect(result.count).toEqual(10);
    });
  });

  describe(`${TeamsController.name} updateContractorTeamInfo spec`, () => {
    let signInUser;
    let contractor;
    let contractorTeamList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = contractorBody;
      createContractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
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

      contractorTeamList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const params = new CreateContractorTeamBodyDto({
            name: `안전팀${v}`,
            contractorUUID: contractor.uuid,
          });
          return controller.createContractorTeam(
            params,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it.only(`should return success modified contractor team`, async () => {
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
      const body = new UpdateContractorTeamInfoBodyDto();
      body.name = '수정해보자';
      body.contractorUUID = contractor.uuid;
      body.teamUUID = contractorTeamList[0].uuid;
      const result = await controller.updateContractorTeamInfo(
        body,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.team.team.name).toMatch(body.name);
    });
  });
});
