import {
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Redis } from 'ioredis';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { Test, TestingModule } from '@nestjs/testing';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { RedisService } from '../../redis/redis.service';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlaceAttendancesModule } from '../tong-place-attendances/tong-place-attendances.module';
import { RemoLogger } from '../../logger/RemoLogger';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { AttendancesService } from './attendances.service';
import {
  CreateAttendanceDefaultBodyDto,
  CreateContractorAttendanceBodyDto,
  CreateContractorAttendanceDto,
  CreatePartnerCompanyAttendanceBodyDto,
  CreatePartnerCompanyAttendanceDto,
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from './dto/create-attendance.dto';
import {
  CreateAttendanceInfoDefaultDto,
  CreateContractorAttendanceInfoDto,
  CreatePartnerCompanyAttendanceInfoDto,
  CreateTongPlaceAttendanceInfoDto,
} from './dto/create-attendance-info.dto';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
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
import {
  UpdateAttendanceRoleDefaultDto,
  UpdateTongPlaceAttendanceRoleDto,
} from './dto/update-attendance-role.dto';
import {
  FindContractorAttendanceDto,
  FindPartnerCompanyAttendanceDto,
  FindTongPlaceAttendanceDto,
} from './dto/find-attendance.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { ContractorAttendancesService } from '../contractor-attendances/contractor-attendances.service';
import * as moment from 'moment-timezone';
import { TIME_ZONE } from '../tong-places/enum/tong-place-time-zone';
import { FindAttendanceForAddContractorAnnouncementDto } from './dto/find-attendance-for-add-announcement.dto';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe(`attendance export function test`, () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let redisService: RedisService;
  let multerService: MulterService;
  let service: AttendancesService;
  let jobTitlesService: JobTitlesService;
  let tongPlacesService: TongPlacesService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let contractorAttendancesService: ContractorAttendancesService;
  let teamsService: TeamsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;
  let teamsRepository: Repository<Team>;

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
        ...attendancesProviders,
        ...contractorsProviders,
        ...partnerCompaniesProviders,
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
        RemoLoggerModule.register(new Logger(TongPlaceAttendancesModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    service = module.get<AttendancesService>(AttendancesService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    teamsService = module.get<TeamsService>(TeamsService);
    contractorAttendancesService = module.get<ContractorAttendancesService>(
      ContractorAttendancesService,
    );

    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    contractorAttendanceInfosRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyAttendancesRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    partnerCompanyAttendanceInfosRepository = module.get<
      Repository<PartnerCompanyAttendanceInfo>
    >(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY);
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
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceInfosRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) });

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`attendance dto test`, () => {
    const params = {
      attendanceTime: new Date('2024-01-24T09:40:34.270Z'),
      affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
      affiliatedCompany: 'affiliatedCompany',
      teamUUID: 'teamUUID',
      jobTitleUUID: 'jobTitleUUID',
      attendanceApproved: false,
      isFirstAttendance: true,
      tongPlaceUUID: 'tongPlaceUUID',
      contractorUUID: 'contractorUUID',
      partnerCompanyUUID: 'partnerCompanyUUID',
    };
    describe(`default attendance`, () => {
      it(`default attendance body dto`, () => {
        const defaultAttendanceDto = new CreateAttendanceDefaultBodyDto(params);
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'attendanceTime' ||
            key === 'affiliatedCompany' ||
            key === 'attendanceApproved' ||
            key === 'isFirstAttendance' ||
            key === 'teamUUID' ||
            key === 'jobTitleUUID' ||
            key === 'tongPlaceUUID'
          ) {
            expect(defaultAttendanceDto[key]).toEqual(value);
          } else {
            expect(defaultAttendanceDto[key]).not.toBeDefined();
          }
        });
      });
      it(`default attendance info dto`, () => {
        const defaultAttendanceInfoDto = new CreateAttendanceInfoDefaultDto({
          ...params,
          firstAttendanceTime: params.attendanceTime,
          lastAttendanceTime: params.attendanceTime,
        });
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'affiliatedCompany' ||
            key === 'teamUUID' ||
            key === 'jobTitleUUID' ||
            key === 'attendanceApproved' ||
            key === 'isFirstAttendance' ||
            key === 'tongPlaceUUID'
          ) {
            expect(defaultAttendanceInfoDto[key]).toEqual(value);
          } else {
            expect(defaultAttendanceInfoDto[key]).not.toBeDefined();
          }
        });
      });
    });
    describe(`tong place`, () => {
      it(`tong place attendance body dto`, () => {
        const tongPlaceBodyDto = new CreateTongPlaceAttendanceBodyDto(params);
        Object.entries(params).forEach(([key, value]) => {
          expect(tongPlaceBodyDto[key]).toEqual(value);
        });
      });
      it(`tong place attendance info dto`, () => {
        const tongPlaceAttendanceInfoDto = new CreateTongPlaceAttendanceInfoDto(
          {
            ...params,
            firstAttendanceTime: params.attendanceTime,
            lastAttendanceTime: params.attendanceTime,
            userUUID: 'userUUID',
          },
        );
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'affiliatedCompany' ||
            key === 'affiliatedCompanyType' ||
            key === 'attendanceApproved' ||
            key === 'isFirstAttendance' ||
            key === 'teamUUID' ||
            key === 'jobTitleUUID' ||
            key === 'tongPlaceUUID' ||
            key === 'contractorUUID' ||
            key === 'partnerCompanyUUID'
          ) {
            expect(tongPlaceAttendanceInfoDto[key]).toEqual(value);
          } else {
            expect(tongPlaceAttendanceInfoDto[key]).not.toBeDefined();
          }
        });
        expect(tongPlaceAttendanceInfoDto.userUUID).toBeDefined();
        expect(tongPlaceAttendanceInfoDto.firstAttendanceTime).toBeDefined();
        expect(tongPlaceAttendanceInfoDto.lastAttendanceTime).toBeDefined();
      });
    });
    describe(`contractor`, () => {
      it(`contractor attendance body dto`, () => {
        const contractorBodyDto = new CreateContractorAttendanceBodyDto(params);
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'attendanceTime' ||
            key === 'affiliatedCompany' ||
            key === 'attendanceApproved' ||
            key === 'isFirstAttendance' ||
            key === 'teamUUID' ||
            key === 'jobTitleUUID' ||
            key === 'contractorUUID' ||
            key === 'tongPlaceUUID'
          ) {
            expect(contractorBodyDto[key]).toEqual(value);
          } else {
            expect(contractorBodyDto[key]).not.toBeDefined();
          }
        });
      });
      it(`contractor attendance info dto`, () => {
        const contractorAttendanceInfoDto =
          new CreateContractorAttendanceInfoDto({
            ...params,
            firstAttendanceTime: params.attendanceTime,
            lastAttendanceTime: params.attendanceTime,
            userUUID: 'userUUID',
          });
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'affiliatedCompany' ||
            key === 'attendanceApproved' ||
            key === 'isFirstAttendance' ||
            key === 'teamUUID' ||
            key === 'jobTitleUUID' ||
            key === 'contractorUUID' ||
            key === 'tongPlaceUUID'
          ) {
            expect(contractorAttendanceInfoDto[key]).toEqual(value);
          } else {
            expect(contractorAttendanceInfoDto[key]).not.toBeDefined();
          }
        });
        expect(contractorAttendanceInfoDto.userUUID).toBeDefined();
        expect(contractorAttendanceInfoDto.firstAttendanceTime).toBeDefined();
        expect(contractorAttendanceInfoDto.lastAttendanceTime).toBeDefined();
      });
    });
    describe(`partner company`, () => {
      it(`partner company attendance body dto`, () => {
        const partnerCompanyBodyDto = new CreatePartnerCompanyAttendanceBodyDto(
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'attendanceTime' ||
            key === 'affiliatedCompany' ||
            key === 'attendanceApproved' ||
            key === 'isFirstAttendance' ||
            key === 'teamUUID' ||
            key === 'jobTitleUUID' ||
            key === 'partnerCompanyUUID' ||
            key === 'tongPlaceUUID'
          ) {
            expect(partnerCompanyBodyDto[key]).toEqual(value);
          } else {
            expect(partnerCompanyBodyDto[key]).not.toBeDefined();
          }
        });
      });
      it(`partner company attendance info dto`, () => {
        const partnerCompanyAttendanceInfoDto =
          new CreatePartnerCompanyAttendanceInfoDto({
            ...params,
            firstAttendanceTime: params.attendanceTime,
            lastAttendanceTime: params.attendanceTime,
            userUUID: 'userUUID',
          });
        Object.entries(params).forEach(([key, value]) => {
          if (
            key === 'affiliatedCompany' ||
            key === 'attendanceApproved' ||
            key === 'isFirstAttendance' ||
            key === 'teamUUID' ||
            key === 'jobTitleUUID' ||
            key === 'partnerCompanyUUID' ||
            key === 'tongPlaceUUID'
          ) {
            expect(partnerCompanyAttendanceInfoDto[key]).toEqual(value);
          } else {
            expect(partnerCompanyAttendanceInfoDto[key]).not.toBeDefined();
          }
        });
        expect(partnerCompanyAttendanceInfoDto.userUUID).toBeDefined();
        expect(
          partnerCompanyAttendanceInfoDto.firstAttendanceTime,
        ).toBeDefined();
        expect(
          partnerCompanyAttendanceInfoDto.lastAttendanceTime,
        ).toBeDefined();
      });
    });
  });
  describe(`tongPlaceAttendanceAndAttendanceInfo spec`, () => {
    let user;
    let tongPlace;
    let contractor;
    let partnerCompany;
    let jobTitle;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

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

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-456-789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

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
    it(`should return tong place attendance and attendance info`, async () => {
      const body = new CreateTongPlaceAttendanceBodyDto({
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
        attendanceTime: new Date(),
        affiliatedCompany: tongPlace.name,
        attendanceApproved: false,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        role: USER_TYPE.COMMON_MEMBER,
        tongPlaceUUID: tongPlace.uuid,
      });
      const params = new CreateTongPlaceAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlaceAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.tongPlaceAttendance).toBeDefined();
      expect(result.tongPlaceAttendanceInfo).toBeDefined();
      expect(result.tongPlaceAttendance.attendanceApproved).toBeDefined();
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID') || key.includes('Role')) return;
        expect(result.tongPlaceAttendance[key]).toEqual(value);
      });
      Object.entries(body).forEach(([key, value]) => {
        if (
          key.includes('UUID') ||
          key === 'attendanceTime' ||
          key.includes('Role')
        )
          return;
        expect(result.tongPlaceAttendanceInfo[key]).toEqual(value);
      });
      expect(result.tongPlaceAttendanceInfo.firstAttendanceTime).toEqual(
        body.attendanceTime,
      );
      expect(result.tongPlaceAttendanceInfo.lastAttendanceTime).toEqual(
        body.attendanceTime,
      );
    });
    it(`should return tong place attendance and attendance info with contractorUUID, partnerCompanyUUID`, async () => {
      const body = new CreateTongPlaceAttendanceBodyDto();
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      body.attendanceTime = new Date();
      body.affiliatedCompany = tongPlace.name;
      body.attendanceApproved = false;
      body.isFirstAttendance = true;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.role = USER_TYPE.COMMON_MEMBER;
      body.tongPlaceUUID = tongPlace.uuid;
      body.contractorUUID = contractor.uuid;
      body.partnerCompanyUUID = partnerCompany.uuid;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlaceAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.tongPlaceAttendance).toBeDefined();
      expect(result.tongPlaceAttendanceInfo).toBeDefined();
      expect(result.tongPlaceAttendance.attendanceApproved).toBeDefined();
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID') || key.includes('Role')) return;
        expect(result.tongPlaceAttendance[key]).toEqual(value);
      });
      expect(result.tongPlaceAttendance.partnerCompanyUUID).toEqual(
        partnerCompany.uuid,
      );
      expect(result.tongPlaceAttendance.contractorUUID).toEqual(
        contractor.uuid,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (
          key.includes('UUID') ||
          key === 'attendanceTime' ||
          key.includes('Role')
        )
          return;
        expect(result.tongPlaceAttendanceInfo[key]).toEqual(value);
      });
      expect(result.tongPlaceAttendanceInfo.partnerCompanyUUID).toEqual(
        partnerCompany.uuid,
      );
      expect(result.tongPlaceAttendanceInfo.contractorUUID).toEqual(
        contractor.uuid,
      );
      expect(result.tongPlaceAttendanceInfo.firstAttendanceTime).toEqual(
        body.attendanceTime,
      );
      expect(result.tongPlaceAttendanceInfo.lastAttendanceTime).toEqual(
        body.attendanceTime,
      );
    });
    // 첫 출근 날짜가 있으면 승인여부 상관없이 그대로 첫 출근 날짜가 유지되기 때문에 주석처리
    // it(`should return tong place attendance and not update attendance info when latestAttendance attendanceApproved is false`, async () => {
    //   const body = new CreateTongPlaceAttendanceBodyDto();
    //   body.attendanceTime = new Date('2024-01-31');
    //   body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
    //   body.affiliatedCompany = contractor.name;
    //   body.teamUUID = team.uuid;
    //   body.jobTitleUUID = jobTitle.uuid;
    //   body.tongPlaceUUID = tongPlace.uuid;
    //   body.attendanceApproved = false;
    //   const params = new CreateTongPlaceAttendanceDto();
    //   params.body = body;
    //   params.userUUID = user.uuid;
    //   await executeQueryWithTransaction(
    //     dataSource,
    //     async (queryRunner) => {
    //       return await service.tongPlaceAttendanceAndAttendanceInfo(
    //         params,
    //         queryRunner,
    //       );
    //     },
    //     getSerializedErrorHandler(logger),
    //   );

    //   const body2 = new CreateTongPlaceAttendanceBodyDto();
    //   body2.attendanceTime = new Date('2024-02-03');
    //   body2.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
    //   body2.affiliatedCompany = contractor.name;
    //   body2.teamUUID = team.uuid;
    //   body2.jobTitleUUID = jobTitle.uuid;
    //   body2.tongPlaceUUID = tongPlace.uuid;
    //   body2.attendanceApproved = false;
    //   const params2 = new CreateTongPlaceAttendanceDto();
    //   params2.body = body2;
    //   params2.userUUID = user.uuid;
    //   const result = await executeQueryWithTransaction(
    //     dataSource,
    //     async (queryRunner) => {
    //       return await service.tongPlaceAttendanceAndAttendanceInfo(
    //         params2,
    //         queryRunner,
    //       );
    //     },
    //     getSerializedErrorHandler(logger),
    //   );
    //   expect(result.tongPlaceAttendance).toBeDefined();
    //   expect(result.tongPlaceAttendanceInfo).toBeDefined();
    //   expect(result.tongPlaceAttendance.attendanceApproved).toBeDefined();
    //   Object.entries(body2).forEach(([key, value]) => {
    //     if (
    //       key.includes('UUID') ||
    //       key === 'isFirstAttendance' ||
    //       key.includes('Role')
    //     )
    //       return;
    //     expect(result.tongPlaceAttendance[key]).toEqual(value);
    //   });
    //   Object.entries(body2).forEach(([key, value]) => {
    //     if (
    //       key.includes('UUID') ||
    //       key.includes('attendanceTime') ||
    //       key.includes('Role')
    //     )
    //       return;
    //     expect(result.tongPlaceAttendanceInfo[key]).toEqual(value);
    //   });
    //   expect(result.tongPlaceAttendanceInfo.firstAttendanceTime).toEqual(
    //     body2.attendanceTime,
    //   );
    //   expect(result.tongPlaceAttendanceInfo.lastAttendanceTime).toEqual(
    //     body2.attendanceTime,
    //   );
    // });
    it(`should return tong place attendance and update attendance info`, async () => {
      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date('2024-01-31');
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      body.affiliatedCompany = contractor.uuid;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      body.attendanceApproved = true;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlaceAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      const body2 = new CreateTongPlaceAttendanceBodyDto();
      body2.attendanceTime = new Date('2024-02-03');
      body2.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      body2.affiliatedCompany = '(주)리모';
      body2.teamUUID = team.uuid;
      body2.jobTitleUUID = jobTitle.uuid;
      body2.tongPlaceUUID = tongPlace.uuid;
      body2.attendanceApproved = false;
      const params2 = new CreateTongPlaceAttendanceDto();
      params2.body = body2;
      params2.userUUID = user.uuid;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlaceAttendanceAndAttendanceInfo(
            params2,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.tongPlaceAttendance).toBeDefined();
      expect(result.tongPlaceAttendanceInfo).toBeDefined();
      expect(result.tongPlaceAttendance.attendanceApproved).toBeDefined();
      Object.entries(body2).forEach(([key, value]) => {
        if (key.includes('UUID') || key === 'isFirstAttendance') return;
        expect(result.tongPlaceAttendance[key]).toEqual(value);
      });
      Object.entries(body2).forEach(([key, value]) => {
        if (key.includes('UUID') || key === 'attendanceTime') return;
        expect(result.tongPlaceAttendanceInfo[key]).toEqual(value);
      });
      expect(result.tongPlaceAttendanceInfo.firstAttendanceTime).toEqual(
        body.attendanceTime,
      );
      expect(result.tongPlaceAttendanceInfo.lastAttendanceTime).toEqual(
        body2.attendanceTime,
      );
    });
    it(`should return tong place attendance and update attendance info when deletedAt is not null`, async () => {
      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = new Date('2024-01-31');
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      body.affiliatedCompany = contractor.uuid;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      body.attendanceApproved = true;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;
      const firstResult = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlaceAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      await tongPlaceAttendanceInfosRepository.softRemove(
        firstResult.tongPlaceAttendanceInfo,
      );

      const body2 = new CreateTongPlaceAttendanceBodyDto();
      body2.attendanceTime = new Date('2024-02-03');
      body2.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      body2.affiliatedCompany = '(주)리모';
      body2.teamUUID = team.uuid;
      body2.jobTitleUUID = jobTitle.uuid;
      body2.tongPlaceUUID = tongPlace.uuid;
      body2.attendanceApproved = false;
      const params2 = new CreateTongPlaceAttendanceDto();
      params2.body = body2;
      params2.userUUID = user.uuid;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlaceAttendanceAndAttendanceInfo(
            params2,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      expect(firstResult.tongPlaceAttendanceInfo.uuid).toEqual(
        result.tongPlaceAttendanceInfo.uuid,
      );
      expect(result.tongPlaceAttendanceInfo.firstAttendanceTime).toEqual(
        body2.attendanceTime,
      );
    });
  });
  describe(`contractorAttendanceAndAttendanceInfo spec`, () => {
    let user;
    let contractor;
    let tongPlace;
    let jobTitle;
    let team;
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
    it(`should return contractor attendance and attendance info`, async () => {
      const body = new CreateContractorAttendanceBodyDto({
        attendanceTime: new Date(),
        affiliatedCompany: contractor.name,
        attendanceApproved: false,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        role: USER_TYPE.COMMON_MEMBER,
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const params = new CreateContractorAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.contractorAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.contractorAttendance).toBeDefined();
      expect(result.contractorAttendanceInfo).toBeDefined();
      expect(result.contractorAttendance.attendanceApproved).toBeDefined();
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(result.contractorAttendance[key]).toEqual(value);
      });
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID') || key === 'attendanceTime') return;
        expect(result.contractorAttendanceInfo[key]).toEqual(value);
      });
      expect(result.contractorAttendanceInfo.firstAttendanceTime).toEqual(
        body.attendanceTime,
      );
      expect(result.contractorAttendanceInfo.lastAttendanceTime).toEqual(
        body.attendanceTime,
      );
    });
    // 첫 출근 날짜가 있으면 승인여부 상관없이 그대로 첫 출근 날짜가 유지되기 때문에 주석처리
    // it(`should return contractor attendance and not update attendance info when latestAttendance attendanceApproved is false`, async () => {
    //   const body = new CreateContractorAttendanceBodyDto();
    //   body.attendanceTime = new Date('2024-01-31');
    //   body.affiliatedCompany = '(주)리모';
    //   body.teamUUID = team.uuid;
    //   body.jobTitleUUID = jobTitle.uuid;
    //   body.contractorUUID = contractor.uuid;
    //   body.tongPlaceUUID = tongPlace.uuid;
    //   body.attendanceApproved = false;
    //   const params = new CreateContractorAttendanceDto();
    //   params.body = body;
    //   params.userUUID = user.uuid;
    //   await executeQueryWithTransaction(
    //     dataSource,
    //     async (queryRunner) => {
    //       return await service.contractorAttendanceAndAttendanceInfo(
    //         params,
    //         queryRunner,
    //       );
    //     },
    //     getSerializedErrorHandler(logger),
    //   );

    //   const body2 = new CreateContractorAttendanceBodyDto();
    //   body2.attendanceTime = new Date('2024-02-03');
    //   body2.affiliatedCompany = '(주)리모';
    //   body2.teamUUID = team.uuid;
    //   body2.jobTitleUUID = jobTitle.uuid;
    //   body2.contractorUUID = contractor.uuid;
    //   body2.tongPlaceUUID = tongPlace.uuid;
    //   body2.attendanceApproved = false;
    //   const params2 = new CreateContractorAttendanceDto();
    //   params2.body = body2;
    //   params2.userUUID = user.uuid;

    //   const result = await executeQueryWithTransaction(
    //     dataSource,
    //     async (queryRunner) => {
    //       return await service.contractorAttendanceAndAttendanceInfo(
    //         params2,
    //         queryRunner,
    //       );
    //     },
    //     getSerializedErrorHandler(logger),
    //   );
    //   expect(result.contractorAttendance).toBeDefined();
    //   expect(result.contractorAttendanceInfo).toBeDefined();
    //   expect(result.contractorAttendance.attendanceApproved).toBeDefined();
    //   Object.entries(body2).forEach(([key, value]) => {
    //     if (key.includes('UUID')) return;
    //     expect(result.contractorAttendance[key]).toEqual(value);
    //   });
    //   Object.entries(body2).forEach(([key, value]) => {
    //     if (key.includes('UUID') || key === 'attendanceTime') return;
    //     expect(result.contractorAttendanceInfo[key]).toEqual(value);
    //   });
    //   expect(result.contractorAttendanceInfo.firstAttendanceTime).toEqual(
    //     body2.attendanceTime,
    //   );
    //   expect(result.contractorAttendanceInfo.lastAttendanceTime).toEqual(
    //     body2.attendanceTime,
    //   );
    // });
    it(`should return contractor attendance and update attendance info`, async () => {
      const body = new CreateContractorAttendanceBodyDto();
      body.attendanceTime = new Date('2024-01-31');
      body.affiliatedCompany = '(주)리모';
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.contractorUUID = contractor.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      body.attendanceApproved = true;
      const params = new CreateContractorAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.contractorAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      const body2 = new CreateContractorAttendanceBodyDto();
      body2.attendanceTime = new Date('2024-02-03');
      body2.affiliatedCompany = '(주)리모';
      body2.teamUUID = team.uuid;
      body2.jobTitleUUID = jobTitle.uuid;
      body2.contractorUUID = contractor.uuid;
      body2.tongPlaceUUID = tongPlace.uuid;
      body2.attendanceApproved = false;
      const params2 = new CreateContractorAttendanceDto();
      params2.body = body2;
      params2.userUUID = user.uuid;

      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.contractorAttendanceAndAttendanceInfo(
            params2,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.contractorAttendance).toBeDefined();
      expect(result.contractorAttendanceInfo).toBeDefined();
      expect(result.contractorAttendance.attendanceApproved).toBeDefined();
      Object.entries(body2).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(result.contractorAttendance[key]).toEqual(value);
      });
      Object.entries(body2).forEach(([key, value]) => {
        if (key.includes('UUID') || key === 'attendanceTime') return;
        expect(result.contractorAttendanceInfo[key]).toEqual(value);
      });
      expect(result.contractorAttendanceInfo.firstAttendanceTime).toEqual(
        body.attendanceTime,
      );
      expect(result.contractorAttendanceInfo.lastAttendanceTime).toEqual(
        body2.attendanceTime,
      );
    });
    it(`should return contractor attendance and update attendance info when deletedAt is not null`, async () => {
      const body = new CreateContractorAttendanceBodyDto();
      body.attendanceTime = new Date('2024-01-31');
      body.affiliatedCompany = '(주)리모';
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.contractorUUID = contractor.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      body.attendanceApproved = true;
      const params = new CreateContractorAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;
      const firstResult = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.contractorAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      await contractorAttendanceInfosRepository.softRemove(
        firstResult.contractorAttendanceInfo,
      );

      const body2 = new CreateContractorAttendanceBodyDto();
      body2.attendanceTime = new Date('2024-02-03');
      body2.affiliatedCompany = '(주)리모';
      body2.teamUUID = team.uuid;
      body2.jobTitleUUID = jobTitle.uuid;
      body2.contractorUUID = contractor.uuid;
      body2.tongPlaceUUID = tongPlace.uuid;
      body2.attendanceApproved = false;
      const params2 = new CreateContractorAttendanceDto();
      params2.body = body2;
      params2.userUUID = user.uuid;

      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.contractorAttendanceAndAttendanceInfo(
            params2,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      expect(firstResult.contractorAttendanceInfo.uuid).toEqual(
        result.contractorAttendanceInfo.uuid,
      );
      expect(result.contractorAttendanceInfo.firstAttendanceTime).toEqual(
        body2.attendanceTime,
      );
    });
  });
  describe(`partnerCompanyAttendanceAndAttendanceInfo spec`, () => {
    let user;
    let partnerCompany;
    let tongPlace;
    let jobTitle;
    let team;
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
    it(`should return partner company attendance and attendance info`, async () => {
      const body = new CreatePartnerCompanyAttendanceBodyDto({
        attendanceTime: new Date(),
        affiliatedCompany: partnerCompany.name,
        attendanceApproved: false,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        role: USER_TYPE.COMMON_MEMBER,
        partnerCompanyUUID: partnerCompany.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const params = new CreatePartnerCompanyAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;

      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.partnerCompanyAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.partnerCompanyAttendance).toBeDefined();
      expect(result.partnerCompanyAttendanceInfo).toBeDefined();
      expect(result.partnerCompanyAttendance.attendanceApproved).toBeDefined();
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(result.partnerCompanyAttendance[key]).toEqual(value);
      });
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID') || key === 'attendanceTime') return;
        expect(result.partnerCompanyAttendanceInfo[key]).toEqual(value);
      });
      expect(result.partnerCompanyAttendanceInfo.firstAttendanceTime).toEqual(
        body.attendanceTime,
      );
      expect(result.partnerCompanyAttendanceInfo.lastAttendanceTime).toEqual(
        body.attendanceTime,
      );
    });
    // 첫 출근 날짜가 있으면 승인여부 상관없이 그대로 첫 출근 날짜가 유지되기 때문에 주석처리
    // it(`should return partner company attendance and not update attendance info when latestAttendance attendanceApproved is false`, async () => {
    //   const body = new CreatePartnerCompanyAttendanceBodyDto();
    //   body.attendanceTime = new Date('2024-01-31');
    //   body.affiliatedCompany = partnerCompany.name;
    //   body.teamUUID = team.uuid;
    //   body.jobTitleUUID = jobTitle.uuid;
    //   body.partnerCompanyUUID = partnerCompany.uuid;
    //   body.tongPlaceUUID = tongPlace.uuid;
    //   body.attendanceApproved = false;
    //   const params = new CreatePartnerCompanyAttendanceDto();
    //   params.body = body;
    //   params.userUUID = user.uuid;
    //   await executeQueryWithTransaction(
    //     dataSource,
    //     async (queryRunner) => {
    //       return await service.partnerCompanyAttendanceAndAttendanceInfo(
    //         params,
    //         queryRunner,
    //       );
    //     },
    //     getSerializedErrorHandler(logger),
    //   );

    //   const body2 = new CreatePartnerCompanyAttendanceBodyDto();
    //   body2.attendanceTime = new Date('2024-02-03');
    //   body2.affiliatedCompany = partnerCompany.name;
    //   body2.teamUUID = team.uuid;
    //   body2.jobTitleUUID = jobTitle.uuid;
    //   body2.partnerCompanyUUID = partnerCompany.uuid;
    //   body2.tongPlaceUUID = tongPlace.uuid;
    //   body2.attendanceApproved = false;
    //   const params2 = new CreatePartnerCompanyAttendanceDto();
    //   params2.body = body2;
    //   params2.userUUID = user.uuid;
    //   const result = await executeQueryWithTransaction(
    //     dataSource,
    //     async (queryRunner) => {
    //       return await service.partnerCompanyAttendanceAndAttendanceInfo(
    //         params2,
    //         queryRunner,
    //       );
    //     },
    //     getSerializedErrorHandler(logger),
    //   );
    //   expect(result.partnerCompanyAttendance).toBeDefined();
    //   expect(result.partnerCompanyAttendanceInfo).toBeDefined();
    //   expect(result.partnerCompanyAttendance.attendanceApproved).toBeDefined();
    //   Object.entries(body2).forEach(([key, value]) => {
    //     if (key.includes('UUID')) return;
    //     expect(result.partnerCompanyAttendance[key]).toEqual(value);
    //   });
    //   Object.entries(body2).forEach(([key, value]) => {
    //     if (key.includes('UUID') || key === 'attendanceTime') return;
    //     expect(result.partnerCompanyAttendanceInfo[key]).toEqual(value);
    //   });
    //   expect(result.partnerCompanyAttendanceInfo.firstAttendanceTime).toEqual(
    //     body2.attendanceTime,
    //   );
    //   expect(result.partnerCompanyAttendanceInfo.lastAttendanceTime).toEqual(
    //     body2.attendanceTime,
    //   );
    // });
    it(`should return partner company attendance and update attendance info`, async () => {
      const body = new CreatePartnerCompanyAttendanceBodyDto();
      body.attendanceTime = new Date('2024-01-31');
      body.affiliatedCompany = partnerCompany.name;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.partnerCompanyUUID = partnerCompany.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      body.attendanceApproved = true;
      const params = new CreatePartnerCompanyAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.partnerCompanyAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      const body2 = new CreatePartnerCompanyAttendanceBodyDto();
      body2.attendanceTime = new Date('2024-02-03');
      body2.affiliatedCompany = partnerCompany.name;
      body2.teamUUID = team.uuid;
      body2.jobTitleUUID = jobTitle.uuid;
      body2.partnerCompanyUUID = partnerCompany.uuid;
      body2.tongPlaceUUID = tongPlace.uuid;
      body2.attendanceApproved = false;
      const params2 = new CreatePartnerCompanyAttendanceDto();
      params2.body = body2;
      params2.userUUID = user.uuid;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.partnerCompanyAttendanceAndAttendanceInfo(
            params2,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.partnerCompanyAttendance).toBeDefined();
      expect(result.partnerCompanyAttendanceInfo).toBeDefined();
      expect(result.partnerCompanyAttendance.attendanceApproved).toBeDefined();
      Object.entries(body2).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(result.partnerCompanyAttendance[key]).toEqual(value);
      });
      Object.entries(body2).forEach(([key, value]) => {
        if (key.includes('UUID') || key === 'attendanceTime') return;
        expect(result.partnerCompanyAttendanceInfo[key]).toEqual(value);
      });
      expect(result.partnerCompanyAttendanceInfo.firstAttendanceTime).toEqual(
        body.attendanceTime,
      );
      expect(result.partnerCompanyAttendanceInfo.lastAttendanceTime).toEqual(
        body2.attendanceTime,
      );
    });
    it(`should return partner company attendance and update attendance info when deletedAt is not null`, async () => {
      const body = new CreatePartnerCompanyAttendanceBodyDto();
      body.attendanceTime = new Date('2024-01-31');
      body.affiliatedCompany = partnerCompany.name;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.partnerCompanyUUID = partnerCompany.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      body.attendanceApproved = true;
      const params = new CreatePartnerCompanyAttendanceDto();
      params.body = body;
      params.userUUID = user.uuid;
      const firstResult = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.partnerCompanyAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      await partnerCompanyAttendanceInfosRepository.softRemove(
        firstResult.partnerCompanyAttendanceInfo,
      );

      const body2 = new CreatePartnerCompanyAttendanceBodyDto();
      body2.attendanceTime = new Date('2024-02-03');
      body2.affiliatedCompany = partnerCompany.name;
      body2.teamUUID = team.uuid;
      body2.jobTitleUUID = jobTitle.uuid;
      body2.partnerCompanyUUID = partnerCompany.uuid;
      body2.tongPlaceUUID = tongPlace.uuid;
      body2.attendanceApproved = false;
      const params2 = new CreatePartnerCompanyAttendanceDto();
      params2.body = body2;
      params2.userUUID = user.uuid;
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.partnerCompanyAttendanceAndAttendanceInfo(
            params2,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );

      expect(firstResult.partnerCompanyAttendanceInfo.uuid).toEqual(
        result.partnerCompanyAttendanceInfo.uuid,
      );
      expect(result.partnerCompanyAttendanceInfo.firstAttendanceTime).toEqual(
        body2.attendanceTime,
      );
    });
  });
  describe(`upsertRoleContractorAttendanceAndAttendanceInfo spec`, () => {
    let user;
    let contractor;
    let tongPlace;
    let jobTitle;
    let team;
    let contractorAttendanceAndInfo;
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

      const attendanceBody = new CreateContractorAttendanceBodyDto({
        attendanceTime: new Date(),
        affiliatedCompany: contractor.name,
        attendanceApproved: false,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        role: USER_TYPE.COMMON_MEMBER,
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const params = new CreateContractorAttendanceDto();
      params.body = attendanceBody;
      params.userUUID = user.uuid;
      contractorAttendanceAndInfo = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.contractorAttendanceAndAttendanceInfo(
            params,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
    });
    it(`should return success update role`, async () => {
      const updateParams = new UpdateAttendanceRoleDefaultDto({
        role: USER_TYPE.MANAGER,
      });
      const findParams = new FindContractorAttendanceDto({
        userUUID: user.uuid,
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.upsertRoleContractorAttendanceAndAttendanceInfo(
            findParams,
            updateParams,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.updatedContractorAttendance.role).toEqual(
        updateParams.role,
      );
      expect(result.updatedContractorAttendanceInfo.role).toEqual(
        updateParams.role,
      );
    });
    it(`NotFoundException`, async () => {
      await contractorAttendancesRepository.delete({
        uuid: contractorAttendanceAndInfo.contractorAttendance.uuid,
      });
      const updateParams = new UpdateAttendanceRoleDefaultDto({
        role: USER_TYPE.MANAGER,
      });
      const findParams = new FindContractorAttendanceDto({
        userUUID: user.uuid,
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      let isError = null;
      try {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertRoleContractorAttendanceAndAttendanceInfo(
              findParams,
              updateParams,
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
        `${NOT_FOUND_RESPONSE_MESSAGE} update latest update contractor attendance or attendance info.`,
      );
    });
  });
  describe(`upsertRolePartnerCompanyAttendanceAndAttendanceInfo spec`, () => {
    let user;
    let partnerCompany;
    let tongPlace;
    let jobTitle;
    let team;
    let partnerCompanyAttendanceAndInfo;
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

      const attendanceBody = new CreatePartnerCompanyAttendanceBodyDto({
        attendanceTime: new Date(),
        affiliatedCompany: partnerCompany.name,
        attendanceApproved: false,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        role: USER_TYPE.COMMON_MEMBER,
        partnerCompanyUUID: partnerCompany.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const attendanceParams = new CreatePartnerCompanyAttendanceDto();
      attendanceParams.body = attendanceBody;
      attendanceParams.userUUID = user.uuid;

      partnerCompanyAttendanceAndInfo = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.partnerCompanyAttendanceAndAttendanceInfo(
            attendanceParams,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
    });
    it(`should return success update role`, async () => {
      const updateParams = new UpdateAttendanceRoleDefaultDto({
        role: USER_TYPE.MANAGER,
      });
      const findParams = new FindPartnerCompanyAttendanceDto({
        userUUID: user.uuid,
        partnerCompanyUUID: partnerCompany.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.upsertRolePartnerCompanyAttendanceAndAttendanceInfo(
            findParams,
            updateParams,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.updatedPartnerCompanyAttendance.role).toEqual(
        updateParams.role,
      );
      expect(result.updatedPartnerCompanyAttendanceInfo.role).toEqual(
        updateParams.role,
      );
    });
    it(`NotFoundException`, async () => {
      await partnerCompanyAttendancesRepository.delete({
        uuid: partnerCompanyAttendanceAndInfo.partnerCompanyAttendance.uuid,
      });
      const updateParams = new UpdateAttendanceRoleDefaultDto({
        role: USER_TYPE.MANAGER,
      });
      const findParams = new FindPartnerCompanyAttendanceDto({
        userUUID: user.uuid,
        partnerCompanyUUID: partnerCompany.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      let isError = null;
      try {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertRolePartnerCompanyAttendanceAndAttendanceInfo(
              findParams,
              updateParams,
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
        `${NOT_FOUND_RESPONSE_MESSAGE} update latest update partner company attendance or attendance info.`,
      );
    });
  });
  describe(`upsertRoleTongPlaceAttendanceAndAttendanceInfo spec`, () => {
    let user;
    let tongPlace;
    let contractor;
    let partnerCompany;
    let jobTitle;
    let team;
    let tongPlaceAttendanceAndInfo;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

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

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-456-789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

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

      const attendanceBody = new CreateTongPlaceAttendanceBodyDto({
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
        attendanceTime: new Date(),
        affiliatedCompany: tongPlace.name,
        attendanceApproved: false,
        isFirstAttendance: true,
        teamUUID: team.uuid,
        jobTitleUUID: jobTitle.uuid,
        role: USER_TYPE.COMMON_MEMBER,
        tongPlaceUUID: tongPlace.uuid,
      });
      const attendanceParams = new CreateTongPlaceAttendanceDto();
      attendanceParams.body = attendanceBody;
      attendanceParams.userUUID = user.uuid;
      tongPlaceAttendanceAndInfo = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.tongPlaceAttendanceAndAttendanceInfo(
            attendanceParams,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
    });
    it(`should return success update role`, async () => {
      const updateParams = new UpdateTongPlaceAttendanceRoleDto();
      updateParams.role = USER_TYPE.MANAGER;
      updateParams.contractorRole = USER_TYPE.OWNER;
      const findParams = new FindTongPlaceAttendanceDto({
        userUUID: user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.upsertRoleTongPlaceAttendanceAndAttendanceInfo(
            findParams,
            updateParams,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      expect(result.updatedTongPlaceAttendance.role).toEqual(updateParams.role);
      expect(result.updatedTongPlaceAttendance.contractorRole).toEqual(
        updateParams.contractorRole,
      );
      expect(result.updatedTongPlaceAttendanceInfo.role).toEqual(
        updateParams.role,
      );
      expect(result.updatedTongPlaceAttendanceInfo.contractorRole).toEqual(
        updateParams.contractorRole,
      );
    });
    it(`NotFoundException`, async () => {
      await tongPlaceAttendancesRepository.delete({
        uuid: tongPlaceAttendanceAndInfo.tongPlaceAttendance.uuid,
      });
      const updateParams = new UpdateTongPlaceAttendanceRoleDto();
      updateParams.role = USER_TYPE.MANAGER;
      updateParams.contractorRole = USER_TYPE.OWNER;
      const findParams = new FindTongPlaceAttendanceDto({
        userUUID: user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      let isError = null;
      try {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertRoleTongPlaceAttendanceAndAttendanceInfo(
              findParams,
              updateParams,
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
        `${NOT_FOUND_RESPONSE_MESSAGE} update latest update tong place attendance or attendance info.`,
      );
    });
  });
  describe(`findContractorAttendanceForAddAnnouncement spec`, () => {
    const dataSize = 10;
    let user;
    let user2;
    let user3;
    let contractor;
    let tongPlace;
    let jobTitle;
    let teamList;
    let contractorAttendanceList;
    let contractorAttendanceList2;
    let contractorAttendanceList3;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01099998888',
      );
      user3 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01055558888',
      );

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

      teamList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const teamBody = new CreateTeamBodyDto();
          teamBody.name = `안전팀${v}`;
          const teamParams = new CreateTeamDto();
          teamParams.body = teamBody;
          teamParams.ownerUUID = user.uuid;
          return teamsService.createTeam(teamParams);
        }),
      );

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-2${v}T01:17:44.031Z`);
          body.affiliatedCompany = contractor.name;
          body.attendanceApproved = true;
          body.role = USER_TYPE.COMMON_MEMBER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return contractorAttendancesService.createContractorAttendance(
            params,
          );
        }),
      );
      contractorAttendanceList2 = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = moment
            .tz(TIME_ZONE['Asia/Seoul'])
            .subtract(dataSize - (v + 1), 'day')
            .toDate();
          body.affiliatedCompany = contractor.name;
          body.attendanceApproved = true;
          body.role = USER_TYPE.OWNER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user2.uuid;
          return contractorAttendancesService.createContractorAttendance(
            params,
          );
        }),
      );
      contractorAttendanceList3 = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateContractorAttendanceBodyDto();
          body.attendanceTime = moment
            .tz(TIME_ZONE['America/Los_Angeles'])
            .subtract(dataSize - (v + 1), 'day')
            .toDate();
          body.affiliatedCompany = contractor.name;
          body.attendanceApproved = true;
          body.role = USER_TYPE.MANAGER;
          body.teamUUID = teamList[v].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateContractorAttendanceDto();
          params.body = body;
          params.userUUID = user3.uuid;
          return contractorAttendancesService.createContractorAttendance(
            params,
          );
        }),
      );
    });
    describe(`queryRunner`, () => {
      it(`should return today's attendance information for user2 and user3.`, async () => {
        const params = new FindAttendanceForAddContractorAnnouncementDto();
        params.contractorUUID = contractor.uuid;
        params.targetUserUUIDList = [user.uuid, user2.uuid, user3.uuid];
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findContractorAttendanceForAddAnnouncement(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        expect(result).toBeInstanceOf(Array);
        expect(result.length).toEqual(2);
        expect(
          result.find(
            (attendance: ContractorAttendance) => attendance.user === user.uuid,
          ),
        ).toBeUndefined();
        expect(
          result.find(
            (attendance: ContractorAttendance) =>
              attendance.user === user2.uuid,
          ),
        ).toBeDefined();
        expect(
          result.find(
            (attendance: ContractorAttendance) =>
              attendance.user === user3.uuid,
          ),
        ).toBeDefined();
        // let isOnlyToday = true;
        // result.forEach((attendance: ContractorAttendance) => {
        //   if (attendance.attendanceDateUTC !== format(new Date(), 'yyyy-MM-dd'))
        //     isOnlyToday = false;
        // });
        // expect(isOnlyToday).toEqual(true);
        result.forEach((attendance: ContractorAttendance) => {
          expect(attendance.attendanceDateUTC).toEqual(
            moment(new Date()).startOf('day').toDate(),
          );
        });
      });
    });
  });
});
