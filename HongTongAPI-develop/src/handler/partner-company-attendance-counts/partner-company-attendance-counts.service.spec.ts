import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyAttendanceCountsService } from './partner-company-attendance-counts.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompanyAttendanceCountsModule } from './partner-company-attendance-counts.module';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { Redis } from 'ioredis';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { UsersController } from '../users/users.controller';
import { PartnerCompanyAttendanceCount } from './entities/partner-company-attendance-count.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { CreatePartnerCompanyAttendanceCountDto } from '../attendance-counts/dto/create-attendance-counts.dto';
import { FindPartnerCompanyAttendanceCountDto } from '../attendance-counts/dto/find-attendance-counts.dto';
import { UpdatePartnerCompanyAttendanceCountDto } from '../attendance-counts/dto/update-attendance-counts.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';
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
import { FindPartnerCompanyDto } from '../partner-companies/dto/find-partner-company.dto';
import { GetAttendanceCountsWithRangeDto } from '../attendance-counts/dto/get-attendance-counts-with-date.dto';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacesService } from '../tong-places/tong-places.service';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import * as moment from 'moment-timezone';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { Team } from '../teams/entities/team.entity';
import { TIME_ZONE } from '../tong-places/enum/tong-place-time-zone';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('PartnerCompanyAttendanceCountsService', () => {
  let service: PartnerCompanyAttendanceCountsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let redisService: RedisService;
  let multerService: MulterService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;

  let partnerCompanyAttendanceCountsRepository: Repository<PartnerCompanyAttendanceCount>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let tongPlacesRepository: Repository<TongPlace>;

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
        ...partnerCompanyAttendanceCountsProviders,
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
          new Logger(PartnerCompanyAttendanceCountsModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<PartnerCompanyAttendanceCountsService>(
      PartnerCompanyAttendanceCountsService,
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

    partnerCompanyAttendanceCountsRepository = module.get<
      Repository<PartnerCompanyAttendanceCount>
    >(PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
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
    await partnerCompanyAttendanceCountsRepository.delete({
      uuid: Not(IsNull()),
    });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${PartnerCompanyAttendanceCountsService.name} createPartnerCompanyAttendanceCount spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = `(주)모리`;
      partnerCompanyBody.businessRegisterNumber = `1234567890`;
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create partner company attendance count`, async () => {
        const params = new CreatePartnerCompanyAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.createPartnerCompanyAttendanceCount(
          params,
        );
        expect(result.targetDayUTC).toEqual(
          moment(params.targetDay).startOf('day').toDate(),
        );
        expect(result.partnerCompany).toEqual(partnerCompany.uuid);
        expect(result.counting).toEqual(0);
      });
      it(`should return NotFoundException`, async () => {
        const params = new CreatePartnerCompanyAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.partnerCompanyUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await service.createPartnerCompanyAttendanceCount(params);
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
    });
    describe(`queryRunner`, () => {
      it(`should return success create partner company attendance count`, async () => {
        const params = new CreatePartnerCompanyAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompanyAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDayUTC).toEqual(
          moment(params.targetDay).startOf('day').toDate(),
        );
        expect(result.partnerCompany).toEqual(partnerCompany.uuid);
        expect(result.counting).toEqual(0);
      });
      it(`should return NotFoundException`, async () => {
        const params = new CreatePartnerCompanyAttendanceCountDto();
        params.targetDay = new Date('2024-02-08T05:28:51.568Z');
        params.partnerCompanyUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompanyAttendanceCount(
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
    });
  });
  describe(`${PartnerCompanyAttendanceCountsService.name} findOnePartnerCompanyAttendanceCount spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = `(주)모리`;
      partnerCompanyBody.businessRegisterNumber = `1234567890`;
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const params = new CreatePartnerCompanyAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T05:28:51.568Z`,
          );
          params.partnerCompanyUUID = partnerCompany.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createPartnerCompanyAttendanceCount(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company attendance count`, async () => {
        const params = new FindPartnerCompanyAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOnePartnerCompanyAttendanceCount(
          params,
        );
        expect(result.targetDayUTC).toEqual(params.targetDayUTC);
      });
      it(`should return null not found partner company attendance count`, async () => {
        const params = new FindPartnerCompanyAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOnePartnerCompanyAttendanceCount(
          params,
        );
        expect(result).toBeNull();
      });
      it(`should return null not found partner company attendance count`, async () => {
        await partnerCompanyAttendanceCountsRepository.delete({
          partnerCompany: Equal(partnerCompany.uuid),
        });
        const params = new FindPartnerCompanyAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOnePartnerCompanyAttendanceCount(
          params,
        );
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company attendance count`, async () => {
        const params = new FindPartnerCompanyAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDayUTC).toEqual(params.targetDayUTC);
      });
      it(`should return null not found partner company attendance count`, async () => {
        const params = new FindPartnerCompanyAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return null not found partner company attendance count`, async () => {
        await partnerCompanyAttendanceCountsRepository.delete({
          partnerCompany: Equal(partnerCompany.uuid),
        });
        const params = new FindPartnerCompanyAttendanceCountDto();
        params.targetDayUTC = moment(new Date(`2024-03-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyAttendanceCount(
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
  describe(`${PartnerCompanyAttendanceCountsService.name} updatePartnerCompanyAttendanceCount spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = `(주)모리`;
      partnerCompanyBody.businessRegisterNumber = `1234567890`;
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const params = new CreatePartnerCompanyAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T05:28:51.568Z`,
          );
          params.partnerCompanyUUID = partnerCompany.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createPartnerCompanyAttendanceCount(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update partner company attendance count`, async () => {
        const params = new UpdatePartnerCompanyAttendanceCountDto();
        params.targetDay = moment
          .tz(new Date(`2024-02-08T05:28:51.568Z`), TIME_ZONE['Asia/Seoul'])
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 1;
        const result = await service.updatePartnerCompanyAttendanceCount(
          params,
        );
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(1);
        const findCount =
          await partnerCompanyAttendanceCountsRepository.findOne({
            where: {
              targetDay: params.targetDay,
            },
          });
        expect(findCount.counting).toEqual(1);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePartnerCompanyAttendanceCountDto();
        params.targetDay = moment
          .tz(new Date(`2024-03-08T05:28:51.568Z`), TIME_ZONE['Asia/Seoul'])
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 10;

        let isError = null;
        try {
          await service.updatePartnerCompanyAttendanceCount(params);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company attendance count.`,
        );
      });
      it(`should return success update minus partner company attendance count`, async () => {
        const params = new UpdatePartnerCompanyAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = -3;
        params.administratorCounting = -2;
        params.commonMemberCounting = -1;
        const result = await service.updatePartnerCompanyAttendanceCount(
          params,
        );
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(-3);
        expect(result.administratorCounting).toEqual(-2);
        expect(result.commonMemberCounting).toEqual(-1);
        const findCount =
          await partnerCompanyAttendanceCountsRepository.findOne({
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
      it(`should return success update partner company attendance count`, async () => {
        const params = new UpdatePartnerCompanyAttendanceCountDto();
        params.targetDay = moment
          .tz(new Date(`2024-02-08T05:28:51.568Z`), TIME_ZONE['Asia/Seoul'])
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 1;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyAttendanceCount(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.targetDay).toEqual(params.targetDay);
        expect(result.counting).toEqual(1);
        const findCount =
          await partnerCompanyAttendanceCountsRepository.findOne({
            where: {
              targetDay: params.targetDay,
            },
          });
        expect(findCount.counting).toEqual(1);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePartnerCompanyAttendanceCountDto();
        params.targetDay = moment
          .tz(new Date(`2024-03-08T05:28:51.568Z`), TIME_ZONE['Asia/Seoul'])
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = 10;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updatePartnerCompanyAttendanceCount(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company attendance count.`,
        );
      });
      it(`should return success update minus partner company attendance count`, async () => {
        const params = new UpdatePartnerCompanyAttendanceCountDto();
        params.targetDay = moment(new Date(`2024-02-08T05:28:51.568Z`))
          .startOf('day')
          .toDate();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        params.counting = -3;
        params.administratorCounting = -2;
        params.commonMemberCounting = -1;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyAttendanceCount(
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
        const findCount =
          await partnerCompanyAttendanceCountsRepository.findOne({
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
  describe(`${PartnerCompanyAttendanceCountsService.name} getPartnerCompanyAttendanceCountsWithRange spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = `(주)모리`;
      partnerCompanyBody.businessRegisterNumber = `1234567890`;
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const params = new CreatePartnerCompanyAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T15:28:51.568Z`,
          );
          params.partnerCompanyUUID = partnerCompany.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createPartnerCompanyAttendanceCount(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success get partner company attendance with range`, async () => {
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const tongPlaceParams = new FindTongPlaceDto();
        tongPlaceParams.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceCountsWithRangeDto();
        query.startDate = new Date('2024-02-01');
        query.endDate = new Date('2024-02-28');
        const result = await service.getPartnerCompanyAttendanceCountsWithRange(
          params,
          tongPlaceParams,
          query,
        );
        expect(result.partnerCompanyAttendanceCount).toBeDefined();
        expect(result.count).not.toEqual(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success get partner company attendance with range`, async () => {
        const params = new FindPartnerCompanyDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        const tongPlaceParams = new FindTongPlaceDto();
        tongPlaceParams.tongPlaceUUID = tongPlace.uuid;
        const query = new GetAttendanceCountsWithRangeDto();
        query.startDate = new Date('2024-02-01');
        query.endDate = new Date('2024-02-28');
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.getPartnerCompanyAttendanceCountsWithRange(
              params,
              tongPlaceParams,
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.partnerCompanyAttendanceCount).toBeDefined();
        expect(result.count).not.toEqual(0);
      });
    });
  });
});
