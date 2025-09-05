import { Test, TestingModule } from '@nestjs/testing';
import { EmergencySirensController } from './emergency-sirens.controller';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import {
  BadRequestException,
  ConflictException,
  ExecutionContext,
  Logger,
} from '@nestjs/common';
import { EmergencySirensModule } from './emergency-sirens.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { documentsProviders } from '../../group-providers/documents.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { Redis } from 'ioredis';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { delay, Queue } from 'bullmq';
import { UsersController } from '../users/users.controller';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorsService } from '../contractors/contractors.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { Team } from '../teams/entities/team.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from '../risk-categories/entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from '../risk-categories/entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from '../risk-categories/entities/risk-meta-counter-measure-category.entity';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
import {
  ApprovalItem,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import mongoose, { Model } from 'mongoose';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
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
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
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
  NATIONAL_HOLLI_DAYS_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PAYMENT_METHOD_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  RISK_META_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  RISK_META_MAJOR_CATEGORY_REPOSITORY,
  RISK_META_RISK_FACTOR_CATEGORY_REPOSITORY,
  RISK_META_SUB_CATEGORY_REPOSITORY,
  SUBSCRIBE_PLAN_REPOSITORY,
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
import { DocumentsController } from '../documents/documents.controller';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { app, FirebaseError } from 'firebase-admin';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { EmergencySirenSettingsEntity } from './entities/emergency-siren-setting.entity';
import { createTestUser, isErrorNull } from '../../utils/TestUtil';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import * as moment from 'moment-timezone';
import {
  CheckHolidayDto,
  CreateEmergencySirenBodyDto,
  CreateEmergencySirenDto,
  CreateEmergencySirenParamsDto,
  CreateEmergencySirenSettingBaseParamsDto,
  CreateEmergencySirenSettingBodyDto,
  CreateEmergencySirenSettingByContractorRoleParamsDto,
} from './dto/create-emergency-siren.dto';
import { PointBaseDto } from './dto/remo-coordinate-base.dto';
import {
  EmergencySettingsMode,
  EmergencySettingsModeNumber,
} from './enum/emergency-settings.enum';
import { File } from '../files/entities/file.entity';
import { FilesService } from '../files/files.service';
import {
  UpdateEmergencySirenSettingBodyDto,
  UpdateEmergencySirenSettingParamsDto,
} from './dto/update-emergency-siren.dto';
import {
  FindEmergencySirenSettingByContractorParamsDto,
  GetEmergencySirenForStateCheckParamsDto,
} from './dto/find-emergency-siren.dto';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import {
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { NationalHolidaysService } from '../national-holidays/national-holidays.service';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { NationalHoliday } from '../national-holidays/entities/national-holiday.entity';
import { NationalHolidaysModule } from '../national-holidays/national-holidays.module';
import { nationalHolidaysProvider } from '../national-holidays/national-holidays.provider';
import { NationalHolidaysController } from '../national-holidays/national-holidays.controller';
import { EmergencySirensService } from './emergency-sirens.service';
import { CreatePartnerCompanyBodyDto } from '../partner-companies/dto/create-partner-company.dto';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
} from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { ContractorPermissionsService } from '../contractor-permissions/contractor-permissions.service';
import { PartnerCompanyPermissionsService } from '../partner-company-permissions/partner-company-permissions.service';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import { CreateFCMMessageTypeDto } from './dto/create-fcm-notification.dto';
import { Environment } from '../../utils/EnvValidator';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from './dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from './enum/fcm-android.enum';
import { FcmMessageTypeEnum } from './enum/fcm-message.enum';
import {
  EmergencySirenDocument,
  EmergencySirenSchema,
} from './schemas/emergency-siren.schema';
import { ConfigService } from '@nestjs/config';
import { FcmService } from './fcm.service';
import {
  BatchResponse,
  SendResponse,
} from 'firebase-admin/lib/messaging/messaging-api';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { AwsModule } from '../../aws/aws.module';
import { TongPlacesGateway } from '../message-gate-way/tong-places.gateway';
import { MessageBaseDto } from '../message-gate-way/dto/message.dto';
import { AccidentState, AccidentStateName } from './enum/emergency-siren.enum';
import { TongPlacesApproveAttendancesGateway } from '../message-gate-way/tong-places-approve-attendances.gateway';
import { emergencySirensProviders } from '../../group-providers/emergency-sirens.providers';
import { generateUUID } from '../../utils/UUIDUtils';
import { PermissionProfileAndAttendanceInfoTypeEnum } from '../documents/schemas/review-item.schema';
import { plainToInstance } from 'class-transformer';
import { EscapeTargetDocument } from './schemas/escape-target.schema';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('EmergencySirensController', () => {
  const iosDeviceToken =
    'd-gEVW3LqkClvZ5E9GfPf2:APA91bGaLMPbw3CC5voR5DwhGSGWUU4M9OYhARfeDRaMIq_IO1G0lUhL3rZc4sG9SZlphE0_2_1ci_RuAMk0WLHpgYWIetFn3jBc0_tk1htuCNIizaShPxBkngFF-3FFCk15-ic312Zl';
  const androidDeviceToken =
    'fOMbu8W6Sl6UX0TtGftdZb:APA91bEY9aFZegf92uNy4gVdFrrbxx2WvFNki4U8i_X_rFc8vAXhDQPxtmxk9luqZ99tp-EZ-LNkqMapBodFVcz-DH4bMdChdL00ciwZ7kwolUq2HoXrHzp8GHscHVjkByxonYRhMr6L';
  let controller: EmergencySirensController;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let redis: Redis;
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
  let tongPlacesController: TongPlacesController;
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let filesService: FilesService;
  let contractorPermissionsService: ContractorPermissionsService;
  let contractorPermissionProfilesService: ContractorPermissionProfilesService;
  let partnerCompanyPermissionsService: PartnerCompanyPermissionsService;
  let partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService;
  let configService: ConfigService;
  let fcmService: FcmService;

  let nationalHolidaysService: NationalHolidaysService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;
  let tongPlaceAttendancesService: TongPlaceAttendancesService;
  let emergencySirensService: EmergencySirensService;
  let partnerCompaniesController: PartnerCompaniesController;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompanyRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;
  let paymentMethodRepository: Repository<PaymentMethod>;
  let subscribePlanRepository: Repository<SubscribePlan>;
  let riskMetaMajorCategoryRepository: Repository<RiskMetaMajorCategory>;
  let riskMetaSubCategoryRepository: Repository<RiskMetaSubCategory>;
  let riskMetaRiskFactorCategoryRepository: Repository<RiskMetaRiskFactorCategory>;
  let riskMetaCounterMeasureCategoryRepository: Repository<RiskMetaCounterMeasureCategory>;

  let approvalLinesRepository: Repository<ApprovalLine>;
  let approvalItemsRepository: Repository<ApprovalItem>;

  let emergencySirenSettingsRepository: Repository<EmergencySirenSettingsEntity>;
  let filesRepository: Repository<File>;
  let nationalHolidayRepository: Repository<NationalHoliday>;

  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;

  let tongPlacesGateWay: TongPlacesGateway;
  let tongPlacesApproveAttendancesGateway: TongPlacesApproveAttendancesGateway;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        DocumentsController,
        TongPlacesController,
        UsersController,
        TongPlaceAttendancesController,
        EmergencySirensController,
        NationalHolidaysController,
        PartnerCompaniesController,
      ],
      providers: [
        ...emergencySirensProviders,
        ...documentsProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlacesProviders,
        ...usersProviders,
        ...nationalHolidaysProvider,
        ConfigService,
        FcmService,
      ],
      imports: [
        DatabaseModule,
        MongodbModule.forRootAsync([join(process.cwd(), '**', '*.schema.ts')], {
          autoIndex: true,
          autoCreate: true,
          authSource: 'admin',
          connectTimeoutMS: 1000 * 10,
          socketTimeoutMS: 1000 * 10,
          minPoolSize: 10,
          maxPoolSize: 20,
        }),
        MongoProvidersModule,
        RemoLoggerModule.register(new Logger(EmergencySirensModule.name)),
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

    await module.init();
    controller = module.get<EmergencySirensController>(
      EmergencySirensController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    redis = module.get<Redis>(REDIS);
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
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    filesService = module.get<FilesService>(FilesService);
    contractorPermissionsService = module.get<ContractorPermissionsService>(
      ContractorPermissionsService,
    );
    contractorPermissionProfilesService =
      module.get<ContractorPermissionProfilesService>(
        ContractorPermissionProfilesService,
      );
    partnerCompanyPermissionsService =
      module.get<PartnerCompanyPermissionsService>(
        PartnerCompanyPermissionsService,
      );
    partnerCompanyPermissionProfilesService =
      module.get<PartnerCompanyPermissionProfilesService>(
        PartnerCompanyPermissionProfilesService,
      );
    nationalHolidaysService = module.get<NationalHolidaysService>(
      NationalHolidaysService,
    );
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);
    tongPlaceAttendancesService = module.get<TongPlaceAttendancesService>(
      TongPlaceAttendancesService,
    );
    emergencySirensService = module.get<EmergencySirensService>(
      EmergencySirensService,
      { each: true },
    )[0];
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    configService = module.get<ConfigService>(ConfigService);
    fcmService = module.get<FcmService>(FcmService);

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

    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    partnerCompanyRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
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
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    nationalHolidayRepository = module.get<Repository<NationalHoliday>>(
      NATIONAL_HOLLI_DAYS_REPOSITORY,
    );
    paymentMethodRepository = module.get<Repository<PaymentMethod>>(
      PAYMENT_METHOD_REPOSITORY,
    );
    subscribePlanRepository = module.get<Repository<SubscribePlan>>(
      SUBSCRIBE_PLAN_REPOSITORY,
    );
    riskMetaMajorCategoryRepository = module.get<
      Repository<RiskMetaMajorCategory>
    >(RISK_META_MAJOR_CATEGORY_REPOSITORY);
    riskMetaSubCategoryRepository = module.get<Repository<RiskMetaSubCategory>>(
      RISK_META_SUB_CATEGORY_REPOSITORY,
    );
    riskMetaRiskFactorCategoryRepository = module.get<
      Repository<RiskMetaRiskFactorCategory>
    >(RISK_META_RISK_FACTOR_CATEGORY_REPOSITORY);
    riskMetaCounterMeasureCategoryRepository = module.get<
      Repository<RiskMetaCounterMeasureCategory>
    >(RISK_META_COUNTER_MEASURE_CATEGORY_REPOSITORY);
    approvalLinesRepository = module.get<Repository<ApprovalLine>>(
      APPROVAL_LINES_REPOSITORY,
    );
    approvalItemsRepository = module.get<Repository<ApprovalItem>>(
      APPROVAL_ITEMS_REPOSITORY,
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
    approvalItemModel = module.get<Model<ApprovalItemDocument>>(
      ApprovalItem.getModelInjectName(),
    );
    approvalLineModel = module.get<Model<ApprovalLineDocument>>(
      ApprovalLine.getModelInjectName(),
    );

    tongPlacesGateWay = module.get<TongPlacesGateway>(TongPlacesGateway);
    tongPlacesApproveAttendancesGateway =
      module.get<TongPlacesApproveAttendancesGateway>(
        TongPlacesApproveAttendancesGateway,
      );
    jest
      .spyOn(tongPlacesGateWay, 'sendEmergencySirenIssued')
      .mockImplementation((tongPlaceUUID: string, Payload: MessageBaseDto) => {
        return Promise.resolve({} as any);
      });
    jest
      .spyOn(tongPlacesApproveAttendancesGateway, 'sendEmergencySirenIssued')
      .mockImplementation((tongPlaceUUID: string, Payload: MessageBaseDto) => {
        return Promise.resolve({} as any);
      });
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
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
    await filesRepository.delete({
      uuid: Not(IsNull()),
    });
    await riskMetaCounterMeasureCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await riskMetaRiskFactorCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await riskMetaSubCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await riskMetaMajorCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await approvalItemsRepository.delete({ uuid: Not(IsNull()) });
    await approvalLinesRepository.delete({ uuid: Not(IsNull()) });
    await nationalHolidayRepository.delete({ uuid: Not(IsNull()) });

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    // emergency sirens setting
    await emergencySirenSettingsRepository.delete({
      tongPlaceUUID: Not(IsNull()),
    });
    // resource
    await partnerCompanyRepository.delete({
      uuid: Not(IsNull()),
    });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${EmergencySirensController.name} createSetting spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01044445555',
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest.spyOn(multerService, 'deletePublicFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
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

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-01-01');
      body.constructionEndDate = new Date('2050-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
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
      tongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      // 첫 시공사, 현장 권한 업데이트
      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      // 다른 유저의 기존 시공사로 현장 생성
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = user.accessToken;
      decoded2 = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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

      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '성북123';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2050-10-01');
      body.address = '서울특별시 성북구';
      body.addressDetail = '동소문로';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      tongPlace2 = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
      userTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: user.uuid },
        });
      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.uuid },
        });
    });
    it('should return successfully created emergency setting (createSettingByContractorRole)', async () => {
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest.spyOn(multerService, 'deletePublicFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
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
      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new CreateEmergencySirenSettingByContractorRoleParamsDto();
      params.contractorUUID = contractor.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      const body = new CreateEmergencySirenSettingBodyDto();
      body.emergencyShelter = '대피장소이름';
      body.emergencyShelterCoordinates = new PointBaseDto({
        longitude: 180,
        latitude: 90,
      });
      body.possibleInitiateStartedAt = possibleInitiateStartedAt;
      body.possibleInitiateEndedAt = possibleInitiateEndedAt;
      body.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      body.initiateModeNumber = EmergencySettingsModeNumber.WEEK_DAYS_ONLY;
      const files = {
        images: [
          {
            fieldname: 'emergencySiren',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Array<Express.Multer.File>,
      };
      const { emergencySirenSetting } =
        await controller.createSettingByContractorRole(
          params,
          body,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      const settings = await controller.findAllSettings();
      expect(emergencySirenSetting).toBeDefined();
      expect(emergencySirenSetting.contractorUUID).toEqual(
        params.contractorUUID,
      );
      expect(emergencySirenSetting.tongPlaceUUID).toEqual(params.tongPlaceUUID);
      expect(emergencySirenSetting.emergencyShelter).toEqual(
        body.emergencyShelter,
      );
      expect(emergencySirenSetting.emergencyShelterCoordinates).toEqual(
        body.emergencyShelterCoordinates,
      );
      expect(emergencySirenSetting.possibleInitiateEndedAt).toEqual(
        body.possibleInitiateEndedAt,
      );
      expect(emergencySirenSetting.initiateMode).toEqual(body.initiateMode);
      expect(emergencySirenSetting.initiateModeNumber).toEqual(
        body.initiateModeNumber,
      );
      expect(settings.list.length).not.toEqual(0);
      const fileAddedSetting = await emergencySirenSettingsRepository.findOne({
        where: {
          contractorUUID: emergencySirenSetting.contractorUUID,
          tongPlaceUUID: emergencySirenSetting.tongPlaceUUID,
        },
        relations: {
          images: true,
        },
      });
      expect(
        fileAddedSetting.images[0].emergencySirenSettingContractorUUID,
      ).toEqual(fileAddedSetting.contractorUUID);
      expect(
        fileAddedSetting.images[0].emergencySirenSettingTongPlaceUUID,
      ).toEqual(fileAddedSetting.tongPlaceUUID);
    });
    it('should return successfully created emergency setting (createSettingByTongPlaceRole)', async () => {
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest.spyOn(multerService, 'deletePublicFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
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
      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new CreateEmergencySirenSettingBaseParamsDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const body = new CreateEmergencySirenSettingBodyDto();
      body.emergencyShelter = '대피장소이름';
      body.emergencyShelterCoordinates = new PointBaseDto({
        longitude: 180,
        latitude: 90,
      });
      body.possibleInitiateStartedAt = possibleInitiateStartedAt;
      body.possibleInitiateEndedAt = possibleInitiateEndedAt;
      body.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      body.initiateModeNumber = EmergencySettingsModeNumber.WEEK_DAYS_ONLY;
      const { emergencySirenSetting } =
        await controller.createSettingByTongPlaceRole(
          params,
          body,
          null,
          mockContext.switchToHttp().getRequest() as any,
        );
      const settings = await controller.findAllSettings();
      expect(emergencySirenSetting).toBeDefined();
      expect(emergencySirenSetting.contractorUUID).toEqual(contractor.uuid);
      expect(emergencySirenSetting.tongPlaceUUID).toEqual(params.tongPlaceUUID);
      expect(emergencySirenSetting.emergencyShelter).toEqual(
        body.emergencyShelter,
      );
      expect(emergencySirenSetting.emergencyShelterCoordinates).toEqual(
        body.emergencyShelterCoordinates,
      );
      expect(emergencySirenSetting.possibleInitiateEndedAt).toEqual(
        body.possibleInitiateEndedAt,
      );
      expect(emergencySirenSetting.initiateMode).toEqual(body.initiateMode);
      expect(emergencySirenSetting.initiateModeNumber).toEqual(
        body.initiateModeNumber,
      );
      expect(settings.list.length).not.toEqual(0);
      const fileAddedSetting = await emergencySirenSettingsRepository.findOne({
        where: {
          contractorUUID: emergencySirenSetting.contractorUUID,
          tongPlaceUUID: emergencySirenSetting.tongPlaceUUID,
        },
        relations: {
          images: true,
        },
      });
      expect(fileAddedSetting.images).toHaveLength(0);
    });
  });
  describe(`${EmergencySirensController.name} updateSettings spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;
    let testEmergencySirenSettingsEntity: EmergencySirenSettingsEntity;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01044445555',
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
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

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-01-01');
      body.constructionEndDate = new Date('2050-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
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
      tongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      // 첫 시공사, 현장 권한 업데이트
      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      // 다른 유저의 기존 시공사로 현장 생성
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = user.accessToken;
      decoded2 = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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

      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '성북123';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2050-10-01');
      body.address = '서울특별시 성북구';
      body.addressDetail = '동소문로';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      tongPlace2 = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
      userTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: user.uuid },
        });
      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.uuid },
        });
      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new CreateEmergencySirenSettingByContractorRoleParamsDto();
      params.contractorUUID = contractor.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      const emergencySirenBody = new CreateEmergencySirenSettingBodyDto();
      emergencySirenBody.emergencyShelter = '대피장소이름';
      emergencySirenBody.emergencyShelterCoordinates = new PointBaseDto({
        longitude: 180,
        latitude: 90,
      });
      emergencySirenBody.possibleInitiateStartedAt = possibleInitiateStartedAt;
      emergencySirenBody.possibleInitiateEndedAt = possibleInitiateEndedAt;
      emergencySirenBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      emergencySirenBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;
      const emergencySirenFiles = {
        images: [
          {
            fieldname: 'emergencySiren',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Array<Express.Multer.File>,
      };
      const emergencySirenSettingsEntity =
        await controller.createSettingByContractorRole(
          params,
          emergencySirenBody,
          emergencySirenFiles,
          mockContext.switchToHttp().getRequest() as any,
        );
      testEmergencySirenSettingsEntity =
        emergencySirenSettingsEntity.emergencySirenSetting;
    });
    it(`should return successfully update emergency setting`, async () => {
      jest.spyOn(multerService, 'deletePublicFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
      });

      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .add(1, 'day')
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new UpdateEmergencySirenSettingParamsDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const body: UpdateEmergencySirenSettingBodyDto = {
        emergencyShelter: '대피장소이름수정',
        emergencyShelterCoordinates: new PointBaseDto({
          longitude: 100,
          latitude: 45,
        }),
        possibleInitiateStartedAt,
        possibleInitiateEndedAt,
        initiateMode: EmergencySettingsMode.NONE,
        initiateModeNumber: EmergencySettingsModeNumber.NONE,
        removeImageFileUUIDList: [],
      };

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
      // 파일 삭제 없는 수정
      const updatedEmergencySetting = await controller.updateSettings(
        params,
        body,
        null,
        mockContext.switchToHttp().getRequest() as any,
      );
      let emergencySetting = updatedEmergencySetting.emergencySirenSetting;
      expect(emergencySetting).toBeDefined();
      expect(emergencySetting.contractorUUID).toEqual(contractor.uuid);
      expect(emergencySetting.tongPlaceUUID).toEqual(params.tongPlaceUUID);
      expect(emergencySetting.emergencyShelter).toEqual(body.emergencyShelter);
      expect(emergencySetting.emergencyShelterCoordinates).toEqual(
        body.emergencyShelterCoordinates,
      );
      expect(emergencySetting.possibleInitiateEndedAt).toEqual(
        body.possibleInitiateEndedAt,
      );
      expect(emergencySetting.initiateMode).toEqual(
        EmergencySettingsMode.ALL_DAYS,
      );
      expect(emergencySetting.initiateModeNumber).toEqual(
        EmergencySettingsModeNumber.ALL_DAYS,
      );
      expect(emergencySetting.images).toBeInstanceOf(Array);

      // 파일 삭제 및 추가 있는 수정
      body.removeImageFileUUIDList = emergencySetting.images.map(
        (item) => item.uuid,
      );
      const files = {
        images: [
          {
            fieldname: 'emergencySiren modify',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Array<Express.Multer.File>,
      };
      const updatedEmergencySetting2 = await controller.updateSettings(
        params,
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      emergencySetting = updatedEmergencySetting2.emergencySirenSetting;
      expect(emergencySetting.images).toBeInstanceOf(Array);
      const fileAddedSetting = await emergencySirenSettingsRepository.findOne({
        where: {
          contractorUUID: emergencySetting.contractorUUID,
          tongPlaceUUID: emergencySetting.tongPlaceUUID,
        },
        relations: {
          images: true,
        },
      });
      expect(fileAddedSetting.images).toBeInstanceOf(Array);
    });
  });
  describe(`${EmergencySirensController.name} findOneEmergencySirenSetting spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let contractor;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;
    let testEmergencySirenSettingsEntity: EmergencySirenSettingsEntity;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01044445555',
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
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

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-01-01');
      body.constructionEndDate = new Date('2050-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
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
      tongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      // 첫 시공사, 현장 권한 업데이트
      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      userTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: user.uuid },
        });
      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.uuid },
        });
      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new CreateEmergencySirenSettingByContractorRoleParamsDto();
      params.contractorUUID = contractor.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      const emergencySirenBody = new CreateEmergencySirenSettingBodyDto();
      emergencySirenBody.emergencyShelter = '대피장소이름';
      emergencySirenBody.emergencyShelterCoordinates = new PointBaseDto({
        longitude: 180,
        latitude: 90,
      });
      emergencySirenBody.possibleInitiateStartedAt = possibleInitiateStartedAt;
      emergencySirenBody.possibleInitiateEndedAt = possibleInitiateEndedAt;
      emergencySirenBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      emergencySirenBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;
      const emergencySirenFiles = {
        images: [
          {
            fieldname: 'emergencySiren',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Array<Express.Multer.File>,
      };
      const emergencySirenSettingsEntity =
        await controller.createSettingByContractorRole(
          params,
          emergencySirenBody,
          emergencySirenFiles,
          mockContext.switchToHttp().getRequest() as any,
        );
      testEmergencySirenSettingsEntity =
        emergencySirenSettingsEntity.emergencySirenSetting;
    });
    it(`should return successfully update emergency setting (contractor administrator)`, async () => {
      const paramsDto = new FindEmergencySirenSettingByContractorParamsDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const result = await controller.findOneContractorEmergencySirenSetting(
        paramsDto,
      );
      expect(result.contractorUUID).toEqual(paramsDto.contractorUUID);
      expect(result.tongPlaceUUID).toEqual(paramsDto.tongPlaceUUID);
    });
    it(`should return successfully update emergency setting (tong place administrator)`, async () => {
      const paramsDto = new FindEmergencySirenSettingByContractorParamsDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const result = await controller.findOneContractorEmergencySirenSetting(
        paramsDto,
      );
      expect(result.contractorUUID).toEqual(contractor.uuid);
      expect(result.tongPlaceUUID).toEqual(paramsDto.tongPlaceUUID);
    });
  });

  describe(`${EmergencySirensController.name} emergencySiren message spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let jobTitle;
    let team;
    let testEmergencySirenSettingsEntity;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;
    let userList;
    let partnerCompanyList;
    const userSize = 4;

    const mockDeviceTokensSize = 10000 * 10;
    const mockDeviceTokens = Array.from(
      { length: mockDeviceTokensSize },
      () => androidDeviceToken,
    );
    let mockGeneratedMessageList;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01012345677',
      );
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01044445555',
      );

      userList = await Promise.all(
        Array.from({ length: userSize }, (_, index) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `010111122${String(index).padStart(2, '0')}`,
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

      //현장 생성(provider)
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-01-01');
      body.constructionEndDate = new Date('2050-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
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
      tongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      //시공사 생성
      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      //협력사 2개
      partnerCompanyList = await Promise.all(
        Array.from({ length: 2 }, (k, v) => {
          const body = new CreatePartnerCompanyBodyDto();
          body.name = `(주)모리${v}`;
          body.businessRegisterNumber = `012345678${v}`;
          body.tongPlaceUUID = tongPlace.uuid;
          const files = {
            logoImg: [
              {
                fieldname: 'logoImg',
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
          jest
            .spyOn(multerService, 'uploadPublicFile')
            .mockImplementation(() => {
              return Promise.resolve('cloudfront img url');
            });
          jest
            .spyOn(multerService, 'uploadPrivateFile')
            .mockImplementation(() => {
              return Promise.resolve('private img url');
            });
          return partnerCompaniesController.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      // 첫 시공사, 현장 권한 업데이트
      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
        });

      //현장 출근 생성
      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '팀원';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = provider.user.uuid;
      team = await teamsService.createTeam(teamParams);
      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new CreateEmergencySirenSettingByContractorRoleParamsDto();
      params.contractorUUID = contractor.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      const emergencySirenBody = new CreateEmergencySirenSettingBodyDto();
      emergencySirenBody.emergencyShelter = '대피장소이름';
      emergencySirenBody.emergencyShelterCoordinates = new PointBaseDto({
        longitude: 180,
        latitude: 90,
      });
      emergencySirenBody.possibleInitiateStartedAt = possibleInitiateStartedAt;
      emergencySirenBody.possibleInitiateEndedAt = possibleInitiateEndedAt;
      emergencySirenBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      emergencySirenBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;
      const emergencySirenFiles = {
        images: [
          {
            fieldname: 'emergencySiren',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Array<Express.Multer.File>,
      };
      const emergencySirenSettingsEntity =
        await controller.createSettingByContractorRole(
          params,
          emergencySirenBody,
          emergencySirenFiles,
          mockContext.switchToHttp().getRequest() as any,
        );
      testEmergencySirenSettingsEntity =
        emergencySirenSettingsEntity.emergencySirenSetting;
    });
    //
    it('find Target / create escape target list spec', async () => {
      const tongPlaceAttendanceList0 = await Promise.all(
        //시공사 1개에 유저 2명
        Array.from({ length: 2 }, async (k, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date();
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
          body.affiliatedCompany = '(주)리모';
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.attendanceApproved = true;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = (userList[v] as User).uuid;

          await tongPlaceAttendancesService.createTongPlaceAttendance(params);

          const createContractorPermissionParams =
            new CreateContractorPermissionDto();
          createContractorPermissionParams.userUUID = (
            userList[v] as User
          ).uuid;
          createContractorPermissionParams.contractorUUID = contractor.uuid;
          createContractorPermissionParams.role = USER_TYPE.VIEWER;
          const contractorPermission =
            await contractorPermissionsService.createContractorPermission(
              createContractorPermissionParams,
            );
          const profileparam = new CreateContractorPermissionProfileDto();
          profileparam.userUUID = (userList[v] as User).uuid;
          profileparam.contractorUUID = contractor.uuid;
          const permissionProfile =
            await contractorPermissionProfilesService.createContractorPermissionProfile(
              profileparam,
            );
        }),
      );

      //협력사 1개당 유저 1명씩
      const tongPlaceAttendanceList1 = await Promise.all(
        Array.from({ length: 2 }, async (k, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date();
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
          body.affiliatedCompany = `(주)모리${v}`;
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompanyList[v].uuid;
          body.attendanceApproved = true;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = (userList[v + 2] as User).uuid;
          await tongPlaceAttendancesService.createTongPlaceAttendance(params);

          const createPartnerCompanyPermissionParams =
            new CreatePartnerCompanyPermissionDto();
          createPartnerCompanyPermissionParams.userUUID = params.userUUID;
          createPartnerCompanyPermissionParams.partnerCompanyUUID =
            partnerCompanyList[v].uuid;
          createPartnerCompanyPermissionParams.role = USER_TYPE.OWNER;
          const partnerCompanyPermission =
            await partnerCompanyPermissionsService.createPartnerCompanyPermission(
              createPartnerCompanyPermissionParams,
            );
          const profileParam = new CreatePartnerCompanyPermissionProfileDto();
          profileParam.userUUID = params.userUUID;
          profileParam.partnerCompanyUUID = partnerCompanyList[v].uuid;
          const result =
            await partnerCompanyPermissionProfilesService.createPartnerCompanyPermissionProfile(
              profileParam,
            );
        }),
      );

      const abody = new CreateTongPlaceAttendanceBodyDto();
      abody.attendanceTime = new Date();
      abody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      abody.attendanceApproved = false;
      abody.teamUUID = team.uuid;
      abody.jobTitleUUID = jobTitle.uuid;
      abody.tongPlaceUUID = tongPlace.uuid;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = abody;
      params.userUUID = provider.user.uuid;
      const tongPlaceAttendanceList2 =
        await tongPlaceAttendancesService.createTongPlaceAttendance(params);

      const initiatedAtLocalTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const initiateTimebyUTC = moment
        .tz(new Date(), 'UTC')
        .startOf('day')
        .toDate();

      const createParams = new CreateEmergencySirenParamsDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;

      const createBody = new CreateEmergencySirenDto();
      createBody.initiatorUUID = provider.user.uuid;
      createBody.initiatorPermissionProfileUUID =
        providerTongPlacePermissionProfile.uuid;
      createBody.initiatorPermissionProfileType = 'TongPlacePermissionProfile';
      createBody.accidentStateName = AccidentStateName.Activating;
      createBody.accidentState = AccidentState.Activating;
      createBody.initiatedAtLocal = initiatedAtLocalTime;
      createBody.initiatedAtUTC = initiateTimebyUTC;
      createBody.accidentLocationDescription = '위치 설명 텍스트';
      createBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      createBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;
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
      const siren = await controller.createEmergencySiren(
        createParams,
        createBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      let isError = null;
      try {
        await controller.createEmergencySiren(
          createParams,
          createBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(siren).toBeDefined();
      expect(siren.escapeTargetCount).toEqual(userSize);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ConflictException);
    });
    it('send message spec', async () => {
      const tongPlaceAttendanceList0 = await Promise.all(
        Array.from({ length: 2 }, async (k, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date();
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
          body.affiliatedCompany = '(주)리모';
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
          body.attendanceApproved = true;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = (userList[v] as User).uuid;

          await tongPlaceAttendancesService.createTongPlaceAttendance(params);

          const createContractorPermissionParams =
            new CreateContractorPermissionDto();
          createContractorPermissionParams.userUUID = (
            userList[v] as User
          ).uuid;
          createContractorPermissionParams.contractorUUID = contractor.uuid;
          createContractorPermissionParams.role = USER_TYPE.VIEWER;
          const contractorPermission =
            await contractorPermissionsService.createContractorPermission(
              createContractorPermissionParams,
            );
          const profileparam = new CreateContractorPermissionProfileDto();
          profileparam.userUUID = (userList[v] as User).uuid;
          profileparam.contractorUUID = contractor.uuid;
          const permissionProfile =
            await contractorPermissionProfilesService.createContractorPermissionProfile(
              profileparam,
            );
        }),
      );

      const tongPlaceAttendanceList1 = await Promise.all(
        Array.from({ length: 2 }, async (k, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date();
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
          body.affiliatedCompany = `(주)모리${v}`;
          body.teamUUID = team.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompanyList[v].uuid;
          body.attendanceApproved = true;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = (userList[v + 2] as User).uuid;
          await tongPlaceAttendancesService.createTongPlaceAttendance(params);

          const createPartnerCompanyPermissionParams =
            new CreatePartnerCompanyPermissionDto();
          createPartnerCompanyPermissionParams.userUUID = params.userUUID;
          createPartnerCompanyPermissionParams.partnerCompanyUUID =
            partnerCompanyList[v].uuid;
          createPartnerCompanyPermissionParams.role = USER_TYPE.OWNER;
          const partnerCompanyPermission =
            await partnerCompanyPermissionsService.createPartnerCompanyPermission(
              createPartnerCompanyPermissionParams,
            );
          const profileParam = new CreatePartnerCompanyPermissionProfileDto();
          profileParam.userUUID = params.userUUID;
          profileParam.partnerCompanyUUID = partnerCompanyList[v].uuid;
          const result =
            await partnerCompanyPermissionProfilesService.createPartnerCompanyPermissionProfile(
              profileParam,
            );
        }),
      );

      const abody = new CreateTongPlaceAttendanceBodyDto();
      abody.attendanceTime = new Date();
      abody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      abody.attendanceApproved = false;
      abody.teamUUID = team.uuid;
      abody.jobTitleUUID = jobTitle.uuid;
      abody.tongPlaceUUID = tongPlace.uuid;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = abody;
      params.userUUID = provider.user.uuid;
      const tongPlaceAttendanceList2 =
        await tongPlaceAttendancesService.createTongPlaceAttendance(params);

      const initiatedAtLocalTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const initiateTimebyUTC = moment
        .tz(new Date(), 'UTC')
        .startOf('day')
        .toDate();

      const createParams = new CreateEmergencySirenParamsDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;

      const createBody = new CreateEmergencySirenDto();
      createBody.initiatorUUID = provider.user.uuid;
      createBody.initiatorPermissionProfileUUID =
        providerTongPlacePermissionProfile.uuid;
      createBody.initiatorPermissionProfileType = 'TongPlacePermissionProfile';
      createBody.accidentStateName = AccidentStateName.Activating;
      createBody.accidentState = AccidentState.Activating;
      createBody.initiatedAtLocal = initiatedAtLocalTime;
      createBody.initiatedAtUTC = initiateTimebyUTC;
      createBody.accidentLocationDescription = '위치 설명 텍스트';
      createBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      createBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;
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

      //원본 코드에서는 token이 없으면 바로 escapeTargetList return, 여기에선 mocked token
      const targetUserList = await controller.createEmergencySiren(
        createParams,
        createBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      const messageTypeDto = new CreateFCMMessageTypeDto();
      messageTypeDto.topic = EmergencySirenSchema.getCollectionName();
      const messageParam = new CreateFCMMessageDto<EmergencySirenDocument>();

      messageParam.notification = {
        title: `임시 위급사이렌 제목`,
        body: `임시 위급사이렌 내용`,
      };
      messageParam.webpush = {
        notification: {
          title: `임시 위급사이렌 제목`,
          body: `임시 위급사이렌 내용`,
          lang: 'ko-KR',
          timestamp: Date.now(),
          vibrate: [200],
        },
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
              title: `임시 위급사이렌 제목`,
              body: `임시 위급사이렌 내용`,
            },
            sound: { name: '위급사이렌 사운드', critical: true, volume: 1.0 },
            category: 'NEW_MESSAGE_CATEGORY',
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `임시 위급사이렌 제목`,
          body: `임시 위급사이렌 내용`,
          priority: FCMNotificationPriorityEnum.max,
        },
      };
      const nodeENV = configService.get('NODE_ENV');
      const dryRun =
        nodeENV === Environment.Local || nodeENV === Environment.Test;
      messageTypeDto.tokens = mockDeviceTokens;

      const message = (await fcmService.generateFCMMessage(
        messageParam,
        messageTypeDto,
        FcmMessageTypeEnum.MULTICAST,
      )) as FCMMulticastMessage<EmergencySirenDocument>;
      expect(message).toBeInstanceOf(FCMMulticastMessage);

      let callCount = 0;
      jest
        .spyOn(fcmService, 'sendMessage')
        .mockImplementation(
          async (params: FCMMulticastMessage<any>, dryRun?: boolean) => {
            if (callCount === 0) {
              callCount += 1;
              const responses = params.tokens.map((token) => {
                const sendResponse: SendResponse = {
                  error: undefined,
                  messageId: token,
                  success: true,
                };
                return sendResponse;
              });
              const response: BatchResponse = {
                failureCount: 0,
                responses,
                successCount: responses.length,
              };
              return Promise.resolve(response);
            } else if (callCount === 1) {
              callCount += 1;
              const responses = params.tokens.map((token) => {
                const sendResponse: SendResponse = {
                  error: {
                    code: 429,
                    message: 'TooManyRequest',
                    toJSON: JSON.parse(JSON.stringify(this)),
                  } as unknown as FirebaseError,
                  messageId: token,
                  success: false,
                };
                return sendResponse;
              });
              const response: BatchResponse = {
                failureCount: responses.length,
                responses,
                successCount: 0,
              };
              return Promise.resolve(response);
            }
            return Promise.reject(
              new BadRequestException({
                message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid parameter`,
              }),
            );
          },
        );
      const result = await fcmService.sendMulticastMessageList([message]);
      expect(result).toBeDefined();
    });
  });
  describe(`${EmergencySirensController.name} createEmergencySiren spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let jobTitle;
    let team;
    let testEmergencySirenSettingsEntity;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;
    let userList;
    let partnerCompanyList;
    const userSize = 4;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01012345677',
      );
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01044445555',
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

      //현장 생성(provider)
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-01-01');
      body.constructionEndDate = new Date('2050-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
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
      tongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      //시공사 생성
      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      // 첫 시공사, 현장 권한 업데이트
      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
        });

      //현장 출근 생성
      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '팀원';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = provider.user.uuid;
      team = await teamsService.createTeam(teamParams);
      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new CreateEmergencySirenSettingByContractorRoleParamsDto();
      params.contractorUUID = contractor.uuid;
      params.tongPlaceUUID = tongPlace.uuid;
      const emergencySirenBody = new CreateEmergencySirenSettingBodyDto();
      emergencySirenBody.emergencyShelter = '대피장소이름';
      emergencySirenBody.emergencyShelterCoordinates = new PointBaseDto({
        longitude: 180,
        latitude: 90,
      });
      emergencySirenBody.possibleInitiateStartedAt = possibleInitiateStartedAt;
      emergencySirenBody.possibleInitiateEndedAt = possibleInitiateEndedAt;
      emergencySirenBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      emergencySirenBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;
      const emergencySirenFiles = {
        images: [
          {
            fieldname: 'emergencySiren',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          },
        ] as unknown as Array<Express.Multer.File>,
      };
      const emergencySirenSettingsEntity =
        await controller.createSettingByContractorRole(
          params,
          emergencySirenBody,
          emergencySirenFiles,
          mockContext.switchToHttp().getRequest() as any,
        );
      testEmergencySirenSettingsEntity =
        emergencySirenSettingsEntity.emergencySirenSetting;
    });

    it('create Emergency Siren spec', async () => {
      const abody = new CreateTongPlaceAttendanceBodyDto();
      abody.attendanceTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      abody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      abody.attendanceApproved = false;
      abody.teamUUID = team.uuid;
      abody.jobTitleUUID = jobTitle.uuid;
      abody.tongPlaceUUID = tongPlace.uuid;
      abody.contractorUUID = contractor.uuid;
      abody.contractorRole = USER_TYPE.OWNER;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = abody;
      params.userUUID = provider.user.uuid;
      const tongPlaceAttendanceList =
        await tongPlaceAttendancesService.createTongPlaceAttendance(params);

      const createParams = new CreateEmergencySirenParamsDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;

      const createBody = new CreateEmergencySirenBodyDto();
      createBody.accidentLocationDescription = '위치 설명 텍스트';
      createBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      createBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;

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
      const result = await controller.createEmergencySiren(
        createParams,
        createBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
    });
    it('should not create emergency siren when no user', async () => {
      const abody = new CreateTongPlaceAttendanceBodyDto();
      abody.attendanceTime = moment
        .tz(new Date('2012-12-01'), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      abody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      abody.attendanceApproved = false;
      abody.teamUUID = team.uuid;
      abody.jobTitleUUID = jobTitle.uuid;
      abody.tongPlaceUUID = tongPlace.uuid;
      abody.contractorUUID = contractor.uuid;
      abody.contractorRole = USER_TYPE.OWNER;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = abody;
      params.userUUID = provider.user.uuid;
      const tongPlaceAttendanceList =
        await tongPlaceAttendancesService.createTongPlaceAttendance(params);

      const createParams = new CreateEmergencySirenParamsDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;

      const createBody = new CreateEmergencySirenBodyDto();
      createBody.accidentLocationDescription = '위치 설명 텍스트';
      createBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      createBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;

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
      let isError = null;
      try {
        const result = await controller.createEmergencySiren(
          createParams,
          createBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren. no users avaliable for create`,
      );
    });

    it('cannot create Emergency Siren due to national holiday issue', async () => {
      //5월 6일 출근 유저 1명 생성
      const abody = new CreateTongPlaceAttendanceBodyDto();
      abody.attendanceTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      abody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      abody.attendanceApproved = false;
      abody.teamUUID = team.uuid;
      abody.jobTitleUUID = jobTitle.uuid;
      abody.tongPlaceUUID = tongPlace.uuid;
      abody.contractorUUID = contractor.uuid;
      abody.contractorRole = USER_TYPE.OWNER;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = abody;
      params.userUUID = provider.user.uuid;
      await tongPlaceAttendancesService.createTongPlaceAttendance(params);

      jest
        .spyOn(emergencySirensService, 'checkHoliday')
        .mockImplementation((params: CheckHolidayDto) => {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren due to national holiday issue`,
          });
        });

      const createParams = new CreateEmergencySirenParamsDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;

      const createBody = new CreateEmergencySirenBodyDto();
      createBody.accidentLocationDescription = '위치 설명 텍스트';
      createBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      createBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;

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
      let isError = null;
      try {
        await controller.createEmergencySiren(
          createParams,
          createBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren due to national holiday issue`,
      );
    });

    //주말에 위급사이렌 생성 시 error 처리
    it('cannot create Emergency Siren due to weekend issue', async () => {
      //5월 5일 출근 유저 1명 생성
      const abody = new CreateTongPlaceAttendanceBodyDto();
      abody.attendanceTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      abody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      abody.attendanceApproved = false;
      abody.teamUUID = team.uuid;
      abody.jobTitleUUID = jobTitle.uuid;
      abody.tongPlaceUUID = tongPlace.uuid;
      abody.contractorUUID = contractor.uuid;
      abody.contractorRole = USER_TYPE.OWNER;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = abody;
      params.userUUID = provider.user.uuid;
      await tongPlaceAttendancesService.createTongPlaceAttendance(params);
      jest
        .spyOn(emergencySirensService, 'checkHoliday')
        .mockImplementation((params: CheckHolidayDto) => {
          throw new BadRequestException({
            message: `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren due to weekend issue`,
          });
        });
      const createParams = new CreateEmergencySirenParamsDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;

      const createBody = new CreateEmergencySirenBodyDto();
      createBody.accidentLocationDescription = '위치 설명 텍스트';
      createBody.initiateMode = EmergencySettingsMode.WEEK_DAYS_ONLY;
      createBody.initiateModeNumber =
        EmergencySettingsModeNumber.WEEK_DAYS_ONLY;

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
      let isError = null;
      try {
        const result = await controller.createEmergencySiren(
          createParams,
          createBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren due to weekend issue`,
      );
    });
  });
  describe(`${EmergencySirensController.name} getEmergencySirenForStateCheck,
     getEscapeTargetUsers,
     getOneEscapeTargetUserDetail,
     getEscapeTargetUsersSpecificOrg,
     findOneEmergencySirenDetailForContractor,
     findOneEmergencySirenDetailForPartnerCompany,
     findOneEmergencySirenDetailForTongPlace,
     addLocationsToEscapeTargetUser,
     updateEscapeStateToEscapeTargetUser,
     findContractorEmergencySirenListWithAggregatedEscapeTargetCount,
     findPartnerCompanyEmergencySirenListWithAggregatedEscapeTargetCount spec`, () => {
    const dummyUserUUIDListLength = 80;
    const dummyInitiatorParams = {
      initiatorName: '발동자',
      initiatorPhone: '01000000000',
      initiatorJobTitle: '발동자 직책직종',
      initiatorAffiliatedCompany: '발동자 소속회사',
      initiatorUUID: generateUUID(),
      initiatorPermissionProfileUUID: generateUUID(),
      initiatorPermissionProfileType:
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
    };
    const dummyTongPlaceParam = {
      uuid: generateUUID(),
      name: '더미현장',
    };
    const dummyContractorParam = {
      uuid: generateUUID(),
      name: '더미 시공사',
    };
    const dummyUserUUIDList = Array.from(
      { length: dummyUserUUIDListLength },
      () => generateUUID(),
    );
    const targetUserTongPlaceAttendances = dummyUserUUIDList.map((uuid) => {
      return plainToInstance(TongPlaceAttendance, {
        uuid: generateUUID(),
        user: { uuid, name: '더미유저', profile: { name: '더미유저' } },
        tongPlace: dummyTongPlaceParam,
        affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
        contractorUUID: dummyContractorParam.uuid,
        contractorRole: USER_TYPE.CO_OWNER,
        attendanceDateLocal: new Date(),
        attendanceTime: new Date(),
        attendanceDateUTC: new Date(),
        leaveWorkTime: new Date(),
        leaveWorkDateUTC: new Date(),
        affiliatedCompany: dummyContractorParam.name, // 소속회사
        attendanceApproved: true,
        isFirstAttendance: false,
        role: USER_TYPE.CO_OWNER,
      });
    });

    let dummyEmergencySiren: EmergencySirenDocument;
    let dummyEscapeTargetUsers: Array<EscapeTargetDocument>;
    let dummyEscapeTargetCount: number;
    beforeEach(async () => {
      dummyEmergencySiren = await emergencySirensService.createEmergencySiren(
        new CreateEmergencySirenDto({
          accidentState: AccidentState.Activating,
          accidentStateName: AccidentStateName.Activating,
          contractorUUID: dummyContractorParam.uuid,
          tongPlaceName: dummyTongPlaceParam.name,
          accidentLocationDescription: '사고설명',
          ...dummyInitiatorParams,
          initiateMode: EmergencySettingsMode.ALL_DAYS,
          initiateModeNumber: EmergencySettingsModeNumber.ALL_DAYS,
          initiatedAtLocal: new Date(),
          initiatedAtUTC: new Date(),
          tongPlaceUUID: dummyTongPlaceParam.uuid,
        }),
      );
      jest
        .spyOn(contractorPermissionProfilesService, 'findForSendEmergencySiren')
        .mockImplementation(() => {
          return Promise.resolve(
            plainToInstance(
              ContractorPermissionProfile,
              dummyUserUUIDList.map((userUUID) => {
                return {
                  uuid: generateUUID(),
                  userUUID,
                  name: '더미더미',
                  contractorUUID: dummyContractorParam.uuid,
                  contractor: {
                    ...dummyContractorParam,
                  },
                  permissionProfileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  phone: '01000000000',
                  team: {
                    uuid: generateUUID(),
                    name: '더미팀',
                  },
                };
              }),
            ),
          );
        });
      jest
        .spyOn(
          partnerCompanyPermissionProfilesService,
          'findForSendEmergencySiren',
        )
        .mockImplementation(() => {
          return Promise.resolve(
            plainToInstance(PartnerCompanyPermissionProfile, []),
          );
        });
      const { escapeTargetCount, escapeTargetList } =
        await emergencySirensService.createEscapeTargetByTongPlaceAttendances(
          dummyTongPlaceParam.uuid,
          targetUserTongPlaceAttendances,
          dummyEmergencySiren,
          contractorPermissionProfilesService,
          partnerCompanyPermissionProfilesService,
        );
      dummyEscapeTargetUsers = escapeTargetList;
      dummyEscapeTargetCount = escapeTargetCount;
    });
    it('getEmergencySirenForStateCheck should return emergencySiren', async () => {
      const response = await controller.getEmergencySirenForStateCheck(
        new GetEmergencySirenForStateCheckParamsDto({
          tongPlaceUUID: dummyTongPlaceParam.uuid,
          emergencySirenId: dummyEmergencySiren._id,
        }),
      );
      expect(response).toBeDefined();
      expect(response).not.toBeNull();
      expect(response.emergencySiren).toBeDefined();
      expect(response.emergencySiren).not.toBeNull();
      expect(response.emergencySiren._id.toString()).toEqual(
        dummyEmergencySiren._id.toString(),
      );
    });
  });
});
