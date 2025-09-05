import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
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
import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyAttendanceInfosService } from './partner-company-attendance-infos.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { UsersController } from '../users/users.controller';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { RedisService } from '../../redis/redis.service';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import { PartnerCompanyAttendanceInfosModule } from './partner-company-attendance-infos.module';
import { PartnerCompanyAttendanceInfo } from './entities/partner-company-attendance-info.entity';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { createTestUser, createTestUserResult } from '../../utils/TestUtil';
import { CreatePartnerCompanyAttendanceInfoDto } from '../attendances/dto/create-attendance-info.dto';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { FindPartnerCompanyAttendanceInfoDto } from '../attendances/dto/find-attendance-info.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';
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
import { UpdatePartnerCompanyAttendanceInfoDto } from '../attendances/dto/update-attendance-info.dto';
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

describe('PartnerCompanyAttendanceInfosService', () => {
  let service: PartnerCompanyAttendanceInfosService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let redisService: RedisService;
  let multerService: MulterService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;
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
        ...partnerCompanyAttendanceInfosProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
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
          new Logger(PartnerCompanyAttendanceInfosModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    service = module.get<PartnerCompanyAttendanceInfosService>(
      PartnerCompanyAttendanceInfosService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyAttendanceInfosRepository = module.get<
      Repository<PartnerCompanyAttendanceInfo>
    >(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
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
    await partnerCompanyAttendanceInfosRepository.delete({
      uuid: Not(IsNull()),
    }); // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${PartnerCompanyAttendanceInfosService.name} createPartnerCompanyAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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
      it(`should return success create partner company attendance info`, async () => {
        const params = new CreatePartnerCompanyAttendanceInfoDto({
          firstAttendanceTime: new Date(),
          lastAttendanceTime: new Date(),
          affiliatedCompany: partnerCompany.name,
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          role: USER_TYPE.COMMON_MEMBER,
          userUUID: user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.createPartnerCompanyAttendanceInfo(params);
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create partner company attendance info`, async () => {
        const params = new CreatePartnerCompanyAttendanceInfoDto();
        params.firstAttendanceTime = new Date();
        params.lastAttendanceTime = new Date();
        params.affiliatedCompany = '(주)모리';
        params.attendanceApproved = true;
        params.teamUUID = team.uuid;
        params.userUUID = user.uuid;
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.jobTitleUUID = jobTitle.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompanyAttendanceInfo(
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
  describe(`${PartnerCompanyAttendanceInfosService.name} findOnePartnerCompanyAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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

      const params = new CreatePartnerCompanyAttendanceInfoDto();
      params.firstAttendanceTime = new Date();
      params.lastAttendanceTime = new Date();
      params.affiliatedCompany = '(주)모리';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      await service.createPartnerCompanyAttendanceInfo(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company attendance info`, async () => {
        const params = new FindPartnerCompanyAttendanceInfoDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await service.findOnePartnerCompanyAttendanceInfo(
          params,
        );
        expect(result).toBeDefined();
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.partnerCompanyUUID).toEqual(partnerCompany.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
      });
      it(`should return null partner company attendance info`, async () => {
        const params = new FindPartnerCompanyAttendanceInfoDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        await partnerCompanyAttendanceInfosRepository.delete({
          partnerCompanyUUID: Equal(partnerCompany.uuid),
          userUUID: Equal(user.uuid),
          tongPlaceUUID: Equal(tongPlace.uuid),
        });

        const result = await service.findOnePartnerCompanyAttendanceInfo(
          params,
        );
        expect(result).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company attendance info`, async () => {
        const params = new FindPartnerCompanyAttendanceInfoDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyAttendanceInfo(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.partnerCompanyUUID).toEqual(partnerCompany.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
      });
      it(`should return null partner company attendance info`, async () => {
        const params = new FindPartnerCompanyAttendanceInfoDto();
        params.partnerCompanyUUID = partnerCompany.uuid;
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        await partnerCompanyAttendanceInfosRepository.delete({
          partnerCompanyUUID: Equal(partnerCompany.uuid),
          userUUID: Equal(user.uuid),
          tongPlaceUUID: Equal(tongPlace.uuid),
        });

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOnePartnerCompanyAttendanceInfo(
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
  describe(`${PartnerCompanyAttendanceInfosService.name} updatePartnerCompanyAttendanceInfoApprove spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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

      const params = new CreatePartnerCompanyAttendanceInfoDto();
      params.firstAttendanceTime = new Date();
      params.lastAttendanceTime = new Date();
      params.affiliatedCompany = '(주)모리';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      partnerCompanyAttendanceInfo =
        await service.createPartnerCompanyAttendanceInfo(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company attendance info`, async () => {
        const result = await service.updatePartnerCompanyAttendanceInfoApprove(
          partnerCompanyAttendanceInfo,
        );
        const afterUpdate =
          await partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              uuid: partnerCompanyAttendanceInfo.uuid,
            },
          });
        expect(result.attendanceApproved).toBeTruthy();
        expect(afterUpdate.attendanceApproved).toBeTruthy();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company attendance info`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyAttendanceInfoApprove(
              partnerCompanyAttendanceInfo,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate =
          await partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              uuid: partnerCompanyAttendanceInfo.uuid,
            },
          });
        expect(result.attendanceApproved).toBeTruthy();
        expect(afterUpdate.attendanceApproved).toBeTruthy();
      });
    });
  });
  describe(`${PartnerCompanyAttendanceInfosService.name} updatePartnerCompanyAttendanceInfoApproveList spec`, () => {
    const dataSize = 5;
    let userList: createTestUserResult[];
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceInfoList: PartnerCompanyAttendanceInfo[];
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

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = userList[0].uuid;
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

      partnerCompanyAttendanceInfoList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const params = new CreatePartnerCompanyAttendanceInfoDto();
          params.firstAttendanceTime = new Date();
          params.lastAttendanceTime = new Date();
          params.affiliatedCompany = '(주)모리';
          params.attendanceApproved = true;
          params.teamUUID = team.uuid;
          params.userUUID = userList[v].uuid;
          params.partnerCompanyUUID = partnerCompany.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          params.jobTitleUUID = jobTitle.uuid;
          return service.createPartnerCompanyAttendanceInfo(params);
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update partner company attendance info`, async () => {
        const partnerCompanyAttendanceInfoUUIDList =
          partnerCompanyAttendanceInfoList.map((item) => item.uuid);
        const result =
          await service.updatePartnerCompanyAttendanceInfoApproveList(
            partnerCompanyAttendanceInfoUUIDList,
          );
        expect(result).toEqual(partnerCompanyAttendanceInfoUUIDList.length);
        const afterUpdate =
          await partnerCompanyAttendanceInfosRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update partner company attendance info`, async () => {
        const partnerCompanyAttendanceInfoUUIDList =
          partnerCompanyAttendanceInfoList.map((item) => item.uuid);
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyAttendanceInfoApproveList(
              partnerCompanyAttendanceInfoUUIDList,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toEqual(partnerCompanyAttendanceInfoUUIDList.length);
        const afterUpdate =
          await partnerCompanyAttendanceInfosRepository.find();
        afterUpdate.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
      });
    });
  });
  describe(`${PartnerCompanyAttendanceInfosService.name} updatePartnerCompanyAttendanceInfoRole spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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

      const params = new CreatePartnerCompanyAttendanceInfoDto();
      params.firstAttendanceTime = new Date();
      params.lastAttendanceTime = new Date();
      params.affiliatedCompany = '(주)모리';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      partnerCompanyAttendanceInfo =
        await service.createPartnerCompanyAttendanceInfo(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company attendance info`, async () => {
        const updateParams = new UpdateAttendanceRoleDefaultDto({
          role: USER_TYPE.CO_OWNER,
        });
        await service.updatePartnerCompanyAttendanceInfoRole(
          partnerCompanyAttendanceInfo,
          updateParams,
        );
        const afterUpdate =
          await partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              uuid: partnerCompanyAttendanceInfo.uuid,
            },
          });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find partner company attendance info`, async () => {
        const updateParams = new UpdateAttendanceRoleDefaultDto({
          role: USER_TYPE.CO_OWNER,
        });
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyAttendanceInfoRole(
              partnerCompanyAttendanceInfo,
              updateParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterUpdate =
          await partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              uuid: partnerCompanyAttendanceInfo.uuid,
            },
          });
        Object.entries(updateParams).forEach(([key, value]) => {
          expect(afterUpdate[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${PartnerCompanyAttendanceInfosService.name} updatePartnerCompanyAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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

      const params = new CreatePartnerCompanyAttendanceInfoDto();
      params.firstAttendanceTime = new Date();
      params.lastAttendanceTime = new Date();
      params.affiliatedCompany = '(주)모리';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      partnerCompanyAttendanceInfo =
        await service.createPartnerCompanyAttendanceInfo(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find partner company attendance info`, async () => {
        const params = new UpdatePartnerCompanyAttendanceInfoDto({
          firstAttendanceTime: new Date('2024-01-01'),
          lastAttendanceTime: new Date('2024-03-15'),
          attendanceApproved: false,
          isFirstAttendance: false,
          role: USER_TYPE.VIEWER,
        });
        const result = await service.updatePartnerCompanyAttendanceInfo(
          partnerCompanyAttendanceInfo,
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
        expect(result.uuid).toEqual(partnerCompanyAttendanceInfo.uuid);

        const afterUpdate =
          await partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              uuid: partnerCompanyAttendanceInfo.uuid,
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
      it(`should return success find partner company attendance info`, async () => {
        const params = new UpdatePartnerCompanyAttendanceInfoDto({
          firstAttendanceTime: new Date('2024-01-01'),
          lastAttendanceTime: new Date('2024-03-15'),
          attendanceApproved: false,
          isFirstAttendance: false,
          role: USER_TYPE.VIEWER,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompanyAttendanceInfo(
              partnerCompanyAttendanceInfo,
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
        expect(result.uuid).toEqual(partnerCompanyAttendanceInfo.uuid);

        const afterUpdate =
          await partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              uuid: partnerCompanyAttendanceInfo.uuid,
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
  describe(`${PartnerCompanyAttendanceInfosService.name} recoverPartnerCompanyAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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

      const params = new CreatePartnerCompanyAttendanceInfoDto();
      params.firstAttendanceTime = new Date();
      params.lastAttendanceTime = new Date();
      params.affiliatedCompany = '(주)모리';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      partnerCompanyAttendanceInfo =
        await service.createPartnerCompanyAttendanceInfo(params);

      await partnerCompanyAttendanceInfosRepository.softRemove(
        partnerCompanyAttendanceInfo,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover partner company attendance info`, async () => {
        const result = await service.recoverPartnerCompanyAttendanceInfo(
          partnerCompanyAttendanceInfo,
        );
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover partner company attendance info`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverPartnerCompanyAttendanceInfo(
              partnerCompanyAttendanceInfo,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.deletedAt).toBeNull();
      });
    });
  });
  describe(`${PartnerCompanyAttendanceInfosService.name} removePartnerCompanyAttendanceInfo spec`, () => {
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    let partnerCompanyAttendanceInfo: PartnerCompanyAttendanceInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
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

      const params = new CreatePartnerCompanyAttendanceInfoDto();
      params.firstAttendanceTime = new Date();
      params.lastAttendanceTime = new Date();
      params.affiliatedCompany = '(주)모리';
      params.attendanceApproved = true;
      params.teamUUID = team.uuid;
      params.userUUID = user.uuid;
      params.partnerCompanyUUID = partnerCompany.uuid;
      params.jobTitleUUID = jobTitle.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      partnerCompanyAttendanceInfo =
        await service.createPartnerCompanyAttendanceInfo(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success remove partner company attendance info`, async () => {
        await service.removePartnerCompanyAttendanceInfo(
          partnerCompanyAttendanceInfo,
        );
        const afterRemove =
          await partnerCompanyAttendanceInfosRepository.find();
        expect(afterRemove).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success remove partner company attendance info`, async () => {
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.removePartnerCompanyAttendanceInfo(
              partnerCompanyAttendanceInfo,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterRemove =
          await partnerCompanyAttendanceInfosRepository.find();
        expect(afterRemove).toHaveLength(0);
      });
    });
  });
});
