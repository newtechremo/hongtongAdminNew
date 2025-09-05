import { CreateTeamPermissionDto } from './../permissions/dto/create-permission.dto';
import { Test, TestingModule } from '@nestjs/testing';
import { ProfilesController } from './profiles.controller';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { Profile } from './entities/profile.entity';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  FILES_REPOSITORY,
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
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  BadRequestException,
  ExecutionContext,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ProfilesModule } from './profiles.module';
import { RemoLogger } from '../../logger/RemoLogger';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { GENDER_ENUM, PERMISSION_STATE } from '../../settings/QuotaManager';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { createJsonWebToken, verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AccessTokenSubjectEnum } from '../../enums/accessTokenSubjectEnum';
import { AccessTokenExpiresInEnum } from '../../enums/accessTokenExpiresInEnum';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { generateUUID } from '../../utils/UUIDUtils';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { createTestUser } from '../../utils/TestUtil';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { RemoMulterModule } from '../../aws/multerModule';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TeamsService } from '../teams/teams.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { PermissionsService } from '../permissions/permissions.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { Team } from '../teams/entities/team.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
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
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { usersProviders } from '../../group-providers/users.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import { File } from '../files/entities/file.entity';
import { FILE_ENUM } from '../files/enum/file.enum';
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
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  EMERGENCY_CONTACT_RELATION_ENUM,
  WEEKLY_DRINKING_ENUM,
} from './enum/profile.enum';
import {
  CreateFileBodyDto,
  CreateFileDto,
  CreateFileShareDto,
} from '../files/dto/create-file.dto';
import { FilesService } from '../files/files.service';
import { filesProviders } from '../../group-providers/files.providers';
import { SignInUserDto } from '../users/dto/sign-in-user.dto';
import { FileShareContractorPermissionProfile } from '../file-share-contractor-permission-profiles/entities/file-share-contractor-permission-profile.entity';
import { FileSharePartnerCompanyPermissionProfile } from '../file-share-partner-company-permission-profiles/entities/file-share-partner-company-permission-profile.entity';
import { FileShareTongPlacePermissionProfile } from '../file-share-tong-place-permission-profiles/entities/file-share-tong-place-permission-profile.entity';
import { fileShareContractorPermissionProfilesProviders } from '../../group-providers/file-share-contractor-permission-profiles.providers';
import { fileSharePartnerCompanyPermissionProfilesProviders } from '../../group-providers/file-share-partner-company-permission-profiles.providers';
import { fileShareTongPlacePermissionProfilesProviders } from '../../group-providers/file-share-tong-place-permission-profiles.providers';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTeamPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import { FindUserDto } from '../users/dto/find-user.dto';
import { FileShareOtherFileIntoTongPlaceDto } from './dto/file-share-other-tong-place.dto';
import { FileShareTongPlacePermissionProfilesService } from '../file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ProfilesController', () => {
  let controller: ProfilesController;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let teamsService: TeamsService;
  let tongPlacesService: TongPlacesService;
  let permissionsService: PermissionsService;
  let filesService: FilesService;
  let fileShareTongPlacePermissionProfilesService: FileShareTongPlacePermissionProfilesService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let teamsRepository: Repository<Team>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let filesRepository: Repository<File>;
  let fileShareContractorPermissionProfilesRepository: Repository<FileShareContractorPermissionProfile>;
  let fileSharePartnerCompanyPermissionProfilesRepository: Repository<FileSharePartnerCompanyPermissionProfile>;
  let fileShareTongPlacePermissionProfilesRepository: Repository<FileShareTongPlacePermissionProfile>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [ProfilesController, UsersController],
      providers: [
        ...profilesProviders,
        ...usersProviders,
        ...contractorsProviders,
        ...partnerCompaniesProviders,
        ...teamsProviders,
        ...tongPlacesProviders,
        ...filesProviders,
        ...fileShareContractorPermissionProfilesProviders,
        ...fileSharePartnerCompanyPermissionProfilesProviders,
        ...fileShareTongPlacePermissionProfilesProviders,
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
        RemoLoggerModule.register(new Logger(ProfilesModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoMulterModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();

    controller = module.get<ProfilesController>(ProfilesController);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    teamsService = module.get<TeamsService>(TeamsService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    filesService = module.get<FilesService>(FilesService);
    fileShareTongPlacePermissionProfilesService =
      module.get<FileShareTongPlacePermissionProfilesService>(
        FileShareTongPlacePermissionProfilesService,
      );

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

    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);

    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);
    fileShareContractorPermissionProfilesRepository = module.get<
      Repository<FileShareContractorPermissionProfile>
    >(FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    fileSharePartnerCompanyPermissionProfilesRepository = module.get<
      Repository<FileSharePartnerCompanyPermissionProfile>
    >(FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    fileShareTongPlacePermissionProfilesRepository = module.get<
      Repository<FileShareTongPlacePermissionProfile>
    >(FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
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
    await fileShareTongPlacePermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await fileSharePartnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await fileShareContractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await filesRepository.delete({ uuid: Not(IsNull()) });
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });

    await teamPermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${ProfilesController.name} updateProfile spec`, () => {
    let signInUser;
    let contractor;
    let partnerCompany;
    let team;
    let tongPlace;
    let contractorPermissionResult;
    let partnerCompanyPermissionResult;
    let teamPermissionResult;
    let tongPlacePermissionResult;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);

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
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const createContractorPermissionParams =
        new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        });
      contractorPermissionResult =
        await permissionsService.contractorPermissionAndPermissionProfile(
          createContractorPermissionParams,
          new CreateContractorPermissionProfileDto(
            createContractorPermissionParams,
          ),
        );
      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser.user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
      partnerCompanyPermissionResult =
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          createPartnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            createPartnerCompanyPermissionParams,
          ),
        );
      const createTeamPermissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.VIEWER,
        userUUID: signInUser.user.uuid,
        teamUUID: team.uuid,
      });
      teamPermissionResult =
        await permissionsService.teamPermissionAndPermissionProfile(
          createTeamPermissionParams,
          new CreateTeamPermissionProfileDto({
            ...createTeamPermissionParams,
            teamUUID: team.uuid,
          }),
        );
      const createTongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      tongPlacePermissionResult =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          createTongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(
            createTongPlacePermissionParams,
          ),
        );

      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
    });
    it(`should return updated profile`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });

      const params = new UpdateProfileDto();
      params.name = '박리모';
      params.birthDay = new Date('2000-01-01');
      params.gender = GENDER_ENUM.MAN;
      params.nationality = '일본';
      params.address = '서울 성북구';
      params.representativeIndustry = '목수';
      params.career = 3;
      params.emergencyContactName = '박미로';
      params.emergencyContactGender = GENDER_ENUM.WOMAN;
      params.emergencyContactRelation = EMERGENCY_CONTACT_RELATION_ENUM.딸;
      params.emergencyContactPhone = '01099999999';
      params.emergencyContactLocale = 'ko-KR';
      params.bloodType = BLOOD_TYPE_ENUM.A;
      params.dailySmoking = DAILY_SMOKING_ENUM.비흡연;
      params.weeklyDrinking = WEEKLY_DRINKING_ENUM['주 1~2회'];

      const files = {
        otherFiles: [
          {
            fieldname: 'otherFiles',
            originalname: `otherFile0.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
          {
            fieldname: 'otherFiles',
            originalname: `otherFile1.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
        otherFile_thumbnails: [
          {
            fieldname: 'otherFile_thumbnails',
            originalname: `otherFile0_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
          {
            fieldname: 'otherFile_thumbnails',
            originalname: `otherFile1_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
      };

      const result = await controller.updateProfile(
        params,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(params).forEach(([key, value]) => {
        expect(result[key]).toEqual(value);
      });
      const [
        contractorProfile,
        partnerCompanyProfile,
        teamProfile,
        tongPlaceProfile,
      ] = await Promise.all([
        contractorPermissionProfilesRepository.find(),
        partnerCompanyPermissionProfilesRepository.find(),
        teamPermissionProfilesRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      Object.entries(params).forEach(([key, value]) => {
        expect(result[key]).toEqual(value);
        expect(contractorProfile[0][key]).not.toEqual(value);
        expect(partnerCompanyProfile[0][key]).not.toEqual(value);
        expect(teamProfile[0][key]).not.toEqual(value);
        expect(tongPlaceProfile[0][key]).not.toEqual(value);
      });
    });
    it(`should return NotFoundException`, async () => {
      const invalidToken = createJsonWebToken(
        {
          user: {
            uuid: generateUUID(),
          },
        },
        {
          subject: AccessTokenSubjectEnum.ACCESS_TOKEN,
          expiresIn: AccessTokenExpiresInEnum.ACCESS_TOKEN,
        },
      );

      const headers = new AuthorizationHeaderDTO();
      headers.authorization = invalidToken;
      const decoded: any = verifyJWT(invalidToken, process.env.JWT_SECRET);
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });

      const param = new UpdateProfileDto();
      param.name = '박리모';
      const files = {};

      let isError = null;
      try {
        await controller.updateProfile(
          param,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} profile.`);
    });
    it(`success create other file`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });

      const params = new UpdateProfileDto();
      params.name = '박리모';
      params.birthDay = new Date('2000-01-01');
      params.gender = GENDER_ENUM.MAN;
      params.nationality = '일본';
      params.address = '서울 성북구';
      params.representativeIndustry = '목수';
      params.career = 3;
      params.emergencyContactName = '박미로';
      params.emergencyContactName = '박미로';
      params.emergencyContactGender = GENDER_ENUM.WOMAN;
      params.emergencyContactRelation = EMERGENCY_CONTACT_RELATION_ENUM.딸;
      params.emergencyContactPhone = '01099999999';
      params.emergencyContactLocale = 'ko-KR';
      params.bloodType = BLOOD_TYPE_ENUM.A;
      params.dailySmoking = DAILY_SMOKING_ENUM.비흡연;
      params.weeklyDrinking = WEEKLY_DRINKING_ENUM['주 1~2회'];

      const files = {
        otherFiles: [
          {
            fieldname: 'otherFiles',
            originalname: 'otherFile0.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
        otherFile_thumbnails: [
          {
            fieldname: 'otherFile_thumbnails',
            originalname: 'otherFile0_thumbnail.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
      };

      const result = await controller.updateProfile(
        params,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(params).forEach(([key, value]) => {
        expect(result[key]).toEqual(value);
      });
      const createdFiles = await filesRepository.find({
        relations: {
          user: true,
          profile: true,
        },
      });
      const createdOtherFiles = createdFiles.filter(
        (item) => item.type === FILE_ENUM.OTHER_FILE,
      );
      expect(createdOtherFiles).toHaveLength(files.otherFiles.length);
      createdFiles.forEach((item) => {
        expect(item).toBeInstanceOf(File);
        expect(item.user.uuid).toEqual(signInUser.user.uuid);
        expect(item.profile.uuid).toEqual(result.uuid);
      });
    });
    it(`throw BadRequestException other file length over 10`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });

      const fileList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const params = new CreateFileDto({
            name: `file${v}`,
            type: FILE_ENUM.OTHER_FILE,
            url: 'file_url',
            thumbnail_url: 'thumbnail_url',
            userUUID: signInUser.user.uuid,
          });
          return filesService.createFile(params);
        }),
      );

      const params = new UpdateProfileDto();
      params.name = '박리모';
      params.birthDay = new Date('2000-01-01');
      params.gender = GENDER_ENUM.MAN;
      params.nationality = '일본';
      params.address = '서울 성북구';
      params.representativeIndustry = '목수';
      params.career = 3;
      params.emergencyContactName = '박미로';
      params.emergencyContactGender = GENDER_ENUM.WOMAN;
      params.emergencyContactRelation = EMERGENCY_CONTACT_RELATION_ENUM.딸;
      params.emergencyContactPhone = '01099999999';
      params.emergencyContactLocale = 'ko-KR';
      params.bloodType = BLOOD_TYPE_ENUM.A;
      params.dailySmoking = DAILY_SMOKING_ENUM.비흡연;
      params.weeklyDrinking = WEEKLY_DRINKING_ENUM['주 1~2회'];

      const files = {
        otherFiles: [
          {
            fieldname: 'otherFiles',
            originalname: `otherFile0.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
          {
            fieldname: 'otherFiles',
            originalname: `otherFile1.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
        otherFile_thumbnails: [
          {
            fieldname: 'otherFile_thumbnails',
            originalname: `otherFile0_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
          {
            fieldname: 'otherFile_thumbnails',
            originalname: `otherFile1_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
      };

      let isError = null;
      try {
        await controller.updateProfile(
          params,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} other file max length is 10.`,
      );
    });
    it(`success update profile with other file when all file length under 10`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });

      const fileList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const params = new CreateFileDto({
            name: `file${v}`,
            type: FILE_ENUM.OTHER_FILE,
            url: 'file_url',
            thumbnail_url: 'thumbnail_url',
            userUUID: signInUser.user.uuid,
          });
          return filesService.createFile(params);
        }),
      );

      const params = new UpdateProfileDto();
      params.deleteFileUUIDList = [fileList[3].uuid, fileList[4].uuid];

      const files = {
        otherFiles: [
          {
            fieldname: 'otherFiles',
            originalname: `otherFile0.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
          {
            fieldname: 'otherFiles',
            originalname: `otherFile1.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
        otherFile_thumbnails: [
          {
            fieldname: 'otherFile_thumbnails',
            originalname: `otherFile0_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
          {
            fieldname: 'otherFile_thumbnails',
            originalname: `otherFile1_thumbnail.png`,
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File[],
      };
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      const result = await controller.updateProfile(
        params,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.fileList).toHaveLength(10);
    });
  });
  describe(`${ProfilesController.name} removeProfileImg spec`, () => {
    let signInUser;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
    });
    it(`should return remove profile`, async () => {
      jest.spyOn(multerService, 'deletePublicFile').mockImplementation(() => {
        return Promise.resolve(true);
      });

      await profilesRepository.update(
        { owner: { uuid: signInUser.user.uuid } },
        { profileImg: 'aaa', profileImg_thumbnail: 'bbb' },
      );
      const beforeUpdateProfile = await profilesRepository.findOne({
        where: {
          owner: { uuid: signInUser.user.uuid },
        },
      });
      expect(beforeUpdateProfile.profileImg).not.toBeNull();
      expect(beforeUpdateProfile.profileImg_thumbnail).not.toBeNull();

      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });
      const result = await controller.removeProfileImg(
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.profileImg).toBeNull();
      expect(result.profileImg_thumbnail).toBeNull();
    });
  });
  describe(`${ProfilesController.name} uploadBasicSafetyAndHealthTrainingCertificate spec`, () => {
    let signInUser;
    let contractor;
    let partnerCompany;
    let team;
    let tongPlace;
    let contractorPermissionResult;
    let partnerCompanyPermissionResult;
    let teamPermissionResult;
    let tongPlacePermissionResult;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);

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
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const createContractorPermissionParams =
        new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        });
      contractorPermissionResult =
        await permissionsService.contractorPermissionAndPermissionProfile(
          createContractorPermissionParams,
          new CreateContractorPermissionProfileDto(
            createContractorPermissionParams,
          ),
        );
      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser.user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
      partnerCompanyPermissionResult =
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          createPartnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            createPartnerCompanyPermissionParams,
          ),
        );
      const createTeamPermissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.VIEWER,
        userUUID: signInUser.user.uuid,
        teamUUID: team.uuid,
      });
      teamPermissionResult =
        await permissionsService.teamPermissionAndPermissionProfile(
          createTeamPermissionParams,
          new CreateTeamPermissionProfileDto({
            ...createTeamPermissionParams,
            teamUUID: team.uuid,
          }),
        );
      const createTongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      tongPlacePermissionResult =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          createTongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(
            createTongPlacePermissionParams,
          ),
        );

      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
    });
    it(`should return success create 기초안전보건교육증`, async () => {
      const body = new CreateFileBodyDto();
      body.name = '기초안전보건교육증';
      body.type = FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE;
      body.userUUID = signInUser.user.uuid;
      const files = {
        url: {
          fieldname: 'url',
          originalname: `url.jpg`,
          encoding: '7bit',
          mimetype: 'image/jpg',
          buffer: 'buffer',
          size: 38126,
        } as unknown as Express.Multer.File,
      };

      const result =
        await controller.uploadBasicSafetyAndHealthTrainingCertificate(
          body,
          files,
        );
      const uploadedFiles = await filesRepository.find();
      expect(result.uuid).toEqual(uploadedFiles[0].uuid);
      Object.entries(result).forEach(([key, value]) => {
        expect(uploadedFiles[0][key]).toEqual(value);
      });

      const signInParam = new SignInUserDto();
      signInParam.phone = '01011112222';
      signInParam.password = '123456';
      const signInResult = await usersController.signInUser(signInParam);
      expect(signInUser.user.profile.fileList).toBeDefined();

      const contractorShareFile =
        await fileShareContractorPermissionProfilesRepository.find();
      const partnerCompanyShareFile =
        await fileSharePartnerCompanyPermissionProfilesRepository.find();
      const tongPlaceShareFile =
        await fileShareTongPlacePermissionProfilesRepository.find();
      Object.entries(uploadedFiles[0]).forEach(([key, value]) => {
        if (
          key.includes('edAt') ||
          key === 'uuid' ||
          key === 'id' ||
          key === 'employeeFeedBackUUID' ||
          key === 'emergencySirenSettingTongPlaceUUID' ||
          key === 'emergencySirenSettingContractorUUID'
        )
          return;
        expect(contractorShareFile[0][key]).toEqual(value);
        expect(partnerCompanyShareFile[0][key]).toEqual(value);
        expect(tongPlaceShareFile[0][key]).toEqual(value);
      });

      const contractorPermissionProfileWithFile =
        await contractorPermissionProfilesRepository.findOne({
          where: {
            userUUID: signInUser.user.uuid,
            contractorUUID: contractor.uuid,
          },
          relations: {
            fileShareContractorPermissionProfileList: true,
          },
        });
      const partnerCompanyPermissionProfileWithFile =
        await partnerCompanyPermissionProfilesRepository.findOne({
          where: {
            userUUID: signInUser.user.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          },
          relations: {
            fileSharePartnerCompanyPermissionProfileList: true,
          },
        });
      const tongPlacePermissionProfileWithFile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: {
            userUUID: signInUser.user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          },
          relations: {
            fileShareTongPlacePermissionProfileList: true,
          },
        });

      const contractorFile =
        contractorPermissionProfileWithFile
          .fileShareContractorPermissionProfileList[0];
      const partnerCompanyFile =
        partnerCompanyPermissionProfileWithFile
          .fileSharePartnerCompanyPermissionProfileList[0];
      const tongPlaceFile =
        tongPlacePermissionProfileWithFile
          .fileShareTongPlacePermissionProfileList[0];
      Object.entries(uploadedFiles[0]).forEach(([key, value]) => {
        if (
          key.includes('edAt') ||
          key === 'uuid' ||
          key === 'id' ||
          key === 'employeeFeedBackUUID' ||
          key === 'emergencySirenSettingTongPlaceUUID' ||
          key === 'emergencySirenSettingContractorUUID'
        )
          return;
        expect(contractorFile[key]).toEqual(value);
        expect(partnerCompanyFile[key]).toEqual(value);
        expect(tongPlaceFile[key]).toEqual(value);
      });
      expect(contractorFile.fileUUID).toEqual(result.uuid);
      expect(partnerCompanyFile.fileUUID).toEqual(result.uuid);
      expect(tongPlaceFile.fileUUID).toEqual(result.uuid);
    });
    it(`should return success update 기초안전보건교육증 (기존 파일 삭제 후 재등록)`, async () => {
      const body = new CreateFileBodyDto();
      body.name = '기초안전보건교육증';
      body.type = FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE;
      body.userUUID = signInUser.user.uuid;
      const files = {
        url: {
          fieldname: 'url',
          originalname: `url.jpg`,
          encoding: '7bit',
          mimetype: 'image/jpg',
          buffer: 'buffer',
          size: 38126,
        } as unknown as Express.Multer.File,
      };

      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
      });

      await controller.uploadBasicSafetyAndHealthTrainingCertificate(
        body,
        files,
      );
      const result =
        await controller.uploadBasicSafetyAndHealthTrainingCertificate(
          body,
          files,
        );
      const uploadedFiles = await filesRepository.find();
      expect(uploadedFiles).toHaveLength(1);
      expect(result.uuid).toEqual(uploadedFiles[0].uuid);
      Object.entries(result).forEach(([key, value]) => {
        expect(uploadedFiles[0][key]).toEqual(value);
      });

      const signInParam = new SignInUserDto();
      signInParam.phone = '01011112222';
      signInParam.password = '123456';
      const signInResult = await usersController.signInUser(signInParam);
      expect(signInUser.user.profile.fileList).toBeDefined();

      const contractorShareFile =
        await fileShareContractorPermissionProfilesRepository.find();
      const partnerCompanyShareFile =
        await fileSharePartnerCompanyPermissionProfilesRepository.find();
      const tongPlaceShareFile =
        await fileShareTongPlacePermissionProfilesRepository.find();
      expect(contractorShareFile).toHaveLength(1);
      expect(partnerCompanyShareFile).toHaveLength(1);
      expect(tongPlaceShareFile).toHaveLength(1);
      Object.entries(uploadedFiles[0]).forEach(([key, value]) => {
        if (
          key.includes('edAt') ||
          key === 'uuid' ||
          key === 'id' ||
          key === 'employeeFeedBackUUID' ||
          key === 'emergencySirenSettingTongPlaceUUID' ||
          key === 'emergencySirenSettingContractorUUID'
        )
          return;
        expect(contractorShareFile[0][key]).toEqual(value);
        expect(partnerCompanyShareFile[0][key]).toEqual(value);
        expect(tongPlaceShareFile[0][key]).toEqual(value);
      });

      const contractorPermissionProfileWithFile =
        await contractorPermissionProfilesRepository.findOne({
          where: {
            userUUID: signInUser.user.uuid,
            contractorUUID: contractor.uuid,
          },
          relations: {
            fileShareContractorPermissionProfileList: true,
          },
        });
      const partnerCompanyPermissionProfileWithFile =
        await partnerCompanyPermissionProfilesRepository.findOne({
          where: {
            userUUID: signInUser.user.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          },
          relations: {
            fileSharePartnerCompanyPermissionProfileList: true,
          },
        });
      const tongPlacePermissionProfileWithFile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: {
            userUUID: signInUser.user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          },
          relations: {
            fileShareTongPlacePermissionProfileList: true,
          },
        });

      const contractorFile =
        contractorPermissionProfileWithFile
          .fileShareContractorPermissionProfileList[0];
      const partnerCompanyFile =
        partnerCompanyPermissionProfileWithFile
          .fileSharePartnerCompanyPermissionProfileList[0];
      const tongPlaceFile =
        tongPlacePermissionProfileWithFile
          .fileShareTongPlacePermissionProfileList[0];
      Object.entries(uploadedFiles[0]).forEach(([key, value]) => {
        if (
          key.includes('edAt') ||
          key === 'uuid' ||
          key === 'id' ||
          key === 'employeeFeedBackUUID' ||
          key === 'emergencySirenSettingTongPlaceUUID' ||
          key === 'emergencySirenSettingContractorUUID'
        )
          return;
        expect(contractorFile[key]).toEqual(value);
        expect(partnerCompanyFile[key]).toEqual(value);
        expect(tongPlaceFile[key]).toEqual(value);
      });
      expect(contractorFile.fileUUID).toEqual(result.uuid);
      expect(partnerCompanyFile.fileUUID).toEqual(result.uuid);
      expect(tongPlaceFile.fileUUID).toEqual(result.uuid);
    });
  });
  describe(`${ProfilesController.name} removeBasicSafetyAndHealthTrainingCertificate spec`, () => {
    let signInUser;
    let contractor;
    let partnerCompany;
    let team;
    let tongPlace;
    let contractorPermissionResult;
    let partnerCompanyPermissionResult;
    let teamPermissionResult;
    let tongPlacePermissionResult;
    let basicSafetyFile;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);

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
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const createContractorPermissionParams =
        new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        });
      contractorPermissionResult =
        await permissionsService.contractorPermissionAndPermissionProfile(
          createContractorPermissionParams,
          new CreateContractorPermissionProfileDto(
            createContractorPermissionParams,
          ),
        );
      const createPartnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser.user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
      partnerCompanyPermissionResult =
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          createPartnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            createPartnerCompanyPermissionParams,
          ),
        );
      const createTeamPermissionParams = new CreateTeamPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.VIEWER,
        userUUID: signInUser.user.uuid,
        teamUUID: team.uuid,
      });
      teamPermissionResult =
        await permissionsService.teamPermissionAndPermissionProfile(
          createTeamPermissionParams,
          new CreateTeamPermissionProfileDto({
            ...createTeamPermissionParams,
            teamUUID: team.uuid,
          }),
        );
      const createTongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      tongPlacePermissionResult =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          createTongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(
            createTongPlacePermissionParams,
          ),
        );

      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });

      const fileBody = new CreateFileBodyDto();
      fileBody.name = '기초안전보건교육증';
      fileBody.type = FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE;
      fileBody.userUUID = signInUser.user.uuid;
      const files = {
        url: {
          fieldname: 'url',
          originalname: `url.jpg`,
          encoding: '7bit',
          mimetype: 'image/jpg',
          buffer: 'buffer',
          size: 38126,
        } as unknown as Express.Multer.File,
      };
      basicSafetyFile =
        await controller.uploadBasicSafetyAndHealthTrainingCertificate(
          fileBody,
          files,
        );
    });
    it(`should return success delete 기초안전보건교육증 (file share도 삭제)`, async () => {
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      const params = new FindUserDto();
      params.userUUID = signInUser.user.uuid;
      const result =
        await controller.removeBasicSafetyAndHealthTrainingCertificate(params);

      const uploadedFiles = await filesRepository.find();
      expect(uploadedFiles).toHaveLength(0);
      expect(result.uuid).toEqual(basicSafetyFile.uuid);

      const contractorShareFile =
        await fileShareContractorPermissionProfilesRepository.find();
      const partnerCompanyShareFile =
        await fileSharePartnerCompanyPermissionProfilesRepository.find();
      const tongPlaceShareFile =
        await fileShareTongPlacePermissionProfilesRepository.find();
      expect(contractorShareFile).toHaveLength(0);
      expect(partnerCompanyShareFile).toHaveLength(0);
      expect(tongPlaceShareFile).toHaveLength(0);
    });
  });
  describe(`${ProfilesController.name} fileShareOtherFileIntoTongPlace spec`, () => {
    const dataSize = 11;
    let signInUser;
    let tongPlace;
    let tongPlace2;
    let tongPlacePermissionResult;
    let tongPlacePermissionResult2;
    let fileList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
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
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      body.name = '성북23 돈암';
      tongPlace2 = await tongPlacesService.createTongPlace(tongPlaceParams);

      const createTongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      tongPlacePermissionResult =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          createTongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(
            createTongPlacePermissionParams,
          ),
        );
      createTongPlacePermissionParams.tongPlaceUUID = tongPlace2.uuid;
      tongPlacePermissionResult2 =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          createTongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(
            createTongPlacePermissionParams,
          ),
        );

      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const fileParams = new CreateFileDto({
            name: `파일${v}`,
            type: FILE_ENUM.OTHER_FILE,
            url: 'file_url',
            thumbnail_url: 'thumbnail_file_url',
            userUUID: signInUser.user.uuid,
          });
          return filesService.createFile(fileParams);
        }),
      );
    });
    it(`should return success share default other file`, async () => {
      const params = new FileShareOtherFileIntoTongPlaceDto({
        userUUID: signInUser.user.uuid,
        fileUUID: fileList[3].uuid,
        tongPlaceUUIDList: [tongPlace.uuid, tongPlace2.uuid],
      });
      const result = await controller.fileShareOtherFileIntoTongPlace(params);
      expect(result).toBeTruthy();
      const fileShareTongPlacePermissionProfile =
        await fileShareTongPlacePermissionProfilesRepository.find();
      expect(fileShareTongPlacePermissionProfile).toHaveLength(2);
    });
    it(`should return tong place other file over 10`, async () => {
      const fileShareTongPlacePermissionProfileList = await Promise.all(
        Array.from({ length: dataSize - 1 }, (k, v) => {
          const shareFileParams = new CreateFileShareDto({
            ...fileList[v],
            tongPlacePermissionProfileUUID:
              tongPlacePermissionResult.tongPlacePermissionProfile.uuid,
            fileUUID: fileList[v].uuid,
            userUUID: signInUser.user.uuid,
            type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
          });
          return fileShareTongPlacePermissionProfilesService.createFileShareTongPlacePermissionProfile(
            shareFileParams,
          );
        }),
      );
      const params = new FileShareOtherFileIntoTongPlaceDto({
        userUUID: signInUser.user.uuid,
        fileUUID: fileList[dataSize - 1].uuid,
        tongPlaceUUIDList: [tongPlace.uuid, tongPlace2.uuid],
      });
      let isError = null;
      try {
        await controller.fileShareOtherFileIntoTongPlace(params);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} ${tongPlace.uuid} other file max length is 10.`,
      );
    });
    it(`should return already created file share`, async () => {
      const fileShareTongPlacePermissionProfileList = await Promise.all(
        Array.from({ length: dataSize - 1 }, (k, v) => {
          const shareFileParams = new CreateFileShareDto({
            ...fileList[v],
            tongPlacePermissionProfileUUID:
              tongPlacePermissionResult.tongPlacePermissionProfile.uuid,
            fileUUID: fileList[v].uuid,
            userUUID: signInUser.user.uuid,
            type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
          });
          return fileShareTongPlacePermissionProfilesService.createFileShareTongPlacePermissionProfile(
            shareFileParams,
          );
        }),
      );
      const params = new FileShareOtherFileIntoTongPlaceDto({
        userUUID: signInUser.user.uuid,
        fileUUID: fileList[3].uuid,
        tongPlaceUUIDList: [tongPlace.uuid, tongPlace2.uuid],
      });
      const result = await controller.fileShareOtherFileIntoTongPlace(params);
      expect(result).toBeTruthy();
      const fileShareTongPlacePermissionProfile =
        await fileShareTongPlacePermissionProfilesRepository.find();
      // 기존에 만든 10개 + 새롭게 만들어진 tongPlace2 share file
      expect(fileShareTongPlacePermissionProfile).toHaveLength(dataSize);
    });
  });
  describe(`${ProfilesController.name} findOneMyProfileDetail spec`, () => {
    let signInUser;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });

      const body = new CreateFileBodyDto();
      body.name = '기초안전보건교육증';
      body.type = FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE;
      body.userUUID = signInUser.user.uuid;
      const files = {
        url: {
          fieldname: 'url',
          originalname: `url.jpg`,
          encoding: '7bit',
          mimetype: 'image/jpg',
          buffer: 'buffer',
          size: 38126,
        } as unknown as Express.Multer.File,
      };
      await controller.uploadBasicSafetyAndHealthTrainingCertificate(
        body,
        files,
      );

      // 현장 등록 파일은 기본 프로필의 fileList에 나오면 안됨
      await filesService.createFile(
        new CreateFileDto({
          name: '현장 등록 파일',
          type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
          url: 'url',
          userUUID: signInUser.user.uuid,
        }),
      );
    });
    it(`should return success user profile`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken: TAuthGuardDataTypes = {};
      decodedToken.user = decoded;
      const mockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers,
              decodedToken,
            };
          },
        }),
      });

      const result = await controller.findOneMyProfileDetail(
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.fileList).toHaveLength(1);

      const fileList = await filesRepository.find({
        where: { user: { uuid: signInUser.user.uuid } },
      });
      expect(fileList).toHaveLength(2);
    });
  });
});
