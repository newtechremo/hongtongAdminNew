import { Test, TestingModule } from '@nestjs/testing';
import { ContractorTeamsService } from './contractor-teams.service';
import { Redis } from 'ioredis';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { ContractorsService } from '../contractors/contractors.service';
import { UsersController } from '../users/users.controller';
import { TeamsService } from '../teams/teams.service';
import { ContractorTeam } from './entities/contractor-team.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { Team } from '../teams/entities/team.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorTeamsModule } from './contractor-teams.module';
import { RedisService } from '../../redis/redis.service';
import {
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { CreateContractorTeamDto } from './dto/create-contractor-team.dto';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { generateUUID } from '../../utils/UUIDUtils';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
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
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ContractorTeamsService', () => {
  let service: ContractorTeamsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let contractorsService: ContractorsService;
  let teamsService: TeamsService;

  let contractorTeamsRepository: Repository<ContractorTeam>;
  let contractorsRepository: Repository<Contractor>;
  let teamsRepository: Repository<Team>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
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
        RemoLoggerModule.register(new Logger(ContractorTeamsModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    service = module.get<ContractorTeamsService>(ContractorTeamsService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    teamsService = module.get<TeamsService>(TeamsService);

    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);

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

  describe(`${ContractorTeamsService.name} createContractorTeam spec`, () => {
    let user;
    let contractor;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = contractorBody;
      createContractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    describe(`not queryRunner`, () => {
      it('should return success create contractor team', async () => {
        const params = new CreateContractorTeamDto();
        params.contractorUUID = contractor.uuid;
        params.teamUUID = team.uuid;

        const result = await service.createContractorTeam(params);
        expect(result.team).toBeDefined();
        expect(result.contractor).toBeDefined();
      });
      it(`should return NotFoundException team`, async () => {
        const params = new CreateContractorTeamDto();
        params.contractorUUID = contractor.uuid;
        params.teamUUID = generateUUID();

        let isError = null;
        try {
          await service.createContractorTeam(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} team.`);
      });
      it(`should return NotFoundException contractor`, async () => {
        const params = new CreateContractorTeamDto();
        params.contractorUUID = generateUUID();
        params.teamUUID = team.uuid;

        let isError = null;
        try {
          await service.createContractorTeam(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it('should be return success create contractor team', async () => {
        const params = new CreateContractorTeamDto();
        params.contractorUUID = contractor.uuid;
        params.teamUUID = team.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorTeam(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.team).toBeDefined();
        expect(result.contractor).toBeDefined();
      });
      it(`should return NotFoundException team`, async () => {
        const params = new CreateContractorTeamDto();
        params.contractorUUID = contractor.uuid;
        params.teamUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createContractorTeam(params, queryRunner);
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
      it(`should return NotFoundException contractor`, async () => {
        const params = new CreateContractorTeamDto();
        params.contractorUUID = generateUUID();
        params.teamUUID = team.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createContractorTeam(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        );
      });
    });
  });
});
