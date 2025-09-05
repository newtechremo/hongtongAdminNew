import { Test, TestingModule } from '@nestjs/testing';
import { ContractorPermissionProfilesService } from './contractor-permission-profiles.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  FILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorPermissionProfilesModule } from './contractor-permission-profiles.module';
import { RemoLogger } from '../../logger/RemoLogger';
import { ContractorsService } from '../contractors/contractors.service';
import { UsersController } from '../users/users.controller';
import { Contractor } from '../contractors/entities/contractor.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from './entities/contractor-permission-profile.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { ContractorPermissionsService } from '../contractor-permissions/contractor-permissions.service';
import { generateUUID } from '../../utils/UUIDUtils';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { RedisService } from '../../redis/redis.service';
import { Redis } from 'ioredis';
import { createTestUser } from '../../utils/TestUtil';
import { CreateContractorPermissionDto } from '../permissions/dto/create-permission.dto';
import { CreateContractorPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { FindContractorPermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { Team } from '../teams/entities/team.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { UpsertContractorPermissionDto } from '../contractor-permissions/dto/upsert-contractor-permission.dto';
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
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { UpdatePermissionProfileDto } from '../permissions/dto/update-permission-profile.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { FilesService } from '../files/files.service';
import { File } from '../files/entities/file.entity';
import { FileShareContractorPermissionProfile } from '../file-share-contractor-permission-profiles/entities/file-share-contractor-permission-profile.entity';
import { filesProviders } from '../../group-providers/files.providers';
import { fileShareContractorPermissionProfilesProviders } from '../../group-providers/file-share-contractor-permission-profiles.providers';
import { CreateFileDto } from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PermissionsService } from '../permissions/permissions.service';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { GetContractorPermissionProfileQueryDto } from '../permissions/dto/getPermissionProfileByKeywordQuery.dto';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ContractorPermissionProfilesService', () => {
  let service: ContractorPermissionProfilesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let contractorsService: ContractorsService;
  let contractorPermissionsService: ContractorPermissionsService;
  let redisService: RedisService;
  let multerService: MulterService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let filesService: FilesService;
  let permissionsService: PermissionsService;

  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorsRepository: Repository<Contractor>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;
  let filesRepository: Repository<File>;
  let fileShareContractorPermissionProfilesRepository: Repository<FileShareContractorPermissionProfile>;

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
        ...contractorsProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...jobTitlesProviders,
        ...teamsProviders,
        ...filesProviders,
        ...fileShareContractorPermissionProfilesProviders,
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
        RemoLoggerModule.register(
          new Logger(ContractorPermissionProfilesModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<ContractorPermissionProfilesService>(
      ContractorPermissionProfilesService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    contractorPermissionsService = module.get<ContractorPermissionsService>(
      ContractorPermissionsService,
    );
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    filesService = module.get<FilesService>(FilesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);

    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);
    fileShareContractorPermissionProfilesRepository = module.get<
      Repository<FileShareContractorPermissionProfile>
    >(FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);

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
    await fileShareContractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await filesRepository.delete({ uuid: Not(IsNull()) });

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permission profile
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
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

  describe(`${ContractorPermissionProfilesService.name} createContractorPermissionProfile spec`, () => {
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

      const createContractorPermissionParams =
        new CreateContractorPermissionDto();
      createContractorPermissionParams.userUUID = user.uuid;
      createContractorPermissionParams.contractorUUID = contractor.uuid;
      createContractorPermissionParams.role = USER_TYPE.OWNER;
      contractorPermission =
        await contractorPermissionsService.createContractorPermission(
          createContractorPermissionParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success create permission profile`, async () => {
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        const result = await service.createContractorPermissionProfile(params);
        expect(result).toBeDefined();
        Object.entries(contractorPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.contractorUUID).toEqual(contractor.uuid);
      });
      it(`should success create file share contractor`, async () => {
        const dataSize = 5;
        const fileList = await Promise.all(
          Array.from({ length: dataSize }, (k, v) => {
            const params = new CreateFileDto({
              name: `파일${v}`,
              type: FILE_ENUM.OTHER_FILE,
              url: 'file_url',
              userUUID: user.uuid,
            });
            return filesService.createFile(params);
          }),
        );
        const basicCertificateParams = new CreateFileDto({
          name: `기초안전보건교육증`,
          type: FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
          url: 'file url',
          userUUID: user.uuid,
        });
        await filesService.createFile(basicCertificateParams);
        const fileParams = new CreateFileDto({
          name: `개인정보 수집 이용 및 제공 동의서`,
          type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
          url: 'file url',
          userUUID: user.uuid,
        });
        await filesService.createFile(fileParams);
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        const result = await service.createContractorPermissionProfile(params);
        expect(result).toBeDefined();
        Object.entries(contractorPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.contractorUUID).toEqual(contractor.uuid);

        const fileShareContractorPermissionProfile =
          await fileShareContractorPermissionProfilesRepository.find();
        const contractorPermissionProfileWithFile =
          await contractorPermissionProfilesRepository.find({
            relations: {
              fileShareContractorPermissionProfileList: true,
            },
          });
        expect(fileShareContractorPermissionProfile).toHaveLength(dataSize + 1);
        expect(
          contractorPermissionProfileWithFile[0]
            .fileShareContractorPermissionProfileList,
        ).toHaveLength(dataSize + 1);
        fileShareContractorPermissionProfile.forEach((item) => {
          if (item.name.includes('기초')) {
            expect(item.type).toEqual(
              FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
            );
          } else {
            expect(item.type).toEqual(FILE_ENUM.CONTRACTOR_OTHER_FILE);
          }
        });
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = generateUUID();
        params.contractorUUID = contractor.uuid;

        let isError = null;
        try {
          await service.createContractorPermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException contractor`, async () => {
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = generateUUID();

        let isError = null;
        try {
          await service.createContractorPermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        );
      });
      it(`should return NotFoundException contractor permission`, async () => {
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;

        await contractorPermissionsRepository.delete({
          user: Equal(user.uuid),
          contractor: Equal(contractor.uuid),
        });

        let isError = null;
        try {
          await service.createContractorPermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor permission.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create permission profile`, async () => {
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorPermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        Object.entries(contractorPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.contractorUUID).toEqual(contractor.uuid);
      });
      it(`should success create file share contractor`, async () => {
        const dataSize = 5;
        const fileList = await Promise.all(
          Array.from({ length: dataSize }, (k, v) => {
            const params = new CreateFileDto({
              name: `파일${v}`,
              type: FILE_ENUM.OTHER_FILE,
              url: 'file_url',
              userUUID: user.uuid,
            });
            return filesService.createFile(params);
          }),
        );
        const basicCertificateParams = new CreateFileDto({
          name: `기초안전보건교육증`,
          type: FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
          url: 'file url',
          userUUID: user.uuid,
        });
        await filesService.createFile(basicCertificateParams);
        const fileParams = new CreateFileDto({
          name: `개인정보 수집 이용 및 제공 동의서`,
          type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
          url: 'file url',
          userUUID: user.uuid,
        });
        await filesService.createFile(fileParams);
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorPermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        Object.entries(contractorPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.contractorUUID).toEqual(contractor.uuid);

        const fileShareContractorPermissionProfile =
          await fileShareContractorPermissionProfilesRepository.find();
        const contractorPermissionProfileWithFile =
          await contractorPermissionProfilesRepository.find({
            relations: {
              fileShareContractorPermissionProfileList: true,
            },
          });
        expect(fileShareContractorPermissionProfile).toHaveLength(dataSize + 1);
        expect(
          contractorPermissionProfileWithFile[0]
            .fileShareContractorPermissionProfileList,
        ).toHaveLength(dataSize + 1);
        fileShareContractorPermissionProfile.forEach((item) => {
          if (item.name.includes('기초')) {
            expect(item.type).toEqual(
              FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
            );
          } else {
            expect(item.type).toEqual(FILE_ENUM.CONTRACTOR_OTHER_FILE);
          }
        });
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = generateUUID();
        params.contractorUUID = contractor.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractorPermissionProfile(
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
      it(`should return NotFoundException contractor`, async () => {
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractorPermissionProfile(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        );
      });
      it(`should return NotFoundException contractor permission`, async () => {
        const params = new CreateContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;

        await contractorPermissionsRepository.delete({
          user: Equal(user.uuid),
          contractor: Equal(contractor.uuid),
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractorPermissionProfile(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor permission.`,
        );
      });
    });
  });
  describe(`${ContractorPermissionProfilesService.name} findOneContractorPermissionProfile spec`, () => {
    let user;
    let contractor;
    let contractorPermission;
    let contractorPermissionProfile;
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

      const createContractorPermissionParams =
        new CreateContractorPermissionDto();
      createContractorPermissionParams.userUUID = user.uuid;
      createContractorPermissionParams.contractorUUID = contractor.uuid;
      createContractorPermissionParams.role = USER_TYPE.OWNER;
      contractorPermission =
        await contractorPermissionsService.createContractorPermission(
          createContractorPermissionParams,
        );

      const createContractorPermissionProfileParams =
        new CreateContractorPermissionProfileDto();
      createContractorPermissionProfileParams.userUUID = user.uuid;
      createContractorPermissionProfileParams.contractorUUID = contractor.uuid;
      contractorPermissionProfile =
        await service.createContractorPermissionProfile(
          createContractorPermissionProfileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        const result = await service.findOneContractorPermissionProfile(params);
        Object.entries(contractorPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.contractorUUID).toEqual(contractor.uuid);
      });
      it(`should return null find contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = generateUUID();
        params.contractorUUID = contractor.uuid;
        const result = await service.findOneContractorPermissionProfile(params);
        expect(result).toBeNull();
      });
      it(`should return null find contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = generateUUID();
        const result = await service.findOneContractorPermissionProfile(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorPermissionProfile(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(contractorPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.contractorUUID).toEqual(contractor.uuid);
      });
      it(`should return null find contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = generateUUID();
        params.contractorUUID = contractor.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorPermissionProfile(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return null find contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        params.contractorUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorPermissionProfile(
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
  describe(`${ContractorPermissionProfilesService.name} findAllUsersContractorPermissionProfile spec`, () => {
    let user;
    let user2;
    let contractor;
    let contractor2;
    let contractorPermission;
    let contractorPermission2;
    let contractorPermissionProfile;
    let contractorPermissionProfile2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01033334444',
      );

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = body;
      createContractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );
      createContractorParams.body.name = '(주)리모2';
      createContractorParams.body.businessRegisterNumber = '1234569999';
      createContractorParams.body = body;
      createContractorParams.ownerUUID = user2.uuid;
      contractor2 = await contractorsService.createContractor(
        createContractorParams,
      );

      const createContractorPermissionParams =
        new CreateContractorPermissionDto();
      createContractorPermissionParams.userUUID = user.uuid;
      createContractorPermissionParams.contractorUUID = contractor.uuid;
      createContractorPermissionParams.role = USER_TYPE.OWNER;
      contractorPermission =
        await contractorPermissionsService.createContractorPermission(
          createContractorPermissionParams,
        );
      createContractorPermissionParams.contractorUUID = contractor2.uuid;
      contractorPermission2 =
        await contractorPermissionsService.createContractorPermission(
          createContractorPermissionParams,
        );

      const createContractorPermissionProfileParams =
        new CreateContractorPermissionProfileDto();
      createContractorPermissionProfileParams.userUUID = user.uuid;
      createContractorPermissionProfileParams.contractorUUID = contractor.uuid;
      contractorPermissionProfile =
        await service.createContractorPermissionProfile(
          createContractorPermissionProfileParams,
        );
      createContractorPermissionProfileParams.contractorUUID = contractor2.uuid;
      contractorPermissionProfile =
        await service.createContractorPermissionProfile(
          createContractorPermissionProfileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all user's contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        const result = await service.findAllUserContractorPermissionProfiles(
          params,
        );
        expect(result).toHaveLength(2);
        result.forEach((item) => {
          expect(item.userUUID).toEqual(user.uuid);
        });
      });
      it(`should return null find contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = generateUUID();
        const result = await service.findAllUserContractorPermissionProfiles(
          params,
        );
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all user's contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllUserContractorPermissionProfiles(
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
      it(`should return null find contractor permission profile`, async () => {
        const params = new FindContractorPermissionProfileDto();
        params.userUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllUserContractorPermissionProfiles(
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
  describe(`${ContractorPermissionProfilesService.name} upsertContractorPermission spec`, () => {
    let user;
    let contractor;
    let contractorPermission;
    let contractorPermissionProfile;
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

      const createContractorPermissionParams =
        new CreateContractorPermissionDto();
      createContractorPermissionParams.userUUID = user.uuid;
      createContractorPermissionParams.contractorUUID = contractor.uuid;
      createContractorPermissionParams.role = USER_TYPE.OWNER;
      contractorPermission =
        await contractorPermissionsService.createContractorPermission(
          createContractorPermissionParams,
        );

      const createContractorPermissionProfileParams =
        new CreateContractorPermissionProfileDto();
      createContractorPermissionProfileParams.userUUID = user.uuid;
      createContractorPermissionProfileParams.contractorUUID = contractor.uuid;
      contractorPermissionProfile =
        await service.createContractorPermissionProfile(
          createContractorPermissionProfileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success upsert contractor permission`, async () => {
        const params = new UpsertContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
        });
        contractorPermission =
          await contractorPermissionsService.upsertContractorPermission(
            contractorPermission,
            null,
            params,
          );
        const result = await service.upsertContractorPermission(
          contractorPermissionProfile,
          contractorPermission,
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'contractorUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should create contractor permission`, async () => {
        await contractorPermissionProfilesRepository.delete({
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
        });
        const params = new UpsertContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
        });
        const result = await service.upsertContractorPermission(
          null,
          contractorPermission,
          params,
        );
        expect(result).toBeInstanceOf(ContractorPermissionProfile);
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'contractorUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success upsert contractor permission`, async () => {
        const params = new UpsertContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
        });
        contractorPermission =
          await contractorPermissionsService.upsertContractorPermission(
            contractorPermission,
            null,
            params,
          );
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertContractorPermission(
              contractorPermissionProfile,
              contractorPermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'contractorUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should create contractor permission`, async () => {
        await contractorPermissionProfilesRepository.delete({
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
        });
        const params = new UpsertContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertContractorPermission(
              null,
              contractorPermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeInstanceOf(ContractorPermissionProfile);
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'contractorUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${ContractorPermissionProfilesService.name} updateContractorPermissionProfile spec`, () => {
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
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = body;
      createContractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );

      const createContractorPermissionParams =
        new CreateContractorPermissionDto();
      createContractorPermissionParams.userUUID = user.uuid;
      createContractorPermissionParams.contractorUUID = contractor.uuid;
      createContractorPermissionParams.role = USER_TYPE.OWNER;
      contractorPermission =
        await contractorPermissionsService.createContractorPermission(
          createContractorPermissionParams,
        );

      const createContractorPermissionProfileParams =
        new CreateContractorPermissionProfileDto();
      createContractorPermissionProfileParams.userUUID = user.uuid;
      createContractorPermissionProfileParams.contractorUUID = contractor.uuid;
      contractorPermissionProfile =
        await service.createContractorPermissionProfile(
          createContractorPermissionProfileParams,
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
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor permission profile`, async () => {
        const beforeContractorPermissionProfile =
          await contractorPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeContractorPermissionProfile.jobTitle).toBeNull();
        expect(beforeContractorPermissionProfile.team).toBeNull();

        const params = new UpdatePermissionProfileDto({
          address: '업데이트 주소',
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.updateContractorPermissionProfile(
          contractorPermissionProfile,
          params,
        );
        const afterContractorPermissionProfile =
          await contractorPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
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
            expect(afterContractorPermissionProfile[key]).toEqual(value);
          }
        });
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team.uuid).toEqual(team.uuid);
        expect(afterContractorPermissionProfile.jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(afterContractorPermissionProfile.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(contractorPermissionProfile.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePermissionProfileDto();
        params.address = '업데이트 주소';

        let isError = null;
        try {
          await service.updateContractorPermissionProfile(null, params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor permission profile.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor permission profile`, async () => {
        const beforeContractorPermissionProfile =
          await contractorPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeContractorPermissionProfile.jobTitle).toBeNull();
        expect(beforeContractorPermissionProfile.team).toBeNull();

        const params = new UpdatePermissionProfileDto({
          address: '업데이트 주소',
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorPermissionProfile(
              contractorPermissionProfile,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterContractorPermissionProfile =
          await contractorPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              contractor: Equal(contractor.uuid),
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
            expect(afterContractorPermissionProfile[key]).toEqual(value);
          }
        });
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team.uuid).toEqual(team.uuid);
        expect(afterContractorPermissionProfile.jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(afterContractorPermissionProfile.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(contractorPermissionProfile.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePermissionProfileDto();
        params.address = '업데이트 주소';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateContractorPermissionProfile(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor permission profile.`,
        );
      });
    });
  });
  describe(`${ContractorPermissionProfilesService.name} recoverContractorPermissionProfile spec`, () => {
    let user;
    let contractor;
    let contractorPermission;
    let contractorPermissionProfile;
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

      const createContractorPermissionParams =
        new CreateContractorPermissionDto();
      createContractorPermissionParams.userUUID = user.uuid;
      createContractorPermissionParams.contractorUUID = contractor.uuid;
      createContractorPermissionParams.role = USER_TYPE.OWNER;
      contractorPermission =
        await contractorPermissionsService.createContractorPermission(
          createContractorPermissionParams,
        );

      const createContractorPermissionProfileParams =
        new CreateContractorPermissionProfileDto();
      createContractorPermissionProfileParams.userUUID = user.uuid;
      createContractorPermissionProfileParams.contractorUUID = contractor.uuid;
      contractorPermissionProfile =
        await service.createContractorPermissionProfile(
          createContractorPermissionProfileParams,
        );

      await contractorPermissionProfilesRepository.softRemove(
        contractorPermissionProfile,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover contractor permission profile`, async () => {
        const result = await service.recoverContractorPermissionProfile(
          contractorPermissionProfile,
        );
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover contractor permission profile`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverContractorPermissionProfile(
              contractorPermissionProfile,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.deletedAt).toBeNull();
      });
    });
  });
  describe(`${ContractorPermissionProfilesService.name} searchContractorPermissionProfile spec`, () => {
    const dataSize = 10;
    let userList;
    let contractor;
    let contractorPermissionList;
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `0101111222${v}`,
          );
        }),
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = userList[0].user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      contractorPermissionList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return permissionsService.contractorPermissionAndPermissionProfile(
            new CreateContractorPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: USER_TYPE.COMMON_MEMBER,
              userUUID: userList[v].user.uuid,
              contractorUUID: contractor.uuid,
            }),
            new CreateContractorPermissionProfileDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: userList[v].user.uuid,
              contractorUUID: contractor.uuid,
            }),
          );
        }),
      );
    });
    it(`should return success search contractor permission profile`, async () => {
      const query = new GetContractorPermissionProfileQueryDto();
      query.contractorUUID = contractor.uuid;

      const result = await service.searchContractorPermissionProfile(query);
      expect(result.count).toEqual(dataSize);
    });
  });
});
