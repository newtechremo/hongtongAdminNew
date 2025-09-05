import { Test, TestingModule } from '@nestjs/testing';
import { ContractorAttendanceCountsService } from './contractor-attendance-counts.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorAttendanceCountsModule } from './contractor-attendance-counts.module';
import {
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  PROFILES_REPOSITORY,
  REDIS,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { ContractorsService } from '../contractors/contractors.service';
import { ContractorAttendanceCount } from './entities/contractor-attendance-count.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { UsersController } from '../users/users.controller';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { CreateContractorAttendanceCountDto } from '../attendance-counts/dto/create-attendance-counts.dto';
import { FindContractorAttendanceCountDto } from '../attendance-counts/dto/find-attendance-counts.dto';
import { UpdateContractorAttendanceCountDto } from '../attendance-counts/dto/update-attendance-counts.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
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
import {
  DateRangeKeywordEnum,
  FindContractorDto,
  SetDateRangeWithKeywordDto,
} from '../contractors/dto/find-contractor.dto';
import { GetAttendanceCountsWithRangeDto } from '../attendance-counts/dto/get-attendance-counts-with-date.dto';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import * as moment from 'moment-timezone';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { documentsProviders } from '../../group-providers/documents.providers';
import { NationalHolidaysModule } from '../national-holidays/national-holidays.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ContractorAttendanceCountsService', () => {
  let service: ContractorAttendanceCountsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let tongPlacesService: TongPlacesService;

  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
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
        ...contractorAttendanceCountsProviders,
        ...tongPlacesProviders,
        ...documentsProviders,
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
          new Logger(ContractorAttendanceCountsModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        NationalHolidaysModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<ContractorAttendanceCountsService>(
      ContractorAttendanceCountsService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);

    contractorAttendanceCountsRepository = module.get<
      Repository<ContractorAttendanceCount>
    >(CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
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
    await contractorAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${ContractorAttendanceCountsService.name} createContractorAttendanceCount spec`, () => {
    let user;
    let contractor;
    let tongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = `(주)리모`;
      contractorBody.businessRegisterNumber = `1234567890`;
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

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
    describe(`not queryRunner`, () => {
      it(`should return success create contractor attendance count`, async () => {
        const params = new CreateContractorAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T15:28:51.568Z');
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.createContractorAttendanceCount(params);
        expect(result.targetDayUTC).toEqual(
          moment(params.targetDay).startOf('day').toDate(),
        );
        expect(result.contractor).toEqual(contractor.uuid);
        expect(result.tongPlace).toEqual(tongPlace.uuid);
        expect(result.counting).toEqual(0);
      });
      it(`should return NotFoundException`, async () => {
        const params = new CreateContractorAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.contractorUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await service.createContractorAttendanceCount(params);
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
      it(`should return success create contractor attendance count`, async () => {
        const params = new CreateContractorAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDayUTC).toEqual(
          moment(params.targetDay).startOf('day').toDate(),
        );
        expect(result.contractor).toEqual(contractor.uuid);
        expect(result.tongPlace).toEqual(tongPlace.uuid);
        expect(result.counting).toEqual(0);
      });
      it(`should return NotFoundException`, async () => {
        const params = new CreateContractorAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.contractorUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createContractorAttendanceCount(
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
  describe(`${ContractorAttendanceCountsService.name} findOneContractorAttendanceCount spec`, () => {
    const dataSize = 10;
    let user;
    let contractor;
    let tongPlace;
    let contractorAttendanceList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = `(주)리모`;
      contractorBody.businessRegisterNumber = `1234567890`;
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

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

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateContractorAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T05:28:51.568Z`,
          );
          params.contractorUUID = contractor.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createContractorAttendanceCount(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor attendance count`, async () => {
        const params = new FindContractorAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneContractorAttendanceCount(params);
        expect(result.targetDayUTC).toEqual(params.targetDayUTC);
      });
      it(`should return null not found contractor attendance count`, async () => {
        const params = new FindContractorAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneContractorAttendanceCount(params);
        expect(result).toBeNull();
      });
      it(`should return null not found contractor attendance count`, async () => {
        await contractorAttendanceCountsRepository.delete({
          contractor: Equal(contractor.uuid),
        });
        const params = new FindContractorAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneContractorAttendanceCount(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find contractor attendance count`, async () => {
        const params = new FindContractorAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDayUTC).toEqual(params.targetDayUTC);
      });
      it(`should return null not found contractor attendance count`, async () => {
        const params = new FindContractorAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return null not found contractor attendance count`, async () => {
        await contractorAttendanceCountsRepository.delete({
          contractor: Equal(contractor.uuid),
        });
        const params = new FindContractorAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
    });
  });
  describe(`${ContractorAttendanceCountsService.name} updateContractorAttendanceCount spec`, () => {
    const dataSize = 10;
    let user;
    let contractor;
    let tongPlace;
    let contractorAttendanceList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = `(주)리모`;
      contractorBody.businessRegisterNumber = `1234567890`;
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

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

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateContractorAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T05:28:51.568Z`,
          );
          params.contractorUUID = contractor.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createContractorAttendanceCount(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor attendance count`, async () => {
        const params = new UpdateContractorAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 1;
        const result = await service.updateContractorAttendanceCount(params);
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(1);
        const findCount = await contractorAttendanceCountsRepository.findOne({
          where: {
            targetDay: params.targetDay,
          },
        });
        expect(findCount.counting).toEqual(1);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdateContractorAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 10;

        let isError = null;
        try {
          await service.updateContractorAttendanceCount(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance count.`,
        );
      });
      it(`should return success update minus contractor attendance count`, async () => {
        const params = new UpdateContractorAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = -3;
        params.administratorCounting = -2;
        params.commonMemberCounting = -1;
        const result = await service.updateContractorAttendanceCount(params);
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(-3);
        expect(result.administratorCounting).toEqual(-2);
        expect(result.commonMemberCounting).toEqual(-1);
        const findCount = await contractorAttendanceCountsRepository.findOne({
          where: {
            targetDay: params.targetDay,
          },
        });
        expect(findCount.counting).toEqual(-3);
        expect(findCount.administratorCounting).toEqual(-2);
        expect(findCount.commonMemberCounting).toEqual(-1);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor attendance count`, async () => {
        const params = new UpdateContractorAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 1;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(1);
        const findCount = await contractorAttendanceCountsRepository.findOne({
          where: {
            targetDay: params.targetDay,
          },
        });
        expect(findCount.counting).toEqual(1);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdateContractorAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 10;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateContractorAttendanceCount(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} contractor attendance count.`,
        );
      });
      it(`should return success update minus contractor attendance count`, async () => {
        const params = new UpdateContractorAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.contractorUUID = contractor.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = -3;
        params.administratorCounting = -2;
        params.commonMemberCounting = -1;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(-3);
        expect(result.administratorCounting).toEqual(-2);
        expect(result.commonMemberCounting).toEqual(-1);
        const findCount = await contractorAttendanceCountsRepository.findOne({
          where: {
            targetDay: params.targetDay,
          },
        });
        expect(findCount.counting).toEqual(-3);
        expect(findCount.administratorCounting).toEqual(-2);
        expect(findCount.commonMemberCounting).toEqual(-1);
      });
    });
  });
  describe(`${ContractorAttendanceCountsService.name} getContractorAttendanceCountsWithRange spec`, () => {
    const dataSize = 10;
    let user;
    let contractor;
    let tongPlace;
    let contractorAttendanceList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = `(주)리모`;
      contractorBody.businessRegisterNumber = `1234567890`;
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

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

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateContractorAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T15:28:51.568Z`,
          );
          params.contractorUUID = contractor.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createContractorAttendanceCount(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success get contractor attendance count with range`, async () => {
        const params = new FindContractorDto();
        params.contractorUUID = contractor.uuid;
        const tongPlaceParams = new FindTongPlaceDto();
        tongPlaceParams.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceCountsWithRangeDto();
        query.startDate = new Date('2024-02-01');
        query.endDate = new Date('2024-02-28');
        const result = await service.getContractorAttendanceCountsWithRange(
          params,
          tongPlaceParams,
          query,
        );
        expect(result.contractorAttendanceCount).toBeDefined();
        expect(result.count).not.toEqual(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success get contractor attendance count with range`, async () => {
        const params = new FindContractorDto();
        params.contractorUUID = contractor.uuid;
        const tongPlaceParams = new FindTongPlaceDto();
        tongPlaceParams.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceCountsWithRangeDto();
        query.startDate = new Date('2024-02-01');
        query.endDate = new Date('2024-02-28');
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.getContractorAttendanceCountsWithRange(
              params,
              tongPlaceParams,
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorAttendanceCount).toBeDefined();
        expect(result.count).not.toEqual(0);
      });
    });
  });
  //aaaaaa
  describe.only(`${ContractorAttendanceCountsService.name} calculateStartAndEndDate spec`, () => {
    describe(`calculateStartAndEndDate`, () => {
      it(`should return correct startDate / endDate in DAILY`, async () => {
        const param = new SetDateRangeWithKeywordDto();
        param.startDate = '2024-12-01';
        param.dateRangeKeyword = DateRangeKeywordEnum.DAILY;

        const result = await service.calculateStartAndEndDate(param);
        console.log(result);
      });
      it(`should return correct startDate / endDate in WEEKLY`, async () => {
        const param = new SetDateRangeWithKeywordDto();
        param.startDate = '2024-12-01';
        param.dateRangeKeyword = DateRangeKeywordEnum.WEEKLY;

        const result = await service.calculateStartAndEndDate(param);
        console.log(result);
      });
      it(`should return correct startDate / endDate in MONTHLY`, async () => {
        const param = new SetDateRangeWithKeywordDto();
        param.startDate = '2024-12-01';
        param.dateRangeKeyword = DateRangeKeywordEnum.MONTHLY;

        const result = await service.calculateStartAndEndDate(param);
        console.log(result);
      });
      it(`wrong DateString type`, async () => {
        const param = new SetDateRangeWithKeywordDto();
        param.startDate = '123123';
        param.dateRangeKeyword = DateRangeKeywordEnum.DAILY;

        const result = await service.calculateStartAndEndDate(param);
        console.log(result);
      });
    });
  });
});
