import { Test, TestingModule } from '@nestjs/testing';
import { ContractorJobTitlesService } from './contractor-job-titles.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { UsersController } from '../users/users.controller';
import { ContractorsService } from '../contractors/contractors.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { ContractorJobTitle } from './entities/contractor-job-title.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { RedisService } from '../../redis/redis.service';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorJobTitlesModule } from './contractor-job-titles.module';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { CreateContractorJobTitleDto } from './dto/create-contractor-job-title.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { instanceToPlain } from 'class-transformer';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { FindContractorJobTitleDto } from './dto/find-contractor-job-title.dto';
import { createTestUser } from '../../utils/TestUtil';
import { GetContractorJobTitleQueryDto } from './dto/getContractorJobTitleByKeywordQuery.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';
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

describe('ContractorJobTitlesService', () => {
  let service: ContractorJobTitlesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let contractorsService: ContractorsService;
  let jobTitlesService: JobTitlesService;
  let redisService: RedisService;
  let multerService: MulterService;

  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let contractorsRepository: Repository<Contractor>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let jobTitlesRepository: Repository<JobTitle>;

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
        ...contractorJobTitlesProviders,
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
        RemoLoggerModule.register(new Logger(ContractorJobTitlesModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    service = module.get<ContractorJobTitlesService>(
      ContractorJobTitlesService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);

    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
    );
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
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
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${ContractorJobTitlesService.name} createContractorJobTitle spec`, () => {
    let user;
    let contractor;
    let jobTitle;
    let jobTitleParams;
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

      jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create tong place job title`, async () => {
        const params = new CreateContractorJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.contractorUUID = contractor.uuid;

        const result = await service.createContractorJobTitle(params);
        expect(result.jobTitle).toBeDefined();
        expect(result.contractor).toBeDefined();
      });
      it(`should return NotFoundException job title`, async () => {
        const params = new CreateContractorJobTitleDto();
        params.jobTitleUUID = generateUUID();
        params.contractorUUID = contractor.uuid;

        let isError = null;
        try {
          await service.createContractorJobTitle(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} job title.`,
        );
      });
      it(`should return NotFoundException contractor`, async () => {
        const params = new CreateContractorJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.contractorUUID = generateUUID();

        let isError = null;
        try {
          await service.createContractorJobTitle(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
        );
      });
      it(`should return success create contractor job title when different contractor`, async () => {
        const user2 = (await createTestUser(
          usersController,
          multerService,
          redisService,
          false,
          '01011113333',
        )) as User;
        const body = new CreateContractorBodyDto();
        body.name = '(주)리모2';
        body.businessRegisterNumber = '123-456-7892';
        const createContractorParams = new CreateContractorDto();
        createContractorParams.body = body;
        createContractorParams.ownerUUID = user2.uuid;
        const contractor2 = await contractorsService.createContractor(
          createContractorParams,
        );

        const params = new CreateContractorJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.contractorUUID = contractor.uuid;
        await service.createContractorJobTitle(params);

        params.contractorUUID = contractor2.uuid;
        await service.createContractorJobTitle(params);

        const contractorJobTitles = await contractorJobTitlesRepository.find({
          relations: {
            contractor: true,
            jobTitle: true,
          },
        });
        contractorJobTitles.forEach((item) => {
          const plain = instanceToPlain(item);
          expect(plain.__jobTitle__.uuid).toEqual(jobTitle.uuid);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create tong place job title`, async () => {
        const params = new CreateContractorJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.contractorUUID = contractor.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.jobTitle).toBeDefined();
        expect(result.contractor).toBeDefined();
      });
      it(`should return NotFoundException job title`, async () => {
        const params = new CreateContractorJobTitleDto();
        params.jobTitleUUID = generateUUID();
        params.contractorUUID = contractor.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createContractorJobTitle(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} job title.`,
        );
      });
      it(`should return NotFoundException contractor`, async () => {
        const params = new CreateContractorJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.contractorUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createContractorJobTitle(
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
      it(`should return success create contractor job title when different contractor`, async () => {
        const user2 = (await createTestUser(
          usersController,
          multerService,
          redisService,
          false,
          '01011113333',
        )) as User;
        const body = new CreateContractorBodyDto();
        body.name = '(주)리모2';
        body.businessRegisterNumber = '123-456-7892';
        const createContractorParams = new CreateContractorDto();
        createContractorParams.body = body;
        createContractorParams.ownerUUID = user2.uuid;
        const contractor2 = await contractorsService.createContractor(
          createContractorParams,
        );

        const params = new CreateContractorJobTitleDto();
        params.jobTitleUUID = jobTitle.uuid;
        params.contractorUUID = contractor.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        params.contractorUUID = contractor2.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        const contractorJobTitles = await contractorJobTitlesRepository.find({
          relations: {
            contractor: true,
            jobTitle: true,
          },
        });
        contractorJobTitles.forEach((item) => {
          const plain = instanceToPlain(item);
          expect(plain.__jobTitle__.uuid).toEqual(jobTitle.uuid);
        });
      });
    });
  });
  describe(`${ContractorJobTitlesService.name} findContractorJobTitle spec`, () => {
    const dataSize = 5;
    let user;
    let contractor;
    let jobTitleList;
    let contractorJobTitleList;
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

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const jobTitleParams = new CreateJobTitleDto();
          jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
          jobTitleParams.position = `과장${v}`;
          return jobTitlesService.createJobTitle(jobTitleParams);
        }),
      );

      contractorJobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const contractorJobTitleParams = new CreateContractorJobTitleDto();
          contractorJobTitleParams.jobTitleUUID = jobTitleList[v].uuid;
          contractorJobTitleParams.contractorUUID = contractor.uuid;
          return service.createContractorJobTitle(contractorJobTitleParams);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor job title`, async () => {
        const params = new FindContractorJobTitleDto();
        params.contractorJobTitleUUID = contractorJobTitleList[3].uuid;
        const result = await service.findContractorJobTitle(params);
        const contractorJobTitle = await contractorJobTitlesRepository.findOne({
          where: {
            uuid: params.contractorJobTitleUUID,
          },
        });

        expect(result.uuid).toEqual(contractorJobTitle.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindContractorJobTitleDto();
        params.contractorJobTitleUUID = generateUUID();

        let isError = null;
        try {
          await service.findContractorJobTitle(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor job title.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find contractor job title`, async () => {
        const params = new FindContractorJobTitleDto();
        params.contractorJobTitleUUID = contractorJobTitleList[3].uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findContractorJobTitle(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        const contractorJobTitle = await contractorJobTitlesRepository.findOne({
          where: {
            uuid: params.contractorJobTitleUUID,
          },
        });
        expect(result.uuid).toEqual(contractorJobTitle.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindContractorJobTitleDto();
        params.contractorJobTitleUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findContractorJobTitle(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor job title.`,
        );
      });
    });
  });
  describe(`${ContractorJobTitlesService.name} getContractorJobTitle spec`, () => {
    const dataSize = 25;
    let user;
    let contractor;
    let jobTitleList;
    let contractorJobTitleList;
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

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const jobTitleParams = new CreateJobTitleDto();
          jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
          jobTitleParams.position = `과장${v}`;
          return jobTitlesService.createJobTitle(jobTitleParams);
        }),
      );

      contractorJobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const contractorJobTitleParams = new CreateContractorJobTitleDto();
          contractorJobTitleParams.jobTitleUUID = jobTitleList[v].uuid;
          contractorJobTitleParams.contractorUUID = contractor.uuid;
          return service.createContractorJobTitle(contractorJobTitleParams);
        }),
      );
    });
    it(`should return success get contractor job title`, async () => {
      const query = new GetContractorJobTitleQueryDto();
      query.contractorUUID = contractor.uuid;
      query.page = 1;
      query.count = 10;
      query.keyword = '과';

      const result = await service.getContractorJobTitle(query);
      expect(result.jobTitle).toHaveLength(query.count);

      const originalJobTitleList = await Promise.all(
        Array.from({ length: result.jobTitle.length }, (k, v) => {
          return jobTitlesRepository.findOne({
            where: {
              position: result.jobTitle[v].position,
            },
          });
        }),
      );
      const contractorJobTitleList = await Promise.all(
        Array.from({ length: result.jobTitle.length }, (k, v) => {
          return contractorJobTitlesRepository.findOne({
            where: {
              jobTitle: {
                position: result.jobTitle[v].position,
              },
            },
            relations: {
              jobTitle: true,
            },
          });
        }),
      );

      for (let i = 0; i < result.jobTitle.length; i++) {
        expect(result.jobTitle[i].uuid).toEqual(originalJobTitleList[i].uuid);
        expect(result.jobTitle[i].uuid).not.toEqual(
          contractorJobTitleList[i].uuid,
        );
        expect(result.jobTitle[i].position).toMatch(/과/);
      }
    });
  });
});
