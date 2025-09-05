import { Test, TestingModule } from '@nestjs/testing';
import { Redis } from 'ioredis';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { UsersController } from '../users/users.controller';
import { PermissionsService } from './permissions.service';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlaceAttendancesModule } from '../tong-place-attendances/tong-place-attendances.module';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTongPlacePermissionDto,
} from './dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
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
import { TeamsService } from '../teams/teams.service';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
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
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from './dto/create-permission-profile.dto';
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
import {
  SynchronizationAllProfileDto,
  SynchronizationProfileScopeDto,
} from './dto/synchronization-all-profile.dto';
import { PermissionProfileTypeEnum } from '../documents/schemas/review-item.schema';
import { AgreementsService } from '../agreements/agreements.service';
import { ProfilesService } from '../profiles/profiles.service';
import { AttendancesService } from '../attendances/attendances.service';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import {
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { agreementsProviders } from '../../group-providers/agreements.providers';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { UpdateProfileDto } from '../profiles/dto/update-profile.dto';
import {
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  ONE_TIME_ALCOHOL_DRINK_ENUM,
  WEEKLY_DRINKING_ENUM,
} from '../profiles/enum/profile.enum';

describe(`PermissionsService 권한 프로필과 기본 프로필 동기화 spec`, () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let redisService: RedisService;
  let multerService: MulterService;
  let service: PermissionsService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let agreementsService: AgreementsService;
  let profilesService: ProfilesService;
  let attendancesService: AttendancesService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let teamsRepository: Repository<Team>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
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
        ...permissionsProviders,
        ...contractorsProviders,
        ...partnerCompaniesProviders,
        ...tongPlacesProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
        ...attendancesProviders,
        ...agreementsProviders,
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
    service = module.get<PermissionsService>(PermissionsService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    agreementsService = module.get<AgreementsService>(AgreementsService);
    profilesService = module.get<ProfilesService>(ProfilesService);
    attendancesService = module.get<AttendancesService>(AttendancesService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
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
    await teamPermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });

    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`synchronizeProfilesByScopeForTodayAttendance spec`, () => {
    let user;
    let partnerCompanyAttendanceUser;
    let contractor;
    let contractorPermission;
    let contractorPermissionProfile;

    let partnerCompany;
    let partnerCompanyPermission;
    let partnerCompanyPermissionProfile;

    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let tongPlaceAttendanceWithPartnerCompany;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      partnerCompanyAttendanceUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01012345678',
      );
      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = body;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const params = new CreateContractorPermissionDto();
      params.userUUID = user.uuid;
      params.contractorUUID = contractor.uuid;
      params.state = PERMISSION_STATE.REQUESTED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result = await service.contractorPermissionAndPermissionProfile(
        params,
        new CreateContractorPermissionProfileDto({
          ...params,
          affiliation: contractor.name,
        }),
      );
      contractorPermission = result.contractorPermission;
      contractorPermissionProfile = result.contractorPermissionProfile;

      const jobTitleParams = new CreateJobTitleDto({
        category: JOB_TITLE_CATEGORY.POSITION,
        position: '과장',
      });
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);
      const createPartnerCompanyBodyDto = new CreatePartnerCompanyBodyDto();
      createPartnerCompanyBodyDto.name = '(주)모리';
      createPartnerCompanyBodyDto.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = createPartnerCompanyBodyDto;
      partnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      const createPartnerCompanyPermissionDto =
        new CreatePartnerCompanyPermissionDto();
      createPartnerCompanyPermissionDto.userUUID = user.uuid;
      createPartnerCompanyPermissionDto.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionDto.state = PERMISSION_STATE.REQUESTED;
      createPartnerCompanyPermissionDto.role = USER_TYPE.COMMON_MEMBER;
      const partnerCompanyPermissionAndPermissionProfileResult =
        await service.partnerCompanyPermissionAndPermissionProfile(
          createPartnerCompanyPermissionDto,
          new CreatePartnerCompanyPermissionProfileDto(
            createPartnerCompanyPermissionDto,
          ),
        );
      partnerCompanyPermission =
        partnerCompanyPermissionAndPermissionProfileResult.partnerCompanyPermission;
      partnerCompanyPermissionProfile =
        partnerCompanyPermissionAndPermissionProfileResult.partnerCompanyPermissionProfile;

      const createPartnerCompanyPermissionAttendanceUserDto =
        new CreatePartnerCompanyPermissionDto();
      createPartnerCompanyPermissionAttendanceUserDto.userUUID =
        partnerCompanyAttendanceUser.uuid;
      createPartnerCompanyPermissionAttendanceUserDto.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionAttendanceUserDto.state =
        PERMISSION_STATE.REQUESTED;
      createPartnerCompanyPermissionAttendanceUserDto.role =
        USER_TYPE.COMMON_MEMBER;
      await service.partnerCompanyPermissionAndPermissionProfile(
        createPartnerCompanyPermissionAttendanceUserDto,
        new CreatePartnerCompanyPermissionProfileDto(
          createPartnerCompanyPermissionAttendanceUserDto,
        ),
      );

      const tongPlaceBodyDto = new CreateTongPlaceBodyDto();
      tongPlaceBodyDto.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBodyDto.name = '강서23 마포 상암';
      tongPlaceBodyDto.placeImg = 'image.png';
      tongPlaceBodyDto.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBodyDto.contractorName = '(주)리모';
      tongPlaceBodyDto.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBodyDto.constructionStartDate = new Date('2023-12-13');
      tongPlaceBodyDto.constructionEndDate = new Date('2024-10-01');
      tongPlaceBodyDto.address = '서울특별시 강남구';
      tongPlaceBodyDto.addressDetail = '테헤란로77길';
      tongPlaceBodyDto.tongPlaceNumber = '070-2481-7821';
      tongPlaceBodyDto.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBodyDto.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBodyDto;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const tongPlacePermissionDto = new CreateTongPlacePermissionDto();
      tongPlacePermissionDto.userUUID = user.uuid;
      tongPlacePermissionDto.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermissionDto.state = PERMISSION_STATE.REQUESTED;
      tongPlacePermissionDto.role = USER_TYPE.COMMON_MEMBER;
      const tongPlacePermissionAndPermissionProfileResult =
        await service.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionDto,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionDto),
        );
      tongPlacePermission =
        tongPlacePermissionAndPermissionProfileResult.tongPlacePermission;
      tongPlacePermissionProfile =
        tongPlacePermissionAndPermissionProfileResult.tongPlacePermissionProfile;

      const partnerCompanyAttendanceUserTongPlacePermissionDto =
        new CreateTongPlacePermissionDto();
      partnerCompanyAttendanceUserTongPlacePermissionDto.userUUID =
        partnerCompanyAttendanceUser.uuid;
      partnerCompanyAttendanceUserTongPlacePermissionDto.tongPlaceUUID =
        tongPlace.uuid;
      partnerCompanyAttendanceUserTongPlacePermissionDto.state =
        PERMISSION_STATE.REQUESTED;
      partnerCompanyAttendanceUserTongPlacePermissionDto.role =
        USER_TYPE.COMMON_MEMBER;
      await service.tongPlacePermissionAndPermissionProfile(
        partnerCompanyAttendanceUserTongPlacePermissionDto,
        new CreateTongPlacePermissionProfileDto(
          partnerCompanyAttendanceUserTongPlacePermissionDto,
        ),
      );

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);

      const tongPlaceAttendanceBodyParams =
        new CreateTongPlaceAttendanceBodyDto({
          attendanceTime: new Date(),
          affiliatedCompany: contractor.name,
          attendanceApproved: false,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
        });
      const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
      tongPlaceAttendanceParams.body = tongPlaceAttendanceBodyParams;
      tongPlaceAttendanceParams.userUUID = user.uuid;
      const attendanceResult = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
            tongPlaceAttendanceParams,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
      tongPlaceAttendance = attendanceResult.tongPlaceAttendance;

      const tongPlaceAttendanceWithPartnerCompanyBodyParams =
        new CreateTongPlaceAttendanceBodyDto({
          attendanceTime: new Date(),
          affiliatedCompany: partnerCompany.name,
          attendanceApproved: false,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY,
          tongPlaceUUID: tongPlace.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
      const tongPlaceAttendanceWithPartnerCompanyParams =
        new CreateTongPlaceAttendanceDto();
      tongPlaceAttendanceWithPartnerCompanyParams.body =
        tongPlaceAttendanceWithPartnerCompanyBodyParams;
      tongPlaceAttendanceWithPartnerCompanyParams.userUUID =
        partnerCompanyAttendanceUser.uuid;
      const attendanceWithPartnerCompanyResult =
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
              tongPlaceAttendanceWithPartnerCompanyParams,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
      tongPlaceAttendanceWithPartnerCompany =
        attendanceWithPartnerCompanyResult.tongPlaceAttendance;
    });
    it(`성공적으로 동기화된 출근소속사(시공사)의 권한 프로필 데이터 반환`, async () => {
      const scopeDtoList = [
        new SynchronizationProfileScopeDto({
          scope: PermissionProfileTypeEnum.ContractorPermissionProfile,
        }),
      ];
      const paramsDto = new SynchronizationAllProfileDto({
        userUUID: user.uuid,
        tongPlaceUUID: tongPlace.uuid,
        scopeParamList: scopeDtoList,
      });
      const userOriginalProfile = await profilesService.findProfile(
        user.uuid,
        false,
      );
      const result = await service.synchronizeProfilesByScopeForTodayAttendance(
        paramsDto,
        tongPlaceAttendance,
        agreementsService,
        profilesService,
      );
      expect(result).toBeDefined();
      expect(result).not.toBeNull();
      expect(result.otherOrganizationPermissionProfile).toBeInstanceOf(
        ContractorPermissionProfile,
      );
      expect(userOriginalProfile.name).toEqual(
        result.otherOrganizationPermissionProfile.name,
      );
      expect(userOriginalProfile.address).toEqual(
        result.otherOrganizationPermissionProfile.address,
      );
      expect(userOriginalProfile.addressDetail).toEqual(
        result.otherOrganizationPermissionProfile.addressDetail,
      );
      expect(userOriginalProfile.representativeIndustry).toEqual(
        result.otherOrganizationPermissionProfile.representativeIndustry,
      );
      expect(userOriginalProfile.career).toEqual(
        result.otherOrganizationPermissionProfile.career,
      );
      expect(userOriginalProfile.bloodType).toEqual(
        result.otherOrganizationPermissionProfile.bloodType,
      );
      expect(userOriginalProfile.dailySmoking).toEqual(
        result.otherOrganizationPermissionProfile.dailySmoking,
      );
      expect(userOriginalProfile.weeklyDrinking).toEqual(
        result.otherOrganizationPermissionProfile.weeklyDrinking,
      );
      expect(userOriginalProfile.oneTimeAlcoholDrink).toEqual(
        result.otherOrganizationPermissionProfile.oneTimeAlcoholDrink,
      );
      expect(userOriginalProfile.highestBloodPressure).toEqual(
        result.otherOrganizationPermissionProfile.highestBloodPressure,
      );
      expect(userOriginalProfile.lowestBloodPressure).toEqual(
        result.otherOrganizationPermissionProfile.lowestBloodPressure,
      );
      expect(userOriginalProfile.underlyingDiseases).toEqual(
        result.otherOrganizationPermissionProfile.underlyingDiseases,
      );
      const updateProfileDto = new UpdateProfileDto();
      updateProfileDto.name = 'update origin profile';
      updateProfileDto.address = 'update origin profile';
      updateProfileDto.addressDetail = 'update origin profile';
      updateProfileDto.representativeIndustry = 'update origin profile';
      updateProfileDto.career = 19;
      updateProfileDto.bloodType = BLOOD_TYPE_ENUM.A;
      updateProfileDto.dailySmoking = DAILY_SMOKING_ENUM.비흡연;
      updateProfileDto.weeklyDrinking = WEEKLY_DRINKING_ENUM.매일;
      updateProfileDto.oneTimeAlcoholDrink = ONE_TIME_ALCOHOL_DRINK_ENUM['1병'];
      updateProfileDto.highestBloodPressure = 190;
      updateProfileDto.lowestBloodPressure = 70;
      updateProfileDto.underlyingDiseases = true;
      const userModifiedProfile = await profilesService.updateProfile(
        updateProfileDto,
        user.uuid,
      );
      expect(userModifiedProfile.name).not.toEqual(
        result.otherOrganizationPermissionProfile.name,
      );
      expect(userModifiedProfile.address).not.toEqual(
        result.otherOrganizationPermissionProfile.address,
      );
      expect(userModifiedProfile.addressDetail).not.toEqual(
        result.otherOrganizationPermissionProfile.addressDetail,
      );
      expect(userModifiedProfile.representativeIndustry).not.toEqual(
        result.otherOrganizationPermissionProfile.representativeIndustry,
      );
      expect(userModifiedProfile.career).not.toEqual(
        result.otherOrganizationPermissionProfile.career,
      );
      expect(userModifiedProfile.bloodType).not.toEqual(
        result.otherOrganizationPermissionProfile.bloodType,
      );
      expect(userModifiedProfile.dailySmoking).not.toEqual(
        result.otherOrganizationPermissionProfile.dailySmoking,
      );
      expect(userModifiedProfile.weeklyDrinking).not.toEqual(
        result.otherOrganizationPermissionProfile.weeklyDrinking,
      );
      expect(userModifiedProfile.oneTimeAlcoholDrink).not.toEqual(
        result.otherOrganizationPermissionProfile.oneTimeAlcoholDrink,
      );
      expect(userModifiedProfile.highestBloodPressure).not.toEqual(
        result.otherOrganizationPermissionProfile.highestBloodPressure,
      );
      expect(userModifiedProfile.lowestBloodPressure).not.toEqual(
        result.otherOrganizationPermissionProfile.lowestBloodPressure,
      );
      expect(userModifiedProfile.underlyingDiseases).not.toEqual(
        result.otherOrganizationPermissionProfile.underlyingDiseases,
      );
      const modifiedSyncResult =
        await service.synchronizeProfilesByScopeForTodayAttendance(
          paramsDto,
          tongPlaceAttendance,
          agreementsService,
          profilesService,
        );
      expect(userModifiedProfile.name).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.name,
      );
      expect(userModifiedProfile.address).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.address,
      );
      expect(userModifiedProfile.addressDetail).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.addressDetail,
      );
      expect(userModifiedProfile.representativeIndustry).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .representativeIndustry,
      );
      expect(userModifiedProfile.career).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.career,
      );
      expect(userModifiedProfile.bloodType).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.bloodType,
      );
      expect(userModifiedProfile.dailySmoking).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.dailySmoking,
      );
      expect(userModifiedProfile.weeklyDrinking).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.weeklyDrinking,
      );
      expect(userModifiedProfile.oneTimeAlcoholDrink).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .oneTimeAlcoholDrink,
      );
      expect(userModifiedProfile.highestBloodPressure).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .highestBloodPressure,
      );
      expect(userModifiedProfile.lowestBloodPressure).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .lowestBloodPressure,
      );
      expect(userModifiedProfile.underlyingDiseases).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .underlyingDiseases,
      );
      const modifiedSyncResultFromRepo =
        await contractorPermissionProfilesRepository.findOne({
          where: {
            uuid: Equal(
              modifiedSyncResult.otherOrganizationPermissionProfile.uuid,
            ),
          },
        });
      expect(userModifiedProfile.name).toEqual(modifiedSyncResultFromRepo.name);
      expect(userModifiedProfile.address).toEqual(
        modifiedSyncResultFromRepo.address,
      );
      expect(userModifiedProfile.addressDetail).toEqual(
        modifiedSyncResultFromRepo.addressDetail,
      );
      expect(userModifiedProfile.representativeIndustry).toEqual(
        modifiedSyncResultFromRepo.representativeIndustry,
      );
      expect(userModifiedProfile.career).toEqual(
        modifiedSyncResultFromRepo.career,
      );
      expect(userModifiedProfile.bloodType).toEqual(
        modifiedSyncResultFromRepo.bloodType,
      );
      expect(userModifiedProfile.dailySmoking).toEqual(
        modifiedSyncResultFromRepo.dailySmoking,
      );
      expect(userModifiedProfile.weeklyDrinking).toEqual(
        modifiedSyncResultFromRepo.weeklyDrinking,
      );
      expect(userModifiedProfile.oneTimeAlcoholDrink).toEqual(
        modifiedSyncResultFromRepo.oneTimeAlcoholDrink,
      );
      expect(userModifiedProfile.highestBloodPressure).toEqual(
        modifiedSyncResultFromRepo.highestBloodPressure,
      );
      expect(userModifiedProfile.lowestBloodPressure).toEqual(
        modifiedSyncResultFromRepo.lowestBloodPressure,
      );
      expect(userModifiedProfile.underlyingDiseases).toEqual(
        modifiedSyncResultFromRepo.underlyingDiseases,
      );
    });
    it(`성공적으로 동기화된 출근소속사(협력사)의 권한 프로필 데이터 반환`, async () => {
      const scopeDtoList = [
        new SynchronizationProfileScopeDto({
          scope: PermissionProfileTypeEnum.PartnerCompanyPermissionProfile,
        }),
      ];
      const paramsDto = new SynchronizationAllProfileDto({
        userUUID: partnerCompanyAttendanceUser.uuid,
        tongPlaceUUID: tongPlace.uuid,
        scopeParamList: scopeDtoList,
      });
      const userOriginalProfile = await profilesService.findProfile(
        partnerCompanyAttendanceUser.uuid,
        false,
      );
      const result = await service.synchronizeProfilesByScopeForTodayAttendance(
        paramsDto,
        tongPlaceAttendanceWithPartnerCompany,
        agreementsService,
        profilesService,
      );
      expect(result).toBeDefined();
      expect(result).not.toBeNull();
      expect(result.otherOrganizationPermissionProfile).toBeInstanceOf(
        PartnerCompanyPermissionProfile,
      );
      expect(userOriginalProfile.name).toEqual(
        result.otherOrganizationPermissionProfile.name,
      );
      expect(userOriginalProfile.address).toEqual(
        result.otherOrganizationPermissionProfile.address,
      );
      expect(userOriginalProfile.addressDetail).toEqual(
        result.otherOrganizationPermissionProfile.addressDetail,
      );
      expect(userOriginalProfile.representativeIndustry).toEqual(
        result.otherOrganizationPermissionProfile.representativeIndustry,
      );
      expect(userOriginalProfile.career).toEqual(
        result.otherOrganizationPermissionProfile.career,
      );
      expect(userOriginalProfile.bloodType).toEqual(
        result.otherOrganizationPermissionProfile.bloodType,
      );
      expect(userOriginalProfile.dailySmoking).toEqual(
        result.otherOrganizationPermissionProfile.dailySmoking,
      );
      expect(userOriginalProfile.weeklyDrinking).toEqual(
        result.otherOrganizationPermissionProfile.weeklyDrinking,
      );
      expect(userOriginalProfile.oneTimeAlcoholDrink).toEqual(
        result.otherOrganizationPermissionProfile.oneTimeAlcoholDrink,
      );
      expect(userOriginalProfile.highestBloodPressure).toEqual(
        result.otherOrganizationPermissionProfile.highestBloodPressure,
      );
      expect(userOriginalProfile.lowestBloodPressure).toEqual(
        result.otherOrganizationPermissionProfile.lowestBloodPressure,
      );
      expect(userOriginalProfile.underlyingDiseases).toEqual(
        result.otherOrganizationPermissionProfile.underlyingDiseases,
      );
      const updateProfileDto = new UpdateProfileDto();
      updateProfileDto.name = 'update origin profile';
      updateProfileDto.address = 'update origin profile';
      updateProfileDto.addressDetail = 'update origin profile';
      updateProfileDto.representativeIndustry = 'update origin profile';
      updateProfileDto.career = 19;
      updateProfileDto.bloodType = BLOOD_TYPE_ENUM.A;
      updateProfileDto.dailySmoking = DAILY_SMOKING_ENUM.비흡연;
      updateProfileDto.weeklyDrinking = WEEKLY_DRINKING_ENUM.매일;
      updateProfileDto.oneTimeAlcoholDrink = ONE_TIME_ALCOHOL_DRINK_ENUM['1병'];
      updateProfileDto.highestBloodPressure = 190;
      updateProfileDto.lowestBloodPressure = 70;
      updateProfileDto.underlyingDiseases = true;
      const userModifiedProfile = await profilesService.updateProfile(
        updateProfileDto,
        partnerCompanyAttendanceUser.uuid,
      );
      expect(userModifiedProfile.name).not.toEqual(
        result.otherOrganizationPermissionProfile.name,
      );
      expect(userModifiedProfile.address).not.toEqual(
        result.otherOrganizationPermissionProfile.address,
      );
      expect(userModifiedProfile.addressDetail).not.toEqual(
        result.otherOrganizationPermissionProfile.addressDetail,
      );
      expect(userModifiedProfile.representativeIndustry).not.toEqual(
        result.otherOrganizationPermissionProfile.representativeIndustry,
      );
      expect(userModifiedProfile.career).not.toEqual(
        result.otherOrganizationPermissionProfile.career,
      );
      expect(userModifiedProfile.bloodType).not.toEqual(
        result.otherOrganizationPermissionProfile.bloodType,
      );
      expect(userModifiedProfile.dailySmoking).not.toEqual(
        result.otherOrganizationPermissionProfile.dailySmoking,
      );
      expect(userModifiedProfile.weeklyDrinking).not.toEqual(
        result.otherOrganizationPermissionProfile.weeklyDrinking,
      );
      expect(userModifiedProfile.oneTimeAlcoholDrink).not.toEqual(
        result.otherOrganizationPermissionProfile.oneTimeAlcoholDrink,
      );
      expect(userModifiedProfile.highestBloodPressure).not.toEqual(
        result.otherOrganizationPermissionProfile.highestBloodPressure,
      );
      expect(userModifiedProfile.lowestBloodPressure).not.toEqual(
        result.otherOrganizationPermissionProfile.lowestBloodPressure,
      );
      expect(userModifiedProfile.underlyingDiseases).not.toEqual(
        result.otherOrganizationPermissionProfile.underlyingDiseases,
      );
      const modifiedSyncResult =
        await service.synchronizeProfilesByScopeForTodayAttendance(
          paramsDto,
          tongPlaceAttendanceWithPartnerCompany,
          agreementsService,
          profilesService,
        );
      expect(userModifiedProfile.name).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.name,
      );
      expect(userModifiedProfile.address).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.address,
      );
      expect(userModifiedProfile.addressDetail).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.addressDetail,
      );
      expect(userModifiedProfile.representativeIndustry).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .representativeIndustry,
      );
      expect(userModifiedProfile.career).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.career,
      );
      expect(userModifiedProfile.bloodType).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.bloodType,
      );
      expect(userModifiedProfile.dailySmoking).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.dailySmoking,
      );
      expect(userModifiedProfile.weeklyDrinking).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile.weeklyDrinking,
      );
      expect(userModifiedProfile.oneTimeAlcoholDrink).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .oneTimeAlcoholDrink,
      );
      expect(userModifiedProfile.highestBloodPressure).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .highestBloodPressure,
      );
      expect(userModifiedProfile.lowestBloodPressure).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .lowestBloodPressure,
      );
      expect(userModifiedProfile.underlyingDiseases).toEqual(
        modifiedSyncResult.otherOrganizationPermissionProfile
          .underlyingDiseases,
      );
      const modifiedSyncResultFromRepo =
        await partnerCompanyPermissionProfilesRepository.findOne({
          where: {
            uuid: Equal(
              modifiedSyncResult.otherOrganizationPermissionProfile.uuid,
            ),
          },
        });
      expect(userModifiedProfile.name).toEqual(modifiedSyncResultFromRepo.name);
      expect(userModifiedProfile.address).toEqual(
        modifiedSyncResultFromRepo.address,
      );
      expect(userModifiedProfile.addressDetail).toEqual(
        modifiedSyncResultFromRepo.addressDetail,
      );
      expect(userModifiedProfile.representativeIndustry).toEqual(
        modifiedSyncResultFromRepo.representativeIndustry,
      );
      expect(userModifiedProfile.career).toEqual(
        modifiedSyncResultFromRepo.career,
      );
      expect(userModifiedProfile.bloodType).toEqual(
        modifiedSyncResultFromRepo.bloodType,
      );
      expect(userModifiedProfile.dailySmoking).toEqual(
        modifiedSyncResultFromRepo.dailySmoking,
      );
      expect(userModifiedProfile.weeklyDrinking).toEqual(
        modifiedSyncResultFromRepo.weeklyDrinking,
      );
      expect(userModifiedProfile.oneTimeAlcoholDrink).toEqual(
        modifiedSyncResultFromRepo.oneTimeAlcoholDrink,
      );
      expect(userModifiedProfile.highestBloodPressure).toEqual(
        modifiedSyncResultFromRepo.highestBloodPressure,
      );
      expect(userModifiedProfile.lowestBloodPressure).toEqual(
        modifiedSyncResultFromRepo.lowestBloodPressure,
      );
      expect(userModifiedProfile.underlyingDiseases).toEqual(
        modifiedSyncResultFromRepo.underlyingDiseases,
      );
    });
  });
});
