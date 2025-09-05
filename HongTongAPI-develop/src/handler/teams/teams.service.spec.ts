import { Test, TestingModule } from '@nestjs/testing';
import { TeamsService } from './teams.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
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
import { ExecutionContext, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TeamsController } from './teams.controller';
import { TeamsModule } from './teams.module';
import { Redis } from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { createTestUser } from '../../utils/TestUtil';
import { CreateTeamBodyDto, CreateTeamDto } from './dto/create-team.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindTeamDto } from './dto/find-team.dto';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ContractorsService } from '../contractors/contractors.service';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateContractorTeamBodyDto } from '../contractor-teams/dto/create-contractor-team.dto';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import {
  GetContractorTeamQueryDto,
  GetTongPlaceTeamQueryDto,
} from './dto/getTeamByKeywordQuery.dto';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { CreateTongPlaceTeamBodyDto } from '../tong-place-teams/dto/create-tong-place-team.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorTeamsProviders } from '../../group-providers/contractor-teams.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlaceTeamsProviders } from '../../group-providers/tong-place-teams.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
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
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('TeamsService', () => {
  let service: TeamsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let teamsController: TeamsController;
  let contractorsService: ContractorsService;
  let tongPlacesService: TongPlacesService;

  let teamsRepository: Repository<Team>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController, TeamsController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...permissionsProviders,
        ...contractorsProviders,
        ...contractorTeamsProviders,
        ...tongPlacesProviders,
        ...tongPlaceTeamsProviders,
        ...teamsProviders,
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
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<TeamsService>(TeamsService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    teamsController = module.get<TeamsController>(TeamsController);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);

    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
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
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${TeamsService.name} createTeam spec`, () => {
    let user;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create team`, async () => {
        const body = new CreateTeamBodyDto();
        body.name = '안전팀';
        const params = new CreateTeamDto();
        params.body = body;
        params.ownerUUID = user.uuid;

        const result = await service.createTeam(params);
        Object.entries(params.body).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const body = new CreateTeamBodyDto();
        body.name = '안전팀';
        const params = new CreateTeamDto();
        params.body = body;
        params.ownerUUID = generateUUID();

        let isError = null;
        try {
          await service.createTeam(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} owner.`);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create team`, async () => {
        const body = new CreateTeamBodyDto();
        body.name = '안전팀';
        const params = new CreateTeamDto();
        params.body = body;
        params.ownerUUID = user.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTeam(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params.body).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const body = new CreateTeamBodyDto();
        body.name = '안전팀';
        const params = new CreateTeamDto();
        params.body = body;
        params.ownerUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createTeam(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} owner.`);
      });
    });
  });
  describe(`${TeamsService.name} findTeam spec`, () => {
    let user;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTeamBodyDto();
      body.name = '안전팀';
      const params = new CreateTeamDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      team = await service.createTeam(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find`, async () => {
        const params = new FindTeamDto();
        params.teamUUID = team.uuid;
        params.name = '안전팀';

        const result = await service.findTeam(params);
        expect(result.uuid).toEqual(params.teamUUID);
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindTeamDto();
        params.teamUUID = generateUUID();

        let isError = null;
        try {
          await service.findTeam(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} team.`);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find`, async () => {
        const params = new FindTeamDto();
        params.teamUUID = team.uuid;
        params.name = '안전팀';

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findTeam(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(params.teamUUID);
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindTeamDto();
        params.teamUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findTeam(params, queryRunner);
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
    });
  });
  describe(`${TeamsService.name} getResourceTeam spec`, () => {
    describe(`contractor team`, () => {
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
        jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
          return Promise.resolve('cloudfront img url');
        });
        jest
          .spyOn(multerService, 'uploadPrivateFile')
          .mockImplementation(() => {
            return Promise.resolve('private img url');
          });

        contractorTeamList = await Promise.all(
          Array.from({ length: 10 }, (k, v) => {
            const params = new CreateContractorTeamBodyDto({
              name: `안전팀${v}`,
              contractorUUID: contractor.uuid,
            });
            return teamsController.createContractorTeam(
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
        const result = await service.getContractorTeam(query);
        expect(result.team[0].name).toMatch(/0/);
        expect(result.count).toEqual(1);
      });
    });
    describe(`tong place team`, () => {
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
        jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
          return Promise.resolve('cloudfront img url');
        });
        jest
          .spyOn(multerService, 'uploadPrivateFile')
          .mockImplementation(() => {
            return Promise.resolve('private img url');
          });

        tongPlaceTeamList = await Promise.all(
          Array.from({ length: 10 }, (k, v) => {
            const params = new CreateTongPlaceTeamBodyDto({
              name: `안전팀${v}`,
              tongPlaceUUID: tongPlace.uuid,
            });
            return teamsController.createTongPlaceTeam(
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
        query.keyword = '0';
        query.tongPlaceUUID = tongPlace.uuid;
        const result = await service.getTongPlaceTeam(query);
        expect(result.team[0].name).toMatch(/0/);
        expect(result.count).toEqual(1);
      });
    });
  });
});
