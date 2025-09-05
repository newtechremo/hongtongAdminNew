import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyJoinToTongPlacesService } from './partner-company-join-to-tong-place.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { UsersController } from '../users/users.controller';
import { RedisService } from '../../redis/redis.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import Redis from 'ioredis';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompanyJoinToTongPlaceModule } from './partner-company-join-to-tong-place.module';
import { Logger, NotFoundException } from '@nestjs/common';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  DATA_SOURCE,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyJoinToTongPlace } from './entities/partner-company-join-to-tong-place.entity';
import { createTestUser } from '../../utils/TestUtil';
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
import { CreatePartnerCompanyJoinToTongPlaceDto } from './dto/create-partner-company-join-to-tong-place.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { generateUUID } from '../../utils/UUIDUtils';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { FindPartnerCompanyJoinToTongPlaceDto } from './dto/find-partner-company-join-to-tong-place.dto';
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
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { SearchPartnerCompaniesForCreateApproveLineDto } from '../approval-lines/dto/search-partner-companies.dto';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('PartnerCompanyJoinToTongPlacesService', () => {
  let service: PartnerCompanyJoinToTongPlacesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;

  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let tongPlacesRepository: Repository<TongPlace>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;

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
        ...partnerCompanyJoinToTongPlacesProviders,
        ...tongPlacesProviders,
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
          new Logger(PartnerCompanyJoinToTongPlaceModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    service = module.get<PartnerCompanyJoinToTongPlacesService>(
      PartnerCompanyJoinToTongPlacesService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);

    joinsRepository = module.get<Repository<PartnerCompanyJoinToTongPlace>>(
      PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
    );
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);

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
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${PartnerCompanyJoinToTongPlacesService.name} findPartnerCompanyAndTongPlace spec`, () => {
    let user;
    let partnerCompany;
    let tongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBodyParams = new CreatePartnerCompanyBodyDto();
      partnerCompanyBodyParams.name = '(주)모리';
      partnerCompanyBodyParams.businessRegisterNumber = '987654321';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBodyParams;
      partnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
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
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find`, async () => {
        const params = new CreatePartnerCompanyJoinToTongPlaceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await service.findPartnerCompanyAndTongPlace(params);
        expect(result).toBeDefined();
        expect(result.partnerCompany).toBeDefined();
        expect(result.partnerCompany).toBeInstanceOf(PartnerCompany);
        expect(result.tongPlace).toBeDefined();
        expect(result.tongPlace).toBeInstanceOf(TongPlace);
      });
      it(`should return NotFoundException partner company`, async () => {
        const params = new CreatePartnerCompanyJoinToTongPlaceDto();
        params.partnerCompanyUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await service.findPartnerCompanyAndTongPlace(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        );
      });
      it(`should return NotFoundException tong place`, async () => {
        const params = new CreatePartnerCompanyJoinToTongPlaceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await service.findPartnerCompanyAndTongPlace(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find`, async () => {
        const params = new CreatePartnerCompanyJoinToTongPlaceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findPartnerCompanyAndTongPlace(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        expect(result.partnerCompany).toBeDefined();
        expect(result.partnerCompany).toBeInstanceOf(PartnerCompany);
        expect(result.tongPlace).toBeDefined();
        expect(result.tongPlace).toBeInstanceOf(TongPlace);
      });
      it(`should return NotFoundException partner company`, async () => {
        const params = new CreatePartnerCompanyJoinToTongPlaceDto();
        params.partnerCompanyUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findPartnerCompanyAndTongPlace(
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
      it(`should return NotFoundException tong place`, async () => {
        const params = new CreatePartnerCompanyJoinToTongPlaceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findPartnerCompanyAndTongPlace(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
    });
  });
  describe(`${PartnerCompanyJoinToTongPlacesService.name} createPartnerCompanyJoinToTongPlace spec`, () => {
    let user;
    let partnerCompany;
    let tongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBodyParams = new CreatePartnerCompanyBodyDto();
      partnerCompanyBodyParams.name = '(주)모리';
      partnerCompanyBodyParams.businessRegisterNumber = '987654321';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBodyParams;
      partnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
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
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success join`, async () => {
        const params = new CreatePartnerCompanyJoinToTongPlaceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await service.createPartnerCompanyJoinToTongPlace(
          params,
        );
        expect(result).toBeDefined();
        expect(result.partnerCompany).toBeDefined();
        expect(result.tongPlace).toBeDefined();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success join`, async () => {
        const params = new CreatePartnerCompanyJoinToTongPlaceDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompanyJoinToTongPlace(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        expect(result.partnerCompany).toBeDefined();
        expect(result.tongPlace).toBeDefined();
      });
    });
  });
  describe(`${PartnerCompanyJoinToTongPlacesService.name} findPartnerCompanyJoinedTongPlace spec`, () => {
    const dataSize = 5;
    let user;
    let partnerCompanyList;
    let tongPlace;
    let joinList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      partnerCompanyList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const partnerCompanyBodyParams = new CreatePartnerCompanyBodyDto();
          partnerCompanyBodyParams.name = `(주)모리${v}`;
          partnerCompanyBodyParams.businessRegisterNumber = `98765432${v}`;
          const partnerCompanyParams = new CreatePartnerCompanyDto();
          partnerCompanyParams.body = partnerCompanyBodyParams;
          partnerCompanyParams.ownerUUID = user.uuid;
          return partnerCompaniesService.createPartnerCompany(
            partnerCompanyParams,
          );
        }),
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
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      joinList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreatePartnerCompanyJoinToTongPlaceDto();
          params.partnerCompanyUUID = partnerCompanyList[v].uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createPartnerCompanyJoinToTongPlace(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company join to tong place`, async () => {
        const params = new FindPartnerCompanyJoinToTongPlaceDto({
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findPartnerCompanyJoinedTongPlace(params);
        expect(result).toHaveLength(dataSize);
        result.forEach((item) => {
          expect(item).toBeInstanceOf(PartnerCompany);
        });
      });
      it(`should return length 0`, async () => {
        await joinsRepository.delete({
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindPartnerCompanyJoinToTongPlaceDto({
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.findPartnerCompanyJoinedTongPlace(params);
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company join to tong place`, async () => {
        const params = new FindPartnerCompanyJoinToTongPlaceDto({
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findPartnerCompanyJoinedTongPlace(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(dataSize);
        result.forEach((item) => {
          expect(item).toBeInstanceOf(PartnerCompany);
        });
      });
      it(`should return length 0`, async () => {
        await joinsRepository.delete({
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new FindPartnerCompanyJoinToTongPlaceDto({
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findPartnerCompanyJoinedTongPlace(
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
  describe(`${PartnerCompanyJoinToTongPlacesService.name} searchPartnerCompaniesForCreateApproveLineDto spec`, () => {
    const dataSize = 5;
    let user;
    let partnerCompanyList;
    let tongPlace;
    let joinList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      partnerCompanyList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const partnerCompanyBodyParams = new CreatePartnerCompanyBodyDto();
          partnerCompanyBodyParams.name = `(주)모리${v}`;
          partnerCompanyBodyParams.businessRegisterNumber = `98765432${v}`;
          const partnerCompanyParams = new CreatePartnerCompanyDto();
          partnerCompanyParams.body = partnerCompanyBodyParams;
          partnerCompanyParams.ownerUUID = user.uuid;
          return partnerCompaniesService.createPartnerCompany(
            partnerCompanyParams,
          );
        }),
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
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      joinList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreatePartnerCompanyJoinToTongPlaceDto();
          params.partnerCompanyUUID = partnerCompanyList[v].uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createPartnerCompanyJoinToTongPlace(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company join to tong place`, async () => {
        const params = new SearchPartnerCompaniesForCreateApproveLineDto();
        params.count = 20;
        params.page = 1;
        params.tongPlaceUUID = tongPlace.uuid;
        params.keyword = '';
        const { partnerCompanies, totalCount } =
          await service.searchPartnerCompaniesForCreateApproveLineDto(params);
        expect(partnerCompanies).toHaveLength(dataSize);
        expect(partnerCompanies).toHaveLength(totalCount);
        partnerCompanies.forEach((item) => {
          expect(item).toBeInstanceOf(PartnerCompany);
        });
      });
      it(`should return length 0`, async () => {
        await joinsRepository.delete({
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new SearchPartnerCompaniesForCreateApproveLineDto();
        params.count = 20;
        params.page = 1;
        params.tongPlaceUUID = tongPlace.uuid;
        params.keyword = '';
        const { partnerCompanies } =
          await service.searchPartnerCompaniesForCreateApproveLineDto(params);
        expect(partnerCompanies).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company join to tong place`, async () => {
        const params = new SearchPartnerCompaniesForCreateApproveLineDto();
        params.count = 20;
        params.page = 1;
        params.tongPlaceUUID = tongPlace.uuid;
        params.keyword = '';
        const { partnerCompanies, totalCount } =
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.searchPartnerCompaniesForCreateApproveLineDto(
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        expect(partnerCompanies).toHaveLength(dataSize);
        expect(partnerCompanies).toHaveLength(totalCount);
        partnerCompanies.forEach((item) => {
          expect(item).toBeInstanceOf(PartnerCompany);
        });
      });
      it(`should return length 0`, async () => {
        await joinsRepository.delete({
          tongPlace: Equal(tongPlace.uuid),
        });
        const params = new SearchPartnerCompaniesForCreateApproveLineDto();
        params.count = 20;
        params.page = 1;
        params.tongPlaceUUID = tongPlace.uuid;
        params.keyword = '';
        const { partnerCompanies } = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchPartnerCompaniesForCreateApproveLineDto(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(partnerCompanies).toHaveLength(0);
      });
    });
  });
});
