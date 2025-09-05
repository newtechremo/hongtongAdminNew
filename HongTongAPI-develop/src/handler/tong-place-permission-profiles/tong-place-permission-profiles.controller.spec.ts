import { createMock } from '@golevelup/ts-jest';
import {
  BadRequestException,
  ExecutionContext,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import { addDays, addYears } from 'date-fns';
import Redis from 'ioredis';
import mongoose, { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import {
  AGREEMENTS_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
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
import {
  ATTENDANCE_PROCESSOR,
  BULL_ATTENDANCE_QUEUE,
  BULL_FCM_QUEUE,
  BULL_INITIALIZATION_QUEUE,
  BULL_QUEUE,
  BULL_TONG_PLACE_STATE_QUEUE,
  BULL_USER_REMOVE_QUEUE,
  FCM_PROCESSOR,
  INITIALIZATION_PROCESSOR,
  PAYMENT_PROCESSOR,
  TONG_PLACE_STATE_PROCESSOR,
  USER_REMOVE_PROCESSOR,
} from '../../constants/QueueNameConstants';
import { DatabaseModule } from '../../database/database.module';
import { filesProviders } from '../../group-providers/files.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import {
  GENDER_ENUM,
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { createTestUser } from '../../utils/TestUtil';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import { FileShareTongPlacePermissionProfile } from '../file-share-tong-place-permission-profiles/entities/file-share-tong-place-permission-profile.entity';
import { FileShareTongPlacePermissionProfilesService } from '../file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { File } from '../files/entities/file.entity';
import { FilesService } from '../files/files.service';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JobTitlesService } from '../job-titles/job-titles.service';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import {
  GetWorkerTongPlacePermissionProfileQueryDto,
  GetWorkerTongPlacePermissionProfileWithFileQueryDto,
} from '../permissions/dto/getPermissionProfileByKeywordQuery.dto';
import { PermissionsService } from '../permissions/permissions.service';
import { Profile } from '../profiles/entities/profile.entity';
import {
  AttendanceProcessor,
  SystemLeaveJobProcessState,
} from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { Team } from '../teams/entities/team.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { SignInUserDto } from '../users/dto/sign-in-user.dto';
import { User } from '../users/entities/user.entity';
import { USER_STATE } from '../users/enum/user-state.enum';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UsersController } from '../users/users.controller';
import { fileShareTongPlacePermissionProfilesProviders } from '../../group-providers/file-share-tong-place-permission-profiles.providers';
import { TongPlacePermissionProfile } from './entities/tong-place-permission-profile.entity';
import { TongPlacePermissionProfilesController } from './tong-place-permission-profiles.controller';
import { TongPlacePermissionProfilesModule } from './tong-place-permission-profiles.module';
import {
  CreateFileBodyDto,
  CreateFileDto,
  CreateFileShareDto,
} from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { UpdateProfileDto } from '../profiles/dto/update-profile.dto';
import {
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  EMERGENCY_CONTACT_RELATION_ENUM,
  ONE_TIME_ALCOHOL_DRINK_ENUM,
  WEEKLY_DRINKING_ENUM,
} from '../profiles/enum/profile.enum';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import { AttendancesService } from '../attendances/attendances.service';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import {
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { TeamsService } from '../teams/teams.service';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { Agreement } from '../agreements/entities/agreement.entity';
import { agreementsProviders } from '../../group-providers/agreements.providers';
import { FindAgreementDto } from '../agreements/dto/find-agreement.dto';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { Contractor } from '../contractors/entities/contractor.entity';
import { genNumberStringThreePad } from '../../utils/StringUtil';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { ContractorsService } from '../contractors/contractors.service';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { ProfilesService } from '../profiles/profiles.service';
import { AgreementsService } from '../agreements/agreements.service';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { FindTongPlaceByTongPlaceUUIDParamsDto } from '../tong-places/dto/find-tong-place.dto';
import App = app.App;

describe('TongPlacePermissionProfilesController', () => {
  let controller: TongPlacePermissionProfilesController;
  let tongPlacesController: TongPlacesController;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let initializationProcessor: InitializationProcessor;
  let userRemoveProcessor: UserRemoveProcessor;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let fcmProcessor: FCMProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
  let fcmQueue: Queue;
  let usersController: UsersController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let tongPlacesService: TongPlacesService;
  let partnerCompaniesService: PartnerCompaniesService;
  let contractorsService: ContractorsService;
  let permissionsService: PermissionsService;
  let attendancesService: AttendancesService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;
  let profilesService: ProfilesService;
  let agreementsService: AgreementsService;
  let filesService: FilesService;
  let fileShareTongPlacePermissionProfilesService: FileShareTongPlacePermissionProfilesService;

  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;
  let filesRepository: Repository<File>;
  let fileShareTongPlacePermissionProfilesRepository: Repository<FileShareTongPlacePermissionProfile>;
  let agreementsRepository: Repository<Agreement>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;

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
      controllers: [
        TongPlacesController,
        TongPlacePermissionProfilesController,
        UsersController,
        TongPlaceAttendancesController,
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...permissionsProviders,
        ...attendancesProviders,
        ...filesProviders,
        ...fileShareTongPlacePermissionProfilesProviders,
        ...agreementsProviders,
        ...tongPlaceAttendancesProviders,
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
          new Logger(TongPlacePermissionProfilesModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    controller = module.get<TongPlacePermissionProfilesController>(
      TongPlacePermissionProfilesController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    fcmApp = module.get<App>(FCM);
    paymentProcessor = module.get<PaymentProcessor>(PAYMENT_PROCESSOR);
    attendanceProcessor = module.get<AttendanceProcessor>(ATTENDANCE_PROCESSOR);
    tongPlaceStateProcessor = module.get<TongPlaceStateProcessor>(
      TONG_PLACE_STATE_PROCESSOR,
    );
    initializationProcessor = module.get<InitializationProcessor>(
      INITIALIZATION_PROCESSOR,
    );
    userRemoveProcessor = module.get<UserRemoveProcessor>(
      USER_REMOVE_PROCESSOR,
    );
    fcmProcessor = module.get<FCMProcessor>(FCM_PROCESSOR);
    initializationQueue = module.get(BULL_INITIALIZATION_QUEUE);
    userRemoveQueue = module.get(BULL_USER_REMOVE_QUEUE);
    paymentQueue = module.get<Queue>(BULL_QUEUE);
    attendanceQueue = module.get<Queue>(BULL_ATTENDANCE_QUEUE);
    tongPlaceStateQueue = module.get<Queue>(BULL_TONG_PLACE_STATE_QUEUE);
    fcmQueue = module.get<Queue>(BULL_FCM_QUEUE);
    usersController = module.get<UsersController>(UsersController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    contractorsService = module.get<ContractorsService>(ContractorsService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    attendancesService = module.get<AttendancesService>(AttendancesService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);
    profilesService = module.get<ProfilesService>(ProfilesService);
    agreementsService = module.get<AgreementsService>(AgreementsService);
    filesService = module.get<FilesService>(FilesService);
    fileShareTongPlacePermissionProfilesService =
      module.get<FileShareTongPlacePermissionProfilesService>(
        FileShareTongPlacePermissionProfilesService,
      );

    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);

    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);

    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);
    fileShareTongPlacePermissionProfilesRepository = module.get<
      Repository<FileShareTongPlacePermissionProfile>
    >(FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    agreementsRepository = module.get<Repository<Agreement>>(
      AGREEMENTS_REPOSITORY,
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
    await fcmApp.delete();
    await Promise.all([
      paymentQueue.close(),
      attendanceQueue.close(),
      tongPlaceStateQueue.close(),
      userRemoveQueue.close(),
      initializationQueue.close(),
      fcmQueue.close(),
    ]);
    await delay(300);
    await Promise.all([
      paymentProcessor.worker.close(),
      attendanceProcessor.worker.close(),
      tongPlaceStateProcessor.worker.close(),
      userRemoveProcessor.worker.close(),
      initializationProcessor.worker.close(),
      fcmProcessor.worker.close(),
    ]);
    await Promise.all([
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
    await agreementsRepository.delete({ uuid: Not(IsNull()) });
    await fileShareTongPlacePermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await filesRepository.delete({ uuid: Not(IsNull()) });
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    await tongPlacePermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });

    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${TongPlacePermissionProfilesController.name} searchWorkerTongPlacePermissionProfile spec`, () => {
    const dataSize = 10;
    const contractorUUIDList = Array.from({ length: 2 }, generateUUID);
    const partnerCompanyUUIDList = Array.from({ length: 5 }, generateUUID);
    let userList;
    let tongPlace;
    let jobTitleList;
    let tongPlacePermissionList;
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

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = addDays(new Date(), -10);
      body.constructionEndDate = addDays(new Date(), 10);
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateJobTitleDto({
            category: 0,
            position: `직책직종${v}`,
          });
          return jobTitlesService.createJobTitle(params);
        }),
      );

      tongPlacePermissionList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return permissionsService.tongPlacePermissionAndPermissionProfile(
            new CreateTongPlacePermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: USER_TYPE.COMMON_MEMBER,
              userUUID: userList[v].uuid,
              tongPlaceUUID: tongPlace.uuid,
              jobTitleUUID: jobTitleList[v].uuid,
            }),
            new CreateTongPlacePermissionProfileDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: userList[v].uuid,
              tongPlaceUUID: tongPlace.uuid,
              jobTitleUUID: jobTitleList[v].uuid,
              contractorUUID: contractorUUIDList[v % 2],
              partnerCompanyUUID: partnerCompanyUUIDList[v % 5],
            }),
          );
        }),
      );

      const signInParams = new SignInUserDto();
      signInParams.phone = '01011112220';
      signInParams.password = '123456';
      const signInUser = await usersController.signInUser(signInParams);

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
      await usersController.removeUser(
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success get tong place permission profile`, async () => {
      const query = new GetWorkerTongPlacePermissionProfileQueryDto();
      query.page = 1;
      query.count = 20;
      query.tongPlaceUUID = tongPlace.uuid;
      let result = await controller.searchWorkerTongPlacePermissionProfile(
        query,
      );
      expect(result.count).toEqual(dataSize);
      result.tongPlacePermissionProfile.forEach((item) => {
        expect(item.attendanceCount).toBeDefined();
      });

      query.keyword = '8';
      result = await controller.searchWorkerTongPlacePermissionProfile(query);
      expect(result.count).toEqual(1);

      query.keyword = null;
      query.contractorUUID = contractorUUIDList[0];
      result = await controller.searchWorkerTongPlacePermissionProfile(query);
      expect(result.count).toEqual(5);

      query.contractorUUID = null;
      query.partnerCompanyUUID = partnerCompanyUUIDList[3];
      result = await controller.searchWorkerTongPlacePermissionProfile(query);
      expect(result.count).toEqual(2);

      query.partnerCompanyUUID = null;
      query.jobTitleUUID = jobTitleList[4].uuid;
      result = await controller.searchWorkerTongPlacePermissionProfile(query);
      expect(result.count).toEqual(1);

      query.jobTitleUUID = null;
      query.userState = USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED;
      result = await controller.searchWorkerTongPlacePermissionProfile(query);
      expect(result.count).toEqual(dataSize - 1);

      await tongPlacePermissionProfilesRepository.update(
        { userUUID: userList[3].uuid },
        { underlyingDiseases: true },
      );
      query.userState = null;
      query.underlyingDiseases = true;
      result = await controller.searchWorkerTongPlacePermissionProfile(query);
      expect(result.count).toEqual(1);

      await tongPlacePermissionProfilesRepository.update(
        { userUUID: userList[4].uuid },
        { birthDay: addDays(addYears(new Date(), -65), -1) },
      );
      query.underlyingDiseases = null;
      query.elderly = true;
      result = await controller.searchWorkerTongPlacePermissionProfile(query);
      expect(result.count).toEqual(1);
    });
  });
  describe(`${TongPlacePermissionProfilesController.name} searchWorkerTongPlacePermissionProfileByAdmin spec`, () => {
    const dataSize = 10;
    let userList;
    let tongPlace;
    let jobTitleList;
    let tongPlacePermissionList;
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
      const signInParams = new SignInUserDto();
      signInParams.phone = '01011112220';
      signInParams.password = '123456';
      const signInUser = await usersController.signInUser(signInParams);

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
      const files = {
        placeImg: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
        businessRegisterNumberImg: [
          {
            fieldname: 'businessRegisterNumberImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Express.Multer.File,
      };
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = addDays(new Date(), -10);
      body.constructionEndDate = addDays(new Date(), 10);
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = `123-56-78${genNumberStringThreePad(
        0,
        1,
      )}`;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateJobTitleDto({
            category: 0,
            position: `직책직종${v}`,
          });
          return jobTitlesService.createJobTitle(params);
        }),
      );
    });
    it(`should return success get tong place permission profile`, async () => {
      const query = new GetWorkerTongPlacePermissionProfileQueryDto();
      query.page = 1;
      query.count = 20;
      query.tongPlaceUUID = tongPlace.uuid;
      const result =
        await controller.searchWorkerTongPlacePermissionProfileByAdmin(query);
      expect(result.count).toEqual(1);
      result.tongPlacePermissionProfile.forEach((item) => {
        expect(item.attendanceCount).toBeDefined();
      });
      expect(result.contractor).toBeDefined();
      expect(result.contractor).not.toBeNull();
      expect(result.contractor.owner).toBeDefined();
      expect(result.contractor.owner).not.toBeNull();
      expect(result.contractor.owner.profile).toBeDefined();
      expect(result.contractor.owner.profile).not.toBeNull();
      expect(result.tongPlace).toBeDefined();
      expect(result.tongPlace).not.toBeNull();
      expect(result.tongPlace.owner).toBeDefined();
      expect(result.tongPlace.owner).not.toBeNull();
      expect(result.tongPlace.owner.profile).toBeDefined();
      expect(result.tongPlace.owner.profile).not.toBeNull();
    });
  });
  describe(`${TongPlacePermissionProfilesController.name} searchWorkerTongPlacePermissionProfileWithFile spec`, () => {
    const dataSize = 10;
    let userList;
    let tongPlace;
    let jobTitleList;
    let team;
    let tongPlaceAttendanceList;
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `0101111222${v}`,
          );
        }),
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = addDays(new Date(), -10);
      body.constructionEndDate = addDays(new Date(), 10);
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = userList[0].user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );
      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateJobTitleDto({
            category: 0,
            position: `직책직종${v}`,
          });
          return jobTitlesService.createJobTitle(params);
        }),
      );
      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = userList[0].user.uuid;
      team = await teamsService.createTeam(teamParams);

      jest
        .spyOn(attendanceProcessor, 'processAttendanceQueue')
        .mockImplementation(() => {
          return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
        });

      tongPlaceAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto({
            attendanceTime: new Date(`2024-04-0${v + 1}`),
            affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
            affiliatedCompany: tongPlace.name,
            attendanceApproved: false,
            teamUUID: team.uuid,
            jobTitleUUID: jobTitleList[v].uuid,
            tongPlaceUUID: tongPlace.uuid,
          });
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = userList[v].accessToken;
          const decoded: any = verifyJWT(
            userList[v].accessToken,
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
          return tongPlaceAttendancesController.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it(`should return success get tong place permission profile`, async () => {
      const query = new GetWorkerTongPlacePermissionProfileWithFileQueryDto();
      query.tongPlaceUUID = tongPlace.uuid;
      query.firstAttendanceStartDate = new Date('2024-04-01');
      query.firstAttendanceEndDate = new Date('2024-04-20');
      let result =
        await controller.searchWorkerTongPlacePermissionProfileWithFile(query);
      expect(result.tongPlacePermissionProfile).toBeDefined();
      expect(result.count).toEqual(dataSize);

      query.firstAttendanceStartDate = new Date('2024-04-05');
      result = await controller.searchWorkerTongPlacePermissionProfileWithFile(
        query,
      );
      expect(result.tongPlacePermissionProfile).toBeDefined();
      expect(result.count).not.toEqual(dataSize);
    });
  });
  describe(`${TongPlacePermissionProfilesController.name} findOneTongPlacePermissionProfileWithFiles spec`, () => {
    const dataSize = 5;
    let user;
    let tongPlace;
    let jobTitle;
    let team;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
    let fileList;
    let fileShareTongPlacePermissionProfileList;
    let attendanceResult;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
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

      const permissionAndProfile =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            role: USER_TYPE.OWNER,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      tongPlacePermission = permissionAndProfile.tongPlacePermission;
      tongPlacePermissionProfile =
        permissionAndProfile.tongPlacePermissionProfile;

      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileDto({
            name: `파일${v}`,
            type: FILE_ENUM.OTHER_FILE,
            url: `file_url${v}`,
            thumbnail_url: `thumbnail_file_url${v}`,
            userUUID: user.uuid,
          });
          return filesService.createFile(params);
        }),
      );
      fileShareTongPlacePermissionProfileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileShareDto({
            ...fileList[v],
            userUUID: user.uuid,
            fileUUID: fileList[v].uuid,
            tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          });
          return fileShareTongPlacePermissionProfilesService.createFileShareTongPlacePermissionProfile(
            params,
          );
        }),
      );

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
      const attendanceResult = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
            attendanceParams,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
    });
    it(`should return success find tong place permission profile`, async () => {
      const params = new FindTongPlacePermissionProfileDto();
      params.userUUID = user.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      const result =
        await controller.findOneTongPlacePermissionProfileWithFiles(params);
      expect(result.tongPlaceAttendanceInfo).toBeDefined();
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'state')
          expect(result.tongPlacePermissionProfile[key]).toEqual(value);
        else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.tongPlacePermissionProfile[key]).toEqual(value);
      });
      expect(result.tongPlacePermissionProfile.userUUID).toEqual(user.uuid);
      expect(result.tongPlacePermissionProfile.tongPlaceUUID).toEqual(
        tongPlace.uuid,
      );
    });
    it(`throw NotFoundException find tong place permission profile`, async () => {
      const params = new FindTongPlacePermissionProfileDto();
      params.userUUID = generateUUID();
      params.tongPlaceUUID = tongPlace.uuid;
      let isError = null;
      try {
        await controller.findOneTongPlacePermissionProfileWithFiles(params);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(
        `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission profile.`,
      );
    });
    it(`should return success find tong place permission profile with uuid`, async () => {
      const params = new FindTongPlacePermissionProfileDto({
        tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
      });
      const result =
        await controller.findOneTongPlacePermissionProfileWithFiles(params);
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'state')
          expect(result.tongPlacePermissionProfile[key]).toEqual(value);
        else return;
      });
      Object.entries(user.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(result.tongPlacePermissionProfile[key]).toEqual(value);
      });
      expect(result.tongPlacePermissionProfile.userUUID).toEqual(user.uuid);
      expect(result.tongPlacePermissionProfile.user).toBeDefined();
      expect(result.tongPlacePermissionProfile.tongPlace).toBeDefined();
      expect(result.tongPlacePermissionProfile.team).toBeDefined();
      expect(result.tongPlacePermissionProfile.jobTitle).toBeDefined();
      expect(
        result.tongPlacePermissionProfile
          .fileShareTongPlacePermissionProfileList,
      ).toBeDefined();
    });
  });
  describe(`${TongPlacePermissionProfilesController.name} updateTongPlacePermissionProfile spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const permissionAndProfile =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            role: USER_TYPE.OWNER,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      tongPlacePermission = permissionAndProfile.tongPlacePermission;
      tongPlacePermissionProfile =
        permissionAndProfile.tongPlacePermissionProfile;

      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
    });
    it(`should return updated tong place permission profile`, async () => {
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

      const result = await controller.updateTongPlacePermissionProfile(
        new FindTongPlacePermissionProfileDto({
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
        }),
        params,
        files,
      );
      Object.entries(params).forEach(([key, value]) => {
        expect(result.tongPlacePermissionProfile[key]).toEqual(value);
      });
      expect(
        result.tongPlacePermissionProfile
          .fileShareTongPlacePermissionProfileList,
      ).toHaveLength(files.otherFiles.length);

      // 현장 프로필과 유저 기본 프로필 연동x
      const signInParams = new SignInUserDto();
      signInParams.phone = '01011112222';
      signInParams.password = '123456';
      const signInUser = await usersController.signInUser(signInParams);
      const defaultProfile = signInUser.user.profile;
      Object.entries(params).forEach(([key, value]) => {
        expect(defaultProfile[key]).not.toEqual(value);
      });
      expect(defaultProfile.fileList).toHaveLength(0);
    });
    it(`throw BadRequestException tong place other file length over 10`, async () => {
      const fileList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const params = new CreateFileDto({
            name: `file${v}`,
            type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
            url: 'file_url',
            thumbnail_url: 'thumbnail_url',
            userUUID: user.uuid,
          });
          return filesService.createFile(params);
        }),
      );
      const shareFileList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const shareFileParams = new CreateFileShareDto({
            ...fileList[v],
            tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
          });
          return fileShareTongPlacePermissionProfilesService.createFileShareTongPlacePermissionProfile(
            shareFileParams,
          );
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
        await controller.updateTongPlacePermissionProfile(
          new FindTongPlacePermissionProfileDto({
            tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          }),
          params,
          files,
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
      const fileList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const params = new CreateFileDto({
            name: `file${v}`,
            type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
            url: 'file_url',
            thumbnail_url: 'thumbnail_url',
            userUUID: user.uuid,
          });
          return filesService.createFile(params);
        }),
      );
      const shareFileList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          const shareFileParams = new CreateFileShareDto({
            ...fileList[v],
            tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
          });
          return fileShareTongPlacePermissionProfilesService.createFileShareTongPlacePermissionProfile(
            shareFileParams,
          );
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
      const result = await controller.updateTongPlacePermissionProfile(
        new FindTongPlacePermissionProfileDto({
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
        }),
        params,
        files,
      );
      expect(
        result.tongPlacePermissionProfile
          .fileShareTongPlacePermissionProfileList,
      ).toHaveLength(10);
      const allFile = await filesRepository.find();
      const allFileShareTongPlacePermissionProfile =
        await fileShareTongPlacePermissionProfilesRepository.find();
      expect(allFile).toHaveLength(10);
      expect(allFileShareTongPlacePermissionProfile).toHaveLength(10);
    });
  });
  describe(`${TongPlacePermissionProfilesController.name} getAgreementForm spec`, () => {
    it(`should return success return form data`, async () => {
      let query = FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION;
      const personalInformationResult = await controller.getAgreementForm(
        query,
      );

      query =
        FILE_ENUM.TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT_CONFIRMATION;
      const trainingResult = await controller.getAgreementForm(query);

      query = FILE_ENUM.SAFETY_MANAGEMENT_PLEDGE;
      const safetyManagementResult = await controller.getAgreementForm(query);

      query = FILE_ENUM.HEALTH_QUESTIONNAIRE;
      const healthResult = await controller.getAgreementForm(query);

      query = FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE;
      const notAgreementFormResult = await controller.getAgreementForm(query);

      expect(personalInformationResult).not.toEqual(trainingResult);
      expect(trainingResult).not.toEqual(safetyManagementResult);
      expect(safetyManagementResult).not.toEqual(healthResult);
      expect(healthResult).not.toEqual(personalInformationResult);

      expect(notAgreementFormResult).toEqual(
        `${query} has not agreement form.`,
      );
    });
  });
  describe(`${TongPlacePermissionProfilesController.name} uploadTongPlacePermissionProfileFile`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const permissionAndProfile =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            role: USER_TYPE.OWNER,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      tongPlacePermission = permissionAndProfile.tongPlacePermission;
      tongPlacePermissionProfile =
        permissionAndProfile.tongPlacePermissionProfile;

      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
    });
    it(`should return success upload tong place permission profile file`, async () => {
      const params = new FindTongPlacePermissionProfileDto({
        tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
      });
      const body = new CreateFileBodyDto({
        name: '파일',
        type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
        url: `file_url`,
        userUUID: user.uuid,
        agreementJson: JSON.stringify({
          title: 'string',
          locale: 'ko-KR',
          sectors: [
            {
              sector: 'string',
              title: 'string',
              agreementItems: [
                {
                  agreementType: 'select',
                  agreementResults: [
                    {
                      value: true,
                    },
                  ],
                },
              ],
            },
          ],
        }),
      });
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
      const result = await controller.uploadTongPlacePermissionProfileFile(
        params,
        body,
        files,
      );
      expect(result.tongPlacePermissionProfile).toBeInstanceOf(
        TongPlacePermissionProfile,
      );
      const permissionFileList =
        result.tongPlacePermissionProfile
          .fileShareTongPlacePermissionProfileList;
      expect(permissionFileList).toHaveLength(1);
      Object.entries(body).forEach(([key, value]) => {
        if (
          key.includes('url') ||
          key.includes('UUID') ||
          key === 'agreementJson'
        )
          return;
        expect(permissionFileList[0][key]).toEqual(value);
      });
      expect(permissionFileList[0].userUUID).toEqual(user.uuid);
      expect(permissionFileList[0].tongPlacePermissionProfileUUID).toEqual(
        tongPlacePermissionProfile.uuid,
      );
      const agreement = await agreementsRepository.find();
      expect(agreement).toHaveLength(1);
      expect(agreement[0].fileUUID).toEqual(permissionFileList[0].fileUUID);
      expect(agreement[0].userUUID).toEqual(permissionFileList[0].userUUID);
      expect(agreement[0].resourcePermissionProfileUUID).toEqual(
        permissionFileList[0].tongPlacePermissionProfileUUID,
      );
      expect(agreement[0].agreementJson).not.toBeNull();
    });
    it(`should return success upload tong place permission profile file exist file removed`, async () => {
      const params = new FindTongPlacePermissionProfileDto({
        tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
      });
      const body = new CreateFileBodyDto({
        name: '파일',
        type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
        url: `file_url`,
        userUUID: user.uuid,
        agreementJson: JSON.stringify({
          title: 'string',
          locale: 'ko-KR',
          sectors: [
            {
              sector: 'string',
              title: 'string',
              agreementItems: [
                {
                  agreementType: 'select',
                  agreementResults: [
                    {
                      value: true,
                    },
                  ],
                },
              ],
            },
          ],
        }),
      });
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
      await controller.uploadTongPlacePermissionProfileFile(
        params,
        body,
        files,
      );
      const result = await controller.uploadTongPlacePermissionProfileFile(
        params,
        body,
        files,
      );
      const fileCheck = await filesRepository.find();
      expect(fileCheck).toHaveLength(1);
    });
    it(`throw BadRequestException file type`, async () => {
      const params = new FindTongPlacePermissionProfileDto({
        tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
      });
      const body = new CreateFileBodyDto({
        name: '파일',
        type: FILE_ENUM.OTHER_FILE,
        url: `file_url`,
        userUUID: user.uuid,
        agreementJson: JSON.stringify({
          title: 'string',
          locale: 'ko-KR',
          sectors: [
            {
              sector: 'string',
              title: 'string',
              agreementItems: [
                {
                  agreementType: 'select',
                  agreementResults: [
                    {
                      value: true,
                    },
                  ],
                },
              ],
            },
          ],
        }),
      });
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

      let isError = null;
      try {
        await controller.uploadTongPlacePermissionProfileFile(
          params,
          body,
          files,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} file type.`,
      );
    });
    it(`throw BadRequestException agreementJson`, async () => {
      const params = new FindTongPlacePermissionProfileDto({
        tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
      });
      const body = new CreateFileBodyDto({
        name: '파일',
        type: FILE_ENUM.OTHER_FILE,
        url: `file_url`,
        userUUID: user.uuid,
      });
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

      let isError = null;
      try {
        await controller.uploadTongPlacePermissionProfileFile(
          params,
          body,
          files,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} agreementJson param is required.`,
      );
    });
  });
  describe(`${TongPlacePermissionProfilesController.name} findAgreement`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
    let file;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const permissionAndProfile =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            role: USER_TYPE.OWNER,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      tongPlacePermission = permissionAndProfile.tongPlacePermission;
      tongPlacePermissionProfile =
        permissionAndProfile.tongPlacePermissionProfile;

      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });

      // 현장 서류 등록
      const params = new FindTongPlacePermissionProfileDto({
        tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
      });
      const fileBody = new CreateFileBodyDto({
        name: '파일',
        type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
        url: `file_url`,
        userUUID: user.uuid,
        agreementJson: JSON.stringify({
          title: 'string',
          locale: 'ko-KR',
          sectors: [
            {
              sector: 'string',
              title: 'string',
              agreementItems: [
                {
                  agreementType: 'select',
                  agreementResults: [
                    {
                      value: true,
                    },
                  ],
                },
              ],
            },
          ],
        }),
      });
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
      const result = await controller.uploadTongPlacePermissionProfileFile(
        params,
        fileBody,
        files,
      );
      file =
        result.tongPlacePermissionProfile.fileShareTongPlacePermissionProfileList.filter(
          (item) => item.type === FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
        )[0];
    });
    it(`should return success find agreement`, async () => {
      const params = new FindAgreementDto({
        fileUUID: file.fileUUID,
      });
      const result = await controller.findAgreement(params);
      expect(result.fileUUID).toEqual(params.fileUUID);
    });
  });
  describe(`${TongPlacePermissionProfilesController.name} synchronizationAllProfile spec`, () => {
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
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      partnerCompanyAttendanceUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01012345678',
      );
      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = body;
      contractorParams.ownerUUID = user.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const params = new CreateContractorPermissionDto();
      params.userUUID = user.user.uuid;
      params.contractorUUID = contractor.uuid;
      params.state = PERMISSION_STATE.REQUESTED;
      params.role = USER_TYPE.COMMON_MEMBER;
      const result =
        await permissionsService.contractorPermissionAndPermissionProfile(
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
      partnerCompanyParams.ownerUUID = user.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

      const createPartnerCompanyPermissionDto =
        new CreatePartnerCompanyPermissionDto();
      createPartnerCompanyPermissionDto.userUUID = user.user.uuid;
      createPartnerCompanyPermissionDto.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionDto.state = PERMISSION_STATE.REQUESTED;
      createPartnerCompanyPermissionDto.role = USER_TYPE.COMMON_MEMBER;
      const partnerCompanyPermissionAndPermissionProfileResult =
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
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
        partnerCompanyAttendanceUser.user.uuid;
      createPartnerCompanyPermissionAttendanceUserDto.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyPermissionAttendanceUserDto.state =
        PERMISSION_STATE.REQUESTED;
      createPartnerCompanyPermissionAttendanceUserDto.role =
        USER_TYPE.COMMON_MEMBER;
      await permissionsService.partnerCompanyPermissionAndPermissionProfile(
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
      tongPlaceParams.ownerUUID = user.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const tongPlacePermissionDto = new CreateTongPlacePermissionDto();
      tongPlacePermissionDto.userUUID = user.user.uuid;
      tongPlacePermissionDto.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermissionDto.state = PERMISSION_STATE.REQUESTED;
      tongPlacePermissionDto.role = USER_TYPE.COMMON_MEMBER;
      const tongPlacePermissionAndPermissionProfileResult =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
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
        partnerCompanyAttendanceUser.user.uuid;
      partnerCompanyAttendanceUserTongPlacePermissionDto.tongPlaceUUID =
        tongPlace.uuid;
      partnerCompanyAttendanceUserTongPlacePermissionDto.state =
        PERMISSION_STATE.REQUESTED;
      partnerCompanyAttendanceUserTongPlacePermissionDto.role =
        USER_TYPE.COMMON_MEMBER;
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        partnerCompanyAttendanceUserTongPlacePermissionDto,
        new CreateTongPlacePermissionProfileDto(
          partnerCompanyAttendanceUserTongPlacePermissionDto,
        ),
      );
      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.user.uuid;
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
      tongPlaceAttendanceParams.userUUID = user.user.uuid;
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
        partnerCompanyAttendanceUser.user.uuid;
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
      const paramsDto = new FindTongPlaceByTongPlaceUUIDParamsDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const userOriginalProfile = await profilesService.findProfile(
        user.user.uuid,
        false,
      );
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      const result = await controller.synchronizationAllProfile(
        headers,
        paramsDto,
        mockContext.switchToHttp().getRequest() as Express.Request,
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
      const modifiedSyncResult = await controller.synchronizationAllProfile(
        headers,
        paramsDto,
        mockContext.switchToHttp().getRequest() as Express.Request,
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
  });
});
