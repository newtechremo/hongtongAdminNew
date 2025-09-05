import { EmergencySirensService } from './emergency-sirens.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { delay, Queue } from 'bullmq';
import { UsersController } from '../users/users.controller';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { ContractorAttendancesController } from '../contractor-attendances/contractor-attendances.controller';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorsService } from '../contractors/contractors.service';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
import { HttpService } from '@nestjs/axios';
import { FcmService } from './fcm.service';
import { FilesService } from '../files/files.service';
import { NationalHolidaysService } from '../national-holidays/national-holidays.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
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
import { EmergencySirenSettingsEntity } from './entities/emergency-siren-setting.entity';
import { File } from '../files/entities/file.entity';
import { NationalHoliday } from '../national-holidays/entities/national-holiday.entity';
import mongoose, { Model, Types } from 'mongoose';
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from '../documents/schemas/risk-assessment-document.schema';
import {
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
} from '../documents/schemas/first-risk-assessment-document.schema';
import {
  RegularRiskAssessmentDocument,
  RegularRiskAssessmentDocumentDocument,
} from '../documents/schemas/regular-risk-assessment-document.schema';
import {
  FirstConstructionRiskLevelTypeItemDocument,
  FirstConstructionRiskLevelTypeItemSchema,
} from '../documents/schemas/first-construction-risk-level-type-item.schema';
import {
  ConstructionFrequencyTypeItemDocument,
  ConstructionFrequencyTypeItemSchema,
} from '../documents/schemas/construction-frequency-type-item.schema';
import {
  RiskCategoryItemDocument,
  RiskCategoryItemSchema,
} from '../risk-categories/schemas/risk-category-item.schema';
import {
  MajorRiskCategoryItemDocument,
  MajorRiskCategoryItemSchema,
} from '../risk-categories/schemas/major-risk-category-item.schema';
import {
  SubRiskCategoryItemDocument,
  SubRiskCategoryItemSchema,
} from '../risk-categories/schemas/sub-risk-category-item.schema';
import {
  OccasionalSubRiskCategoryItemDocument,
  OccasionalSubRiskCategoryItemSchema,
} from '../risk-categories/schemas/occasional-sub-risk-category-item.schema';
import {
  RiskFactorCategoryItemDocument,
  RiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/risk-factor-category-item.schema';
import {
  FirstAssessmentRiskFactorCategoryItemDocument,
  FirstAssessmentRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/first-assessment-risk-factor-category-item.schema';
import { OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument } from '../risk-categories/schemas/occasional-assessment-frequency-risk-factor-category-item.schema';
import {
  OccasionalAssessmentLevelRiskFactorCategoryItemDocument,
  OccasionalAssessmentLevelRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/occasional-assessment-level-risk-factor-category-item.schema';
import {
  RiskCounterMeasureCategoryItemDocument,
  RiskCounterMeasureCategoryItemSchema,
} from '../risk-categories/schemas/risk-counter-measure-category-item.schema';
import {
  OccasionalRiskAssessmentDocument,
  OccasionalRiskAssessmentDocumentDocument,
} from '../documents/schemas/occasional-risk-assessment-document.schema';
import {
  OccasionalRiskLevelConstructionTypeItemDocument,
  OccasionalRiskLevelConstructionTypeItemSchema,
} from '../documents/schemas/occasioanl-risk-level-construction-type-item.schema';
import {
  ConstructionTypeItemDocument,
  ConstructionTypeItemSchema,
} from '../documents/schemas/construction-type-item.schema';
import {
  PermissionProfileAndAttendanceInfoTypeEnum,
  ReviewItemDocument,
  ReviewItemSchema,
} from '../documents/schemas/review-item.schema';
import {
  TakeActorDocument,
  TakeActorSchema,
} from '../documents/schemas/take-actor.schema';
import {
  AcceptTargetItemDocument,
  AcceptTargetItemSchema,
} from '../documents/schemas/accept-target-item.schema';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from '../documents/schemas/simple-text-item-schema';
import {
  OptionalInformationItemDocument,
  OptionalInformationItemSchema,
} from '../documents/schemas/optional-information-item.schema';
import {
  EmergencySirenDocument,
  EmergencySirenSchema,
} from './schemas/emergency-siren.schema';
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
import { DocumentsController } from '../documents/documents.controller';
import { NationalHolidaysController } from '../national-holidays/national-holidays.controller';
import { emergencySirensProviders } from '../../group-providers/emergency-sirens.providers';
import { documentsProviders } from '../../group-providers/documents.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { nationalHolidaysProvider } from '../national-holidays/national-holidays.provider';
import { DatabaseModule } from '../../database/database.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import { EmergencySirensModule } from './emergency-sirens.module';
import { AwsModule } from '../../aws/aws.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { NationalHolidaysModule } from '../national-holidays/national-holidays.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import {
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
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
  NATIONAL_HOLLI_DAYS_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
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
import { app } from 'firebase-admin';
import { EmergencySirenTargetUsersService } from './emergency-siren-target-users.service';
import { generateUUID } from '../../utils/UUIDUtils';
import { CreateEmergencySirenDto } from './dto/create-emergency-siren.dto';
import { AccidentState, AccidentStateName } from './enum/emergency-siren.enum';
import {
  EmergencySettingsMode,
  EmergencySettingsModeNumber,
} from './enum/emergency-settings.enum';
import {
  AddLocationsToEscapeTargetUserDto,
  GetEscapeTargetUsersSpecificOrgDto,
  GetOneEscapeTargetUserDetailDto,
  UpdateEscapeStateToEscapeTargetUserDto,
} from './dto/target-user.dto';
import { PointBaseDto } from './dto/remo-coordinate-base.dto';
import { plainToInstance } from 'class-transformer';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import {
  EscapeTargetDocument,
  EscapeTargetSchema,
} from './schemas/escape-target.schema';
import {
  CursorDirectionEnum,
  MongoCursorWithUpdatedAtDto,
} from '../../base/pageNation';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('EmergencySirenTargetUsersService spec', () => {
  let service: EmergencySirenTargetUsersService;
  let emergencySirensService: EmergencySirensService;
  let module: TestingModule;
  let dataSource: DataSource;
  let fcmApp: App;
  let logger: RemoLogger;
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
  let partnerCompaniesController: PartnerCompaniesController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let contractorAttendanceController: ContractorAttendancesController;
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let approvalLinesService: ApprovalLinesService;
  let approvalItemsService: ApprovalItemsService;
  let httpService: HttpService;
  let fcmService: FcmService;
  let filesService: FilesService;
  let nationalHolidaysService: NationalHolidaysService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;
  let tongPlaceAttendancesService: TongPlaceAttendancesService;
  let contractorPermissionProfilesService: ContractorPermissionProfilesService;
  let partnerCompanyPermissionProfilesService: PartnerCompanyPermissionProfilesService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;

  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;

  let partnerCompanyRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfileRepository: Repository<PartnerCompanyPermissionProfile>;
  let partnerCompanyAttendanceRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceInfoRepository: Repository<PartnerCompanyAttendanceInfo>;
  let partnerCompanyAttendanceCountRepository: Repository<PartnerCompanyAttendanceCount>;

  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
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
  let riskAssessmentModel: Model<RiskAssessmentDocumentDocument>;
  let firstRiskAssessmentModel: Model<FirstRiskAssessmentDocumentDocument>;
  let regularRiskAssessmentModel: Model<RegularRiskAssessmentDocumentDocument>;
  let firstConstructionRiskLevelTypeItemModel: Model<FirstConstructionRiskLevelTypeItemDocument>;
  let constructionFrequencyTypeItemModel: Model<ConstructionFrequencyTypeItemDocument>;
  let riskCategoryItemModel: Model<RiskCategoryItemDocument>;

  let majorRiskCategoryItemModel: Model<MajorRiskCategoryItemDocument>;
  let subRiskCategoryItemModel: Model<SubRiskCategoryItemDocument>;
  let occasionalSubRiskCategoryItemModel: Model<OccasionalSubRiskCategoryItemDocument>;
  let riskFactorCategoryItemModel: Model<RiskFactorCategoryItemDocument>;
  let firstAssessmentRiskFactorCategoryItemModel: Model<FirstAssessmentRiskFactorCategoryItemDocument>;
  let occasionalAssessmentFrequencyRiskFactorCategoryItemModel: Model<OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument>;
  let occasionalAssessmentLevelRiskFactorCategoryItemModel: Model<OccasionalAssessmentLevelRiskFactorCategoryItemDocument>;
  let riskCounterMeasureCategoryItemModel: Model<RiskCounterMeasureCategoryItemDocument>;
  let occasionalRiskAssessmentDocumentModel: Model<OccasionalRiskAssessmentDocumentDocument>;
  let occasionalConstructionTypeItemModel: Model<OccasionalRiskLevelConstructionTypeItemDocument>;
  let constructionTypeItemModel: Model<ConstructionTypeItemDocument>;
  let reviewItemDocumentModel: Model<ReviewItemDocument>;
  let takeActorDocumentModel: Model<TakeActorDocument>;
  let acceptTargetItemDocumentModel: Model<AcceptTargetItemDocument>;
  let simpleTextItemDocumentModel: Model<SimpleTextItemDocument>;
  let optionalInformationItemDocumentModel: Model<OptionalInformationItemDocument>;
  let emergencySirenDocumentModel: Model<EmergencySirenDocument>;
  let escapeTargetDocumentModel: Model<EscapeTargetDocument>;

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
        DocumentsController,
        TongPlacesController,
        PartnerCompaniesController,
        UsersController,
        TongPlaceAttendancesController,
        ContractorAttendancesController,
        NationalHolidaysController,
      ],
      providers: [
        ...emergencySirensProviders,
        ...documentsProviders,
        ...tongPlaceAttendancesProviders,
        ...contractorAttendancesProviders,
        ...tongPlacesProviders,
        ...usersProviders,
        ...nationalHolidaysProvider,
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
    dataSource = module.get<DataSource>(DATA_SOURCE);
    fcmApp = module.get<App>(FCM);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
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
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    contractorAttendanceController =
      module.get<ContractorAttendancesController>(
        ContractorAttendancesController,
      );

    service = module.get<EmergencySirenTargetUsersService>(
      EmergencySirenTargetUsersService,
    );
    emergencySirensService = module.get<EmergencySirensService>(
      EmergencySirensService,
    );
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    approvalLinesService =
      module.get<ApprovalLinesService>(ApprovalLinesService);
    approvalItemsService =
      module.get<ApprovalItemsService>(ApprovalItemsService);
    httpService = module.get<HttpService>(HttpService);
    fcmService = module.get<FcmService>(FcmService);
    filesService = module.get<FilesService>(FilesService);
    nationalHolidaysService = module.get<NationalHolidaysService>(
      NationalHolidaysService,
    );
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);
    tongPlaceAttendancesService = module.get<TongPlaceAttendancesService>(
      TongPlaceAttendancesService,
    );
    contractorPermissionProfilesService =
      module.get<ContractorPermissionProfilesService>(
        ContractorPermissionProfilesService,
      );
    partnerCompanyPermissionProfilesService =
      module.get<PartnerCompanyPermissionProfilesService>(
        PartnerCompanyPermissionProfilesService,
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

    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    contractorAttendanceInfosRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);
    contractorAttendanceCountsRepository = module.get<
      Repository<ContractorAttendanceCount>
    >(CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY);

    partnerCompanyRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyPermissionRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfileRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);

    partnerCompanyAttendanceRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    partnerCompanyAttendanceInfoRepository = module.get<
      Repository<PartnerCompanyAttendanceInfo>
    >(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY);
    partnerCompanyAttendanceCountRepository = module.get<
      Repository<PartnerCompanyAttendanceCount>
    >(PARTNER_COMPANY_ATTENDANCE_COUNTS_REPOSITORY);

    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);

    tongPlaceAttendanceCountsRepository = module.get<
      Repository<TongPlaceAttendanceCount>
    >(TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY);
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

    nationalHolidayRepository = module.get<Repository<NationalHoliday>>(
      NATIONAL_HOLLI_DAYS_REPOSITORY,
    );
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
    riskAssessmentModel = module.get<Model<RiskAssessmentDocumentDocument>>(
      RiskAssessmentDocument.getModelInjectName(),
    );
    firstRiskAssessmentModel = module.get<
      Model<FirstRiskAssessmentDocumentDocument>
    >(FirstRiskAssessmentDocument.getModelInjectName());
    regularRiskAssessmentModel = module.get<
      Model<RegularRiskAssessmentDocumentDocument>
    >(RegularRiskAssessmentDocument.getModelInjectName());

    firstConstructionRiskLevelTypeItemModel = module.get<
      Model<FirstConstructionRiskLevelTypeItemDocument>
    >(FirstConstructionRiskLevelTypeItemSchema.getModelInjectName());
    constructionFrequencyTypeItemModel = module.get<
      Model<ConstructionFrequencyTypeItemDocument>
    >(ConstructionFrequencyTypeItemSchema.getModelInjectName());
    riskCategoryItemModel = module.get<Model<RiskCategoryItemDocument>>(
      RiskCategoryItemSchema.getModelInjectName(),
    );
    majorRiskCategoryItemModel = module.get<
      Model<MajorRiskCategoryItemDocument>
    >(MajorRiskCategoryItemSchema.getModelInjectName());
    subRiskCategoryItemModel = module.get<Model<SubRiskCategoryItemDocument>>(
      SubRiskCategoryItemSchema.getModelInjectName(),
    );
    occasionalSubRiskCategoryItemModel = module.get<
      Model<OccasionalSubRiskCategoryItemDocument>
    >(OccasionalSubRiskCategoryItemSchema.getModelInjectName());
    riskFactorCategoryItemModel = module.get<
      Model<RiskFactorCategoryItemDocument>
    >(RiskFactorCategoryItemSchema.getModelInjectName());
    firstAssessmentRiskFactorCategoryItemModel = module.get<
      Model<FirstAssessmentRiskFactorCategoryItemDocument>
    >(FirstAssessmentRiskFactorCategoryItemSchema.getModelInjectName());
    riskCounterMeasureCategoryItemModel = module.get<
      Model<RiskCounterMeasureCategoryItemDocument>
    >(RiskCounterMeasureCategoryItemSchema.getModelInjectName());
    occasionalAssessmentLevelRiskFactorCategoryItemModel = module.get<
      Model<OccasionalAssessmentLevelRiskFactorCategoryItemDocument>
    >(
      OccasionalAssessmentLevelRiskFactorCategoryItemSchema.getModelInjectName(),
    );

    occasionalRiskAssessmentDocumentModel = module.get<
      Model<OccasionalRiskAssessmentDocumentDocument>
    >(OccasionalRiskAssessmentDocument.getModelInjectName());
    occasionalConstructionTypeItemModel = module.get<
      Model<OccasionalRiskLevelConstructionTypeItemDocument>
    >(OccasionalRiskLevelConstructionTypeItemSchema.getModelInjectName());

    constructionTypeItemModel = module.get<Model<ConstructionTypeItemDocument>>(
      ConstructionTypeItemSchema.getModelInjectName(),
    );
    reviewItemDocumentModel = module.get<Model<ReviewItemDocument>>(
      ReviewItemSchema.getModelInjectName(),
    );
    takeActorDocumentModel = module.get<Model<TakeActorDocument>>(
      TakeActorSchema.getModelInjectName(),
    );
    acceptTargetItemDocumentModel = module.get<Model<AcceptTargetItemDocument>>(
      AcceptTargetItemSchema.getModelInjectName(),
    );
    simpleTextItemDocumentModel = module.get<Model<SimpleTextItemDocument>>(
      SimpleTextItemSchema.getModelInjectName(),
    );
    optionalInformationItemDocumentModel = module.get<
      Model<OptionalInformationItemDocument>
    >(OptionalInformationItemSchema.getModelInjectName());
    emergencySirenDocumentModel = module.get<Model<EmergencySirenDocument>>(
      EmergencySirenSchema.getModelInjectName(),
    );
    escapeTargetDocumentModel = module.get<Model<EscapeTargetDocument>>(
      EscapeTargetSchema.getModelInjectName(),
    );
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await fcmApp.delete();
    await Promise.all([
      paymentQueue.close(),
      attendanceQueue.close(),
      fcmQueue.close(),
      tongPlaceStateQueue.close(),
      userRemoveQueue.close(),
      initializationQueue.close(),
    ]);
    await delay(300);
    await Promise.all([
      paymentProcessor.worker.close(),
      attendanceProcessor.worker.close(),
      fcmProcessor.worker.close(),
      tongPlaceStateProcessor.worker.close(),
      userRemoveProcessor.worker.close(),
      initializationProcessor.worker.close(),
    ]);
    await Promise.all([
      constructionTypeItemModel.deleteMany({ _id: { $ne: null } }),
      reviewItemDocumentModel.deleteMany({ _id: { $ne: null } }),
      takeActorDocumentModel.deleteMany({ _id: { $ne: null } }),
      acceptTargetItemDocumentModel.deleteMany({ _id: { $ne: null } }),
      simpleTextItemDocumentModel.deleteMany({ _id: { $ne: null } }),
      optionalInformationItemDocumentModel.deleteMany({ _id: { $ne: null } }),
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      occasionalRiskAssessmentDocumentModel.deleteMany({ _id: { $ne: null } }),
      occasionalConstructionTypeItemModel.deleteMany({
        _id: { $ne: null },
      }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      riskCategoryItemModel.deleteMany({
        _id: { $ne: null },
      }),

      majorRiskCategoryItemModel.deleteMany({
        _id: { $ne: null },
      }),
      subRiskCategoryItemModel.deleteMany({
        _id: { $ne: null },
      }),
      riskFactorCategoryItemModel.deleteMany({
        _id: { $ne: null },
      }),
      riskCounterMeasureCategoryItemModel.deleteMany({
        _id: { $ne: null },
      }),

      firstConstructionRiskLevelTypeItemModel.deleteMany({
        _id: { $ne: null },
      }),
      emergencySirenDocumentModel.deleteMany({
        _id: { $ne: null },
      }),
      escapeTargetDocumentModel.deleteMany({ _id: { $ne: null } }),
      constructionFrequencyTypeItemModel.deleteMany({ _id: { $ne: null } }),
      firstRiskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentModel.deleteMany({ _id: { $ne: null } }),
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
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    await partnerCompanyPermissionProfileRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceCountRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendanceInfoRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendanceRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) });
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
    //national holiday
    await nationalHolidayRepository.delete({ uuid: Not(IsNull()) });
    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${EmergencySirenTargetUsersService.name} addLocationHistoryToUser, findEscapeTargetUsersSpecificOrg, findEscapeTargetUserByEmergencySirenId, updateEscapeStateToUser, getOneEscapeTargetUserForDetail spec`, () => {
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
    it('addLocationHistoryToUser should return points inserted EscapeTargetDocument', async () => {
      const pointsLength = 200000;
      const userUUID = dummyUserUUIDList[0];
      const escapeTargetUser = await service.addLocationHistoryToUser(
        new AddLocationsToEscapeTargetUserDto({
          emergencySirenId: dummyEmergencySiren._id,
          points: Array.from(
            { length: pointsLength },
            () =>
              new PointBaseDto({
                latitude:
                  Math.random() > 0.5
                    ? Math.random() * 90
                    : Math.random() * -90,
                longitude:
                  Math.random() > 0.5
                    ? Math.random() * 180
                    : Math.random() * -180,
              }),
          ),
          userUUID,
        }),
      );
      expect(escapeTargetUser).toBeDefined();
      expect(escapeTargetUser).not.toBeNull();
      expect(escapeTargetUser.userUUID).toEqual(userUUID);
      expect(escapeTargetUser.role).toBeDefined();
      expect(escapeTargetUser.locationHistory).toBeInstanceOf(Array);
      expect(escapeTargetUser.locationHistory.length).toEqual(pointsLength);
    });
    it('addLocationHistoryToUser should return points null when not found EscapeTargetDocument', async () => {
      const pointsLength = 10;
      const escapeTargetUser = await service.addLocationHistoryToUser(
        new AddLocationsToEscapeTargetUserDto({
          emergencySirenId: dummyEmergencySiren._id,
          points: Array.from(
            { length: pointsLength },
            () =>
              new PointBaseDto({
                latitude:
                  Math.random() > 0.5
                    ? Math.random() * 90
                    : Math.random() * -90,
                longitude:
                  Math.random() > 0.5
                    ? Math.random() * 180
                    : Math.random() * -180,
              }),
          ),
          userUUID: generateUUID(),
        }),
      );
      expect(escapeTargetUser).toBeDefined();
      expect(escapeTargetUser).toBeNull();
    });
    it('findEscapeTargetUsersSpecificOrg should return EscapeTargetDocument list', async () => {
      const result = await service.findEscapeTargetUsersSpecificOrg(
        new GetEscapeTargetUsersSpecificOrgDto({
          emergencySirenId: dummyEmergencySiren._id,
          tongPlaceUUID: dummyTongPlaceParam.uuid,
        }),
      );
      expect(result).toBeDefined();
      expect(result).toBeInstanceOf(Array);
      expect(result.length).toEqual(4);
      const [escapeTargetUsers, totalCount, isEscapedCount, isNotEscapedCount] =
        result;
      expect(escapeTargetUsers).toBeDefined();
      expect(escapeTargetUsers).toBeInstanceOf(Array);
      expect(escapeTargetUsers.length).toEqual(20);
      expect(totalCount).toEqual(dummyEscapeTargetCount);
      expect(isEscapedCount).toEqual(0);
      expect(isNotEscapedCount).toEqual(dummyEscapeTargetCount);
      const cursorId = escapeTargetUsers[escapeTargetUsers.length - 1]._id;

      const afterData = await service.findEscapeTargetUsersSpecificOrg(
        new GetEscapeTargetUsersSpecificOrgDto({
          emergencySirenId: dummyEmergencySiren._id,
          tongPlaceUUID: dummyTongPlaceParam.uuid,
          cursor: new MongoCursorWithUpdatedAtDto({
            _id: cursorId,
            direction: CursorDirectionEnum.after,
          }),
        }),
      );
      expect(afterData).toBeDefined();
      expect(afterData).toBeInstanceOf(Array);
      expect(afterData.length).toEqual(4);
      const [
        afterEscapeTargetUsers,
        afterTotalCount,
        afterIsEscapedCount,
        afterIsNotEscapedCount,
      ] = afterData;
      expect(afterEscapeTargetUsers).toBeDefined();
      expect(afterEscapeTargetUsers).toBeInstanceOf(Array);
      expect(afterEscapeTargetUsers.length).toEqual(20);
      expect(afterTotalCount).toEqual(dummyEscapeTargetCount);
      expect(afterIsEscapedCount).toEqual(0);
      expect(afterIsNotEscapedCount).toEqual(dummyEscapeTargetCount);
      expect(
        cursorId.toString() > afterEscapeTargetUsers[0]._id.toString(),
      ).toBeTruthy();
      const beforeCursorId = afterEscapeTargetUsers[0]._id;
      const beforeData = await service.findEscapeTargetUsersSpecificOrg(
        new GetEscapeTargetUsersSpecificOrgDto({
          emergencySirenId: dummyEmergencySiren._id,
          tongPlaceUUID: dummyTongPlaceParam.uuid,
          cursor: new MongoCursorWithUpdatedAtDto({
            _id: beforeCursorId,
            direction: CursorDirectionEnum.before,
          }),
        }),
      );
      expect(beforeData).toBeDefined();
      expect(beforeData).toBeInstanceOf(Array);
      expect(beforeData.length).toEqual(4);
      const [
        beforeEscapeTargetUsers,
        beforeTotalCount,
        beforeIsEscapedCount,
        beforeIsNotEscapedCount,
      ] = beforeData;
      expect(beforeEscapeTargetUsers).toBeDefined();
      expect(beforeEscapeTargetUsers).toBeInstanceOf(Array);
      expect(beforeEscapeTargetUsers.length).toEqual(20);
      expect(beforeTotalCount).toEqual(dummyEscapeTargetCount);
      expect(beforeIsEscapedCount).toEqual(0);
      expect(beforeIsNotEscapedCount).toEqual(dummyEscapeTargetCount);
      escapeTargetUsers.forEach((escapeTargetUser, index) => {
        expect(escapeTargetUsers[index]._id).toEqual(
          beforeEscapeTargetUsers[index]._id,
        );
      });
    });
    it('updateEscapeStateToUser should return isEscape state updated EscapeTargetDocument', async () => {
      const escapedTargetUser = await service.updateEscapeStateToUser(
        new UpdateEscapeStateToEscapeTargetUserDto({
          emergencySirenId: dummyEmergencySiren._id,
          userUUID: dummyEscapeTargetUsers[0].userUUID,
          isEscape: true,
        }),
      );
      expect(escapedTargetUser).toBeDefined();
      expect(escapedTargetUser).not.toBeNull();
      expect(escapedTargetUser.role).toBeDefined();
      expect(escapedTargetUser.isEscape).not.toEqual(
        dummyEscapeTargetUsers[0].isEscape,
      );
      expect(escapedTargetUser.isEscape).toBeTruthy();
      expect(
        dummyEmergencySiren._id.equals(
          escapedTargetUser.emergencySiren as Types.ObjectId,
        ),
      ).toBeTruthy();
      const unEscapedTargetUser = await service.updateEscapeStateToUser(
        new UpdateEscapeStateToEscapeTargetUserDto({
          emergencySirenId: dummyEmergencySiren._id,
          userUUID: dummyEscapeTargetUsers[0].userUUID,
          isEscape: false,
        }),
      );
      expect(unEscapedTargetUser).toBeDefined();
      expect(unEscapedTargetUser).not.toBeNull();
      expect(unEscapedTargetUser.isEscape).toEqual(
        dummyEscapeTargetUsers[0].isEscape,
      );
      expect(unEscapedTargetUser.isEscape).toBeFalsy();
      expect(
        dummyEmergencySiren._id.equals(
          unEscapedTargetUser.emergencySiren as Types.ObjectId,
        ),
      ).toBeTruthy();
      const notExistEscapeTargetUser = await service.updateEscapeStateToUser(
        new UpdateEscapeStateToEscapeTargetUserDto({
          emergencySirenId: dummyEmergencySiren._id,
          userUUID: generateUUID(),
          isEscape: false,
        }),
      );
      expect(notExistEscapeTargetUser).toBeDefined();
      expect(notExistEscapeTargetUser).toBeNull();
    });
    it('findEscapeTargetUserByEmergencySirenId should return EscapeTargetDocument list', async () => {
      const escapedTargetUsers =
        await service.findEscapeTargetUserByEmergencySirenId(
          dummyEmergencySiren._id,
        );
      expect(escapedTargetUsers).toBeDefined();
      expect(escapedTargetUsers).toBeInstanceOf(Array);
      expect(escapedTargetUsers.length).toEqual(dummyUserUUIDListLength);
    });
    it('getOneEscapeTargetUserForDetail should return EscapeTargetDocument detail', async () => {
      const pointsLength = 1000;
      const pointDtoList = Array.from(
        { length: pointsLength },
        () =>
          new PointBaseDto({
            latitude:
              Math.random() > 0.5 ? Math.random() * 90 : Math.random() * -90,
            longitude:
              Math.random() > 0.5 ? Math.random() * 180 : Math.random() * -180,
          }),
      );
      await service.addLocationHistoryToUser(
        new AddLocationsToEscapeTargetUserDto({
          emergencySirenId: dummyEmergencySiren._id,
          points: pointDtoList,
          userUUID: dummyEscapeTargetUsers[0].userUUID,
        }),
      );
      const escapedTargetUserDetailOnlyOneInclude =
        await service.getOneEscapeTargetUserForDetail(
          new GetOneEscapeTargetUserDetailDto({
            emergencySirenId: dummyEmergencySiren._id,
            tongPlaceUUID: dummyTongPlaceParam.uuid,
            userUUID: dummyEscapeTargetUsers[0].userUUID,
          }),
          false,
        );
      expect(escapedTargetUserDetailOnlyOneInclude).toBeDefined();
      expect(escapedTargetUserDetailOnlyOneInclude).not.toBeNull();
      expect(escapedTargetUserDetailOnlyOneInclude.role).toBeDefined();
      expect(
        escapedTargetUserDetailOnlyOneInclude.locationHistory,
      ).toBeInstanceOf(Array);
      expect(
        escapedTargetUserDetailOnlyOneInclude.locationHistory.length,
      ).toEqual(1);
      expect(
        escapedTargetUserDetailOnlyOneInclude.locationHistory[0].coordinates[0],
      ).toEqual(pointDtoList[pointDtoList.length - 1].longitude);
      expect(
        escapedTargetUserDetailOnlyOneInclude.locationHistory[0].coordinates[1],
      ).toEqual(pointDtoList[pointDtoList.length - 1].latitude);

      const escapedTargetUserDetailAllInclude =
        await service.getOneEscapeTargetUserForDetail(
          new GetOneEscapeTargetUserDetailDto({
            emergencySirenId: dummyEmergencySiren._id,
            tongPlaceUUID: dummyTongPlaceParam.uuid,
            userUUID: dummyEscapeTargetUsers[0].userUUID,
          }),
          true,
        );
      expect(escapedTargetUserDetailAllInclude).toBeDefined();
      expect(escapedTargetUserDetailAllInclude).not.toBeNull();
      expect(escapedTargetUserDetailAllInclude.phone).toBeDefined();
      expect(escapedTargetUserDetailAllInclude.locationHistory).toBeInstanceOf(
        Array,
      );
      expect(escapedTargetUserDetailAllInclude.locationHistory.length).toEqual(
        pointDtoList.length,
      );
      pointDtoList.forEach((pointDto, index) => {
        expect(
          escapedTargetUserDetailAllInclude.locationHistory[index]
            .coordinates[0],
        ).toEqual(pointDto.longitude);
        expect(
          escapedTargetUserDetailAllInclude.locationHistory[index]
            .coordinates[1],
        ).toEqual(pointDto.latitude);
      });
    });
  });
});
