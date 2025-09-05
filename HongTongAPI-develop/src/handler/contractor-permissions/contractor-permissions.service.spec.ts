import { TEAMS_REPOSITORY } from './../../constants/ProvideConstants';
import { Test, TestingModule } from '@nestjs/testing';
import { ContractorPermissionsService } from './contractor-permissions.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { ContractorPermission } from './entities/contractor-permission.entity';
import {
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorPermissionsModule } from './contractor-permissions.module';
import { RemoLogger } from '../../logger/RemoLogger';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorsService } from '../contractors/contractors.service';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { createTestUser } from '../../utils/TestUtil';
import { CreateContractorPermissionDto } from '../permissions/dto/create-permission.dto';
import { FindContractorPermissionDto } from '../permissions/dto/find-permission.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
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
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TeamsService } from '../teams/teams.service';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ContractorPermissionsService', () => {
  let service: ContractorPermissionsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let contractorsService: ContractorsService;
  let redisService: RedisService;
  let multerService: MulterService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;

  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorsRepository: Repository<Contractor>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let jobTitlesRepository: Repository<JobTitle>;
  let teamsRepository: Repository<Team>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...jobTitlesProviders,
        ...contractorsProviders,
        ...contractorPermissionsProviders,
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
        RemoLoggerModule.register(new Logger(ContractorPermissionsModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<ContractorPermissionsService>(
      ContractorPermissionsService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);

    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);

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
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${ContractorPermissionsService.name} createContractorPermission spec`, () => {
    let user;
    let contractor;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = body;
      createContractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success create contractor permission`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;

        const result = await service.createContractorPermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.contractor).toEqual(params.contractorUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(USER_TYPE.CO_OWNER);
      });
      it(`should return success create contractor permission provider is null`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.OWNER;
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;

        const result = await service.createContractorPermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.contractor).toEqual(params.contractorUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(USER_TYPE.OWNER);

        const permission = await contractorPermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            contractor: Equal(params.contractorUUID),
          },
          relations: {
            provider: true,
          },
        });
        expect(permission.provider).toBeNull();
        expect(permission.user).toEqual(params.userUUID);
        expect(permission.contractor).toEqual(params.contractorUUID);
        expect(permission.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(permission.role).toEqual(USER_TYPE.OWNER);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = generateUUID();
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;

        let isError = null;
        try {
          await service.createContractorPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException provider`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = user.uuid;
        params.providerUUID = generateUUID();
        params.contractorUUID = contractor.uuid;

        let isError = null;
        try {
          await service.createContractorPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} provider.`,
        );
      });
      it(`should return NotFoundException contractor`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = generateUUID();

        let isError = null;
        try {
          await service.createContractorPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        );
      });
      it(`should return success create viewer contractor permission`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        await service.createContractorPermission(params);

        params.role = USER_TYPE.VIEWER;
        await service.createContractorPermission(params);

        const contractorPermission =
          await contractorPermissionsRepository.find();
        expect(contractorPermission).toHaveLength(2);
      });
      it(`should throw BadRequestException when permission length 2`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        await service.createContractorPermission(params);

        params.role = USER_TYPE.VIEWER;
        await service.createContractorPermission(params);

        params.role = USER_TYPE.COMMON_MEMBER;
        let isError = null;
        try {
          await service.createContractorPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two contractor permission.`,
        );
      });
      it(`should throw BadRequestException create other contractor permission not viewer`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        await service.createContractorPermission(params);

        params.role = USER_TYPE.MANAGER;
        let isError = null;
        try {
          await service.createContractorPermission(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${USER_TYPE.CO_OWNER} contractor permission.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create contractor permission`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorPermission(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.contractor).toEqual(params.contractorUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(USER_TYPE.CO_OWNER);
      });
      it(`should return success create contractor permission provider is null`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.OWNER;
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorPermission(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.contractor).toEqual(params.contractorUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(USER_TYPE.OWNER);

        const permission = await contractorPermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            contractor: Equal(params.contractorUUID),
          },
          relations: {
            provider: true,
          },
        });
        expect(permission.provider).toBeNull();
        expect(permission.user).toEqual(params.userUUID);
        expect(permission.contractor).toEqual(params.contractorUUID);
        expect(permission.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(permission.role).toEqual(USER_TYPE.OWNER);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = generateUUID();
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractorPermission(params, queryRunner);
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
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = user.uuid;
        params.providerUUID = generateUUID();
        params.contractorUUID = contractor.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractorPermission(params, queryRunner);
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
      it(`should return NotFoundException contractor`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractorPermission(params, queryRunner);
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
      it(`should return success create viewer contractor permission`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createContractorPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.VIEWER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createContractorPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        const contractorPermission =
          await contractorPermissionsRepository.find();
        expect(contractorPermission).toHaveLength(2);
      });
      it(`should throw BadRequestException when permission length 2`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createContractorPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.VIEWER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createContractorPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.COMMON_MEMBER;
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractorPermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two contractor permission.`,
        );
      });
      it(`should throw BadRequestException create other contractor permission not viewer`, async () => {
        const params = new CreateContractorPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createContractorPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.MANAGER;
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractorPermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${USER_TYPE.CO_OWNER} contractor permission.`,
        );
      });
    });
  });
  describe(`${ContractorPermissionsService.name} findAllContractorPermission spec`, () => {
    let user;
    let contractor;
    let contractorPermission;
    let contractorPermission2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = body;
      createContractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );

      const permissionParams = new CreateContractorPermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.providerUUID = user.uuid;
      permissionParams.contractorUUID = contractor.uuid;
      contractorPermission = await service.createContractorPermission(
        permissionParams,
      );
      permissionParams.role = USER_TYPE.VIEWER;
      contractorPermission2 = await service.createContractorPermission(
        permissionParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all contractor permission`, async () => {
        const params = new FindContractorPermissionDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        const result = await service.findAllContractorPermission(params);
        expect(result).toHaveLength(2);
      });
      it(`should return null find contractor permission`, async () => {
        const params = new FindContractorPermissionDto();
        params.userUUID = user.uuid;
        params.contractorUUID = generateUUID();
        const result = await service.findAllContractorPermission(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all contractor permission`, async () => {
        const params = new FindContractorPermissionDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllContractorPermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(2);
      });
      it(`should return null find contractor permission`, async () => {
        const params = new FindContractorPermissionDto();
        params.userUUID = user.uuid;
        params.contractorUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllContractorPermission(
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
  describe(`${ContractorPermissionsService.name} findOneContractorPermission spec`, () => {
    let user;
    let contractor;
    let contractorPermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = body;
      createContractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );

      const permissionParams = new CreateContractorPermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.providerUUID = user.uuid;
      permissionParams.contractorUUID = contractor.uuid;
      contractorPermission = await service.createContractorPermission(
        permissionParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor permission`, async () => {
        const params = new FindContractorPermissionDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        params.role = USER_TYPE.OWNER;
        const result = await service.findOneContractorPermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.contractor).toEqual(params.contractorUUID);
        expect(result.role).toEqual(params.role);
      });
      it(`should return null find contractor permission`, async () => {
        const params = new FindContractorPermissionDto();
        params.userUUID = user.uuid;
        params.contractorUUID = generateUUID();
        params.role = USER_TYPE.OWNER;
        const result = await service.findOneContractorPermission(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find contractor permission`, async () => {
        const params = new FindContractorPermissionDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        params.role = USER_TYPE.OWNER;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorPermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.contractor).toEqual(params.contractorUUID);
        expect(result.role).toEqual(params.role);
      });
      it(`should return null find contractor permission`, async () => {
        const params = new FindContractorPermissionDto();
        params.userUUID = user.uuid;
        params.userUUID = generateUUID();
        params.role = USER_TYPE.OWNER;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorPermission(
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
  describe(`${ContractorPermissionsService.name} updateContractorPermission spec`, () => {
    let user;
    let contractor;
    let contractorPermission;
    let provider;
    let jobTitle;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = body;
      createContractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );

      const permissionParams = new CreateContractorPermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.contractorUUID = contractor.uuid;
      contractorPermission = await service.createContractorPermission(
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
      it(`should return success update contractor permission`, async () => {
        const beforeContractorPermission =
          await contractorPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
            },
            relations: {
              provider: true,
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeContractorPermission.provider).toBeNull();
        expect(beforeContractorPermission.jobTitle).toBeNull();
        expect(beforeContractorPermission.team).toBeNull();
        const params = new UpdatePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          providerUUID: provider.uuid,
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.updateContractorPermission(
          contractorPermission,
          params,
        );
        const afterContractorPermission =
          await contractorPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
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
        expect(afterContractorPermission.provider.uuid).toEqual(provider.uuid);
        expect(afterContractorPermission.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(afterContractorPermission.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(contractorPermission.uuid);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor permission`, async () => {
        const beforeContractorPermission =
          await contractorPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
            },
            relations: {
              provider: true,
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeContractorPermission.provider).toBeNull();
        expect(beforeContractorPermission.jobTitle).toBeNull();
        expect(beforeContractorPermission.team).toBeNull();
        const params = new UpdatePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          providerUUID: provider.uuid,
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorPermission(
              contractorPermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterContractorPermission =
          await contractorPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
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
        expect(afterContractorPermission.provider.uuid).toEqual(provider.uuid);
        expect(afterContractorPermission.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(afterContractorPermission.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(contractorPermission.uuid);
      });
    });
  });
  describe(`${ContractorPermissionsService.name} recoverContractorPermission spec`, () => {
    let user;
    let contractor;
    let contractorPermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = body;
      createContractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );

      const permissionParams = new CreateContractorPermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.providerUUID = user.uuid;
      permissionParams.contractorUUID = contractor.uuid;
      contractorPermission = await service.createContractorPermission(
        permissionParams,
      );

      await contractorPermissionsRepository.softRemove(contractorPermission);
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover contractor permission`, async () => {
        const result = await service.recoverContractorPermission(
          contractorPermission,
        );
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover contractor permission`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverContractorPermission(
              contractorPermission,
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
