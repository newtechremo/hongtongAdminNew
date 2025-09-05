import { Test, TestingModule } from '@nestjs/testing';
import { Redis } from 'ioredis';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { UsersController } from '../users/users.controller';
import { PermissionsService } from './permissions.service';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { ExecutionContext, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlaceAttendancesModule } from '../tong-place-attendances/tong-place-attendances.module';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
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
import { createTestUser } from '../../utils/TestUtil';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTeamPermissionDto,
  CreateTongPlacePermissionDto,
} from './dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { TeamsService } from '../teams/teams.service';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { FindTeamPermissionDto } from './dto/find-permission.dto';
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
import { SignInUserDto } from '../users/dto/sign-in-user.dto';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { RecoverUserDto } from '../users/dto/recover-user.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTeamPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from './dto/create-permission-profile.dto';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe(`PermissionsService`, () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let redisService: RedisService;
  let multerService: MulterService;
  let service: PermissionsService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let teamsRepository: Repository<Team>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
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
        ...permissionsProviders,
        ...contractorsProviders,
        ...partnerCompaniesProviders,
        ...tongPlacesProviders,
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
        RemoLoggerModule.register(new Logger(TongPlaceAttendancesModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    service = module.get<PermissionsService>(PermissionsService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);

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
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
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
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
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
  describe(`contractorPermissionAndPermissionProfile spec`, () => {
    let user;
    let contractor;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = body;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);
    });
    it(`should return success create contractor permission, profile`, async () => {
      const params = new CreateContractorPermissionDto();
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.providerUUID = user.uuid;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await service.contractorPermissionAndPermissionProfile(
        params,
        new CreateContractorPermissionProfileDto({
          ...params,
          affiliation: contractor.name,
        }),
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'state') {
          expect(result.contractorPermission[key]).toEqual(value);
          expect(result.contractorPermissionProfile[key]).toEqual(value);
        } else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.contractorPermissionProfile[key]).toEqual(value);
      });
      expect(result.contractorPermission.user).toEqual(user.uuid);
      expect(result.contractorPermission.contractor).toEqual(contractor.uuid);
      expect(result.contractorPermissionProfile.user).toEqual(user.uuid);
      expect(result.contractorPermissionProfile.contractor).toEqual(
        contractor.uuid,
      );
    });
    it(`should return success create contractor permission, profile when provider is null`, async () => {
      const params = new CreateContractorPermissionDto();
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.providerUUID = null;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await service.contractorPermissionAndPermissionProfile(
        params,
        new CreateContractorPermissionProfileDto({
          ...params,
          affiliation: contractor.name,
        }),
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'state') {
          expect(result.contractorPermission[key]).toEqual(value);
          expect(result.contractorPermissionProfile[key]).toEqual(value);
        } else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.contractorPermissionProfile[key]).toEqual(value);
      });
      expect(result.contractorPermission.user).toEqual(user.uuid);
      expect(result.contractorPermission.contractor).toEqual(contractor.uuid);
      expect(result.contractorPermissionProfile.user).toEqual(user.uuid);
      expect(result.contractorPermissionProfile.contractor).toEqual(
        contractor.uuid,
      );
    });
    it(`should return update permission profile`, async () => {
      const params = new CreateContractorPermissionDto();
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.providerUUID = user.uuid;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      await service.contractorPermissionAndPermissionProfile(
        params,
        new CreateContractorPermissionProfileDto({
          ...params,
          affiliation: contractor.name,
        }),
      );

      params.role = USER_TYPE.VIEWER;
      await service.contractorPermissionAndPermissionProfile(
        params,
        new CreateContractorPermissionProfileDto({
          ...params,
          affiliation: contractor.name,
        }),
      );
      const [permission, permissionProfile] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
      ]);
      expect(permission).toHaveLength(2);
      expect(permissionProfile).toHaveLength(1);
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(permissionProfile[0][key]).toEqual(value);
      });
    });
    it(`should return recover deleted permission and permission profile`, async () => {
      const params = new CreateContractorPermissionDto();
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.providerUUID = user.uuid;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.CO_OWNER;
      await service.contractorPermissionAndPermissionProfile(
        params,
        new CreateContractorPermissionProfileDto({
          ...params,
          affiliation: contractor.name,
        }),
      );

      const signInParams = new SignInUserDto();
      signInParams.phone = '01011112222';
      signInParams.password = '123456';
      const signInUser = await usersController.signInUser(signInParams);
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
      await usersController.removeUser(
        mockContext.switchToHttp().getRequest() as any,
      );

      const [removedPermission, removedPermissionProfile] = await Promise.all([
        contractorPermissionsRepository.find({
          withDeleted: true,
        }),
        contractorPermissionProfilesRepository.find({
          withDeleted: true,
        }),
      ]);
      expect(removedPermission).toHaveLength(0);
      expect(removedPermissionProfile).toHaveLength(1);

      const recoverParams = new RecoverUserDto();
      recoverParams.locale = 'ko-KR';
      recoverParams.phone = '01011112222';
      await usersController.recoverUser(recoverParams);

      const result = await service.contractorPermissionAndPermissionProfile(
        params,
        new CreateContractorPermissionProfileDto({
          ...params,
          affiliation: contractor.name,
        }),
      );
      const [permission, permissionProfile] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
      ]);
      expect(permission).toHaveLength(1);
      expect(permissionProfile).toHaveLength(1);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(permission[0][key]).toEqual(value);
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(permissionProfile[0][key]).toEqual(value);
      });
    });
  });
  describe(`partnerCompanyPermissionAndPermissionProfile spec`, () => {
    let user;
    let partnerCompany;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = body;
      partnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );
    });
    it(`should return success create partner company permission, profile`, async () => {
      const params = new CreatePartnerCompanyPermissionDto();
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.providerUUID = user.uuid;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await service.partnerCompanyPermissionAndPermissionProfile(
        params,
        new CreatePartnerCompanyPermissionProfileDto(params),
      );

      Object.entries(params).forEach(([key, value]) => {
        if (key === 'state') {
          expect(result.partnerCompanyPermission[key]).toEqual(value);
          expect(result.partnerCompanyPermissionProfile[key]).toEqual(value);
        } else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.partnerCompanyPermissionProfile[key]).toEqual(value);
      });
      expect(result.partnerCompanyPermission.user).toEqual(user.uuid);
      expect(result.partnerCompanyPermission.partnerCompany).toEqual(
        partnerCompany.uuid,
      );
      expect(result.partnerCompanyPermissionProfile.user).toEqual(user.uuid);
      expect(result.partnerCompanyPermissionProfile.partnerCompany).toEqual(
        partnerCompany.uuid,
      );
    });
    it(`should return success create partner company permission, profile when provider is null`, async () => {
      const params = new CreatePartnerCompanyPermissionDto();
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.providerUUID = null;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await service.partnerCompanyPermissionAndPermissionProfile(
        params,
        new CreatePartnerCompanyPermissionProfileDto(params),
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'state') {
          expect(result.partnerCompanyPermission[key]).toEqual(value);
          expect(result.partnerCompanyPermissionProfile[key]).toEqual(value);
        } else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.partnerCompanyPermissionProfile[key]).toEqual(value);
      });
      expect(result.partnerCompanyPermission.user).toEqual(user.uuid);
      expect(result.partnerCompanyPermission.partnerCompany).toEqual(
        partnerCompany.uuid,
      );
      expect(result.partnerCompanyPermissionProfile.user).toEqual(user.uuid);
      expect(result.partnerCompanyPermissionProfile.partnerCompany).toEqual(
        partnerCompany.uuid,
      );
    });
    it(`should return update permission profile`, async () => {
      const params = new CreatePartnerCompanyPermissionDto();
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.providerUUID = user.uuid;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      await service.partnerCompanyPermissionAndPermissionProfile(
        params,
        new CreatePartnerCompanyPermissionProfileDto(params),
      );

      params.role = USER_TYPE.VIEWER;
      await service.partnerCompanyPermissionAndPermissionProfile(
        params,
        new CreatePartnerCompanyPermissionProfileDto(params),
      );
      const [permission, permissionProfile] = await Promise.all([
        partnerCompanyPermissionsRepository.find(),
        partnerCompanyPermissionProfilesRepository.find(),
      ]);
      expect(permission).toHaveLength(2);
      expect(permissionProfile).toHaveLength(1);
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(permissionProfile[0][key]).toEqual(value);
      });
    });
    it(`should recover deleted permission and permission profile`, async () => {
      const params = new CreatePartnerCompanyPermissionDto();
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.providerUUID = user.uuid;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.CO_OWNER;
      await service.partnerCompanyPermissionAndPermissionProfile(
        params,
        new CreatePartnerCompanyPermissionProfileDto(params),
      );

      const signInParams = new SignInUserDto();
      signInParams.phone = '01011112222';
      signInParams.password = '123456';
      const signInUser = await usersController.signInUser(signInParams);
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
      await usersController.removeUser(
        mockContext.switchToHttp().getRequest() as any,
      );

      const [removedPermission, removedPermissionProfile] = await Promise.all([
        partnerCompanyPermissionsRepository.find({
          withDeleted: true,
        }),
        partnerCompanyPermissionProfilesRepository.find({
          withDeleted: true,
        }),
      ]);
      expect(removedPermission).toHaveLength(0);
      expect(removedPermissionProfile).toHaveLength(1);

      const recoverParams = new RecoverUserDto();
      recoverParams.locale = 'ko-KR';
      recoverParams.phone = '01011112222';
      await usersController.recoverUser(recoverParams);

      const result = await service.partnerCompanyPermissionAndPermissionProfile(
        params,
        new CreatePartnerCompanyPermissionProfileDto(params),
      );

      const [permission, permissionProfile] = await Promise.all([
        partnerCompanyPermissionsRepository.find(),
        partnerCompanyPermissionProfilesRepository.find(),
      ]);
      expect(permission).toHaveLength(1);
      expect(permissionProfile).toHaveLength(1);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(permission[0][key]).toEqual(value);
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(permissionProfile[0][key]).toEqual(value);
      });
    });
  });
  describe(`tongPlacePermissionAndPermissionProfile spec`, () => {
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
    });
    it(`should return success create tong place permission, profile`, async () => {
      const params = new CreateTongPlacePermissionDto();
      params.userUUID = user.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      params.providerUUID = user.uuid;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlacePermissionAndPermissionProfile(
            params,
            new CreateTongPlacePermissionProfileDto(params),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'state') {
          expect(result.tongPlacePermission[key]).toEqual(value);
          expect(result.tongPlacePermissionProfile[key]).toEqual(value);
        } else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.tongPlacePermissionProfile[key]).toEqual(value);
      });
      expect(result.tongPlacePermission.user).toEqual(user.uuid);
      expect(result.tongPlacePermission.tongPlace).toEqual(tongPlace.uuid);
      expect(result.tongPlacePermissionProfile.user).toEqual(user.uuid);
      expect(result.tongPlacePermissionProfile.tongPlace).toEqual(
        tongPlace.uuid,
      );
    });
    it(`should return success create tong place permission, profile when contractorUUID, partnerCompanyUUID is exist`, async () => {
      const params = new CreateTongPlacePermissionDto();
      params.userUUID = user.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      params.providerUUID = user.uuid;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlacePermissionAndPermissionProfile(
            params,
            new CreateTongPlacePermissionProfileDto({
              ...params,
              contractorUUID: 'contractorUUID',
              partnerCompanyUUID: 'partnerCompanyUUID',
            }),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'state') {
          expect(result.tongPlacePermission[key]).toEqual(value);
          expect(result.tongPlacePermissionProfile[key]).toEqual(value);
        } else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.tongPlacePermissionProfile[key]).toEqual(value);
      });
      expect(result.tongPlacePermission.user).toEqual(user.uuid);
      expect(result.tongPlacePermission.tongPlace).toEqual(tongPlace.uuid);
      expect(result.tongPlacePermissionProfile.user).toEqual(user.uuid);
      expect(result.tongPlacePermissionProfile.tongPlace).toEqual(
        tongPlace.uuid,
      );
      expect(result.tongPlacePermissionProfile.contractorUUID).toEqual(
        'contractorUUID',
      );
      expect(result.tongPlacePermissionProfile.partnerCompanyUUID).toEqual(
        'partnerCompanyUUID',
      );
    });
    it(`should return success create contractor permission, profile when provider is null`, async () => {
      const params = new CreateTongPlacePermissionDto();
      params.userUUID = user.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      params.providerUUID = null;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlacePermissionAndPermissionProfile(
            params,
            new CreateTongPlacePermissionProfileDto(params),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'state') {
          expect(result.tongPlacePermission[key]).toEqual(value);
          expect(result.tongPlacePermissionProfile[key]).toEqual(value);
        } else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.tongPlacePermissionProfile[key]).toEqual(value);
      });
      expect(result.tongPlacePermission.user).toEqual(user.uuid);
      expect(result.tongPlacePermission.tongPlace).toEqual(tongPlace.uuid);
      expect(result.tongPlacePermissionProfile.user).toEqual(user.uuid);
      expect(result.tongPlacePermissionProfile.tongPlace).toEqual(
        tongPlace.uuid,
      );
    });
    it(`should return update permission profile`, async () => {
      const params = new CreateTongPlacePermissionDto();
      params.userUUID = user.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      params.providerUUID = null;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlacePermissionAndPermissionProfile(
            params,
            new CreateTongPlacePermissionProfileDto(params),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      params.role = USER_TYPE.VIEWER;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlacePermissionAndPermissionProfile(
            params,
            new CreateTongPlacePermissionProfileDto(params),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      const [permission, permissionProfile] = await Promise.all([
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(permission).toHaveLength(2);
      expect(permissionProfile).toHaveLength(1);
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(permissionProfile[0][key]).toEqual(value);
      });
    });
    it(`should return recover deleted permission and permission profile`, async () => {
      const params = new CreateTongPlacePermissionDto();
      params.userUUID = user.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      params.providerUUID = null;
      params.state = PERMISSION_STATE.ALLOWED;
      params.role = USER_TYPE.COMMON_MEMBER;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlacePermissionAndPermissionProfile(
            params,
            new CreateTongPlacePermissionProfileDto(params),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      const signInParams = new SignInUserDto();
      signInParams.phone = '01011112222';
      signInParams.password = '123456';
      const signInUser = await usersController.signInUser(signInParams);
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
      await usersController.removeUser(
        mockContext.switchToHttp().getRequest() as any,
      );

      const [removedPermission, removedPermissionProfile] = await Promise.all([
        tongPlacePermissionsRepository.find({
          withDeleted: true,
        }),
        tongPlacePermissionProfilesRepository.find({
          withDeleted: true,
        }),
      ]);
      expect(removedPermission).toHaveLength(0);
      expect(removedPermissionProfile).toHaveLength(1);

      const recoverParams = new RecoverUserDto();
      recoverParams.locale = 'ko-KR';
      recoverParams.phone = '01011112222';
      await usersController.recoverUser(recoverParams);

      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlacePermissionAndPermissionProfile(
            params,
            new CreateTongPlacePermissionProfileDto(params),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      const [permission, permissionProfile] = await Promise.all([
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(permission).toHaveLength(1);
      expect(permissionProfile).toHaveLength(1);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(permission[0][key]).toEqual(value);
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(permissionProfile[0][key]).toEqual(value);
      });
    });
  });
  describe(`teamPermissionAndPermissionProfile spec`, () => {
    let user;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = body;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    it(`should return success create team permission, profile`, async () => {
      const params = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: user.uuid,
        providerUUID: user.uuid,
        teamUUID: team.uuid,
      });
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.teamPermissionAndPermissionProfile(
            params,
            new CreateTeamPermissionProfileDto({
              ...params,
              teamUUID: team.uuid,
            }),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'state') {
          expect(result.teamPermission[key]).toEqual(value);
          expect(result.teamPermissionProfile[key]).toEqual(value);
        } else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.teamPermissionProfile[key]).toEqual(value);
      });
      expect(result.teamPermission.user).toEqual(user.uuid);
      expect(result.teamPermission.team).toEqual(team.uuid);
      expect(result.teamPermissionProfile.user).toEqual(user.uuid);
      expect(result.teamPermissionProfile.team).toEqual(team.uuid);
    });
    it(`should return success create team permission, profile when provider is null`, async () => {
      const params = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: user.uuid,
        providerUUID: null,
        teamUUID: team.uuid,
      });
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.teamPermissionAndPermissionProfile(
            params,
            new CreateTeamPermissionProfileDto({
              ...params,
              teamUUID: team.uuid,
            }),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      Object.entries(params).forEach(([key, value]) => {
        if (key === 'state') {
          expect(result.teamPermission[key]).toEqual(value);
          expect(result.teamPermissionProfile[key]).toEqual(value);
        } else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.teamPermissionProfile[key]).toEqual(value);
      });
      expect(result.teamPermission.user).toEqual(user.uuid);
      expect(result.teamPermission.team).toEqual(team.uuid);
      expect(result.teamPermissionProfile.user).toEqual(user.uuid);
      expect(result.teamPermissionProfile.team).toEqual(team.uuid);
    });
    it(`should return update permission profile`, async () => {
      const params = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: user.uuid,
        providerUUID: user.uuid,
        teamUUID: team.uuid,
      });
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.teamPermissionAndPermissionProfile(
            params,
            new CreateTeamPermissionProfileDto({
              ...params,
              teamUUID: team.uuid,
            }),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      params.role = USER_TYPE.VIEWER;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.teamPermissionAndPermissionProfile(
            params,
            new CreateTeamPermissionProfileDto({
              ...params,
              teamUUID: team.uuid,
            }),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      const [permission, permissionProfile] = await Promise.all([
        teamPermissionsRepository.find(),
        teamPermissionProfilesRepository.find(),
      ]);
      expect(permission).toHaveLength(2);
      expect(permissionProfile).toHaveLength(1);
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(permissionProfile[0][key]).toEqual(value);
      });
    });
    it(`should return recover deleted permission and permission profile`, async () => {
      const params = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: user.uuid,
        providerUUID: user.uuid,
        teamUUID: team.uuid,
      });
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.teamPermissionAndPermissionProfile(
            params,
            new CreateTeamPermissionProfileDto({
              ...params,
              teamUUID: team.uuid,
            }),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      const signInParams = new SignInUserDto();
      signInParams.phone = '01011112222';
      signInParams.password = '123456';
      const signInUser = await usersController.signInUser(signInParams);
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
      await usersController.removeUser(
        mockContext.switchToHttp().getRequest() as any,
      );

      const [removedPermission, removedPermissionProfile] = await Promise.all([
        teamPermissionsRepository.find({
          withDeleted: true,
        }),
        teamPermissionProfilesRepository.find({
          withDeleted: true,
        }),
      ]);
      expect(removedPermission).toHaveLength(0);
      expect(removedPermissionProfile).toHaveLength(1);

      const recoverParams = new RecoverUserDto();
      recoverParams.locale = 'ko-KR';
      recoverParams.phone = '01011112222';
      await usersController.recoverUser(recoverParams);

      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.teamPermissionAndPermissionProfile(
            params,
            new CreateTeamPermissionProfileDto({
              ...params,
              teamUUID: team.uuid,
            }),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      const [permission, permissionProfile] = await Promise.all([
        teamPermissionsRepository.find(),
        teamPermissionProfilesRepository.find(),
      ]);
      expect(permission).toHaveLength(1);
      expect(permissionProfile).toHaveLength(1);
      Object.entries(params).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(permission[0][key]).toEqual(value);
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(permissionProfile[0][key]).toEqual(value);
      });
    });
  });
  describe(`updateContractorPermissionAndPermissionProfile spec`, () => {
    let user;
    let contractor;
    let contractorPermission;
    let contractorPermissionProfile;
    let jobTitle;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = body;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const params = new CreateContractorPermissionDto();
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.state = PERMISSION_STATE.REQUESTED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await service.contractorPermissionAndPermissionProfile(
        params,
        new CreateContractorPermissionProfileDto({
          ...params,
          affiliation: contractor.name,
        }),
      );
      contractorPermission = result.contractorPermission;
      contractorPermissionProfile = result.contractorPermissionProfile;

      const jobTitleParams = new CreateJobTitleDto({
        category: JOB_TITLE_CATEGORY.POSITION,
        position: '과장',
      });
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    it(`should return success update contractor permission, profile`, async () => {
      const [beforeContractorPermission, beforeContractorPermissionProfile] =
        await Promise.all([
          contractorPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
              provider: true,
            },
          }),
          contractorPermissionProfilesRepository.findOne({
            where: {
              userUUID: Equal(user.uuid),
              contractorUUID: Equal(contractor.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          }),
        ]);
      expect(beforeContractorPermission.jobTitle).toBeNull();
      expect(beforeContractorPermission.team).toBeNull();
      expect(beforeContractorPermission.provider).toBeNull();
      expect(beforeContractorPermissionProfile.jobTitle).toBeNull();
      expect(beforeContractorPermissionProfile.team).toBeNull();

      const updateParams = new UpdatePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        providerUUID: user.uuid,
        jobTitleUUID: jobTitle.uuid,
        teamUUID: team.uuid,
      });
      const result =
        await service.updateContractorPermissionAndPermissionProfile(
          contractorPermission,
          updateParams,
        );

      const [afterContractorPermission, afterContractorPermissionProfile] =
        await Promise.all([
          contractorPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
              provider: true,
            },
          }),
          contractorPermissionProfilesRepository.findOne({
            where: {
              userUUID: Equal(user.uuid),
              contractorUUID: Equal(contractor.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          }),
        ]);
      Object.entries(updateParams).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          expect(result.updateContractorPermission[key]).toEqual(value);
          expect(result.updateContractorPermissionProfile[key]).toEqual(value);
          expect(afterContractorPermission[key]).toEqual(value);
          expect(afterContractorPermissionProfile[key]).toEqual(value);
        }
      });
      expect(afterContractorPermission.jobTitle.uuid).toEqual(jobTitle.uuid);
      expect(afterContractorPermission.team.uuid).toEqual(team.uuid);
      expect(afterContractorPermission.provider.uuid).toEqual(user.uuid);
      expect(afterContractorPermissionProfile.jobTitle.uuid).toEqual(
        jobTitle.uuid,
      );
      expect(afterContractorPermissionProfile.team.uuid).toEqual(team.uuid);
      expect(result.updateContractorPermission.uuid).toEqual(
        afterContractorPermission.uuid,
      );
      expect(result.updateContractorPermissionProfile.uuid).toEqual(
        afterContractorPermissionProfile.uuid,
      );
    });
  });
  describe(`updatePartnerCompanyPermissionAndPermissionProfile spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompanyPermission;
    let partnerCompanyPermissionProfile;
    let jobTitle;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = body;
      partnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      const params = new CreatePartnerCompanyPermissionDto();
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.state = PERMISSION_STATE.REQUESTED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await service.partnerCompanyPermissionAndPermissionProfile(
        params,
        new CreatePartnerCompanyPermissionProfileDto(params),
      );
      partnerCompanyPermission = result.partnerCompanyPermission;
      partnerCompanyPermissionProfile = result.partnerCompanyPermissionProfile;

      const jobTitleParams = new CreateJobTitleDto({
        category: JOB_TITLE_CATEGORY.POSITION,
        position: '과장',
      });
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    it(`should return success update partner company permission, profile`, async () => {
      const [
        beforePartnerCompanyPermission,
        beforePartnerCompanyPermissionProfile,
      ] = await Promise.all([
        partnerCompanyPermissionsRepository.findOne({
          where: {
            user: Equal(user.uuid),
            partnerCompany: Equal(partnerCompany.uuid),
          },
          relations: {
            jobTitle: true,
            team: true,
            provider: true,
          },
        }),
        partnerCompanyPermissionProfilesRepository.findOne({
          where: {
            userUUID: Equal(user.uuid),
            partnerCompanyUUID: Equal(partnerCompany.uuid),
          },
          relations: {
            jobTitle: true,
            team: true,
          },
        }),
      ]);
      expect(beforePartnerCompanyPermission.jobTitle).toBeNull();
      expect(beforePartnerCompanyPermission.team).toBeNull();
      expect(beforePartnerCompanyPermission.provider).toBeNull();
      expect(beforePartnerCompanyPermissionProfile.jobTitle).toBeNull();
      expect(beforePartnerCompanyPermissionProfile.team).toBeNull();

      const updateParams = new UpdatePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        providerUUID: user.uuid,
        jobTitleUUID: jobTitle.uuid,
        teamUUID: team.uuid,
      });
      const result =
        await service.updatePartnerCompanyPermissionAndPermissionProfile(
          partnerCompanyPermission,
          updateParams,
        );

      const [
        afterPartnerCompanyPermission,
        afterPartnerCompanyPermissionProfile,
      ] = await Promise.all([
        partnerCompanyPermissionsRepository.findOne({
          where: {
            user: Equal(user.uuid),
            partnerCompany: Equal(partnerCompany.uuid),
          },
          relations: {
            jobTitle: true,
            team: true,
            provider: true,
          },
        }),
        partnerCompanyPermissionProfilesRepository.findOne({
          where: {
            userUUID: Equal(user.uuid),
            partnerCompanyUUID: Equal(partnerCompany.uuid),
          },
          relations: {
            jobTitle: true,
            team: true,
          },
        }),
      ]);
      Object.entries(updateParams).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          expect(result.updatePartnerCompanyPermission[key]).toEqual(value);
          expect(result.updatePartnerCompanyPermissionProfile[key]).toEqual(
            value,
          );
          expect(afterPartnerCompanyPermission[key]).toEqual(value);
          expect(afterPartnerCompanyPermissionProfile[key]).toEqual(value);
        }
      });
      expect(afterPartnerCompanyPermission.jobTitle.uuid).toEqual(
        jobTitle.uuid,
      );
      expect(afterPartnerCompanyPermission.team.uuid).toEqual(team.uuid);
      expect(afterPartnerCompanyPermission.provider.uuid).toEqual(user.uuid);
      expect(afterPartnerCompanyPermissionProfile.jobTitle.uuid).toEqual(
        jobTitle.uuid,
      );
      expect(afterPartnerCompanyPermissionProfile.team.uuid).toEqual(team.uuid);
      expect(result.updatePartnerCompanyPermission.uuid).toEqual(
        afterPartnerCompanyPermission.uuid,
      );
      expect(result.updatePartnerCompanyPermissionProfile.uuid).toEqual(
        afterPartnerCompanyPermissionProfile.uuid,
      );
    });
  });
  describe(`updateTongPlacePermissionAndPermissionProfile spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const params = new CreateTongPlacePermissionDto();
      params.userUUID = user.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      params.state = PERMISSION_STATE.REQUESTED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await service.tongPlacePermissionAndPermissionProfile(
        params,
        new CreateTongPlacePermissionProfileDto(params),
      );
      tongPlacePermission = result.tongPlacePermission;
      tongPlacePermissionProfile = result.tongPlacePermissionProfile;

      const jobTitleParams = new CreateJobTitleDto({
        category: JOB_TITLE_CATEGORY.POSITION,
        position: '과장',
      });
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    it(`should return success update tong place permission, profile`, async () => {
      const [beforeTongPlacePermission, beforeTongPlacePermissionProfile] =
        await Promise.all([
          tongPlacePermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
              provider: true,
            },
          }),
          tongPlacePermissionProfilesRepository.findOne({
            where: {
              userUUID: Equal(user.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          }),
        ]);
      expect(beforeTongPlacePermission.jobTitle).toBeNull();
      expect(beforeTongPlacePermission.team).toBeNull();
      expect(beforeTongPlacePermission.provider).toBeNull();
      expect(beforeTongPlacePermissionProfile.jobTitle).toBeNull();
      expect(beforeTongPlacePermissionProfile.team).toBeNull();

      const updateParams = new UpdatePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        providerUUID: user.uuid,
        jobTitleUUID: jobTitle.uuid,
        teamUUID: team.uuid,
      });
      const result =
        await service.updateTongPlacePermissionAndPermissionProfile(
          tongPlacePermission,
          updateParams,
          'contractorUUID',
          'partnerCompanyUUID',
        );
      const [afterTongPlacePermission, afterTongPlacePermissionProfile] =
        await Promise.all([
          tongPlacePermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
              provider: true,
            },
          }),
          tongPlacePermissionProfilesRepository.findOne({
            where: {
              userUUID: Equal(user.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          }),
        ]);
      Object.entries(updateParams).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          expect(result.updateTongPlacePermission[key]).toEqual(value);
          expect(result.updateTongPlacePermissionProfile[key]).toEqual(value);
          expect(afterTongPlacePermission[key]).toEqual(value);
          expect(afterTongPlacePermissionProfile[key]).toEqual(value);
        }
      });
      expect(afterTongPlacePermission.jobTitle.uuid).toEqual(jobTitle.uuid);
      expect(afterTongPlacePermission.team.uuid).toEqual(team.uuid);
      expect(afterTongPlacePermission.provider.uuid).toEqual(user.uuid);
      expect(afterTongPlacePermissionProfile.jobTitle.uuid).toEqual(
        jobTitle.uuid,
      );
      expect(afterTongPlacePermissionProfile.team.uuid).toEqual(team.uuid);
      expect(result.updateTongPlacePermission.uuid).toEqual(
        afterTongPlacePermission.uuid,
      );
      expect(result.updateTongPlacePermissionProfile.uuid).toEqual(
        afterTongPlacePermissionProfile.uuid,
      );

      // contractorUUID, partnerCompanyUUID
      expect(
        result.updateTongPlacePermissionProfile.contractorUUID,
      ).not.toBeNull();
      expect(
        result.updateTongPlacePermissionProfile.partnerCompanyUUID,
      ).not.toBeNull();
      expect(afterTongPlacePermissionProfile.contractorUUID).not.toBeNull();
      expect(afterTongPlacePermissionProfile.partnerCompanyUUID).not.toBeNull();
    });
  });
  describe(`updateTeamPermissionAndPermissionProfile spec`, () => {
    let user;
    let team;
    let teamPermission;
    let teamPermissionProfile;
    let jobTitle;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = body;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const params = new CreateTeamPermissionDto();
      params.userUUID = user.uuid;
      params.teamUUID = team.uuid;
      params.state = PERMISSION_STATE.REQUESTED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await service.teamPermissionAndPermissionProfile(
        params,
        new CreateTeamPermissionProfileDto({
          ...params,
          teamUUID: team.uuid,
        }),
      );
      teamPermission = result.teamPermission;
      teamPermissionProfile = result.teamPermissionProfile;

      const jobTitleParams = new CreateJobTitleDto({
        category: JOB_TITLE_CATEGORY.POSITION,
        position: '과장',
      });
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);
    });
    it(`should return success update tong place permission, profile`, async () => {
      const [beforeTeamPermission, beforeTeamPermissionProfile] =
        await Promise.all([
          teamPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              team: Equal(team.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
              provider: true,
            },
          }),
          teamPermissionProfilesRepository.findOne({
            where: {
              userUUID: Equal(user.uuid),
              teamUUID: Equal(team.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          }),
        ]);
      expect(beforeTeamPermission.jobTitle).toBeNull();
      expect(beforeTeamPermission.provider).toBeNull();
      expect(beforeTeamPermissionProfile.jobTitle).toBeNull();

      const updateParams = new UpdatePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        providerUUID: user.uuid,
        jobTitleUUID: jobTitle.uuid,
      });
      const result = await service.updateTeamPermissionAndPermissionProfile(
        teamPermission,
        updateParams,
      );

      const [afterTeamPermission, afterTeamPermissionProfile] =
        await Promise.all([
          teamPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              team: Equal(team.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
              provider: true,
            },
          }),
          teamPermissionProfilesRepository.findOne({
            where: {
              userUUID: Equal(user.uuid),
              teamUUID: Equal(team.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          }),
        ]);
      Object.entries(updateParams).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key.includes('UUID')) return;
          expect(result.updateTeamPermission[key]).toEqual(value);
          expect(result.updateTeamPermissionProfile[key]).toEqual(value);
          expect(afterTeamPermission[key]).toEqual(value);
          expect(afterTeamPermissionProfile[key]).toEqual(value);
        }
      });
      expect(afterTeamPermission.jobTitle.uuid).toEqual(jobTitle.uuid);
      expect(afterTeamPermission.provider.uuid).toEqual(user.uuid);
      expect(afterTeamPermissionProfile.jobTitle.uuid).toEqual(jobTitle.uuid);
      expect(result.updateTeamPermission.uuid).toEqual(
        afterTeamPermission.uuid,
      );
      expect(result.updateTeamPermissionProfile.uuid).toEqual(
        afterTeamPermissionProfile.uuid,
      );
    });
  });
  describe(`removeTeamPermissionAndPermissionProfile spec`, () => {
    let user;
    let team;
    let teamPermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = body;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const params = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: user.uuid,
        providerUUID: user.uuid,
        teamUUID: team.uuid,
      });
      teamPermission = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.teamPermissionAndPermissionProfile(
            params,
            new CreateTeamPermissionProfileDto({
              ...params,
              teamUUID: team.uuid,
            }),
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
    });
    it(`should return success remove team permission`, async () => {
      const params = new FindTeamPermissionDto({
        userUUID: user.uuid,
        role: teamPermission.teamPermission.role,
        teamUUID: team.uuid,
      });
      const result = await service.removeTeamPermissionAndPermissionProfile(
        params,
      );
      expect(result.removedTeamPermission.uuid).toEqual(
        teamPermission.teamPermission.uuid,
      );
      expect(result.removedTeamPermissionProfile.uuid).toEqual(
        teamPermission.teamPermissionProfile.uuid,
      );

      const teamPermissionRepository = await teamPermissionsRepository.find();
      const teamPermissionProfileRepository =
        await teamPermissionProfilesRepository.find();
      expect(teamPermissionRepository).toHaveLength(0);
      expect(teamPermissionProfileRepository).toHaveLength(0);
    });
  });
});
