import {
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Test, TestingModule } from '@nestjs/testing';
import { ContractorAttendanceInfosService } from './contractor-attendance-infos.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { UsersController } from '../users/users.controller';
import { ContractorsService } from '../contractors/contractors.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorAttendanceInfo } from './entities/contractor-attendance-info.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { RedisService } from '../../redis/redis.service';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import { ContractorAttendanceInfosModule } from './contractor-attendance-infos.module';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { createTestUser, createTestUserResult } from '../../utils/TestUtil';
import { CreateContractorAttendanceInfoDto } from '../attendances/dto/create-attendance-info.dto';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { FindContractorAttendanceInfoDto } from '../attendances/dto/find-attendance-info.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { contractorAttendanceInfosProviders } from '../../group-providers/contractor-attendance-infos.providers';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { USER_TYPE } from '../users/enum/user-type.enum';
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
import { UpdateAttendanceRoleDefaultDto } from '../attendances/dto/update-attendance-role.dto';
import { UpdateContractorAttendanceInfoDto } from '../attendances/dto/update-attendance-info.dto';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ContractorAttendanceInfosService', () => {
  let service: ContractorAttendanceInfosService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let multerService: MulterService;
  let usersController: UsersController;
  let contractorsService: ContractorsService;
  let tongPlacesService: TongPlacesService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;
  let redisService: RedisService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let tongPlacesRepository: Repository<TongPlace>;
  let teamsRepository: Repository<Team>;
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
        ...contractorAttendanceInfosProviders,
        ...tongPlacesProviders,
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
          new Logger(ContractorAttendanceInfosModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    service = module.get<ContractorAttendanceInfosService>(
      ContractorAttendanceInfosService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    redisService = module.get<RedisService>(RedisService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorAttendanceInfosRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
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
    await contractorAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${ContractorAttendanceInfosService.name} createContractorAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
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

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create contractor attendance info`, async () => {
        const params = new CreateContractorAttendanceInfoDto({
          firstAttendanceTime: new Date(),
          lastAttendanceTime: new Date(),
          affiliatedCompany: contractor.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.COMMON_MEMBER,
          userUUID: user.uuid,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.createContractorAttendanceInfo(params);
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return success update contractor attendance info`, async () => {
        const params = new CreateContractorAttendanceInfoDto();
        params.firstAttendanceTime = new Date('2024-01-31');
        params.lastAttendanceTime = new Date('2024-01-31');
        params.affiliatedCompany = '(주)리모';
        params.attendanceApproved = true;
        params.teamUUID = team.uuid;
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        params.jobTitleUUID = jobTitle.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        await service.createContractorAttendanceInfo(params);

        const params2 = new CreateContractorAttendanceInfoDto();
        params2.firstAttendanceTime = new Date('2024-01-31');
        params2.lastAttendanceTime = new Date('2024-02-03');
        params2.affiliatedCompany = '(주)리모';
        params.attendanceApproved = true;
        params2.teamUUID = team.uuid;
        params2.userUUID = user.uuid;
        params2.contractorUUID = contractor.uuid;
        params2.jobTitleUUID = jobTitle.uuid;
        params2.tongPlaceUUID = tongPlace.uuid;
        const result = await service.createContractorAttendanceInfo(params2);

        expect(result.firstAttendanceTime).toEqual(params.firstAttendanceTime);
        expect(result.lastAttendanceTime).toEqual(params2.lastAttendanceTime);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create contractor attendance info`, async () => {
        const params = new CreateContractorAttendanceInfoDto();
        params.firstAttendanceTime = new Date();
        params.lastAttendanceTime = new Date();
        params.affiliatedCompany = '(주)리모';
        params.attendanceApproved = true;
        params.teamUUID = team.uuid;
        params.userUUID = user.uuid;
        params.contractorUUID = contractor.uuid;
        params.jobTitleUUID = jobTitle.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createContractorAttendanceInfo(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${ContractorAttendanceInfosService.name} findOneContractorAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const params = new CreateContractorAttendanceInfoDto();
      params.firstAttendanceTime = new Date('2024-01-31');
      params.lastAttendanceTime = new Date('2024-02-01');
      params.affiliatedCompany = '(주)리모';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      await service.createContractorAttendanceInfo(params);
      params.lastAttendanceTime = new Date('2024-02-02');
      await service.createContractorAttendanceInfo(params);
      params.lastAttendanceTime = new Date('2024-02-03');
      await service.createContractorAttendanceInfo(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find contractor attendance info`, async () => {
        const params = new FindContractorAttendanceInfoDto();
        params.contractorUUID = contractor.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await service.findOneContractorAttendanceInfo(params);
        expect(result).toBeDefined();
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
      });
      it(`should return null contractor attendance info`, async () => {
        const params = new FindContractorAttendanceInfoDto();
        params.contractorUUID = contractor.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        await contractorAttendanceInfosRepository.delete({
          contractorUUID: Equal(contractor.uuid),
          userUUID: Equal(user.uuid),
          tongPlaceUUID: Equal(tongPlace.uuid),
        });

        const result = await service.findOneContractorAttendanceInfo(params);
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find contractor attendance info`, async () => {
        const params = new FindContractorAttendanceInfoDto();
        params.contractorUUID = contractor.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorAttendanceInfo(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
      });
      it(`should return null contractor attendance info`, async () => {
        const params = new FindContractorAttendanceInfoDto();
        params.contractorUUID = contractor.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        await contractorAttendanceInfosRepository.delete({
          contractorUUID: Equal(contractor.uuid),
          userUUID: Equal(user.uuid),
          tongPlaceUUID: Equal(tongPlace.uuid),
        });

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneContractorAttendanceInfo(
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
  describe(`${ContractorAttendanceInfosService.name} updateContractorAttendanceInfoApprove spec`, () => {
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceInfo: ContractorAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const params = new CreateContractorAttendanceInfoDto();
      params.firstAttendanceTime = new Date('2024-01-31');
      params.lastAttendanceTime = new Date('2024-02-01');
      params.affiliatedCompany = '(주)리모';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      contractorAttendanceInfo = await service.createContractorAttendanceInfo(
        params,
      );
      params.lastAttendanceTime = new Date('2024-02-02');
      await service.createContractorAttendanceInfo(params);
      params.lastAttendanceTime = new Date('2024-02-03');
      await service.createContractorAttendanceInfo(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor attendance info`, async () => {
        const result = await service.updateContractorAttendanceInfoApprove(
          contractorAttendanceInfo,
        );
        const afterUpdate = await contractorAttendanceInfosRepository.findOne({
          where: {
            uuid: contractorAttendanceInfo.uuid,
          },
        });
        expect(result.attendanceApproved).toBeTruthy();
        expect(afterUpdate.attendanceApproved).toBeTruthy();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor attendance info`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorAttendanceInfoApprove(
              contractorAttendanceInfo,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate = await contractorAttendanceInfosRepository.findOne({
          where: {
            uuid: contractorAttendanceInfo.uuid,
          },
        });
        expect(result.attendanceApproved).toBeTruthy();
        expect(afterUpdate.attendanceApproved).toBeTruthy();
      });
    });
  });
  describe(`${ContractorAttendanceInfosService.name} updateContractorAttendanceInfoApproveList spec`, () => {
    const dataSize = 5;
    let userList: createTestUserResult[];
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceInfoList: ContractorAttendanceInfo[];
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0100000000${v}`,
          );
        }),
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = userList[0].uuid;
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = userList[0].uuid;
      team = await teamsService.createTeam(teamParams);

      contractorAttendanceInfoList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const params = new CreateContractorAttendanceInfoDto();
          params.firstAttendanceTime = new Date('2024-01-31');
          params.lastAttendanceTime = new Date('2024-02-01');
          params.affiliatedCompany = '(주)리모';
          params.attendanceApproved = true;
          params.teamUUID = team.uuid;
          params.userUUID = userList[v].uuid;
          params.contractorUUID = contractor.uuid;
          params.jobTitleUUID = jobTitle.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createContractorAttendanceInfo(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor attendance info`, async () => {
        const contractorAttendanceInfoUUIDList =
          contractorAttendanceInfoList.map((item) => item.uuid);
        const result = await service.updateContractorAttendanceInfoApproveList(
          contractorAttendanceInfoUUIDList,
        );
        expect(result).toEqual(contractorAttendanceInfoList.length);
        const afterUpdate = await contractorAttendanceInfosRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor attendance info`, async () => {
        const contractorAttendanceInfoUUIDList =
          contractorAttendanceInfoList.map((item) => item.uuid);
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorAttendanceInfoApproveList(
              contractorAttendanceInfoUUIDList,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toEqual(contractorAttendanceInfoList.length);
        const afterUpdate = await contractorAttendanceInfosRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
  });
  describe(`${ContractorAttendanceInfosService.name} updateContractorAttendanceInfoRole spec`, () => {
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceInfo: ContractorAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const params = new CreateContractorAttendanceInfoDto();
      params.firstAttendanceTime = new Date('2024-01-31');
      params.lastAttendanceTime = new Date('2024-02-01');
      params.affiliatedCompany = '(주)리모';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      contractorAttendanceInfo = await service.createContractorAttendanceInfo(
        params,
      );
      params.lastAttendanceTime = new Date('2024-02-02');
      await service.createContractorAttendanceInfo(params);
      params.lastAttendanceTime = new Date('2024-02-03');
      await service.createContractorAttendanceInfo(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor attendance info`, async () => {
        const updateParams = new UpdateAttendanceRoleDefaultDto({
          role: USER_TYPE.CO_OWNER,
        });
        await service.updateContractorAttendanceInfoRole(
          contractorAttendanceInfo,
          updateParams,
        );
        const afterUpdate = await contractorAttendanceInfosRepository.findOne({
          where: {
            uuid: contractorAttendanceInfo.uuid,
          },
        });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor attendance info`, async () => {
        const updateParams = new UpdateAttendanceRoleDefaultDto({
          role: USER_TYPE.CO_OWNER,
        });
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorAttendanceInfoRole(
              contractorAttendanceInfo,
              updateParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate = await contractorAttendanceInfosRepository.findOne({
          where: {
            uuid: contractorAttendanceInfo.uuid,
          },
        });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${ContractorAttendanceInfosService.name} updateContractorAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceInfo: ContractorAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const params = new CreateContractorAttendanceInfoDto();
      params.firstAttendanceTime = new Date('2024-01-31');
      params.lastAttendanceTime = new Date('2024-02-01');
      params.affiliatedCompany = '(주)리모';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      contractorAttendanceInfo = await service.createContractorAttendanceInfo(
        params,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update contractor attendance info`, async () => {
        const params = new UpdateContractorAttendanceInfoDto({
          firstAttendanceTime: new Date('2024-01-01'),
          attendanceApproved: false,
          role: USER_TYPE.OWNER,
        });
        const result = await service.updateContractorAttendanceInfo(
          contractorAttendanceInfo,
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
        expect(result.uuid).toEqual(contractorAttendanceInfo.uuid);

        const afterUpdate = await contractorAttendanceInfosRepository.findOne({
          where: {
            uuid: contractorAttendanceInfo.uuid,
          },
        });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            expect(afterUpdate[key]).toEqual(value);
          }
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update contractor attendance info`, async () => {
        const params = new UpdateContractorAttendanceInfoDto({
          firstAttendanceTime: new Date('2024-01-01'),
          attendanceApproved: false,
          role: USER_TYPE.OWNER,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateContractorAttendanceInfo(
              contractorAttendanceInfo,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
        expect(result.uuid).toEqual(contractorAttendanceInfo.uuid);

        const afterUpdate = await contractorAttendanceInfosRepository.findOne({
          where: {
            uuid: contractorAttendanceInfo.uuid,
          },
        });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            expect(afterUpdate[key]).toEqual(value);
          }
        });
      });
    });
  });
  describe(`${ContractorAttendanceInfosService.name} recoverContractorAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceInfo: ContractorAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const params = new CreateContractorAttendanceInfoDto();
      params.firstAttendanceTime = new Date('2024-01-31');
      params.lastAttendanceTime = new Date('2024-02-01');
      params.affiliatedCompany = '(주)리모';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      contractorAttendanceInfo = await service.createContractorAttendanceInfo(
        params,
      );
      params.lastAttendanceTime = new Date('2024-02-02');
      await service.createContractorAttendanceInfo(params);
      params.lastAttendanceTime = new Date('2024-02-03');
      await service.createContractorAttendanceInfo(params);

      await contractorAttendanceInfosRepository.softRemove(
        contractorAttendanceInfo,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover contractor attendance info`, async () => {
        const result = await service.recoverContractorAttendanceInfo(
          contractorAttendanceInfo,
        );
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover contractor attendance info`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverContractorAttendanceInfo(
              contractorAttendanceInfo,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.deletedAt).toBeNull();
      });
    });
  });
  describe(`${ContractorAttendanceInfosService.name} removeContractorAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let contractorAttendanceInfo: ContractorAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const params = new CreateContractorAttendanceInfoDto();
      params.firstAttendanceTime = new Date('2024-01-31');
      params.lastAttendanceTime = new Date('2024-02-01');
      params.affiliatedCompany = '(주)리모';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      contractorAttendanceInfo = await service.createContractorAttendanceInfo(
        params,
      );
      params.lastAttendanceTime = new Date('2024-02-02');
      await service.createContractorAttendanceInfo(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success remove contractor attendance info`, async () => {
        await service.removeContractorAttendanceInfo(contractorAttendanceInfo);
        const afterRemove = await contractorAttendanceInfosRepository.find();
        expect(afterRemove).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success remove contractor attendance info`, async () => {
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.removeContractorAttendanceInfo(
              contractorAttendanceInfo,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterRemove = await contractorAttendanceInfosRepository.find();
        expect(afterRemove).toHaveLength(0);
      });
    });
  });
});
