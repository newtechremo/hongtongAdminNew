import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyPermissionProfilesService } from './partner-company-permission-profiles.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompanyPermissionProfilesModule } from './partner-company-permission-profiles.module';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  DATA_SOURCE,
  FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  FILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Redis } from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { PartnerCompanyPermissionsService } from '../partner-company-permissions/partner-company-permissions.service';
import { UsersController } from '../users/users.controller';
import { PartnerCompanyPermissionProfile } from './entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { CreatePartnerCompanyPermissionDto } from '../permissions/dto/create-permission.dto';
import { CreatePartnerCompanyPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { generateUUID } from '../../utils/UUIDUtils';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindPartnerCompanyPermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { UpsertPartnerCompanyPermissionDto } from '../partner-company-permissions/dto/upsert-partner-company-permission.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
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
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { UpdatePermissionProfileDto } from '../permissions/dto/update-permission-profile.dto';
import { FilesService } from '../files/files.service';
import { File } from '../files/entities/file.entity';
import { FileSharePartnerCompanyPermissionProfile } from '../file-share-partner-company-permission-profiles/entities/file-share-partner-company-permission-profile.entity';
import { filesProviders } from '../../group-providers/files.providers';
import { fileSharePartnerCompanyPermissionProfilesProviders } from '../../group-providers/file-share-partner-company-permission-profiles.providers';
import { CreateFileDto } from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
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

describe('PartnerCompanyPermissionProfilesService', () => {
  let service: PartnerCompanyPermissionProfilesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let partnerCompaniesService: PartnerCompaniesService;
  let partnerCompanyPermissionsService: PartnerCompanyPermissionsService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let filesService: FilesService;

  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;
  let filesRepository: Repository<File>;
  let fileSharePartnerCompanyPermissionProfilesRepository: Repository<FileSharePartnerCompanyPermissionProfile>;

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
        ...partnerCompanyPermissionProfilesProviders,
        ...jobTitlesProviders,
        ...teamsProviders,
        ...filesProviders,
        ...fileSharePartnerCompanyPermissionProfilesProviders,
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
          new Logger(PartnerCompanyPermissionProfilesModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<PartnerCompanyPermissionProfilesService>(
      PartnerCompanyPermissionProfilesService,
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
    partnerCompanyPermissionsService =
      module.get<PartnerCompanyPermissionsService>(
        PartnerCompanyPermissionsService,
      );
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    filesService = module.get<FilesService>(FilesService);

    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);
    fileSharePartnerCompanyPermissionProfilesRepository = module.get<
      Repository<FileSharePartnerCompanyPermissionProfile>
    >(FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);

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
    await fileSharePartnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await filesRepository.delete({ uuid: Not(IsNull()) });
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${PartnerCompanyPermissionProfilesService.name} createPartnerCompanyPermissionProfile spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompanyPermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '987654321';
      const createPartnerCompanyParams = new CreatePartnerCompanyDto();
      createPartnerCompanyParams.body = body;
      createPartnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        createPartnerCompanyParams,
      );

      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto();
      createPartnerCompanyPermissionParams.userUUID = user.uuid;
      createPartnerCompanyPermissionParams.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionParams.role = USER_TYPE.OWNER;
      partnerCompanyPermission =
        await partnerCompanyPermissionsService.createPartnerCompanyPermission(
          createPartnerCompanyPermissionParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success create permission profile`, async () => {
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await service.createPartnerCompanyPermissionProfile(
          params,
        );
        expect(result).toBeDefined();
        Object.entries(partnerCompanyPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.partnerCompanyUUID).toEqual(partnerCompany.uuid);
      });
      it(`should return create file share partner company`, async () => {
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
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await service.createPartnerCompanyPermissionProfile(
          params,
        );
        expect(result).toBeDefined();
        Object.entries(partnerCompanyPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.partnerCompanyUUID).toEqual(partnerCompany.uuid);

        const fileSharePartnerCompanyPermissionProfile =
          await fileSharePartnerCompanyPermissionProfilesRepository.find();
        const partnerCompanyPermissionProfileWithFile =
          await partnerCompanyPermissionProfilesRepository.find({
            relations: {
              fileSharePartnerCompanyPermissionProfileList: true,
            },
          });
        expect(fileSharePartnerCompanyPermissionProfile).toHaveLength(
          dataSize + 1,
        );
        expect(
          partnerCompanyPermissionProfileWithFile[0]
            .fileSharePartnerCompanyPermissionProfileList,
        ).toHaveLength(dataSize + 1);
        fileSharePartnerCompanyPermissionProfile.forEach((item) => {
          if (item.name.includes('기초')) {
            expect(item.type).toEqual(
              FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
            );
          } else {
            expect(item.type).toEqual(FILE_ENUM.PARTNER_COMPANY_OTHER_FILE);
          }
        });
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = generateUUID();
        params.partnerCompanyUUID = partnerCompany.uuid;

        let isError = null;
        try {
          await service.createPartnerCompanyPermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException partner company`, async () => {
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();

        let isError = null;
        try {
          await service.createPartnerCompanyPermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        );
      });
      it(`should return NotFoundException partner company permission`, async () => {
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;

        await partnerCompanyPermissionsRepository.delete({
          user: Equal(user.uuid),
          partnerCompany: Equal(partnerCompany.uuid),
        });

        let isError = null;
        try {
          await service.createPartnerCompanyPermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company permission.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create permission profile`, async () => {
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompanyPermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        Object.entries(partnerCompanyPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.partnerCompanyUUID).toEqual(partnerCompany.uuid);
      });
      it(`should return create file share partner company`, async () => {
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
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompanyPermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        Object.entries(partnerCompanyPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.partnerCompanyUUID).toEqual(partnerCompany.uuid);

        const fileSharePartnerCompanyPermissionProfile =
          await fileSharePartnerCompanyPermissionProfilesRepository.find();
        const partnerCompanyPermissionProfileWithFile =
          await partnerCompanyPermissionProfilesRepository.find({
            relations: {
              fileSharePartnerCompanyPermissionProfileList: true,
            },
          });
        expect(fileSharePartnerCompanyPermissionProfile).toHaveLength(
          dataSize + 1,
        );
        expect(
          partnerCompanyPermissionProfileWithFile[0]
            .fileSharePartnerCompanyPermissionProfileList,
        ).toHaveLength(dataSize + 1);
        fileSharePartnerCompanyPermissionProfile.forEach((item) => {
          if (item.name.includes('기초')) {
            expect(item.type).toEqual(
              FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
            );
          } else {
            expect(item.type).toEqual(FILE_ENUM.PARTNER_COMPANY_OTHER_FILE);
          }
        });
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = generateUUID();
        params.partnerCompanyUUID = partnerCompany.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyPermissionProfile(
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
      it(`should return NotFoundException partner company`, async () => {
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyPermissionProfile(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        );
      });
      it(`should return NotFoundException partner company permission`, async () => {
        const params = new CreatePartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;

        await partnerCompanyPermissionsRepository.delete({
          user: Equal(user.uuid),
          partnerCompany: Equal(partnerCompany.uuid),
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyPermissionProfile(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company permission.`,
        );
      });
    });
  });
  describe(`${PartnerCompanyPermissionProfilesService.name} findOnePartnerCompanyPermissionProfile spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompanyPermission;
    let partnerCompanyPermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '987654321';
      const createPartnerCompanyParams = new CreatePartnerCompanyDto();
      createPartnerCompanyParams.body = body;
      createPartnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        createPartnerCompanyParams,
      );

      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto();
      createPartnerCompanyPermissionParams.userUUID = user.uuid;
      createPartnerCompanyPermissionParams.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionParams.role = USER_TYPE.OWNER;
      partnerCompanyPermission =
        await partnerCompanyPermissionsService.createPartnerCompanyPermission(
          createPartnerCompanyPermissionParams,
        );

      const createPartnerCompanyPermissionProfileParams =
        new CreatePartnerCompanyPermissionProfileDto();
      createPartnerCompanyPermissionProfileParams.userUUID = user.uuid;
      createPartnerCompanyPermissionProfileParams.partnerCompanyUUID =
        partnerCompany.uuid;
      partnerCompanyPermissionProfile =
        await service.createPartnerCompanyPermissionProfile(
          createPartnerCompanyPermissionProfileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await service.findOnePartnerCompanyPermissionProfile(
          params,
        );
        Object.entries(partnerCompanyPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect((result.user as User).uuid).toEqual(user.uuid);
        expect((result.partnerCompany as PartnerCompany).uuid).toEqual(
          partnerCompany.uuid,
        );
      });
      it(`should return null find partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = generateUUID();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await service.findOnePartnerCompanyPermissionProfile(
          params,
        );
        expect(result).toBeNull();
      });
      it(`should return null find partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();
        const result = await service.findOnePartnerCompanyPermissionProfile(
          params,
        );
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyPermissionProfile(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(partnerCompanyPermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect((result.user as User).uuid).toEqual(user.uuid);
        expect((result.partnerCompany as PartnerCompany).uuid).toEqual(
          partnerCompany.uuid,
        );
      });
      it(`should return null find partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = generateUUID();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyPermissionProfile(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return null find partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyPermissionProfile(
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
  describe(`${PartnerCompanyPermissionProfilesService.name} findAllUsersPartnerCompanyPermissionProfile spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompany2;
    let partnerCompanyPermission;
    let partnerCompanyPermission2;
    let partnerCompanyPermissionProfile;
    let partnerCompanyPermissionProfile2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '987654321';
      const createPartnerCompanyParams = new CreatePartnerCompanyDto();
      createPartnerCompanyParams.body = body;
      createPartnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        createPartnerCompanyParams,
      );

      createPartnerCompanyParams.body.name = '(주)모리2';
      createPartnerCompanyParams.body.businessRegisterNumber = '123456789';
      partnerCompany2 = await partnerCompaniesService.createPartnerCompany(
        createPartnerCompanyParams,
      );

      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto();
      createPartnerCompanyPermissionParams.userUUID = user.uuid;
      createPartnerCompanyPermissionParams.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionParams.role = USER_TYPE.OWNER;
      partnerCompanyPermission =
        await partnerCompanyPermissionsService.createPartnerCompanyPermission(
          createPartnerCompanyPermissionParams,
        );
      createPartnerCompanyPermissionParams.partnerCompanyUUID =
        partnerCompany2.uuid;
      partnerCompanyPermission2 =
        await partnerCompanyPermissionsService.createPartnerCompanyPermission(
          createPartnerCompanyPermissionParams,
        );

      const createPartnerCompanyPermissionProfileParams =
        new CreatePartnerCompanyPermissionProfileDto();
      createPartnerCompanyPermissionProfileParams.userUUID = user.uuid;
      createPartnerCompanyPermissionProfileParams.partnerCompanyUUID =
        partnerCompany.uuid;
      partnerCompanyPermissionProfile =
        await service.createPartnerCompanyPermissionProfile(
          createPartnerCompanyPermissionProfileParams,
        );
      createPartnerCompanyPermissionProfileParams.partnerCompanyUUID =
        partnerCompany2.uuid;
      partnerCompanyPermissionProfile2 =
        await service.createPartnerCompanyPermissionProfile(
          createPartnerCompanyPermissionProfileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all user's partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        const result =
          await service.findAllUserPartnerCompanyPermissionProfiles(params);
        expect(result).toHaveLength(2);
        result.forEach((item) => {
          expect(item.userUUID).toEqual(user.uuid);
        });
      });
      it(`should return null find partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = generateUUID();
        const result =
          await service.findAllUserPartnerCompanyPermissionProfiles(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all user's partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllUserPartnerCompanyPermissionProfiles(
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
      it(`should return null find partner company permission profile`, async () => {
        const params = new FindPartnerCompanyPermissionProfileDto();
        params.userUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllUserPartnerCompanyPermissionProfiles(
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
  describe(`${PartnerCompanyPermissionProfilesService.name} upsertPartnerCompanyPermission spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompanyPermission;
    let partnerCompanyPermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '987654321';
      const createPartnerCompanyParams = new CreatePartnerCompanyDto();
      createPartnerCompanyParams.body = body;
      createPartnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        createPartnerCompanyParams,
      );

      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto();
      createPartnerCompanyPermissionParams.userUUID = user.uuid;
      createPartnerCompanyPermissionParams.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionParams.role = USER_TYPE.OWNER;
      partnerCompanyPermission =
        await partnerCompanyPermissionsService.createPartnerCompanyPermission(
          createPartnerCompanyPermissionParams,
        );

      const createPartnerCompanyPermissionProfileParams =
        new CreatePartnerCompanyPermissionProfileDto();
      createPartnerCompanyPermissionProfileParams.userUUID = user.uuid;
      createPartnerCompanyPermissionProfileParams.partnerCompanyUUID =
        partnerCompany.uuid;
      partnerCompanyPermissionProfile =
        await service.createPartnerCompanyPermissionProfile(
          createPartnerCompanyPermissionProfileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success upsert partner company permission`, async () => {
        const params = new UpsertPartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        partnerCompanyPermission =
          await partnerCompanyPermissionsService.upsertPartnerCompanyPermission(
            partnerCompanyPermission,
            null,
            params,
          );
        const result = await service.upsertPartnerCompanyPermission(
          partnerCompanyPermissionProfile,
          partnerCompanyPermission,
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'role' ||
            key === 'partnerCompanyUUID' ||
            key === 'userUUID'
          )
            return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should create partner company permission`, async () => {
        await partnerCompanyPermissionProfilesRepository.delete({
          userUUID: user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        const params = new UpsertPartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        const result = await service.upsertPartnerCompanyPermission(
          null,
          partnerCompanyPermission,
          params,
        );
        expect(result).toBeInstanceOf(PartnerCompanyPermissionProfile);
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'role' ||
            key === 'partnerCompanyUUID' ||
            key === 'userUUID'
          )
            return;
          expect(result[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success upsert partner company permission`, async () => {
        const params = new UpsertPartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        partnerCompanyPermission =
          await partnerCompanyPermissionsService.upsertPartnerCompanyPermission(
            partnerCompanyPermission,
            null,
            params,
          );
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertPartnerCompanyPermission(
              partnerCompanyPermissionProfile,
              partnerCompanyPermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'role' ||
            key === 'partnerCompanyUUID' ||
            key === 'userUUID'
          )
            return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should create partner company permission`, async () => {
        await partnerCompanyPermissionProfilesRepository.delete({
          userUUID: user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        const params = new UpsertPartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertPartnerCompanyPermission(
              null,
              partnerCompanyPermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeInstanceOf(PartnerCompanyPermissionProfile);
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'role' ||
            key === 'partnerCompanyUUID' ||
            key === 'userUUID'
          )
            return;
          expect(result[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${PartnerCompanyPermissionProfilesService.name} updatePartnerCompanyPermissionProfile spec`, () => {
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
      body.businessRegisterNumber = '987654321';
      const createPartnerCompanyParams = new CreatePartnerCompanyDto();
      createPartnerCompanyParams.body = body;
      createPartnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        createPartnerCompanyParams,
      );

      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto();
      createPartnerCompanyPermissionParams.userUUID = user.uuid;
      createPartnerCompanyPermissionParams.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionParams.role = USER_TYPE.OWNER;
      partnerCompanyPermission =
        await partnerCompanyPermissionsService.createPartnerCompanyPermission(
          createPartnerCompanyPermissionParams,
        );

      const createPartnerCompanyPermissionProfileParams =
        new CreatePartnerCompanyPermissionProfileDto();
      createPartnerCompanyPermissionProfileParams.userUUID = user.uuid;
      createPartnerCompanyPermissionProfileParams.partnerCompanyUUID =
        partnerCompany.uuid;
      partnerCompanyPermissionProfile =
        await service.createPartnerCompanyPermissionProfile(
          createPartnerCompanyPermissionProfileParams,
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
      it(`should return success update partner company permission profile`, async () => {
        const beforePartnerCompanyPermissionProfile =
          await partnerCompanyPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              partnerCompany: Equal(partnerCompany.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        expect(beforePartnerCompanyPermissionProfile.jobTitle).toBeNull();
        expect(beforePartnerCompanyPermissionProfile.team).toBeNull();

        const params = new UpdatePermissionProfileDto({
          address: '업데이트 주소',
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.updatePartnerCompanyPermissionProfile(
          partnerCompanyPermissionProfile,
          params,
        );
        const afterPartnerCompanyPermissionProfile =
          await partnerCompanyPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              partnerCompany: Equal(partnerCompany.uuid),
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
            expect(afterPartnerCompanyPermissionProfile[key]).toEqual(value);
          }
        });
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team.uuid).toEqual(team.uuid);
        expect(afterPartnerCompanyPermissionProfile.jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(afterPartnerCompanyPermissionProfile.team.uuid).toEqual(
          team.uuid,
        );
        expect(result.uuid).toEqual(partnerCompanyPermissionProfile.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePermissionProfileDto();
        params.address = '업데이트 주소';

        let isError = null;
        try {
          await service.updatePartnerCompanyPermissionProfile(null, params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company permission profile.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update partner company permission profile`, async () => {
        const beforePartnerCompanyPermissionProfile =
          await partnerCompanyPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              partnerCompany: Equal(partnerCompany.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        expect(beforePartnerCompanyPermissionProfile.jobTitle).toBeNull();
        expect(beforePartnerCompanyPermissionProfile.team).toBeNull();

        const params = new UpdatePermissionProfileDto({
          address: '업데이트 주소',
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyPermissionProfile(
              partnerCompanyPermissionProfile,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterPartnerCompanyPermissionProfile =
          await partnerCompanyPermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              partnerCompany: Equal(partnerCompany.uuid),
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
            expect(afterPartnerCompanyPermissionProfile[key]).toEqual(value);
          }
        });
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team.uuid).toEqual(team.uuid);
        expect(afterPartnerCompanyPermissionProfile.jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(afterPartnerCompanyPermissionProfile.team.uuid).toEqual(
          team.uuid,
        );
        expect(result.uuid).toEqual(partnerCompanyPermissionProfile.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePermissionProfileDto();
        params.address = '업데이트 주소';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updatePartnerCompanyPermissionProfile(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company permission profile.`,
        );
      });
    });
  });
  describe(`${PartnerCompanyPermissionProfilesService.name} recoverPartnerCompanyPermissionProfile spec`, () => {
    let user;
    let partnerCompany;
    let partnerCompanyPermission;
    let partnerCompanyPermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '987654321';
      const createPartnerCompanyParams = new CreatePartnerCompanyDto();
      createPartnerCompanyParams.body = body;
      createPartnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        createPartnerCompanyParams,
      );

      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto();
      createPartnerCompanyPermissionParams.userUUID = user.uuid;
      createPartnerCompanyPermissionParams.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionParams.role = USER_TYPE.OWNER;
      partnerCompanyPermission =
        await partnerCompanyPermissionsService.createPartnerCompanyPermission(
          createPartnerCompanyPermissionParams,
        );

      const createPartnerCompanyPermissionProfileParams =
        new CreatePartnerCompanyPermissionProfileDto();
      createPartnerCompanyPermissionProfileParams.userUUID = user.uuid;
      createPartnerCompanyPermissionProfileParams.partnerCompanyUUID =
        partnerCompany.uuid;
      partnerCompanyPermissionProfile =
        await service.createPartnerCompanyPermissionProfile(
          createPartnerCompanyPermissionProfileParams,
        );

      await partnerCompanyPermissionProfilesRepository.softRemove(
        partnerCompanyPermissionProfile,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover partner company permission profile`, async () => {
        const result = await service.recoverPartnerCompanyPermissionProfile(
          partnerCompanyPermissionProfile,
        );
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover partner company permission profile`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverPartnerCompanyPermissionProfile(
              partnerCompanyPermissionProfile,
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
