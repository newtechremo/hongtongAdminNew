import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyPermissionsService } from './partner-company-permissions.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyPermission } from './entities/partner-company-permission.entity';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompanyPermissionsModule } from './partner-company-permissions.module';
import { Redis } from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { CreatePartnerCompanyPermissionDto } from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindPartnerCompanyPermissionDto } from '../permissions/dto/find-permission.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { Team } from '../teams/entities/team.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { GetPartnerCompanyPermissionQueryDto } from '../permissions/dto/getPermissionByKeywordQuery.dto';
import { SEARCH_PERMISSION_USER_TYPE } from '../permissions/enum/search-user-type';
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
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { UpdatePermissionDto } from '../permissions/dto/update-permission.dto';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('PartnerCompanyPermissionsService', () => {
  let service: PartnerCompanyPermissionsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let partnerCompaniesService: PartnerCompaniesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;

  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let usersRepository: Repository<User>;
  let contractorsRepository: Repository<Contractor>;
  let tongPlacesRepository: Repository<TongPlace>;
  let profilesRepository: Repository<Profile>;
  let teamsRepository: Repository<Team>;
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
        ...partnerCompaniesProviders,
        ...partnerCompanyPermissionsProviders,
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
        RemoLoggerModule.register(
          new Logger(PartnerCompanyPermissionsModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<PartnerCompanyPermissionsService>(
      PartnerCompanyPermissionsService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);

    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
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
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${PartnerCompanyPermissionsService.name} createPartnerCompanyPermission spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const params = new CreatePartnerCompanyDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        params,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success create partner company permission`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;

        const result = await service.createPartnerCompanyPermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.partnerCompany).toEqual(params.partnerCompanyUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(USER_TYPE.CO_OWNER);
      });
      it(`should return success create contractor permission provider is null`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.OWNER;
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;

        const result = await service.createPartnerCompanyPermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.partnerCompany).toEqual(params.partnerCompanyUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(USER_TYPE.OWNER);

        const permission = await partnerCompanyPermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            partnerCompany: Equal(params.partnerCompanyUUID),
          },
          relations: {
            provider: true,
          },
        });
        expect(permission.provider).toBeNull();
        expect(permission.user).toEqual(params.userUUID);
        expect(result.partnerCompany).toEqual(params.partnerCompanyUUID);
        expect(permission.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(permission.role).toEqual(USER_TYPE.OWNER);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = generateUUID();
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;

        let isError = null;
        try {
          await service.createPartnerCompanyPermission(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException provider`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = user.uuid;
        params.providerUUID = generateUUID();
        params.partnerCompanyUUID = partnerCompany.uuid;

        let isError = null;
        try {
          await service.createPartnerCompanyPermission(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} provider.`,
        );
      });
      it(`should return NotFoundException partner company`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();

        let isError = null;
        try {
          await service.createPartnerCompanyPermission(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        );
      });
      it(`should return success create viewer partner company permission`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        await service.createPartnerCompanyPermission(params);

        params.role = USER_TYPE.VIEWER;
        await service.createPartnerCompanyPermission(params);

        const partnerCompanyPermission =
          await partnerCompanyPermissionsRepository.find();
        expect(partnerCompanyPermission).toHaveLength(2);
      });
      it(`should throw BadRequestException when permission length 2`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        await service.createPartnerCompanyPermission(params);

        params.role = USER_TYPE.VIEWER;
        await service.createPartnerCompanyPermission(params);

        params.role = USER_TYPE.COMMON_MEMBER;
        let isError = null;
        try {
          await service.createPartnerCompanyPermission(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two partner company permission.`,
        );
      });
      it(`should throw BadRequestException create other contractor permission not viewer`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        await service.createPartnerCompanyPermission(params);

        params.role = USER_TYPE.MANAGER;
        let isError = null;
        try {
          await service.createPartnerCompanyPermission(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${USER_TYPE.CO_OWNER} partner company permission.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create partner company permission`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompanyPermission(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.partnerCompany).toEqual(params.partnerCompanyUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(USER_TYPE.CO_OWNER);
      });
      it(`should return success create contractor permission provider is null`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.OWNER;
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompanyPermission(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.partnerCompany).toEqual(params.partnerCompanyUUID);
        expect(result.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(result.role).toEqual(USER_TYPE.OWNER);

        const permission = await partnerCompanyPermissionsRepository.findOne({
          where: {
            user: Equal(params.userUUID),
            partnerCompany: Equal(params.partnerCompanyUUID),
          },
          relations: {
            provider: true,
          },
        });
        expect(permission.provider).toBeNull();
        expect(permission.user).toEqual(params.userUUID);
        expect(result.partnerCompany).toEqual(params.partnerCompanyUUID);
        expect(permission.state).toEqual(PERMISSION_STATE.REQUESTED);
        expect(permission.role).toEqual(USER_TYPE.OWNER);
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = generateUUID();
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyPermission(
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException provider`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = user.uuid;
        params.providerUUID = generateUUID();
        params.partnerCompanyUUID = partnerCompany.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyPermission(
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} provider.`,
        );
      });
      it(`should return NotFoundException partner company`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.COMMON_MEMBER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyPermission(
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        );
      });
      it(`should return success create viewer partner company permission`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createPartnerCompanyPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.VIEWER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createPartnerCompanyPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        const partnerCompanyPermission =
          await partnerCompanyPermissionsRepository.find();
        expect(partnerCompanyPermission).toHaveLength(2);
      });
      it(`should throw BadRequestException when permission length 2`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createPartnerCompanyPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.VIEWER;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createPartnerCompanyPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.COMMON_MEMBER;
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createPartnerCompanyPermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} cannot have more than two partner company permission.`,
        );
      });
      it(`should throw BadRequestException create other contractor permission not viewer`, async () => {
        const params = new CreatePartnerCompanyPermissionDto();
        params.role = USER_TYPE.CO_OWNER;
        params.userUUID = user.uuid;
        params.providerUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createPartnerCompanyPermission(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.role = USER_TYPE.MANAGER;
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createPartnerCompanyPermission(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} already have ${USER_TYPE.CO_OWNER} partner company permission.`,
        );
      });
    });
  });
  describe(`${PartnerCompanyPermissionsService.name} findOnePartnerCompanyPermission spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompanyPermission;
    let partnerCompanyPermission2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const params = new CreatePartnerCompanyDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        params,
      );

      const permissionParams = new CreatePartnerCompanyPermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.providerUUID = user.uuid;
      permissionParams.partnerCompanyUUID = partnerCompany.uuid;
      partnerCompanyPermission = await service.createPartnerCompanyPermission(
        permissionParams,
      );
      permissionParams.role = USER_TYPE.VIEWER;
      partnerCompanyPermission2 = await service.createPartnerCompanyPermission(
        permissionParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all partner company permission`, async () => {
        const params = new FindPartnerCompanyPermissionDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await service.findAllPartnerCompanyPermission(params);
        expect(result).toHaveLength(2);
      });
      it(`should return null find partner company permission`, async () => {
        const params = new FindPartnerCompanyPermissionDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();
        const result = await service.findAllPartnerCompanyPermission(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company permission`, async () => {
        const params = new FindPartnerCompanyPermissionDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllPartnerCompanyPermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(2);
      });
      it(`should return null find partner company permission`, async () => {
        const params = new FindPartnerCompanyPermissionDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllPartnerCompanyPermission(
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
  describe(`${PartnerCompanyPermissionsService.name} findOnePartnerCompanyPermission spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompanyPermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const params = new CreatePartnerCompanyDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        params,
      );

      const permissionParams = new CreatePartnerCompanyPermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.providerUUID = user.uuid;
      permissionParams.partnerCompanyUUID = partnerCompany.uuid;
      partnerCompanyPermission = await service.createPartnerCompanyPermission(
        permissionParams,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company permission`, async () => {
        const params = new FindPartnerCompanyPermissionDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.role = USER_TYPE.OWNER;
        const result = await service.findOnePartnerCompanyPermission(params);
        expect(result.user).toEqual(params.userUUID);
        expect(result.partnerCompany).toEqual(params.partnerCompanyUUID);
        expect(result.role).toEqual(params.role);
      });
      it(`should return null find partner company permission`, async () => {
        const params = new FindPartnerCompanyPermissionDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();
        params.role = USER_TYPE.OWNER;
        const result = await service.findOnePartnerCompanyPermission(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company permission`, async () => {
        const params = new FindPartnerCompanyPermissionDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.role = USER_TYPE.OWNER;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyPermission(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.user).toEqual(params.userUUID);
        expect(result.partnerCompany).toEqual(params.partnerCompanyUUID);
        expect(result.role).toEqual(params.role);
      });
      it(`should return null find partner company permission`, async () => {
        const params = new FindPartnerCompanyPermissionDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();
        params.role = USER_TYPE.OWNER;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyPermission(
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
  describe(`${PartnerCompanyPermissionsService.name} updatePartnerCompanyPermission spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompanyPermission;
    let provider;
    let jobTitle;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const params = new CreatePartnerCompanyDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        params,
      );

      const permissionParams = new CreatePartnerCompanyPermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.partnerCompanyUUID = partnerCompany.uuid;
      partnerCompanyPermission = await service.createPartnerCompanyPermission(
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
      it(`should return success update partner company permission`, async () => {
        const beforePartnerCompanyPermission =
          await partnerCompanyPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              partnerCompany: Equal(partnerCompany.uuid),
            },
            relations: {
              provider: true,
              jobTitle: true,
              team: true,
            },
          });
        expect(beforePartnerCompanyPermission.provider).toBeNull();
        expect(beforePartnerCompanyPermission.jobTitle).toBeNull();
        expect(beforePartnerCompanyPermission.team).toBeNull();
        const params = new UpdatePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          providerUUID: provider.uuid,
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.updatePartnerCompanyPermission(
          partnerCompanyPermission,
          params,
        );
        const afterPartnerCompanyPermission =
          await partnerCompanyPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              partnerCompany: Equal(partnerCompany.uuid),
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
        expect(afterPartnerCompanyPermission.provider.uuid).toEqual(
          provider.uuid,
        );
        expect(afterPartnerCompanyPermission.jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(afterPartnerCompanyPermission.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(afterPartnerCompanyPermission.uuid);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update partner company permission`, async () => {
        const beforePartnerCompanyPermission =
          await partnerCompanyPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              partnerCompany: Equal(partnerCompany.uuid),
            },
            relations: {
              provider: true,
              jobTitle: true,
              team: true,
            },
          });
        expect(beforePartnerCompanyPermission.provider).toBeNull();
        expect(beforePartnerCompanyPermission.jobTitle).toBeNull();
        expect(beforePartnerCompanyPermission.team).toBeNull();
        const params = new UpdatePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          providerUUID: provider.uuid,
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyPermission(
              partnerCompanyPermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterPartnerCompanyPermission =
          await partnerCompanyPermissionsRepository.findOne({
            where: {
              user: Equal(user.uuid),
              partnerCompany: Equal(partnerCompany.uuid),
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
        expect(afterPartnerCompanyPermission.provider.uuid).toEqual(
          provider.uuid,
        );
        expect(afterPartnerCompanyPermission.jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(afterPartnerCompanyPermission.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(afterPartnerCompanyPermission.uuid);
      });
    });
  });
  describe(`${PartnerCompanyPermissionsService.name} getPartnerCompanyPermissionWithUser spec`, () => {
    const userTypeList = [
      USER_TYPE.ADMIN,
      USER_TYPE.OWNER,
      USER_TYPE.CO_OWNER,
      USER_TYPE.MANAGER,
      USER_TYPE.COMMON_MEMBER,
      USER_TYPE.VIEWER,
    ];
    let user;
    let partnerCompany;
    let teamList;
    let jobTitle;
    let partnerCompanyPermissionList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const params = new CreatePartnerCompanyDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        params,
      );

      teamList = await Promise.all(
        Array.from({ length: userTypeList.length }, (k, v) => {
          const teamBody = new CreateTeamBodyDto({
            name: `안전팀${v}`,
          });
          const teamParams = new CreateTeamDto();
          teamParams.body = teamBody;
          teamParams.ownerUUID = user.uuid;
          return teamsService.createTeam(teamParams);
        }),
      );

      const jobTitleParams = new CreateJobTitleDto({
        category: 1,
        occupation: `드론`,
      });
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      partnerCompanyPermissionList = await Promise.all(
        Array.from({ length: userTypeList.length }, (k, v) => {
          const createContractorPermissionParams =
            new CreatePartnerCompanyPermissionDto({
              userUUID: user.uuid,
              partnerCompanyUUID: partnerCompany.uuid,
              state: PERMISSION_STATE.ALLOWED,
              role: userTypeList[v],
              jobTitleUUID: jobTitle.uuid,
              teamUUID: teamList[v].uuid,
            });
          return service.createPartnerCompanyPermission(
            createContractorPermissionParams,
          );
        }),
      );
    });
    it(`should return success find partner company permission`, async () => {
      const query = new GetPartnerCompanyPermissionQueryDto();
      query.partnerCompanyUUID = partnerCompany.uuid;
      let result = await service.getPartnerCompanyPermissionWithUser(query);
      expect(result.count).toEqual(userTypeList.length);

      query.searchUserType = SEARCH_PERMISSION_USER_TYPE.ADMINISTRATOR;
      result = await service.getPartnerCompanyPermissionWithUser(query);
      result.partnerCompanyPermission.forEach((item) => {
        expect(item.user).toBeInstanceOf(User);
        expect(item.partnerCompany).toBeInstanceOf(PartnerCompany);
        expect(item.team).toBeInstanceOf(Team);
        expect(item.jobTitle).toBeInstanceOf(JobTitle);
      });
      expect(result.count).toEqual(3);

      query.searchUserType = SEARCH_PERMISSION_USER_TYPE.COMMON_MEMBER;
      result = await service.getPartnerCompanyPermissionWithUser(query);
      expect(result.count).toEqual(1);
    });
  });
  describe(`${PartnerCompanyPermissionsService.name} recoverPartnerCompanyPermission spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompanyPermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const params = new CreatePartnerCompanyDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        params,
      );

      const permissionParams = new CreatePartnerCompanyPermissionDto();
      permissionParams.role = USER_TYPE.OWNER;
      permissionParams.userUUID = user.uuid;
      permissionParams.providerUUID = user.uuid;
      permissionParams.partnerCompanyUUID = partnerCompany.uuid;
      partnerCompanyPermission = await service.createPartnerCompanyPermission(
        permissionParams,
      );

      await partnerCompanyPermissionsRepository.softRemove(
        partnerCompanyPermission,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover partner company permission`, async () => {
        const result = await service.recoverPartnerCompanyPermission(
          partnerCompanyPermission,
        );
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover partner company permission`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverPartnerCompanyPermission(
              partnerCompanyPermission,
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
