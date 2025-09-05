import { Test, TestingModule } from '@nestjs/testing';
import { ContractorsService } from './contractors.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  PROFILES_REPOSITORY,
  REDIS,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Contractor } from './entities/contractor.entity';
import { ConflictException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorsModule } from './contractors.module';
import { RemoLogger } from '../../logger/RemoLogger';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from './dto/create-contractor.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  CONFLICT_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  executeQueryAndOperationWithTransaction,
  executeQueryWithTransaction,
} from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindContractorDto } from './dto/find-contractor.dto';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { createTestUser } from '../../utils/TestUtil';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { AddContractorToTongPlaceDto } from '../tong-places/dto/add-contractor-to-tong-place.dto';
import { GetContractorQueryDto } from './dto/getContractorByKeywordQuery.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from './schemas/contractor.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { ContractorBasicSelect } from './constants/contractor.default-select';
import { UpdateContractorDto } from './dto/update-contractor.dto';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ContractorsService', () => {
  let service: ContractorsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let multerService: MulterService;
  let usersController: UsersController;
  let redisService: RedisService;
  let tongPlacesService: TongPlacesService;

  let contractorsRepository: Repository<Contractor>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;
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
        RemoLoggerModule.register(new Logger(ContractorsModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<ContractorsService>(ContractorsService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    redisService = module.get<RedisService>(RedisService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);

    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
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
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${ContractorsService.name} createContractor spec`, () => {
    let user;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create contractor`, async () => {
        const body = new CreateContractorBodyDto();
        body.name = '(주)리모';
        body.businessRegisterNumber = '123-456-789';
        body.longitude = 100;
        body.latitude = 80;
        const params = new CreateContractorDto();
        params.body = body;
        params.ownerUUID = user.uuid;

        const result = await service.createContractor(params);
        Object.entries(params.body).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const body = new CreateContractorBodyDto();
        body.name = '(주)리모';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreateContractorDto();
        params.body = body;
        params.ownerUUID = generateUUID();

        let isError = null;
        try {
          await service.createContractor(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return ConflictException`, async () => {
        const body = new CreateContractorBodyDto();
        body.name = '(주)리모';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreateContractorDto();
        params.body = body;
        params.ownerUUID = user.uuid;
        await service.createContractor(params);

        let isError = null;
        try {
          await service.createContractor(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} create contractor.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create contractor`, async () => {
        const body = new CreateContractorBodyDto();
        body.name = '(주)리모';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreateContractorDto();
        params.body = body;
        params.ownerUUID = user.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractor(params, queryRunner);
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
        const body = new CreateContractorBodyDto();
        body.name = '(주)리모';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreateContractorDto();
        params.body = body;
        params.ownerUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractor(params, queryRunner);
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
      it(`should return ConflictException`, async () => {
        const body = new CreateContractorBodyDto();
        body.name = '(주)리모';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreateContractorDto();
        params.body = body;
        params.ownerUUID = user.uuid;
        await service.createContractor(params);

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createContractor(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} create contractor.`,
        );
      });
    });
  });
  describe(`${ContractorsService.name} findContractor spec`, () => {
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
      contractor = await service.createContractor(contractorParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find`, async () => {
        const params = new FindContractorDto();
        params.businessRegisterNumber = contractor.businessRegisterNumber;
        params.contractorUUID = contractor.uuid;

        const result = await service.findContractor(params);
        expect(result.uuid).toEqual(params.contractorUUID);
        expect(result.businessRegisterNumber).toEqual(
          params.businessRegisterNumber,
        );
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindContractorDto();
        params.contractorUUID = generateUUID();

        let isError = null;
        try {
          await service.findContractor(params);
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
      it(`should return success find`, async () => {
        const params = new FindContractorDto();
        params.businessRegisterNumber = contractor.businessRegisterNumber;
        params.contractorUUID = contractor.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findContractor(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(params.contractorUUID);
        expect(result.businessRegisterNumber).toEqual(
          params.businessRegisterNumber,
        );
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindContractorDto();
        params.contractorUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.findContractor(params, queryRunner);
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
  describe(`${ContractorsService.name} getContractorWithTongPlaceUUID spec`, () => {
    let contractor;
    let tongPlace;
    let tongPlaceNotAddContractor;
    let user;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBodyParams = new CreateContractorBodyDto();
      contractorBodyParams.name = '(주)리모';
      contractorBodyParams.businessRegisterNumber = '123456789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBodyParams;
      contractorParams.ownerUUID = user.uuid;
      contractor = await service.createContractor(contractorParams);

      const tongPlaceBodyParams = new CreateTongPlaceBodyDto();
      tongPlaceBodyParams.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBodyParams.name = '강서23 마포 상암';
      tongPlaceBodyParams.placeImg = 'image.png';
      tongPlaceBodyParams.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBodyParams.contractorName = '(주)리모';
      tongPlaceBodyParams.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBodyParams.constructionStartDate = new Date('2023-12-13');
      tongPlaceBodyParams.constructionEndDate = new Date('2024-10-01');
      tongPlaceBodyParams.address = '서울특별시 강남구';
      tongPlaceBodyParams.addressDetail = '테헤란로77길';
      tongPlaceBodyParams.tongPlaceNumber = '070-2481-7821';
      tongPlaceBodyParams.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBodyParams.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBodyParams;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const tongPlaceBodyParams2 = new CreateTongPlaceBodyDto();
      tongPlaceBodyParams2.industryClassification =
        TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBodyParams2.name = '강서23 마포 상암';
      tongPlaceBodyParams2.placeImg = 'image.png';
      tongPlaceBodyParams2.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBodyParams2.contractorName = '(주)리모';
      tongPlaceBodyParams2.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBodyParams2.constructionStartDate = new Date('2023-12-13');
      tongPlaceBodyParams2.constructionEndDate = new Date('2024-10-01');
      tongPlaceBodyParams2.address = '서울특별시 강남구';
      tongPlaceBodyParams2.addressDetail = '테헤란로77길';
      tongPlaceBodyParams2.tongPlaceNumber = '070-2481-7821';
      tongPlaceBodyParams2.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBodyParams2.constructionAmount = 15;
      const tongPlaceParams2 = new CreateTongPlaceDto();
      tongPlaceParams2.body = tongPlaceBodyParams2;
      tongPlaceParams2.ownerUUID = user.uuid;
      tongPlaceNotAddContractor = await tongPlacesService.createTongPlace(
        tongPlaceParams2,
      );

      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor with tong place uuid`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await service.getContractorWithTongPlaceUUID(params);
        expect(result).toBeInstanceOf(Contractor);
        expect(result.name).toEqual('(주)리모');
        expect(result.businessRegisterNumber).toEqual('123456789');
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlaceNotAddContractor.uuid;

        let isError = null;
        try {
          await service.getContractorWithTongPlaceUUID(params);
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
      it(`should return success find contractor with tong place uuid`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.getContractorWithTongPlaceUUID(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeInstanceOf(Contractor);
        expect(result.name).toEqual('(주)리모');
        expect(result.businessRegisterNumber).toEqual('123456789');
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindTongPlaceDto();
        params.tongPlaceUUID = tongPlaceNotAddContractor.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return service.getContractorWithTongPlaceUUID(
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
    });
  });
  describe(`${ContractorsService.name} getContractor spec`, () => {
    const dataSize = 10;
    let userList;
    let contractorList;
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111222${v}`,
          );
        }),
      );
      contractorList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const contractorBodyParams = new CreateContractorBodyDto();
          contractorBodyParams.name = `(주)리모${v}`;
          contractorBodyParams.businessRegisterNumber = `12345678${v}`;
          const contractorParams = new CreateContractorDto();
          contractorParams.body = contractorBodyParams;
          contractorParams.ownerUUID = userList[v].uuid;
          return service.createContractor(contractorParams);
        }),
      );
    });
    it(`should return success get contractor`, async () => {
      const query = new GetContractorQueryDto();
      query.page = 1;
      query.count = 20;
      query.allowState = PERMISSION_STATE.REQUESTED;
      let result = await service.getContractor(query, ContractorBasicSelect);
      expect(result.count).toEqual(dataSize);

      query.keyword = '8';
      result = await service.getContractor(query);
      expect(result.count).toEqual(1);
    });
  });
  describe(`${ContractorsService.name} updateContractor spec`, () => {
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
      contractor = await service.createContractor(contractorParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor`, async () => {
        await contractorsRepository.update(
          { uuid: contractor.uuid },
          { allowState: PERMISSION_STATE.ALLOWED },
        );
        const params = new UpdateContractorDto();
        params.contractorUUID = contractor.uuid;
        params.address = '서울 강남구';
        params.latitude = 37.5283169;
        params.longitude = 126.9294254;
        const result = await service.updateContractor(params);
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });

        const mongoContractor = await contractorModel.findOne({
          uuid: contractor.uuid,
        });
        expect(mongoContractor.contractorCoordinated).toBeDefined();
        expect(mongoContractor.contractorCoordinated).not.toBeNull();
        expect(mongoContractor.contractorCoordinated.coordinates).toBeDefined();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor`, async () => {
        await contractorsRepository.update(
          { uuid: contractor.uuid },
          { allowState: PERMISSION_STATE.ALLOWED },
        );
        const params = new UpdateContractorDto();
        params.contractorUUID = contractor.uuid;
        params.address = '서울 강남구';
        params.latitude = 37.5283169;
        params.longitude = 126.9294254;
        const result = await executeQueryAndOperationWithTransaction(
          dataSource,
          async (queryRunner, session) => {
            return await service.updateContractor(params, queryRunner, session);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });

        const mongoContractor = await contractorModel.findOne({
          uuid: contractor.uuid,
        });
        expect(mongoContractor.contractorCoordinated).toBeDefined();
        expect(mongoContractor.contractorCoordinated).not.toBeNull();
        expect(mongoContractor.contractorCoordinated.coordinates).toBeDefined();
      });
    });
  });
});
