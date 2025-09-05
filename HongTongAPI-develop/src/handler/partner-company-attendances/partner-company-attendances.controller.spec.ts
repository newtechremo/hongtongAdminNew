import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompanyAttendancesController } from './partner-company-attendances.controller';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { PartnerCompanyAttendance } from './entities/partner-company-attendance.entity';
import {
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  EMERGENCY_SIREN_SETTINGS_REPOSITORY,
  FCM,
  FILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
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
  BadRequestException,
  ExecutionContext,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompanyAttendancesModule } from './partner-company-attendances.module';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TeamsService } from '../teams/teams.service';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import {
  createTestUser,
  createTestUserResult,
  delay,
  isErrorNull,
} from '../../utils/TestUtil';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import { GetAttendanceDefaultQueryDto } from '../attendances/dto/getAttendanceByKeywordQuery.dto';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../attendances/enum/attendance-search-user-type.enum';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { ContractorsService } from '../contractors/contractors.service';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { UpdatePartnerCompanyAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { AddContractorToTongPlaceDto } from '../tong-places/dto/add-contractor-to-tong-place.dto';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import {
  AttendanceProcessor,
  SystemLeaveJobProcessState,
} from '../scehdule-queue/attendance.processor';
import { Queue } from 'bullmq';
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
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import { SignInUserDto } from '../users/dto/sign-in-user.dto';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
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
import { documentsProviders } from '../../group-providers/documents.providers';
import { PermissionsService } from '../permissions/permissions.service';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import { UpdatePartnerCompanyRoleDto } from '../permissions/dto/update-permission-role.dto';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import * as moment from 'moment-timezone';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { app } from 'firebase-admin';
import { TongPlaceAttendanceCountsService } from '../tong-place-attendance-counts/tong-place-attendance-counts.service';
import { PartnerCompanyAttendanceCountsService } from '../partner-company-attendance-counts/partner-company-attendance-counts.service';
import {
  CreatePartnerCompanyAttendanceCountDto,
  CreateTongPlaceAttendanceCountDto,
} from '../attendance-counts/dto/create-attendance-counts.dto';
import { FcmService } from '../emergency-sirens/fcm.service';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from '../emergency-sirens/dto/fcm-module-base.dto';
import { OccasionalRiskAssessmentDocumentDocument } from '../documents/schemas/occasional-risk-assessment-document.schema';
import { SendOccasionalRiskAssessmentDto } from '../documents/dto/send-risk-assessment.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { FcmMessageTypeEnum } from '../emergency-sirens/enum/fcm-message.enum';
import { CreateFCMMessageTypeDto } from '../emergency-sirens/dto/create-fcm-notification.dto';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { EmergencySirenSettingsEntity } from '../emergency-sirens/entities/emergency-siren-setting.entity';
import { File } from '../files/entities/file.entity';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('PartnerCompanyAttendancesController', () => {
  let controller: PartnerCompanyAttendancesController;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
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
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let permissionsService: PermissionsService;
  let tongPlaceAttendanceCountsService: TongPlaceAttendanceCountsService;
  let partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService;
  let fcmService: FcmService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceCountsRepository: Repository<PartnerCompanyAttendanceCount>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let teamsRepository: Repository<Team>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;

  let emergencySirenSettingsRepository: Repository<EmergencySirenSettingsEntity>;
  let filesRepository: Repository<File>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        PartnerCompanyAttendancesController,
        UsersController,
        TongPlaceAttendancesController,
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...contractorAttendancesProviders,
        ...partnerCompanyAttendancesProviders,
        ...tongPlaceAttendancesProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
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
          new Logger(PartnerCompanyAttendancesModule.name),
        ),
        ScheduleQueueModule.register(),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    controller = module.get<PartnerCompanyAttendancesController>(
      PartnerCompanyAttendancesController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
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
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    tongPlaceAttendanceCountsService =
      module.get<TongPlaceAttendanceCountsService>(
        TongPlaceAttendanceCountsService,
      );
    partnerCompanyAttendanceCountsService =
      module.get<PartnerCompanyAttendanceCountsService>(
        PartnerCompanyAttendanceCountsService,
      );
    fcmService = module.get<FcmService>(FcmService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    tongPlaceAttendanceCountsRepository = module.get<
      Repository<TongPlaceAttendanceCount>
    >(TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    contractorAttendanceCountsRepository = module.get<
      Repository<ContractorAttendanceCount>
    >(CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY);
    contractorAttendanceInfosRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyAttendancesRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    partnerCompanyAttendanceCountsRepository = module.get<
      Repository<PartnerCompanyAttendanceCount>
    >(PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY);
    partnerCompanyAttendanceInfosRepository = module.get<
      Repository<PartnerCompanyAttendanceInfo>
    >(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY);
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);

    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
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
    emergencySirenSettingsRepository = module.get<
      Repository<EmergencySirenSettingsEntity>
    >(EMERGENCY_SIREN_SETTINGS_REPOSITORY);

    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);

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
    await filesRepository.delete({
      uuid: Not(IsNull()),
    });
    // attendance count
    await tongPlaceAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceCountsRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });

    // attendance, attendance info
    await contractorAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceInfosRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permission profile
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

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    // emergency sirens setting
    await emergencySirenSettingsRepository.delete({
      tongPlaceUUID: Not(IsNull()),
    });
    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${PartnerCompanyAttendancesController.name} searchPartnerCompanyAttendance spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let user2: createTestUserResult;
    let user3: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let teamList: Team[];
    beforeEach(async () => {
      // COMMON_MEMBER
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      // OWNER
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01033334444',
      );
      // MANAGER
      user3 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01055558888',
      );

      const userList = [user.user, user2.user, user3.user];
      const messageTypeDto = new CreateFCMMessageTypeDto();
      const androidDeviceToken = userList
        .filter((user) => user.deviceToken)
        .map((user) => user.deviceToken);
      const appleDeviceToken = userList
        .filter((user) => user.appleDeviceToken)
        .map((user) => user.appleDeviceToken);
      const webDeviceToken = userList
        .filter((user) => user.webDeviceToken)
        .map((user) => user.webDeviceToken);
      messageTypeDto.tokens = [].concat(
        androidDeviceToken,
        appleDeviceToken,
        webDeviceToken,
      );
      const messageParam =
        new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
      const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
        resourceType: 'OccasionalRiskAssessmentDocument',
        data: { _id: '507f1f77bcf86cd799439011' } as any,
      });
      messageParam.notification = {
        title: `[위험성 평가] 확인`,
        body: `위험성 평가 확인이 필요합니다.`,
      };
      messageParam.webpush = {
        notification: {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
        data: dataPayloadDto,
      };
      messageParam.apns = {
        headers: {
          'apns-expiration': '0',
          'apns-priority': '10',
        },
        payload: {
          aps: {
            contentAvailable: true,
            alert: {
              title: `[위험성 평가] 확인`,
              body: `위험성 평가 확인이 필요합니다.`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      const messages = (await fcmService.generateFCMMessage(
        messageParam,
        messageTypeDto,
        FcmMessageTypeEnum.MULTICAST,
      )) as FCMMulticastMessage<OccasionalRiskAssessmentDocumentDocument>;
      jest
        .spyOn(fcmService, 'generateFCMMulticastMessageList')
        .mockImplementation(() => {
          return Promise.resolve({
            messages: [messages],
            isALLCreate: true,
          });
        });
      jest
        .spyOn(fcmService, 'sendMulticastMessageList')
        .mockImplementation(() => {
          return Promise.resolve({
            fulfilledBatchResponses: [],
            isRejectedData: [],
            failureBatchResponses: [],
            failureResponses: [],
            isRetryAttempt: false,
          });
        });

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)리모';
      partnerCompanyBody.businessRegisterNumber = '123-56-78944';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = user.user.uuid;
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
      params.ownerUUID = user.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      teamList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const teamBody = new CreateTeamBodyDto();
          teamBody.name = `안전팀${v}`;
          const teamParams = new CreateTeamDto();
          teamParams.body = teamBody;
          teamParams.ownerUUID = user.user.uuid;
          return teamsService.createTeam(teamParams);
        }),
      );

      let partnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: user2.user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
      await permissionsService.partnerCompanyPermissionAndPermissionProfile(
        partnerCompanyPermissionParams,
        new CreatePartnerCompanyPermissionProfileDto(
          partnerCompanyPermissionParams,
        ),
      );
      partnerCompanyPermissionParams = new CreatePartnerCompanyPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.MANAGER,
        userUUID: user3.user.uuid,
        partnerCompanyUUID: partnerCompany.uuid,
      });
      await permissionsService.partnerCompanyPermissionAndPermissionProfile(
        partnerCompanyPermissionParams,
        new CreatePartnerCompanyPermissionProfileDto(
          partnerCompanyPermissionParams,
        ),
      );

      let tongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: user2.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        tongPlacePermissionParams,
        new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
      );
      tongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.MANAGER,
        userUUID: user3.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        tongPlacePermissionParams,
        new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
      );

      jest
        .spyOn(attendanceProcessor, 'processAttendanceQueue')
        .mockImplementation(() => {
          return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
        });
      await Promise.all(
        Array.from({ length: 1 }, () => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
          body.affiliatedCompany = partnerCompany.name;
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
          body.teamUUID = teamList[1].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = user.accessToken;
          const decoded: any = verifyJWT(
            user.accessToken,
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
      await Promise.all(
        Array.from({ length: 1 }, () => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
          body.affiliatedCompany = partnerCompany.name;
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
          body.teamUUID = teamList[1].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = user2.accessToken;
          const decoded: any = verifyJWT(
            user2.accessToken,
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
      await Promise.all(
        Array.from({ length: 1 }, () => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
          body.affiliatedCompany = partnerCompany.name;
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
          body.teamUUID = teamList[1].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = user3.accessToken;
          const decoded: any = verifyJWT(
            user3.accessToken,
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
    it(`should return success search partner company attendance COMMON_MEMBER`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.targetDay = new Date('2024-02-21');
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER;
      query.partnerCompanyUUID = partnerCompany.uuid;
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.searchPartnerCompanyAttendance(
        params,
        query,
      );
      expect(result.count).toEqual(1);
      result.partnerCompanyAttendance.forEach((item: any) => {
        expect(item.userUUID).toBeDefined();
        expect(item.team).toBeDefined();
        expect(item.jobTitle).toBeDefined();
        expect(item.profile).toBeDefined();
        expect(item.userUUID).toEqual(user.user.uuid);
      });
    });
    it(`should return success search partner company attendance ADMINISTRATOR`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.count = 100;
      query.page = 1;
      query.targetDay = new Date('2024-02-21');
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
      query.partnerCompanyUUID = partnerCompany.uuid;
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.searchPartnerCompanyAttendance(
        params,
        query,
      );
      expect(result.count).toEqual(2);
      result.partnerCompanyAttendance.forEach((item: any) => {
        expect(item.role).not.toEqual(USER_TYPE.COMMON_MEMBER);
        expect(item.userUUID).toBeDefined();
        expect(item.team).toBeDefined();
        expect(item.jobTitle).toBeDefined();
        expect(item.profile).toBeDefined();
      });
    });
    it(`should return success search partner company attendance with team filter`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.count = 100;
      query.page = 1;
      query.targetDay = new Date('2024-02-21');
      query.teamUUID = [teamList[1].uuid];
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
      query.partnerCompanyUUID = partnerCompany.uuid;
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.searchPartnerCompanyAttendance(
        params,
        query,
      );
      expect(result.count).toEqual(2);
      result.partnerCompanyAttendance.forEach((item: any) => {
        expect(item.role).not.toEqual(USER_TYPE.COMMON_MEMBER);
        expect(item.userUUID).toBeDefined();
        expect(item.team).toBeDefined();
        expect(item.jobTitle).toBeDefined();
        expect(item.profile).toBeDefined();
      });
    });
    it(`should return count 0 when not found attendance`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.count = 100;
      query.page = 1;
      query.targetDay = new Date('2025-02-21');
      query.teamUUID = [teamList[1].uuid];
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
      query.partnerCompanyUUID = partnerCompany.uuid;
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.searchPartnerCompanyAttendance(
        params,
        query,
      );
      expect(result.partnerCompanyAttendance).toHaveLength(0);
      expect(result.count).toEqual(0);
    });
    it(`should return BadRequestException`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.count = 100;
      query.page = 1;
      query.targetDay = new Date('2025-02-21');
      query.teamUUID = [teamList[1].uuid];
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;

      let isError = null;
      try {
        await controller.searchPartnerCompanyAttendance(params, query);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} partnerCompanyUUID is needed.`,
      );
    });
  });
  describe(`${PartnerCompanyAttendancesController.name} approvePartnerCompanyAttendance purpose FIRST_ATTENDANCE`, () => {
    describe(`no contractor`, () => {
      const dataSize = 5;
      let signInUser: createTestUserResult;
      let signInUser2: createTestUserResult;
      let provider: createTestUserResult;
      let partnerCompany: PartnerCompany;
      let partnerCompany2: PartnerCompany;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let teamList: Team[];
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
        );
        signInUser2 = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01022224444',
        );
        provider = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01099887777',
        );

        const userList = [signInUser.user, signInUser2.user, provider.user];
        const messageTypeDto = new CreateFCMMessageTypeDto();
        const androidDeviceToken = userList
          .filter((user) => user.deviceToken)
          .map((user) => user.deviceToken);
        const appleDeviceToken = userList
          .filter((user) => user.appleDeviceToken)
          .map((user) => user.appleDeviceToken);
        const webDeviceToken = userList
          .filter((user) => user.webDeviceToken)
          .map((user) => user.webDeviceToken);
        messageTypeDto.tokens = [].concat(
          androidDeviceToken,
          appleDeviceToken,
          webDeviceToken,
        );
        const messageParam =
          new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: { _id: '507f1f77bcf86cd799439011' } as any,
        });
        messageParam.notification = {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
        };
        messageParam.webpush = {
          notification: {
            title: `[위험성 평가] 확인`,
            body: `위험성 평가 확인이 필요합니다.`,
            lang: 'ko-KR',
            timestamp: Date.now(),
            vibrate: [200],
          },
          data: dataPayloadDto,
        };
        messageParam.apns = {
          headers: {
            'apns-expiration': '0',
            'apns-priority': '10',
          },
          payload: {
            aps: {
              contentAvailable: true,
              alert: {
                title: `[위험성 평가] 확인`,
                body: `위험성 평가 확인이 필요합니다.`,
              },
              category: 'NEW_MESSAGE_CATEGORY',
              data: dataPayloadDto,
            },
          },
        };
        messageParam.android = {
          priority: AndroidMessagePriorityEnum.high,
          notification: {
            title: `[위험성 평가] 확인`,
            body: `위험성 평가 확인이 필요합니다.`,
            priority: FCMNotificationPriorityEnum.max,
          },
          data: dataPayloadDto,
        };
        const messages = (await fcmService.generateFCMMessage(
          messageParam,
          messageTypeDto,
          FcmMessageTypeEnum.MULTICAST,
        )) as FCMMulticastMessage<OccasionalRiskAssessmentDocumentDocument>;
        jest
          .spyOn(fcmService, 'generateFCMMulticastMessageList')
          .mockImplementation(() => {
            return Promise.resolve({
              messages: [messages],
              isALLCreate: true,
            });
          });
        jest
          .spyOn(fcmService, 'sendMulticastMessageList')
          .mockImplementation(() => {
            return Promise.resolve({
              fulfilledBatchResponses: [],
              isRejectedData: [],
              failureBatchResponses: [],
              failureResponses: [],
              isRetryAttempt: false,
            });
          });

        const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody.name = '(주)모리';
        partnerCompanyBody.businessRegisterNumber = '1235678999';
        const partnerCompanyParams = new CreatePartnerCompanyDto();
        partnerCompanyParams.body = partnerCompanyBody;
        partnerCompanyParams.ownerUUID = signInUser.user.uuid;
        partnerCompany = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams,
        );
        const partnerCompanyBody2 = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody2.name = '(주)모리리';
        partnerCompanyBody2.businessRegisterNumber = '1235678990';
        const partnerCompanyParams2 = new CreatePartnerCompanyDto();
        partnerCompanyParams2.body = partnerCompanyBody2;
        partnerCompanyParams2.ownerUUID = signInUser2.user.uuid;
        partnerCompany2 = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams2,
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
        params.ownerUUID = signInUser.user.uuid;
        tongPlace = await tongPlacesService.createTongPlace(params);
        await tongPlacesRepository.update(
          { uuid: tongPlace.uuid },
          {
            allowState: PERMISSION_STATE.ALLOWED,
            state: TongPlaceStateEnum.IN_OPERATION,
            initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
          },
        );

        const jobTitleParams = new CreateJobTitleDto();
        jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
        jobTitleParams.position = '과장';
        jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

        teamList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const teamBody = new CreateTeamBodyDto();
            teamBody.name = `안전팀${v}`;
            const teamParams = new CreateTeamDto();
            teamParams.body = teamBody;
            teamParams.ownerUUID = signInUser.user.uuid;
            return teamsService.createTeam(teamParams);
          }),
        );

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
        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser2.accessToken;
        const decoded2: any = verifyJWT(
          signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        decoded2.permission = {
          PartnerCompany: { [partnerCompany2.uuid]: [USER_TYPE.OWNER] },
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: headers2,
                decodedToken: decodedToken2,
              };
            },
          }),
        });
        const partnerCompanyPermissionParams =
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.OWNER,
            userUUID: signInUser2.user.uuid,
            partnerCompanyUUID: partnerCompany2.uuid,
          });
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          partnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            partnerCompanyPermissionParams,
          ),
        );
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser2.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );

        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = teamList[3].uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        jest
          .spyOn(attendanceProcessor, 'processAttendanceQueue')
          .mockImplementation(() => {
            return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
          });
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
        attendanceBody.affiliatedCompany = partnerCompany2.name;
        attendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext2.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success approve attendance`, async () => {
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = provider.accessToken;
        const decoded: any = verifyJWT(
          provider.accessToken,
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
        const param = ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-02-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        const result = await controller.approvePartnerCompanyAttendance(
          param,
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );

        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(tongPlaceAC[0].counting).toEqual(2);
        expect(tongPlaceAC[0].firstAttendanceAdministratorCounting).toEqual(1);
        expect(tongPlaceAC[0].firstAttendanceCommonMemberCounting).toEqual(1);
        expect(tongPlaceAC[0].administratorCounting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        const [
          partnerCompanyAttendances,
          partnerCompanyAttendanceInfos,
          partnerCompanyAC,
          partnerCompanyPermissions,
          partnerCompanyPermissionProfiles,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          partnerCompanyAttendanceCountsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
        ]);
        partnerCompanyAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        partnerCompanyAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        partnerCompanyAC.forEach((item) => {
          if (item.partnerCompany === partnerCompany.uuid) {
            expect(item.counting).toEqual(1);
            expect(item.firstAttendanceCommonMemberCounting).toEqual(1);
            expect(item.commonMemberCounting).toEqual(1);
            expect(item.administratorCounting).toEqual(0);
          } else if (item.partnerCompany === partnerCompany2.uuid) {
            expect(item.counting).toEqual(1);
            expect(item.firstAttendanceAdministratorCounting).toEqual(1);
            expect(item.commonMemberCounting).toEqual(0);
            expect(item.administratorCounting).toEqual(1);
          }
        });
        partnerCompanyPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        partnerCompanyPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
      it(`if partner company attendance already approved`, async () => {
        await partnerCompanyAttendancesRepository.update(
          {
            partnerCompany: partnerCompany.uuid,
            user: signInUser.user.uuid,
          },
          { attendanceApproved: true },
        );

        const headers = new AuthorizationHeaderDTO();
        headers.authorization = provider.accessToken;
        const decoded: any = verifyJWT(
          provider.accessToken,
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
        const param = ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-02-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        const result = await controller.approvePartnerCompanyAttendance(
          param,
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );
      });
      it(`should return success approve attendance list`, async () => {
        const userList = await Promise.all(
          Array.from({ length: 10 }, (_, v) => {
            return createTestUser(
              usersController,
              multerService,
              redisService,
              true,
              `010111122${v.toString().padStart(2, '0')}`,
            );
          }),
        );
        await Promise.all(
          Array.from({ length: 10 }, (_, v) => {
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

            const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
            attendanceBody.attendanceTime = new Date(
              `2024-02-21T01:17:44.031Z`,
            );
            attendanceBody.affiliatedCompanyType =
              ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
            attendanceBody.affiliatedCompany = partnerCompany.name;
            attendanceBody.attendanceApproved = false;
            attendanceBody.teamUUID = teamList[3].uuid;
            attendanceBody.jobTitleUUID = jobTitle.uuid;
            attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
            attendanceBody.tongPlaceUUID = tongPlace.uuid;
            jest
              .spyOn(attendanceProcessor, 'processAttendanceQueue')
              .mockImplementation(() => {
                return Promise.resolve({
                  state: SystemLeaveJobProcessState.LEAVE,
                });
              });
            return tongPlaceAttendancesController.createTongPlaceAttendance(
              attendanceBody,
              mockContext.switchToHttp().getRequest() as any,
            );
          }),
        );

        const headers = new AuthorizationHeaderDTO();
        headers.authorization = provider.accessToken;
        const decoded: any = verifyJWT(
          provider.accessToken,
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
        const param = ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-02-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        await controller.approvePartnerCompanyAttendance(
          param,
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(tongPlaceAC[0].counting).toEqual(2 + 10);
        expect(tongPlaceAC[0].firstAttendanceAdministratorCounting).toEqual(1);
        expect(tongPlaceAC[0].firstAttendanceCommonMemberCounting).toEqual(
          1 + 10,
        );
        expect(tongPlaceAC[0].administratorCounting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1 + 10);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });

        const [
          partnerCompanyAttendances,
          partnerCompanyAttendanceInfos,
          partnerCompanyAC,
          partnerCompanyPermissions,
          partnerCompanyPermissionProfiles,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          partnerCompanyAttendanceCountsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
        ]);
        partnerCompanyAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        partnerCompanyAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        partnerCompanyAC.forEach((item) => {
          if (item.partnerCompany === partnerCompany.uuid) {
            expect(item.counting).toEqual(1 + 10);
            expect(item.firstAttendanceCommonMemberCounting).toEqual(1 + 10);
            expect(item.commonMemberCounting).toEqual(1 + 10);
            expect(item.administratorCounting).toEqual(0);
          } else if (item.partnerCompany === partnerCompany2.uuid) {
            expect(item.counting).toEqual(1);
            expect(item.firstAttendanceAdministratorCounting).toEqual(1);
            expect(item.commonMemberCounting).toEqual(0);
            expect(item.administratorCounting).toEqual(1);
          }
        });
        partnerCompanyPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        partnerCompanyPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
    });
    describe(`exist contractor`, () => {
      const dataSize = 5;
      let signInUser: createTestUserResult;
      let signInUser2: createTestUserResult;
      let provider: createTestUserResult;
      let contractor: Contractor;
      let partnerCompany: PartnerCompany;
      let partnerCompany2: PartnerCompany;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let teamList: Team[];
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
        );
        signInUser2 = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01022224444',
        );
        provider = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01099887777',
        );

        const userList = [signInUser.user, signInUser2.user, provider.user];
        const messageTypeDto = new CreateFCMMessageTypeDto();
        const androidDeviceToken = userList
          .filter((user) => user.deviceToken)
          .map((user) => user.deviceToken);
        const appleDeviceToken = userList
          .filter((user) => user.appleDeviceToken)
          .map((user) => user.appleDeviceToken);
        const webDeviceToken = userList
          .filter((user) => user.webDeviceToken)
          .map((user) => user.webDeviceToken);
        messageTypeDto.tokens = [].concat(
          androidDeviceToken,
          appleDeviceToken,
          webDeviceToken,
        );
        const messageParam =
          new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: { _id: '507f1f77bcf86cd799439011' } as any,
        });
        messageParam.notification = {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
        };
        messageParam.webpush = {
          notification: {
            title: `[위험성 평가] 확인`,
            body: `위험성 평가 확인이 필요합니다.`,
            lang: 'ko-KR',
            timestamp: Date.now(),
            vibrate: [200],
          },
          data: dataPayloadDto,
        };
        messageParam.apns = {
          headers: {
            'apns-expiration': '0',
            'apns-priority': '10',
          },
          payload: {
            aps: {
              contentAvailable: true,
              alert: {
                title: `[위험성 평가] 확인`,
                body: `위험성 평가 확인이 필요합니다.`,
              },
              category: 'NEW_MESSAGE_CATEGORY',
              data: dataPayloadDto,
            },
          },
        };
        messageParam.android = {
          priority: AndroidMessagePriorityEnum.high,
          notification: {
            title: `[위험성 평가] 확인`,
            body: `위험성 평가 확인이 필요합니다.`,
            priority: FCMNotificationPriorityEnum.max,
          },
          data: dataPayloadDto,
        };
        const messages = (await fcmService.generateFCMMessage(
          messageParam,
          messageTypeDto,
          FcmMessageTypeEnum.MULTICAST,
        )) as FCMMulticastMessage<OccasionalRiskAssessmentDocumentDocument>;
        jest
          .spyOn(fcmService, 'generateFCMMulticastMessageList')
          .mockImplementation(() => {
            return Promise.resolve({
              messages: [messages],
              isALLCreate: true,
            });
          });
        jest
          .spyOn(fcmService, 'sendMulticastMessageList')
          .mockImplementation(() => {
            return Promise.resolve({
              fulfilledBatchResponses: [],
              isRejectedData: [],
              failureBatchResponses: [],
              failureResponses: [],
              isRetryAttempt: false,
            });
          });

        const contractorBody = new CreateContractorBodyDto();
        contractorBody.name = '(주)리모';
        contractorBody.businessRegisterNumber = '123-56-78944';
        const contractorParams = new CreateContractorDto();
        contractorParams.body = contractorBody;
        contractorParams.ownerUUID = signInUser.user.uuid;
        contractor = await contractorsService.createContractor(
          contractorParams,
        );

        const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody.name = '(주)모리';
        partnerCompanyBody.businessRegisterNumber = '1235678999';
        const partnerCompanyParams = new CreatePartnerCompanyDto();
        partnerCompanyParams.body = partnerCompanyBody;
        partnerCompanyParams.ownerUUID = signInUser.user.uuid;
        partnerCompany = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams,
        );
        const partnerCompanyBody2 = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody2.name = '(주)모리리';
        partnerCompanyBody2.businessRegisterNumber = '1235678990';
        const partnerCompanyParams2 = new CreatePartnerCompanyDto();
        partnerCompanyParams2.body = partnerCompanyBody2;
        partnerCompanyParams2.ownerUUID = signInUser2.user.uuid;
        partnerCompany2 = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams2,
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
        params.ownerUUID = signInUser.user.uuid;
        tongPlace = await tongPlacesService.createTongPlace(params);

        const addParams = new AddContractorToTongPlaceDto();
        addParams.contractor = contractor;
        addParams.tongPlace = tongPlace;
        await tongPlacesService.addContractorToTongPlace(addParams);

        await tongPlacesRepository.update(
          { uuid: tongPlace.uuid },
          {
            allowState: PERMISSION_STATE.ALLOWED,
            state: TongPlaceStateEnum.IN_OPERATION,
            initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
          },
        );

        const jobTitleParams = new CreateJobTitleDto();
        jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
        jobTitleParams.position = '과장';
        jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

        teamList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const teamBody = new CreateTeamBodyDto();
            teamBody.name = `안전팀${v}`;
            const teamParams = new CreateTeamDto();
            teamParams.body = teamBody;
            teamParams.ownerUUID = signInUser.user.uuid;
            return teamsService.createTeam(teamParams);
          }),
        );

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
        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser2.accessToken;
        const decoded2: any = verifyJWT(
          signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        decoded2.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
          PartnerCompany: { [partnerCompany2.uuid]: [USER_TYPE.OWNER] },
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: headers2,
                decodedToken: decodedToken2,
              };
            },
          }),
        });
        const contractorPermissionParams = new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser2.user.uuid,
          contractorUUID: contractor.uuid,
        });
        await permissionsService.contractorPermissionAndPermissionProfile(
          contractorPermissionParams,
          new CreateContractorPermissionProfileDto(contractorPermissionParams),
        );
        const partnerCompanyPermissionParams =
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.OWNER,
            userUUID: signInUser2.user.uuid,
            partnerCompanyUUID: partnerCompany2.uuid,
          });
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          partnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            partnerCompanyPermissionParams,
          ),
        );
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser2.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );

        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = teamList[3].uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        attendanceBody.contractorUUID = contractor.uuid;
        jest
          .spyOn(attendanceProcessor, 'processAttendanceQueue')
          .mockImplementation(() => {
            return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
          });
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
        attendanceBody.affiliatedCompany = partnerCompany2.name;
        attendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext2.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success approve attendance`, async () => {
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = provider.accessToken;
        const decoded: any = verifyJWT(
          provider.accessToken,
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
        const param = ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-02-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        const result = await controller.approvePartnerCompanyAttendance(
          param,
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );

        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(tongPlaceAC[0].counting).toEqual(2);
        expect(tongPlaceAC[0].firstAttendanceAdministratorCounting).toEqual(1);
        expect(tongPlaceAC[0].firstAttendanceCommonMemberCounting).toEqual(1);
        expect(tongPlaceAC[0].administratorCounting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        const [
          partnerCompanyAttendances,
          partnerCompanyAttendanceInfos,
          partnerCompanyAC,
          partnerCompanyPermissions,
          partnerCompanyPermissionProfiles,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          partnerCompanyAttendanceCountsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
        ]);
        partnerCompanyAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        partnerCompanyAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        partnerCompanyAC.forEach((item) => {
          if (item.partnerCompany === partnerCompany.uuid) {
            expect(item.counting).toEqual(1);
            expect(item.commonMemberCounting).toEqual(1);
            expect(item.administratorCounting).toEqual(0);
          } else if (item.partnerCompany === partnerCompany2.uuid) {
            expect(item.counting).toEqual(1);
            expect(item.commonMemberCounting).toEqual(0);
            expect(item.administratorCounting).toEqual(1);
          }
        });
        partnerCompanyPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        partnerCompanyPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        const [
          contractorAttendances,
          contractorAttendanceInfos,
          contractorAC,
          contractorPermissions,
          contractorPermissionProfiles,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
          contractorAttendanceCountsRepository.find(),
          contractorPermissionsRepository.find(),
          contractorPermissionProfilesRepository.find(),
        ]);
        contractorAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        contractorAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(contractorAC[0].counting).toEqual(2);
        expect(contractorAC[0].firstAttendanceAdministratorCounting).toEqual(1);
        expect(contractorAC[0].firstAttendanceCommonMemberCounting).toEqual(1);
        expect(contractorAC[0].administratorCounting).toEqual(1);
        expect(contractorAC[0].commonMemberCounting).toEqual(1);
        contractorPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        contractorPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
      it(`if contractor attendance already approved`, async () => {
        await contractorAttendancesRepository.update(
          {
            contractor: contractor.uuid,
          },
          { attendanceApproved: true },
        );

        const headers = new AuthorizationHeaderDTO();
        headers.authorization = provider.accessToken;
        const decoded: any = verifyJWT(
          provider.accessToken,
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
        const param = ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-02-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        const result = await controller.approvePartnerCompanyAttendance(
          param,
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );
      });
    });
    // viewer의 경우 처음에는 attendanceApproved: false로 생성되었는데, true로 생성되면서 승인할 필요가 없어졌으므로 해당 테스트 주석처리
    // describe(`VIEWER not count`, () => {
    //   const dataSize = 5;
    //   let signInUser;
    //   let signInUser2;
    //   let provider;
    //   let contractor;
    //   let partnerCompany;
    //   let partnerCompany2;
    //   let tongPlace;
    //   let jobTitle;
    //   let teamList;
    //   let tongPlaceAttendanceList;
    //   beforeEach(async () => {
    //     signInUser = await createTestUser(
    //       usersController,
    //       multerService,
    //       redisService,
    //       true,
    //     );
    //     signInUser2 = await createTestUser(
    //       usersController,
    //       multerService,
    //       redisService,
    //       true,
    //       '01022224444',
    //     );
    //     provider = await createTestUser(
    //       usersController,
    //       multerService,
    //       redisService,
    //       true,
    //       '01099887777',
    //     );

    //     const contractorBody = new CreateContractorBodyDto();
    //     contractorBody.name = '(주)리모';
    //     contractorBody.businessRegisterNumber = '123-56-78944';
    //     const contractorParams = new CreateContractorDto();
    //     contractorParams.body = contractorBody;
    //     contractorParams.ownerUUID = signInUser.user.uuid;
    //     contractor = await contractorsService.createContractor(
    //       contractorParams,
    //     );

    //     const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
    //     partnerCompanyBody.name = '(주)모리';
    //     partnerCompanyBody.businessRegisterNumber = '1235678999';
    //     const partnerCompanyParams = new CreatePartnerCompanyDto();
    //     partnerCompanyParams.body = partnerCompanyBody;
    //     partnerCompanyParams.ownerUUID = signInUser.user.uuid;
    //     partnerCompany = await partnerCompaniesService.createPartnerCompany(
    //       partnerCompanyParams,
    //     );
    //     const partnerCompanyBody2 = new CreatePartnerCompanyBodyDto();
    //     partnerCompanyBody2.name = '(주)모리리';
    //     partnerCompanyBody2.businessRegisterNumber = '1235678990';
    //     const partnerCompanyParams2 = new CreatePartnerCompanyDto();
    //     partnerCompanyParams2.body = partnerCompanyBody2;
    //     partnerCompanyParams2.ownerUUID = signInUser2.user.uuid;
    //     partnerCompany2 = await partnerCompaniesService.createPartnerCompany(
    //       partnerCompanyParams2,
    //     );

    //     const body = new CreateTongPlaceBodyDto();
    //     body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
    //     body.name = '강서23 마포 상암';
    //     body.placeImg = 'image.png';
    //     body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
    //     body.contractorName = '(주)리모';
    //     body.contractorBusinessRegisterNumber = '123-56-78944';
    //     body.constructionStartDate = new Date('2023-12-13');
    //     body.constructionEndDate = new Date('2024-10-01');
    //     body.address = '서울특별시 강남구';
    //     body.addressDetail = '테헤란로77길';
    //     body.tongPlaceNumber = '070-2481-7821';
    //     body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
    //     body.constructionAmount = 15;
    //     const params = new CreateTongPlaceDto();
    //     params.body = body;
    //     params.ownerUUID = signInUser.user.uuid;
    //     tongPlace = await tongPlacesService.createTongPlace(params);

    //     const addParams = new AddContractorToTongPlaceDto();
    //     addParams.contractor = contractor;
    //     addParams.tongPlace = tongPlace;
    //     await tongPlacesService.addContractorToTongPlace(addParams);
    //     await tongPlacesRepository.update(
    //       { uuid: tongPlace.uuid },
    //       {
    //         allowState: PERMISSION_STATE.ALLOWED,
    //         state: TongPlaceStateEnum.IN_OPERATION,
    // initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
    //       },
    //     );

    //     const jobTitleParams = new CreateJobTitleDto();
    //     jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
    //     jobTitleParams.position = '과장';
    //     jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

    //     teamList = await Promise.all(
    //       Array.from({ length: dataSize }, (k, v) => {
    //         const teamBody = new CreateTeamBodyDto();
    //         teamBody.name = `안전팀${v}`;
    //         const teamParams = new CreateTeamDto();
    //         teamParams.body = teamBody;
    //         teamParams.ownerUUID = signInUser.user.uuid;
    //         return teamsService.createTeam(teamParams);
    //       }),
    //     );

    //     const headers = new AuthorizationHeaderDTO();
    //     headers.authorization = signInUser.accessToken;
    //     const decoded: any = verifyJWT(
    //       signInUser.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     decoded.permission = {
    //       Contractor: { [contractor.uuid]: [USER_TYPE.VIEWER] },
    //       PartnerCompany: { [partnerCompany.uuid]: [USER_TYPE.VIEWER] },
    //       TongPlace: { [tongPlace.uuid]: [USER_TYPE.VIEWER] },
    //     };
    //     const decodedToken: TAuthGuardDataTypes = {};
    //     decodedToken.user = decoded;
    //     const mockContext = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers,
    //             decodedToken,
    //           };
    //         },
    //       }),
    //     });
    //     const contractorPermissionParams = new CreateContractorPermissionDto({
    //       state: PERMISSION_STATE.ALLOWED,
    //       role: USER_TYPE.VIEWER,
    //       userUUID: signInUser.user.uuid,
    //       contractorUUID: contractor.uuid,
    //     });
    //     await permissionsService.contractorPermissionAndPermissionProfile(
    //       contractorPermissionParams,
    //     );
    //     const partnerCompanyPermissionParams =
    //       new CreatePartnerCompanyPermissionDto({
    //         state: PERMISSION_STATE.ALLOWED,
    //         role: USER_TYPE.VIEWER,
    //         userUUID: signInUser.user.uuid,
    //         partnerCompanyUUID: partnerCompany.uuid,
    //       });
    //     await permissionsService.partnerCompanyPermissionAndPermissionProfile(
    //       partnerCompanyPermissionParams,
    //     );
    //     const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
    //       state: PERMISSION_STATE.ALLOWED,
    //       role: USER_TYPE.VIEWER,
    //       userUUID: signInUser.user.uuid,
    //       tongPlaceUUID: tongPlace.uuid,
    //     });
    //     await permissionsService.tongPlacePermissionAndPermissionProfile(
    //       tongPlacePermissionParams,
    //     );
    //     const headers2 = new AuthorizationHeaderDTO();
    //     headers2.authorization = signInUser2.accessToken;
    //     const decoded2: any = verifyJWT(
    //       signInUser2.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     decoded2.permission = {
    //       Contractor: { [contractor.uuid]: [USER_TYPE.VIEWER] },
    //       PartnerCompany: { [partnerCompany2.uuid]: [USER_TYPE.VIEWER] },
    //       TongPlace: { [tongPlace.uuid]: [USER_TYPE.VIEWER] },
    //     };

    //     const decodedToken2: TAuthGuardDataTypes = {};
    //     decodedToken2.user = decoded2;
    //     const mockContext2 = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers: headers2,
    //             decodedToken: decodedToken2,
    //           };
    //         },
    //       }),
    //     });
    //     const contractorPermissionParams2 = new CreateContractorPermissionDto({
    //       state: PERMISSION_STATE.ALLOWED,
    //       role: USER_TYPE.VIEWER,
    //       userUUID: signInUser2.user.uuid,
    //       contractorUUID: contractor.uuid,
    //     });
    //     await permissionsService.contractorPermissionAndPermissionProfile(
    //       contractorPermissionParams2,
    //     );
    //     const partnerCompanyPermissionParams2 =
    //       new CreatePartnerCompanyPermissionDto({
    //         state: PERMISSION_STATE.ALLOWED,
    //         role: USER_TYPE.VIEWER,
    //         userUUID: signInUser2.user.uuid,
    //         partnerCompanyUUID: partnerCompany2.uuid,
    //       });
    //     await permissionsService.partnerCompanyPermissionAndPermissionProfile(
    //       partnerCompanyPermissionParams2,
    //     );
    //     const tongPlacePermissionParams2 = new CreateTongPlacePermissionDto({
    //       state: PERMISSION_STATE.ALLOWED,
    //       role: USER_TYPE.VIEWER,
    //       userUUID: signInUser2.user.uuid,
    //       tongPlaceUUID: tongPlace.uuid,
    //     });
    //     await permissionsService.tongPlacePermissionAndPermissionProfile(
    //       tongPlacePermissionParams2,
    //     );

    //     const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
    //     attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
    //     attendanceBody.affiliatedCompanyType =
    //       ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
    //     attendanceBody.affiliatedCompany = partnerCompany.name;
    //     attendanceBody.attendanceApproved = false;
    //     attendanceBody.teamUUID = teamList[3].uuid;
    //     attendanceBody.jobTitleUUID = jobTitle.uuid;
    //     attendanceBody.contractorUUID = contractor.uuid;
    //     attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
    //     attendanceBody.tongPlaceUUID = tongPlace.uuid;
    //     jest
    //       .spyOn(attendanceProcessor, 'processAttendanceQueue')
    //       .mockImplementation(() => {
    //         return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
    //       });
    //     await tongPlaceAttendancesController.createTongPlaceAttendance(
    //       attendanceBody,
    //       mockContext.switchToHttp().getRequest() as any,
    //     );
    //     attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
    //     attendanceBody.affiliatedCompany = partnerCompany2.name;
    //     attendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
    //     await tongPlaceAttendancesController.createTongPlaceAttendance(
    //       attendanceBody,
    //       mockContext2.switchToHttp().getRequest() as any,
    //     );
    //   });
    //   it(`should return success approve attendance`, async () => {
    //     const headers = new AuthorizationHeaderDTO();
    //     headers.authorization = provider.accessToken;
    //     const decoded: any = verifyJWT(
    //       provider.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     const decodedToken: TAuthGuardDataTypes = {};
    //     decodedToken.user = decoded;
    //     const mockContext = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers,
    //             decodedToken,
    //           };
    //         },
    //       }),
    //     });
    //     const param = ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE;
    //     const body = new UpdatePartnerCompanyAttendanceApproveDto();
    //     body.targetDay = new Date('2024-02-21');
    //     body.tongPlaceUUID = tongPlace.uuid;
    //     body.partnerCompanyUUID = partnerCompany.uuid;
    //     const result = await controller.approvePartnerCompanyAttendance(
    //       param,
    //       body,
    //       mockContext.switchToHttp().getRequest() as any,
    //     );
    //     body.partnerCompanyUUID = partnerCompany2.uuid;
    //     const result2 = await controller.approvePartnerCompanyAttendance(
    //       param,
    //       body,
    //       mockContext.switchToHttp().getRequest() as any,
    //     );
    //     expect(result.message).toBeDefined();
    //     expect(result.message).toEqual(
    //       `first attendance list approval completed`,
    //     );
    //     expect(result2.message).toBeDefined();
    //     expect(result2.message).toEqual(
    //       `first attendance list approval completed`,
    //     );

    //     const [
    //       tongPlaceAttendances,
    //       tongPlaceAttendanceInfos,
    //       tongPlaceAC,
    //       tongPlacePermissions,
    //       tongPlacePermissionProfiles,
    //     ] = await Promise.all([
    //       tongPlaceAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       tongPlaceAttendanceInfosRepository.find(),
    //       tongPlaceAttendanceCountsRepository.find(),
    //       tongPlacePermissionsRepository.find(),
    //       tongPlacePermissionProfilesRepository.find(),
    //     ]);
    //     tongPlaceAttendances.forEach((item) => {
    //       expect(item.attendanceApproved).toBeTruthy();
    //     });
    //     tongPlaceAttendanceInfos.forEach((item) => {
    //       expect(item.attendanceApproved).toBeTruthy();
    //     });
    //     expect(tongPlaceAC[0].counting).toEqual(0);
    //     tongPlacePermissions.forEach((item) => {
    //       expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
    //     });
    //     tongPlacePermissionProfiles.forEach((item) => {
    //       expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
    //     });
    //     const [
    //       contractorAttendances,
    //       contractorAttendanceInfos,
    //       contractorAC,
    //       contractorPermissions,
    //       contractorPermissionProfiles,
    //     ] = await Promise.all([
    //       contractorAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       contractorAttendanceInfosRepository.find(),
    //       contractorAttendanceCountsRepository.find(),
    //       contractorPermissionsRepository.find(),
    //       contractorPermissionProfilesRepository.find(),
    //     ]);
    //     contractorAttendances.forEach((item) => {
    //       expect(item.attendanceApproved).toBeTruthy();
    //     });
    //     contractorAttendanceInfos.forEach((item) => {
    //       expect(item.attendanceApproved).toBeTruthy();
    //     });
    //     expect(contractorAC[0].counting).toEqual(0);
    //     contractorPermissions.forEach((item) => {
    //       expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
    //     });
    //     contractorPermissionProfiles.forEach((item) => {
    //       expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
    //     });
    //     const [
    //       partnerCompanyAttendances,
    //       partnerCompanyAttendanceInfos,
    //       partnerCompanyAC,
    //       partnerCompanyPermissions,
    //       partnerCompanyPermissionProfiles,
    //     ] = await Promise.all([
    //       partnerCompanyAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       partnerCompanyAttendanceInfosRepository.find(),
    //       partnerCompanyAttendanceCountsRepository.find(),
    //       partnerCompanyPermissionsRepository.find(),
    //       partnerCompanyPermissionProfilesRepository.find(),
    //     ]);
    //     partnerCompanyAttendances.forEach((item) => {
    //       expect(item.attendanceApproved).toBeTruthy();
    //     });
    //     partnerCompanyAttendanceInfos.forEach((item) => {
    //       expect(item.attendanceApproved).toBeTruthy();
    //     });
    //     partnerCompanyAC.forEach((item) => {
    //       expect(item.counting).toEqual(0);
    //     });
    //     partnerCompanyPermissions.forEach((item) => {
    //       expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
    //     });
    //     partnerCompanyPermissionProfiles.forEach((item) => {
    //       expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
    //     });
    //   });
    // });
  });
  describe(`${PartnerCompanyAttendancesController.name} approvePartnerCompanyAttendance purpose PERMISSION_EXIST_ATTENDANCE`, () => {
    describe(`exist contractor`, () => {
      const dataSize = 5;
      let signInUser: createTestUserResult;
      let signInUser2: createTestUserResult;
      let provider: createTestUserResult;
      let contractor: Contractor;
      let partnerCompany: PartnerCompany;
      let partnerCompany2: PartnerCompany;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let teamList: Team[];
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01011111111',
        );
        signInUser2 = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01022222222',
        );
        provider = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
        );

        const userList = [signInUser.user, signInUser2.user, provider.user];
        const messageTypeDto = new CreateFCMMessageTypeDto();
        const androidDeviceToken = userList
          .filter((user) => user.deviceToken)
          .map((user) => user.deviceToken);
        const appleDeviceToken = userList
          .filter((user) => user.appleDeviceToken)
          .map((user) => user.appleDeviceToken);
        const webDeviceToken = userList
          .filter((user) => user.webDeviceToken)
          .map((user) => user.webDeviceToken);
        messageTypeDto.tokens = [].concat(
          androidDeviceToken,
          appleDeviceToken,
          webDeviceToken,
        );
        const messageParam =
          new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: { _id: '507f1f77bcf86cd799439011' } as any,
        });
        messageParam.notification = {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
        };
        messageParam.webpush = {
          notification: {
            title: `[위험성 평가] 확인`,
            body: `위험성 평가 확인이 필요합니다.`,
            lang: 'ko-KR',
            timestamp: Date.now(),
            vibrate: [200],
          },
          data: dataPayloadDto,
        };
        messageParam.apns = {
          headers: {
            'apns-expiration': '0',
            'apns-priority': '10',
          },
          payload: {
            aps: {
              contentAvailable: true,
              alert: {
                title: `[위험성 평가] 확인`,
                body: `위험성 평가 확인이 필요합니다.`,
              },
              category: 'NEW_MESSAGE_CATEGORY',
              data: dataPayloadDto,
            },
          },
        };
        messageParam.android = {
          priority: AndroidMessagePriorityEnum.high,
          notification: {
            title: `[위험성 평가] 확인`,
            body: `위험성 평가 확인이 필요합니다.`,
            priority: FCMNotificationPriorityEnum.max,
          },
          data: dataPayloadDto,
        };
        const messages = (await fcmService.generateFCMMessage(
          messageParam,
          messageTypeDto,
          FcmMessageTypeEnum.MULTICAST,
        )) as FCMMulticastMessage<OccasionalRiskAssessmentDocumentDocument>;
        jest
          .spyOn(fcmService, 'generateFCMMulticastMessageList')
          .mockImplementation(() => {
            return Promise.resolve({
              messages: [messages],
              isALLCreate: true,
            });
          });
        jest
          .spyOn(fcmService, 'sendMulticastMessageList')
          .mockImplementation(() => {
            return Promise.resolve({
              fulfilledBatchResponses: [],
              isRejectedData: [],
              failureBatchResponses: [],
              failureResponses: [],
              isRetryAttempt: false,
            });
          });

        const contractorBody = new CreateContractorBodyDto();
        contractorBody.name = '(주)리모';
        contractorBody.businessRegisterNumber = '123-56-78944';
        const contractorParams = new CreateContractorDto();
        contractorParams.body = contractorBody;
        contractorParams.ownerUUID = signInUser.user.uuid;
        contractor = await contractorsService.createContractor(
          contractorParams,
        );

        const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody.name = '(주)모리';
        partnerCompanyBody.businessRegisterNumber = '1235678999';
        const partnerCompanyParams = new CreatePartnerCompanyDto();
        partnerCompanyParams.body = partnerCompanyBody;
        partnerCompanyParams.ownerUUID = signInUser.user.uuid;
        partnerCompany = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams,
        );
        const partnerCompanyBody2 = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody2.name = '(주)모리리';
        partnerCompanyBody2.businessRegisterNumber = '1235678990';
        const partnerCompanyParams2 = new CreatePartnerCompanyDto();
        partnerCompanyParams2.body = partnerCompanyBody2;
        partnerCompanyParams2.ownerUUID = signInUser2.user.uuid;
        partnerCompany2 = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams2,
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
        params.ownerUUID = signInUser.user.uuid;
        tongPlace = await tongPlacesService.createTongPlace(params);
        const addParams = new AddContractorToTongPlaceDto();
        addParams.contractor = contractor;
        addParams.tongPlace = tongPlace;
        await tongPlacesService.addContractorToTongPlace(addParams);

        await tongPlacesRepository.update(
          { uuid: tongPlace.uuid },
          {
            allowState: PERMISSION_STATE.ALLOWED,
            state: TongPlaceStateEnum.IN_OPERATION,
            initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
          },
        );

        const jobTitleParams = new CreateJobTitleDto();
        jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
        jobTitleParams.position = '과장';
        jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

        teamList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const teamBody = new CreateTeamBodyDto();
            teamBody.name = `안전팀${v}`;
            const teamParams = new CreateTeamDto();
            teamParams.body = teamBody;
            teamParams.ownerUUID = signInUser.user.uuid;
            return teamsService.createTeam(teamParams);
          }),
        );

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
        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser2.accessToken;
        const decoded2: any = verifyJWT(
          signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        decoded2.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.MANAGER] },
          PartnerCompany: { [partnerCompany2.uuid]: [USER_TYPE.MANAGER] },
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.MANAGER] },
        };
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: headers2,
                decodedToken: decodedToken2,
              };
            },
          }),
        });
        const contractorPermissionParams = new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser2.user.uuid,
          contractorUUID: contractor.uuid,
        });
        await permissionsService.contractorPermissionAndPermissionProfile(
          contractorPermissionParams,
          new CreateContractorPermissionProfileDto(contractorPermissionParams),
        );
        const partnerCompanyPermissionParams =
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.MANAGER,
            userUUID: signInUser2.user.uuid,
            partnerCompanyUUID: partnerCompany2.uuid,
          });
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          partnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            partnerCompanyPermissionParams,
          ),
        );
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser2.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );
        // 최초 출근 생성
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = teamList[3].uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.contractorUUID = contractor.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        jest
          .spyOn(attendanceProcessor, 'processAttendanceQueue')
          .mockImplementation(() => {
            return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
          });
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
        attendanceBody.affiliatedCompany = partnerCompany2.name;
        attendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext2.switchToHttp().getRequest() as any,
        );
        // 최초 출근 모두 승인
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        await controller.approvePartnerCompanyAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdatePartnerCompanyAttendanceApproveDto({
            targetDay: new Date(`2024-02-21T02:17:44.031Z`),
            tongPlaceUUID: tongPlace.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          providerMockContext.switchToHttp().getRequest() as any,
        );
        // user2는 관리자 권한으로 인해 이미 출근이 승인된 상태
        // await controller.approvePartnerCompanyAttendance(
        //   ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        //   new UpdatePartnerCompanyAttendanceApproveDto({
        //     targetDay: new Date(`2024-02-21T02:17:44.031Z`),
        //     tongPlaceUUID: tongPlace.uuid,
        //     partnerCompanyUUID: partnerCompany2.uuid,
        //   }),
        //   providerMockContext.switchToHttp().getRequest() as any,
        // );

        // 내 현장 출근으로 signInUser의 attendanceApproved: false, isFirstAttendance:false 출근 생성
        const signInParams1 = new SignInUserDto();
        signInParams1.phone = '01011111111';
        signInParams1.password = '123456';
        const signInParams2 = new SignInUserDto();
        signInParams2.phone = '01022222222';
        signInParams2.password = '123456';
        const _signInUser = await usersController.signInUser(signInParams1);
        const _signInUser2 = await usersController.signInUser(signInParams2);
        const _headers = new AuthorizationHeaderDTO();
        _headers.authorization = _signInUser.accessToken;
        const _decoded: any = verifyJWT(
          _signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        const _decodedToken: TAuthGuardDataTypes = {};
        _decodedToken.user = _decoded;
        const _mockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: _headers,
                decodedToken: _decodedToken,
              };
            },
          }),
        });
        const _headers2 = new AuthorizationHeaderDTO();
        _headers2.authorization = _signInUser2.accessToken;
        const _decoded2: any = verifyJWT(
          _signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        const _decodedToken2: TAuthGuardDataTypes = {};
        _decodedToken2.user = _decoded2;
        const _mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: _headers2,
                decodedToken: _decodedToken2,
              };
            },
          }),
        });
        const approveAttendanceBody = new CreateTongPlaceAttendanceBodyDto();
        approveAttendanceBody.attendanceTime = new Date(
          `2024-03-21T01:17:44.031Z`,
        );
        approveAttendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        approveAttendanceBody.affiliatedCompany = partnerCompany.name;
        approveAttendanceBody.attendanceApproved = false;
        approveAttendanceBody.teamUUID = teamList[3].uuid;
        approveAttendanceBody.jobTitleUUID = jobTitle.uuid;
        approveAttendanceBody.tongPlaceUUID = tongPlace.uuid;
        approveAttendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        jest
          .spyOn(attendanceProcessor, 'processAttendanceQueue')
          .mockImplementation(() => {
            return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
          });
        await tongPlaceAttendancesController.createTongPlaceAttendanceWithLatestAttendance(
          approveAttendanceBody,
          _mockContext.switchToHttp().getRequest() as any,
        );
        approveAttendanceBody.attendanceTime = new Date(
          `2024-03-21T02:17:44.031Z`,
        );
        approveAttendanceBody.affiliatedCompany = partnerCompany2.name;
        approveAttendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
        await tongPlaceAttendancesController.createTongPlaceAttendanceWithLatestAttendance(
          approveAttendanceBody,
          _mockContext2.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success approve attendance`, async () => {
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        const param = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-03-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        const result = await controller.approvePartnerCompanyAttendance(
          param,
          body,
          providerMockContext.switchToHttp().getRequest() as any,
        );
        // signInUser2의 경우 현장 권한이 관리자로 바뀌었으므로 이미 승인된 출근으로 생성된다.
        // body.partnerCompanyUUID = partnerCompany2.uuid;
        // const result2 = await controller.approvePartnerCompanyAttendance(
        //   param,
        //   body,
        //   providerMockContext.switchToHttp().getRequest() as any,
        // );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );
        // expect(result2.message).toBeDefined();
        // expect(result2.message).toEqual(
        //   `first attendance list approval completed`,
        // );

        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
          if (
            item.attendanceDateUTC ===
            moment(new Date('2024-02-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeTruthy();
          } else if (
            item.attendanceDateUTC ===
            moment(new Date('2024-03-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeFalsy();
          }
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(tongPlaceAC[0].counting).toEqual(2);
        expect(tongPlaceAC[0].firstAttendanceAdministratorCounting).toEqual(0);
        expect(tongPlaceAC[0].firstAttendanceCommonMemberCounting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(2);
        expect(tongPlaceAC[1].firstAttendanceAdministratorCounting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });

        const [
          partnerCompanyAttendances,
          partnerCompanyAttendanceInfos,
          partnerCompanyAC,
          partnerCompanyPermissions,
          partnerCompanyPermissionProfiles,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          partnerCompanyAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
        ]);
        partnerCompanyAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
          if (
            item.attendanceDateUTC ===
            moment(new Date('2024-02-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeTruthy();
          } else if (
            item.attendanceDateUTC ===
            moment(new Date('2024-03-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeFalsy();
          }
        });
        partnerCompanyAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        const partnerCompany1AC = partnerCompanyAC.filter(
          (item) => item.partnerCompany === partnerCompany.uuid,
        );
        const partnerCompany2AC = partnerCompanyAC.filter(
          (item) => item.partnerCompany === partnerCompany2.uuid,
        );
        expect(partnerCompany1AC[0].counting).toEqual(1);
        expect(partnerCompany1AC[1].counting).toEqual(1);
        expect(
          partnerCompany1AC[1].firstAttendanceCommonMemberCounting,
        ).toEqual(1);
        expect(partnerCompany2AC[0].counting).toEqual(1);
        expect(partnerCompany2AC[1].counting).toEqual(1);
        expect(
          partnerCompany2AC[1].firstAttendanceAdministratorCounting,
        ).toEqual(1);
        partnerCompanyPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        partnerCompanyPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
      it(`should throw NotFountException`, async () => {
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        const param = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-04-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;

        let isError = null;
        try {
          await controller.approvePartnerCompanyAttendance(
            param,
            body,
            providerMockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} update attendance.`,
        );
      });
      it(`if all contractor attendance already approved`, async () => {
        await contractorAttendancesRepository.update(
          { contractor: contractor.uuid },
          { attendanceApproved: true },
        );
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        const param = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-03-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        const result = await controller.approvePartnerCompanyAttendance(
          param,
          body,
          providerMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );
      });
    });
    describe(`no contractor`, () => {
      const dataSize = 5;
      let signInUser: createTestUserResult;
      let signInUser2: createTestUserResult;
      let provider: createTestUserResult;
      let partnerCompany: PartnerCompany;
      let partnerCompany2: PartnerCompany;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let teamList: Team[];
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01011111111',
        );
        signInUser2 = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01022222222',
        );
        provider = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
        );

        const userList = [signInUser.user, signInUser2.user, provider.user];
        const messageTypeDto = new CreateFCMMessageTypeDto();
        const androidDeviceToken = userList
          .filter((user) => user.deviceToken)
          .map((user) => user.deviceToken);
        const appleDeviceToken = userList
          .filter((user) => user.appleDeviceToken)
          .map((user) => user.appleDeviceToken);
        const webDeviceToken = userList
          .filter((user) => user.webDeviceToken)
          .map((user) => user.webDeviceToken);
        messageTypeDto.tokens = [].concat(
          androidDeviceToken,
          appleDeviceToken,
          webDeviceToken,
        );
        const messageParam =
          new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: { _id: '507f1f77bcf86cd799439011' } as any,
        });
        messageParam.notification = {
          title: `[위험성 평가] 확인`,
          body: `위험성 평가 확인이 필요합니다.`,
        };
        messageParam.webpush = {
          notification: {
            title: `[위험성 평가] 확인`,
            body: `위험성 평가 확인이 필요합니다.`,
            lang: 'ko-KR',
            timestamp: Date.now(),
            vibrate: [200],
          },
          data: dataPayloadDto,
        };
        messageParam.apns = {
          headers: {
            'apns-expiration': '0',
            'apns-priority': '10',
          },
          payload: {
            aps: {
              contentAvailable: true,
              alert: {
                title: `[위험성 평가] 확인`,
                body: `위험성 평가 확인이 필요합니다.`,
              },
              category: 'NEW_MESSAGE_CATEGORY',
              data: dataPayloadDto,
            },
          },
        };
        messageParam.android = {
          priority: AndroidMessagePriorityEnum.high,
          notification: {
            title: `[위험성 평가] 확인`,
            body: `위험성 평가 확인이 필요합니다.`,
            priority: FCMNotificationPriorityEnum.max,
          },
          data: dataPayloadDto,
        };
        const messages = (await fcmService.generateFCMMessage(
          messageParam,
          messageTypeDto,
          FcmMessageTypeEnum.MULTICAST,
        )) as FCMMulticastMessage<OccasionalRiskAssessmentDocumentDocument>;
        jest
          .spyOn(fcmService, 'generateFCMMulticastMessageList')
          .mockImplementation(() => {
            return Promise.resolve({
              messages: [messages],
              isALLCreate: true,
            });
          });
        jest
          .spyOn(fcmService, 'sendMulticastMessageList')
          .mockImplementation(() => {
            return Promise.resolve({
              fulfilledBatchResponses: [],
              isRejectedData: [],
              failureBatchResponses: [],
              failureResponses: [],
              isRetryAttempt: false,
            });
          });

        const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody.name = '(주)모리';
        partnerCompanyBody.businessRegisterNumber = '1235678999';
        const partnerCompanyParams = new CreatePartnerCompanyDto();
        partnerCompanyParams.body = partnerCompanyBody;
        partnerCompanyParams.ownerUUID = signInUser.user.uuid;
        partnerCompany = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams,
        );
        const partnerCompanyBody2 = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody2.name = '(주)모리리';
        partnerCompanyBody2.businessRegisterNumber = '1235678990';
        const partnerCompanyParams2 = new CreatePartnerCompanyDto();
        partnerCompanyParams2.body = partnerCompanyBody2;
        partnerCompanyParams2.ownerUUID = signInUser2.user.uuid;
        partnerCompany2 = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams2,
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
        params.ownerUUID = signInUser.user.uuid;
        tongPlace = await tongPlacesService.createTongPlace(params);

        await tongPlacesRepository.update(
          { uuid: tongPlace.uuid },
          {
            allowState: PERMISSION_STATE.ALLOWED,
            state: TongPlaceStateEnum.IN_OPERATION,
            initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
          },
        );

        const jobTitleParams = new CreateJobTitleDto();
        jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
        jobTitleParams.position = '과장';
        jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

        teamList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const teamBody = new CreateTeamBodyDto();
            teamBody.name = `안전팀${v}`;
            const teamParams = new CreateTeamDto();
            teamParams.body = teamBody;
            teamParams.ownerUUID = signInUser.user.uuid;
            return teamsService.createTeam(teamParams);
          }),
        );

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

        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser2.accessToken;
        const decoded2: any = verifyJWT(
          signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        decoded2.permission = {
          PartnerCompany: { [partnerCompany2.uuid]: [USER_TYPE.MANAGER] },
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.MANAGER] },
        };
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: headers2,
                decodedToken: decodedToken2,
              };
            },
          }),
        });
        const partnerCompanyPermissionParams =
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.MANAGER,
            userUUID: signInUser2.user.uuid,
            partnerCompanyUUID: partnerCompany2.uuid,
          });
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          partnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            partnerCompanyPermissionParams,
          ),
        );
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser2.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );
        // 최초 출근 생성
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = teamList[3].uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        jest
          .spyOn(attendanceProcessor, 'processAttendanceQueue')
          .mockImplementation(() => {
            return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
          });
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
        attendanceBody.affiliatedCompany = partnerCompany2.name;
        attendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
        await tongPlaceAttendancesController.createTongPlaceAttendance(
          attendanceBody,
          mockContext2.switchToHttp().getRequest() as any,
        );
        // 최초 출근 모두 승인
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          PartnerCompany: {
            [partnerCompany.uuid]: [USER_TYPE.OWNER],
            [partnerCompany2.uuid]: [USER_TYPE.CO_OWNER],
          },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        await controller.approvePartnerCompanyAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdatePartnerCompanyAttendanceApproveDto({
            targetDay: new Date(`2024-02-21T02:17:44.031Z`),
            tongPlaceUUID: tongPlace.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          providerMockContext.switchToHttp().getRequest() as any,
        );
        // user2의 경우 관리자 권한으로 이미 승인된 출근
        // await controller.approvePartnerCompanyAttendance(
        //   ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        //   new UpdatePartnerCompanyAttendanceApproveDto({
        //     targetDay: new Date(`2024-02-21T02:17:44.031Z`),
        //     tongPlaceUUID: tongPlace.uuid,
        //     partnerCompanyUUID: partnerCompany2.uuid,
        //   }),
        //   providerMockContext.switchToHttp().getRequest() as any,
        // );

        // 내 현장 출근으로 attendanceApproved: false, isFirstAttendance:true 출근 생성
        const signInParams1 = new SignInUserDto();
        signInParams1.phone = '01011111111';
        signInParams1.password = '123456';
        const signInParams2 = new SignInUserDto();
        signInParams2.phone = '01022222222';
        signInParams2.password = '123456';
        const _signInUser = await usersController.signInUser(signInParams1);
        const _signInUser2 = await usersController.signInUser(signInParams2);
        const _headers = new AuthorizationHeaderDTO();
        _headers.authorization = _signInUser.accessToken;
        const _decoded: any = verifyJWT(
          _signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        const _decodedToken: TAuthGuardDataTypes = {};
        _decodedToken.user = _decoded;
        const _mockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: _headers,
                decodedToken: _decodedToken,
              };
            },
          }),
        });
        const _headers2 = new AuthorizationHeaderDTO();
        _headers2.authorization = _signInUser2.accessToken;
        const _decoded2: any = verifyJWT(
          _signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        const _decodedToken2: TAuthGuardDataTypes = {};
        _decodedToken2.user = _decoded2;
        const _mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: _headers2,
                decodedToken: _decodedToken2,
              };
            },
          }),
        });
        const approveAttendanceBody = new CreateTongPlaceAttendanceBodyDto();
        approveAttendanceBody.attendanceTime = new Date(
          `2024-03-21T01:17:44.031Z`,
        );
        approveAttendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        approveAttendanceBody.affiliatedCompany = partnerCompany.name;
        approveAttendanceBody.attendanceApproved = false;
        approveAttendanceBody.teamUUID = teamList[3].uuid;
        approveAttendanceBody.jobTitleUUID = jobTitle.uuid;
        approveAttendanceBody.tongPlaceUUID = tongPlace.uuid;
        approveAttendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        jest
          .spyOn(attendanceProcessor, 'processAttendanceQueue')
          .mockImplementation(() => {
            return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
          });
        await tongPlaceAttendancesController.createTongPlaceAttendanceWithLatestAttendance(
          approveAttendanceBody,
          _mockContext.switchToHttp().getRequest() as any,
        );
        approveAttendanceBody.attendanceTime = new Date(
          `2024-03-21T02:17:44.031Z`,
        );
        approveAttendanceBody.affiliatedCompany = partnerCompany2.name;
        approveAttendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
        await tongPlaceAttendancesController.createTongPlaceAttendanceWithLatestAttendance(
          approveAttendanceBody,
          _mockContext2.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success approve attendance`, async () => {
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          PartnerCompany: {
            [partnerCompany.uuid]: [USER_TYPE.OWNER],
            [partnerCompany2.uuid]: [USER_TYPE.CO_OWNER],
          },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        const param = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-03-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        const result = await controller.approvePartnerCompanyAttendance(
          param,
          body,
          providerMockContext.switchToHttp().getRequest() as any,
        );
        // signInUser2의 경우 현장 권한이 관리자로 바뀌었으므로 이미 승인된 출근으로 생성된다.
        // body.partnerCompanyUUID = partnerCompany2.uuid;
        // const result2 = await controller.approvePartnerCompanyAttendance(
        //   param,
        //   body,
        //   providerMockContext.switchToHttp().getRequest() as any,
        // );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );
        // expect(result2.message).toBeDefined();
        // expect(result2.message).toEqual(
        //   `first attendance list approval completed`,
        // );

        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
          if (
            item.attendanceDateUTC ===
            moment(new Date('2024-02-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeTruthy();
          } else if (
            item.attendanceDateUTC ===
            moment(new Date('2024-03-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeFalsy();
          }
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(tongPlaceAC[0].counting).toEqual(2);
        expect(tongPlaceAC[0].firstAttendanceAdministratorCounting).toEqual(0);
        expect(tongPlaceAC[0].firstAttendanceCommonMemberCounting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(2);
        expect(tongPlaceAC[1].firstAttendanceAdministratorCounting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });

        const [
          partnerCompanyAttendances,
          partnerCompanyAttendanceInfos,
          partnerCompanyAC,
          partnerCompanyPermissions,
          partnerCompanyPermissionProfiles,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          partnerCompanyAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
        ]);
        partnerCompanyAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
          if (
            item.attendanceDateUTC ===
            moment(new Date('2024-02-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeTruthy();
          } else if (
            item.attendanceDateUTC ===
            moment(new Date('2024-03-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeFalsy();
          }
        });
        partnerCompanyAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        const partnerCompany1AC = partnerCompanyAC.filter(
          (item) => item.partnerCompany === partnerCompany.uuid,
        );
        const partnerCompany2AC = partnerCompanyAC.filter(
          (item) => item.partnerCompany === partnerCompany2.uuid,
        );
        expect(partnerCompany1AC[0].counting).toEqual(1);
        expect(partnerCompany1AC[1].counting).toEqual(1);
        expect(
          partnerCompany1AC[1].firstAttendanceCommonMemberCounting,
        ).toEqual(1);
        expect(partnerCompany2AC[0].counting).toEqual(1);
        expect(partnerCompany2AC[1].counting).toEqual(1);
        expect(
          partnerCompany2AC[1].firstAttendanceAdministratorCounting,
        ).toEqual(1);
        partnerCompanyPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        partnerCompanyPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
      it(`should throw NotFountException`, async () => {
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          PartnerCompany: {
            [partnerCompany.uuid]: [USER_TYPE.OWNER],
            [partnerCompany2.uuid]: [USER_TYPE.CO_OWNER],
          },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        const param = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-04-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;

        let isError = null;
        try {
          await controller.approvePartnerCompanyAttendance(
            param,
            body,
            providerMockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} update attendance.`,
        );
      });
      it(`should return success approve attendance list`, async () => {
        await Promise.all([
          tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) }),
          tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) }),
          tongPlaceAttendanceCountsRepository.delete({ uuid: Not(IsNull()) }),
          partnerCompanyAttendancesRepository.delete({ uuid: Not(IsNull()) }),
          partnerCompanyAttendanceInfosRepository.delete({
            uuid: Not(IsNull()),
          }),
          partnerCompanyAttendanceCountsRepository.delete({
            uuid: Not(IsNull()),
          }),
        ]);

        await tongPlaceAttendanceCountsService.createTongPlaceAttendanceCount(
          new CreateTongPlaceAttendanceCountDto({
            targetDay: new Date('2024-02-21'),
            tongPlaceUUID: tongPlace.uuid,
          }),
        );

        await tongPlaceAttendanceCountsService.createTongPlaceAttendanceCount(
          new CreateTongPlaceAttendanceCountDto({
            targetDay: new Date('2024-02-25'),
            tongPlaceUUID: tongPlace.uuid,
          }),
        );

        await partnerCompanyAttendanceCountsService.createPartnerCompanyAttendanceCount(
          new CreatePartnerCompanyAttendanceCountDto({
            targetDay: new Date('2024-02-21'),
            partnerCompanyUUID: partnerCompany.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );

        await partnerCompanyAttendanceCountsService.createPartnerCompanyAttendanceCount(
          new CreatePartnerCompanyAttendanceCountDto({
            targetDay: new Date('2024-02-25'),
            partnerCompanyUUID: partnerCompany.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );

        const userList = await Promise.all(
          Array.from({ length: 10 }, (_, v) => {
            return createTestUser(
              usersController,
              multerService,
              redisService,
              true,
              `010111122${v.toString().padStart(2, '0')}`,
            );
          }),
        );
        await Promise.all(
          Array.from({ length: 10 }, (_, v) => {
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

            const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
            attendanceBody.attendanceTime = new Date(
              `2024-02-21T01:17:44.031Z`,
            );
            attendanceBody.affiliatedCompanyType =
              ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
            attendanceBody.affiliatedCompany = partnerCompany.name;
            attendanceBody.attendanceApproved = false;
            attendanceBody.teamUUID = teamList[3].uuid;
            attendanceBody.jobTitleUUID = jobTitle.uuid;
            attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
            attendanceBody.tongPlaceUUID = tongPlace.uuid;
            jest
              .spyOn(attendanceProcessor, 'processAttendanceQueue')
              .mockImplementation(() => {
                return Promise.resolve({
                  state: SystemLeaveJobProcessState.LEAVE,
                });
              });
            return tongPlaceAttendancesController.createTongPlaceAttendance(
              attendanceBody,
              mockContext.switchToHttp().getRequest() as any,
            );
          }),
        );

        const headers = new AuthorizationHeaderDTO();
        headers.authorization = provider.accessToken;
        const decoded: any = verifyJWT(
          provider.accessToken,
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
        const param = ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE;
        const body = new UpdatePartnerCompanyAttendanceApproveDto();
        body.targetDay = new Date('2024-02-21');
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        await controller.approvePartnerCompanyAttendance(
          param,
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        // 승인 후 출근 생성
        await Promise.all(
          Array.from({ length: 10 }, (_, v) => {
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

            const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
            attendanceBody.attendanceTime = new Date(
              `2024-02-25T01:17:44.031Z`,
            );
            attendanceBody.affiliatedCompanyType =
              ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
            attendanceBody.affiliatedCompany = partnerCompany.name;
            attendanceBody.attendanceApproved = false;
            attendanceBody.teamUUID = teamList[3].uuid;
            attendanceBody.jobTitleUUID = jobTitle.uuid;
            attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
            attendanceBody.tongPlaceUUID = tongPlace.uuid;
            jest
              .spyOn(attendanceProcessor, 'processAttendanceQueue')
              .mockImplementation(() => {
                return Promise.resolve({
                  state: SystemLeaveJobProcessState.LEAVE,
                });
              });
            return tongPlaceAttendancesController.createTongPlaceAttendance(
              attendanceBody,
              mockContext.switchToHttp().getRequest() as any,
            );
          }),
        );
        const param2 = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body2 = new UpdatePartnerCompanyAttendanceApproveDto();
        body2.targetDay = new Date('2024-02-25');
        body2.tongPlaceUUID = tongPlace.uuid;
        body2.partnerCompanyUUID = partnerCompany.uuid;
        await controller.approvePartnerCompanyAttendance(
          param2,
          body2,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(tongPlaceAC[0].counting).toEqual(10);
        expect(tongPlaceAC[0].firstAttendanceCommonMemberCounting).toEqual(10);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(10);
        expect(tongPlaceAC[1].counting).toEqual(10);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(0);
        expect(tongPlaceAC[1].commonMemberCounting).toEqual(10);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });

        const [
          partnerCompanyAttendances,
          partnerCompanyAttendanceInfos,
          partnerCompanyAC,
          partnerCompanyPermissions,
          partnerCompanyPermissionProfiles,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          partnerCompanyAttendanceCountsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
        ]);
        partnerCompanyAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        partnerCompanyAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(partnerCompanyAC[0].counting).toEqual(10);
        expect(partnerCompanyAC[0].firstAttendanceCommonMemberCounting).toEqual(
          10,
        );
        expect(partnerCompanyAC[0].commonMemberCounting).toEqual(10);
        expect(partnerCompanyAC[1].counting).toEqual(10);
        expect(partnerCompanyAC[1].firstAttendanceCommonMemberCounting).toEqual(
          0,
        );
        expect(partnerCompanyAC[1].commonMemberCounting).toEqual(10);
        partnerCompanyPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        partnerCompanyPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
    });
  });
  describe(`${PartnerCompanyAttendancesController.name} changePartnerCompanyRole spec`, () => {
    const dataSize = 5;
    let signInUser: createTestUserResult;
    let provider: createTestUserResult;
    let contractor: Contractor;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let teamList: Team[];
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
      );
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      await profilesRepository.update(
        { owner: { uuid: signInUser.user.uuid } },
        { birthDay: new Date('1930-04-01') },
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
      partnerCompanyBody.businessRegisterNumber = '1235678999';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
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
      params.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      teamList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const teamBody = new CreateTeamBodyDto();
          teamBody.name = `안전팀${v}`;
          const teamParams = new CreateTeamDto();
          teamParams.body = teamBody;
          teamParams.ownerUUID = signInUser.user.uuid;
          return teamsService.createTeam(teamParams);
        }),
      );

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

      // 출근 생성
      const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
      attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
      attendanceBody.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      attendanceBody.affiliatedCompany = partnerCompany.name;
      attendanceBody.teamUUID = teamList[3].uuid;
      attendanceBody.jobTitleUUID = jobTitle.uuid;
      attendanceBody.contractorUUID = contractor.uuid;
      attendanceBody.tongPlaceUUID = tongPlace.uuid;
      attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
      jest
        .spyOn(attendanceProcessor, 'processAttendanceQueue')
        .mockImplementation(() => {
          return Promise.resolve({ state: SystemLeaveJobProcessState.LEAVE });
        });
      await tongPlaceAttendancesController.createTongPlaceAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success updated partner company permission`, async () => {
      // 최초 출근 모두 승인
      const providerHeaders = new AuthorizationHeaderDTO();
      providerHeaders.authorization = provider.accessToken;
      const providerDecoded: any = verifyJWT(
        provider.accessToken,
        process.env.JWT_SECRET,
      );
      providerDecoded.permission = {
        Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
      };
      const providerDecodedToken: TAuthGuardDataTypes = {};
      providerDecodedToken.user = providerDecoded;
      const providerMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: providerHeaders,
              decodedToken: providerDecodedToken,
            };
          },
        }),
      });
      await controller.approvePartnerCompanyAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        new UpdatePartnerCompanyAttendanceApproveDto({
          targetDay: new Date(`2024-02-21T02:17:44.031Z`),
          tongPlaceUUID: tongPlace.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        }),
        providerMockContext.switchToHttp().getRequest() as any,
      );

      const beforeUpdateCount =
        await partnerCompanyAttendanceCountsRepository.find();
      expect(beforeUpdateCount[0].commonMemberCounting).toEqual(1);
      expect(beforeUpdateCount[0].administratorCounting).toEqual(0);
      expect(beforeUpdateCount[0].elderlyCommonMemberCounting).toEqual(1);

      const param = USER_TYPE.CO_OWNER;
      const body = new UpdatePartnerCompanyRoleDto();
      body.partnerCompanyUUID = partnerCompany.uuid;
      body.userUUID = signInUser.user.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.changePartnerCompanyRole(
        param,
        body,
        providerMockContext.switchToHttp().getRequest() as any,
      );
      expect(result.role).toEqual(param);

      const [
        tongPlaceAttendance,
        tongPlaceAttendanceInfo,
        partnerCompanyAttendance,
        partnerCompanyAttendanceInfo,
        partnerCompanyPermission,
      ] = await Promise.all([
        tongPlaceAttendancesRepository.find(),
        tongPlaceAttendanceInfosRepository.find(),
        partnerCompanyAttendancesRepository.find(),
        partnerCompanyAttendanceInfosRepository.find(),
        partnerCompanyPermissionsRepository.find(),
      ]);
      expect(tongPlaceAttendance[0].partnerCompanyRole).toEqual(param);
      expect(tongPlaceAttendanceInfo[0].partnerCompanyRole).toEqual(param);
      expect(partnerCompanyAttendance[0].role).toEqual(param);
      expect(partnerCompanyAttendanceInfo[0].role).toEqual(param);
      expect(partnerCompanyPermission[0].role).toEqual(param);

      const afterUpdateCount =
        await partnerCompanyAttendanceCountsRepository.find();
      expect(afterUpdateCount[0].commonMemberCounting).toEqual(0);
      expect(afterUpdateCount[0].administratorCounting).toEqual(1);
      expect(afterUpdateCount[0].elderlyAdministratorCounting).toEqual(1);

      // CO_OWNER로 변경했던 유저를 다시 COMMON_MEMBER로
      const secondParam = USER_TYPE.COMMON_MEMBER;
      const secondBody = new UpdatePartnerCompanyRoleDto();
      secondBody.partnerCompanyUUID = partnerCompany.uuid;
      secondBody.userUUID = signInUser.user.uuid;
      secondBody.tongPlaceUUID = tongPlace.uuid;
      const secondResult = await controller.changePartnerCompanyRole(
        secondParam,
        secondBody,
        providerMockContext.switchToHttp().getRequest() as any,
      );
      expect(result.role).toEqual(param);
      expect(secondResult.role).toEqual(secondParam);

      const [
        secondTongPlaceAttendance,
        secondTongPlaceAttendanceInfo,
        secondPartnerCompanyAttendance,
        secondPartnerCompanyAttendanceInfo,
        secondPartnerCompanyPermission,
      ] = await Promise.all([
        tongPlaceAttendancesRepository.find(),
        tongPlaceAttendanceInfosRepository.find(),
        partnerCompanyAttendancesRepository.find(),
        partnerCompanyAttendanceInfosRepository.find(),
        partnerCompanyPermissionsRepository.find(),
      ]);
      expect(secondTongPlaceAttendance[0].partnerCompanyRole).toEqual(
        secondParam,
      );
      expect(secondTongPlaceAttendanceInfo[0].partnerCompanyRole).toEqual(
        secondParam,
      );
      expect(secondPartnerCompanyAttendance[0].role).toEqual(secondParam);
      expect(secondPartnerCompanyAttendanceInfo[0].role).toEqual(secondParam);
      expect(secondPartnerCompanyPermission[0].role).toEqual(secondParam);

      const secondAfterUpdateCount =
        await partnerCompanyAttendanceCountsRepository.find();
      expect(secondAfterUpdateCount[0].commonMemberCounting).toEqual(1);
      expect(secondAfterUpdateCount[0].administratorCounting).toEqual(0);
      expect(secondAfterUpdateCount[0].elderlyCommonMemberCounting).toEqual(1);
    });
    it(`should return BadRequestException`, async () => {
      const providerHeaders = new AuthorizationHeaderDTO();
      providerHeaders.authorization = provider.accessToken;
      const providerDecoded: any = verifyJWT(
        provider.accessToken,
        process.env.JWT_SECRET,
      );
      providerDecoded.permission = {
        Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
      };
      const providerDecodedToken: TAuthGuardDataTypes = {};
      providerDecodedToken.user = providerDecoded;
      const providerMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: providerHeaders,
              decodedToken: providerDecodedToken,
            };
          },
        }),
      });

      const param = USER_TYPE.CO_OWNER;
      const body = new UpdatePartnerCompanyRoleDto();
      body.partnerCompanyUUID = partnerCompany.uuid;
      body.userUUID = signInUser.user.uuid;
      body.tongPlaceUUID = tongPlace.uuid;

      let isError = null;
      try {
        await controller.changePartnerCompanyRole(
          param,
          body,
          providerMockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} not approved attendance.`,
      );
    });
  });
});
