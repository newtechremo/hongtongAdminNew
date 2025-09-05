import { Test, TestingModule } from '@nestjs/testing';
import { DocumentsService } from './documents.service';
import { documentsProviders } from '../../group-providers/documents.providers';
import { ExecutionContext, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { DocumentsModule } from './documents.module';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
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
import { MongodbModule } from '../../mongo-database/mongodb.module';
import * as Path from 'path';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from './schemas/risk-assessment-document.schema';
import {
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
  RiskLevel,
  RiskLevelMode,
} from './schemas/first-risk-assessment-document.schema';
import {
  ApprovalItem,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
import { generateUUID } from '../../utils/UUIDUtils';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { Redis } from 'ioredis';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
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
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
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
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import * as ExcelJS from 'exceljs';
import { PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME } from '../../constants/PreparedTemplateFileConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { map } from 'lodash';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS } from '../risk-categories/risk-categories-default-templates.provider';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  FirstConstructionRiskLevelTypeItemDocument,
  FirstConstructionRiskLevelTypeItemSchema,
} from './schemas/first-construction-risk-level-type-item.schema';
import {
  ConstructionFrequencyTypeItemDocument,
  ConstructionFrequencyTypeItemSchema,
} from './schemas/construction-frequency-type-item.schema';
import {
  RiskCategoryItemDocument,
  RiskCategoryItemSchema,
} from '../risk-categories/schemas/risk-category-item.schema';
import { createTestUser } from '../../utils/TestUtil';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { DocumentsController } from './documents.controller';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import {
  OccasionalRiskAssessmentDocument,
  OccasionalRiskAssessmentDocumentDocument,
} from './schemas/occasional-risk-assessment-document.schema';
import {
  OccasionalRiskLevelConstructionTypeItemDocument,
  OccasionalRiskLevelConstructionTypeItemSchema,
} from './schemas/occasioanl-risk-level-construction-type-item.schema';
import {
  ConstructionTypeItemDocument,
  ConstructionTypeItemSchema,
} from './schemas/construction-type-item.schema';
import {
  ReviewItemDocument,
  ReviewItemSchema,
} from './schemas/review-item.schema';
import {
  TakeActorDocument,
  TakeActorSchema,
} from './schemas/take-actor.schema';
import {
  AcceptTargetItemDocument,
  AcceptTargetItemSchema,
} from './schemas/accept-target-item.schema';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from './schemas/simple-text-item-schema';
import {
  OptionalInformationItemDocument,
  OptionalInformationItemSchema,
} from './schemas/optional-information-item.schema';
import {
  MajorRiskCategoryItemDocument,
  MajorRiskCategoryItemSchema,
} from '../risk-categories/schemas/major-risk-category-item.schema';
import {
  SubRiskCategoryItemDocument,
  SubRiskCategoryItemSchema,
} from '../risk-categories/schemas/sub-risk-category-item.schema';
import {
  RiskFactorCategoryItemDocument,
  RiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/risk-factor-category-item.schema';
import {
  RiskCounterMeasureCategoryItemDocument,
  RiskCounterMeasureCategoryItemSchema,
} from '../risk-categories/schemas/risk-counter-measure-category-item.schema';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import {
  FirstAssessmentRiskFactorCategoryItemDocument,
  FirstAssessmentRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/first-assessment-risk-factor-category-item.schema';
import { OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument } from '../risk-categories/schemas/occasional-assessment-frequency-risk-factor-category-item.schema';
import {
  OccasionalAssessmentLevelRiskFactorCategoryItemDocument,
  OccasionalAssessmentLevelRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/occasional-assessment-level-risk-factor-category-item.schema';
import * as process from 'process';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
import {
  OccasionalSubRiskCategoryItemDocument,
  OccasionalSubRiskCategoryItemSchema,
} from '../risk-categories/schemas/occasional-sub-risk-category-item.schema';
import {
  RegularRiskAssessmentDocument,
  RegularRiskAssessmentDocumentDocument,
} from './schemas/regular-risk-assessment-document.schema';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { usersProviders } from '../../group-providers/users.providers';
import { app } from 'firebase-admin';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import {
  ModifyRiskAssessmentConstructionTypeItemDto,
  ModifyRiskAssessmentDocumentBodyBaseDto,
} from './dto/update-document.dto';
import {
  FirstSubRiskCategoryItemDocument,
  FirstSubRiskCategoryItemSchema,
} from '../risk-categories/schemas/first-sub-risk-category-item.schema';
import { PartnerCompanyAttendancesController } from '../partner-company-attendances/partner-company-attendances.controller';
import { ContractorAttendancesController } from '../contractor-attendances/contractor-attendances.controller';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { PermissionsService } from '../permissions/permissions.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { TongPlaceAttendanceCountsService } from '../tong-place-attendance-counts/tong-place-attendance-counts.service';
import { PartnerCompanyAttendanceCountsService } from '../partner-company-attendance-counts/partner-company-attendance-counts.service';
import { ContractorAttendanceCountsService } from '../contractor-attendance-counts/contractor-attendance-counts.service';
import { ContractorAttendancesService } from '../contractor-attendances/contractor-attendances.service';
import { ContractorAttendanceInfosService } from '../contractor-attendance-infos/contractor-attendance-infos.service';
import { PartnerCompanyAttendanceInfosService } from '../partner-company-attendance-infos/partner-company-attendance-infos.service';
import { TongPlaceAttendanceInfosService } from '../tong-place-attendance-infos/tong-place-attendance-infos.service';
import { PartnerCompanyAttendancesService } from '../partner-company-attendances/partner-company-attendances.service';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { EmergencySirenSettingsEntity } from '../emergency-sirens/entities/emergency-siren-setting.entity';
import { File } from '../files/entities/file.entity';
import { genNumberStringFivePad } from '../../utils/StringUtil';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

type partnerCompanyMapItemType = {
  members: Array<any>;
  partnerCompany?: null | PartnerCompany;
};
describe.skip('위험성평가, TBM 확인자 미확인자 각 조직별로 대상자로 추가 로직 spec', () => {
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  /**
   * 컨트롤러 선언부
   */
  let controller: DocumentsController;
  let tongPlacesController: TongPlacesController;
  let usersController: UsersController;
  let contractorAttendancesController: ContractorAttendancesController;
  let partnerCompanyAttendancesController: PartnerCompanyAttendancesController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  /**
   * 서비스 선언부
   */
  let service: DocumentsService;
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;

  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let permissionsService: PermissionsService;

  let contractorAttendancesService: ContractorAttendancesService;
  let contractorAttendanceCountsService: ContractorAttendanceCountsService;
  let contractorAttendanceInfosService: ContractorAttendanceInfosService;
  let partnerCompanyAttendancesService: PartnerCompanyAttendancesService;
  let partnerCompanyAttendanceCountsService: PartnerCompanyAttendanceCountsService;
  let partnerCompanyAttendanceInfosService: PartnerCompanyAttendanceInfosService;
  let tongPlaceAttendancesService: TongPlaceAttendancesService;
  let tongPlaceAttendanceCountsService: TongPlaceAttendanceCountsService;
  let tongPlaceAttendanceInfosService: TongPlaceAttendanceInfosService;

  let approvalLinesService: ApprovalLinesService;
  let approvalItemsService: ApprovalItemsService;
  /**
   * 프로세서&큐 선언부
   */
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
  /**
   * 레파지토리 선언부
   */

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;

  let partnerCompanyRepository: Repository<PartnerCompany>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceCountsRepository: Repository<PartnerCompanyAttendanceCount>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;
  let partnerCompanyPermissionRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfileRepository: Repository<PartnerCompanyPermissionProfile>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;

  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let teamsRepository: Repository<Team>;
  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
  let jobTitlesRepository: Repository<JobTitle>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;
  let emergencySirenSettingsRepository: Repository<EmergencySirenSettingsEntity>;
  let filesRepository: Repository<File>;
  let paymentMethodRepository: Repository<PaymentMethod>;
  let subscribePlanRepository: Repository<SubscribePlan>;
  let riskMetaMajorCategoryRepository: Repository<RiskMetaMajorCategory>;
  let riskMetaSubCategoryRepository: Repository<RiskMetaSubCategory>;
  let riskMetaRiskFactorCategoryRepository: Repository<RiskMetaRiskFactorCategory>;
  let riskMetaCounterMeasureCategoryRepository: Repository<RiskMetaCounterMeasureCategory>;

  let approvalLinesRepository: Repository<ApprovalLine>;
  let approvalItemsRepository: Repository<ApprovalItem>;
  /**
   * 모델 선언부
   */
  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;
  let riskAssessmentModel: Model<RiskAssessmentDocumentDocument>;
  let firstRiskAssessmentModel: Model<FirstRiskAssessmentDocumentDocument>;
  let occasionalRiskAssessmentDocumentModel: Model<OccasionalRiskAssessmentDocumentDocument>;
  let regularRiskAssessmentModel: Model<RegularRiskAssessmentDocumentDocument>;
  let firstConstructionRiskLevelTypeItemModel: Model<FirstConstructionRiskLevelTypeItemDocument>;
  let constructionFrequencyTypeItemModel: Model<ConstructionFrequencyTypeItemDocument>;
  let occasionalConstructionTypeItemModel: Model<OccasionalRiskLevelConstructionTypeItemDocument>;
  let constructionTypeItemModel: Model<ConstructionTypeItemDocument>;
  let riskCategoryItemModel: Model<RiskCategoryItemDocument>;

  let majorRiskCategoryItemModel: Model<MajorRiskCategoryItemDocument>;
  let subRiskCategoryItemModel: Model<SubRiskCategoryItemDocument>;
  let firstSubRiskCategoryItemDocumentModel: Model<FirstSubRiskCategoryItemDocument>;
  let occasionalSubRiskCategoryItemModel: Model<OccasionalSubRiskCategoryItemDocument>;
  let riskFactorCategoryItemModel: Model<RiskFactorCategoryItemDocument>;
  let firstAssessmentRiskFactorCategoryItemModel: Model<FirstAssessmentRiskFactorCategoryItemDocument>;
  let occasionalAssessmentFrequencyRiskFactorCategoryItemModel: Model<OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument>;
  let occasionalAssessmentLevelRiskFactorCategoryItemModel: Model<OccasionalAssessmentLevelRiskFactorCategoryItemDocument>;
  let riskCounterMeasureCategoryItemModel: Model<RiskCounterMeasureCategoryItemDocument>;
  let reviewItemDocumentModel: Model<ReviewItemDocument>;
  let takeActorDocumentModel: Model<TakeActorDocument>;
  let acceptTargetItemDocumentModel: Model<AcceptTargetItemDocument>;
  let simpleTextItemDocumentModel: Model<SimpleTextItemDocument>;
  let optionalInformationItemDocumentModel: Model<OptionalInformationItemDocument>;

  function processorAndDatabaseSetFromModule(module: TestingModule) {
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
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
  }
  function controllerSetFromModule(module: TestingModule) {
    controller = module.get<DocumentsController>(DocumentsController);
    usersController = module.get<UsersController>(UsersController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    contractorAttendancesController =
      module.get<ContractorAttendancesController>(
        ContractorAttendancesController,
      );
    partnerCompanyAttendancesController =
      module.get<PartnerCompanyAttendancesController>(
        PartnerCompanyAttendancesController,
      );
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
  }
  function serviceSetFromModule(module: TestingModule) {
    service = module.get<DocumentsService>(DocumentsService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    contractorAttendancesService = module.get<ContractorAttendancesService>(
      ContractorAttendancesService,
    );
    contractorAttendanceCountsService =
      module.get<ContractorAttendanceCountsService>(
        ContractorAttendanceCountsService,
      );
    contractorAttendanceInfosService =
      module.get<ContractorAttendanceInfosService>(
        ContractorAttendanceInfosService,
      );
    partnerCompanyAttendancesService =
      module.get<PartnerCompanyAttendancesService>(
        PartnerCompanyAttendancesService,
      );
    partnerCompanyAttendanceCountsService =
      module.get<PartnerCompanyAttendanceCountsService>(
        PartnerCompanyAttendanceCountsService,
      );
    partnerCompanyAttendanceInfosService =
      module.get<PartnerCompanyAttendanceInfosService>(
        PartnerCompanyAttendanceInfosService,
      );
    tongPlaceAttendancesService = module.get<TongPlaceAttendancesService>(
      TongPlaceAttendancesService,
    );
    tongPlaceAttendanceCountsService =
      module.get<TongPlaceAttendanceCountsService>(
        TongPlaceAttendanceCountsService,
      );
    tongPlaceAttendanceInfosService =
      module.get<TongPlaceAttendanceInfosService>(
        TongPlaceAttendanceInfosService,
      );

    approvalLinesService =
      module.get<ApprovalLinesService>(ApprovalLinesService);
    approvalItemsService =
      module.get<ApprovalItemsService>(ApprovalItemsService);
  }
  function repositorySetFromModule(module: TestingModule) {
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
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

    partnerCompanyRepository = module.get<Repository<PartnerCompany>>(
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
    partnerCompanyPermissionRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfileRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);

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
  }
  function modelSetFromModule(module: TestingModule) {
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
    firstSubRiskCategoryItemDocumentModel = module.get<
      Model<FirstSubRiskCategoryItemDocument>
    >(FirstSubRiskCategoryItemSchema.getModelInjectName());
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
  }
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        DocumentsController,
        TongPlacesController,
        UsersController,
        ContractorAttendancesController,
        PartnerCompanyAttendancesController,
        TongPlaceAttendancesController,
      ],
      providers: [
        ...documentsProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlacesProviders,
        ...usersProviders,
        ...profilesProviders,
        ...contractorAttendancesProviders,
        ...partnerCompanyAttendancesProviders,
        ...tongPlaceAttendancesProviders,
        ...teamsProviders,
        ...jobTitlesProviders,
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
        RemoLoggerModule.register(new Logger(DocumentsModule.name)),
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
    processorAndDatabaseSetFromModule(module);
    controllerSetFromModule(module);
    serviceSetFromModule(module);
    repositorySetFromModule(module);
    modelSetFromModule(module);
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
      riskCategoryItemModel.deleteMany({
        _id: { $ne: null },
      }),
      majorRiskCategoryItemModel.deleteMany({
        _id: { $ne: null },
      }),
      subRiskCategoryItemModel.deleteMany({
        _id: { $ne: null },
      }),
      firstSubRiskCategoryItemDocumentModel.deleteMany({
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
      constructionFrequencyTypeItemModel.deleteMany({ _id: { $ne: null } }),
      firstRiskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
    await filesRepository.delete({ uuid: Not(IsNull()) });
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
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });

    await partnerCompanyPermissionProfileRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceInfosRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendanceCountsRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendancesRepository.delete({ uuid: Not(IsNull()) });

    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendanceCountsRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) });
    // team
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    // resource
    await emergencySirenSettingsRepository.delete({
      tongPlaceUUID: Not(IsNull()),
    });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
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

  async function setDefaultMetaMajorCategoriesFromXLSX() {
    const HEADER_ROW_NUMBER = 1;
    const workbook = new ExcelJS.Workbook();
    const path = Path.resolve(
      __dirname,
      '../risk-categories/templates/',
      PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME,
    );
    await workbook.xlsx.readFile(path);
    const sheet = workbook.worksheets[0];
    const categoryMap = {};
    await executeQueryWithTransaction(
      dataSource,
      async (queryRunner) => {
        sheet.eachRow(function (row, rowNumber) {
          if (HEADER_ROW_NUMBER >= rowNumber) return;
          const majorCategoryValue = row.values[1];
          categoryMap[majorCategoryValue] = {};
        });
        sheet.eachRow(function (row, rowNumber) {
          if (HEADER_ROW_NUMBER >= rowNumber) return;
          const majorCategoryValue = row.values[1];
          const subCategoryValue = row.values[2];
          categoryMap[majorCategoryValue][subCategoryValue] = {};
        });
        sheet.eachRow(function (row, rowNumber) {
          if (HEADER_ROW_NUMBER >= rowNumber) return;
          const majorCategoryValue = row.values[1];
          const subCategoryValue = row.values[2];
          const riskFactorCategoryValue = row.values[3];
          const counterMeasureValue = row.values[4];
          categoryMap[majorCategoryValue][subCategoryValue][
            riskFactorCategoryValue
          ] = counterMeasureValue;
        });
        const riskMetaMajorCategories = await queryRunner.manager.save(
          RiskMetaMajorCategory,
          Object.keys(categoryMap).map((majorCategoryText: string) =>
            queryRunner.manager.create(RiskMetaMajorCategory, {
              text: majorCategoryText,
              default: true,
            }),
          ),
        );
        const riskMetaSubCategories = await queryRunner.manager.save(
          RiskMetaSubCategory,
          riskMetaMajorCategories
            .map((riskMetaMajorCategory) => {
              return Object.keys(categoryMap[riskMetaMajorCategory.text]).map(
                (subCategoryText: string) =>
                  queryRunner.manager.create(RiskMetaSubCategory, {
                    text: subCategoryText,
                    default: true,
                    majorCategoryUUID: riskMetaMajorCategory.uuid,
                  }),
              );
            })
            .flat(),
        );
        const factorCreateList: RiskMetaRiskFactorCategory[] = [];

        riskMetaSubCategories.forEach((sub) => {
          riskMetaMajorCategories.forEach((major) => {
            if (sub.majorCategoryUUID === major.uuid) {
              Object.keys(categoryMap[major.text][sub.text]).forEach(
                (factorText) => {
                  factorCreateList.push(
                    queryRunner.manager.create(RiskMetaRiskFactorCategory, {
                      text: factorText,
                      default: true,
                      subCategoryUUID: sub.uuid,
                    }),
                  );
                },
              );
            }
          });
        });

        const riskMetaRiskFactorCategories = await queryRunner.manager.save(
          RiskMetaRiskFactorCategory,
          factorCreateList,
        );
        const counterMeasureCreateList: RiskMetaCounterMeasureCategory[] = [];
        riskMetaRiskFactorCategories.forEach((factor) => {
          riskMetaSubCategories.forEach((sub) => {
            riskMetaMajorCategories.forEach((major) => {
              if (
                sub.majorCategoryUUID === major.uuid &&
                factor.subCategoryUUID === sub.uuid
              ) {
                counterMeasureCreateList.push(
                  queryRunner.manager.create(RiskMetaCounterMeasureCategory, {
                    text: map(
                      categoryMap[major.text][sub.text][factor.text],
                      'text',
                    )
                      .join('')
                      .normalize('NFC'),
                    default: true,
                    riskFactorCategoryUUID: factor.uuid,
                  }),
                );
              }
            });
          });
        });

        await queryRunner.manager.save(
          RiskMetaCounterMeasureCategory,
          counterMeasureCreateList,
        );
      },
      getSerializedErrorHandler(logger),
    );
    return await riskMetaMajorCategoryRepository.find(
      RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
    );
  }

  describe('upsertRiskAssessmentConfirmAndUnConfirmList spec', () => {
    const RealUserSize = 10000;
    const RealUserCreateWindowSize = 500;
    const RealCountOfEachPartnerCompany = 50;
    const WIPUserSize = 1000;
    const WIPUserCreateWindowSize = 50;
    const WIPCountOfEachPartnerCompany = 5;
    const partnerCompanyMap = new Map<string, partnerCompanyMapItemType>();
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    const userSize = 10000;
    const userCreateWindowSize = 500;
    const countOfEachPartnerCompany = 50;
    const testUserList: Array<any> = [];
    let contractorOwner;
    let partnerCompanyLGOwner;
    let partnerCompanySamsungOwner;
    let tongPlaceCommonMember;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let firstRiskAssessmentDocument;
    let regularRiskAssessmentDocument;
    async function saveFirstRiskAssessmentDocument() {
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          ownerUUID: decoded2.user.uuid,
          name: '테스트 유저1',
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      const approvalLine = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      const firstElement = instanceToPlain(defaultMetaMajorCategories[0]);
      firstElement.subCategories = firstElement.subCategories.slice(0, 1);
      firstElement.subCategories[0].riskFactors =
        firstElement.subCategories[0].riskFactors.slice(0, 1);
      firstElement.subCategories[0].riskFactors[0].counterMeasures =
        firstElement.subCategories[0].riskFactors[0].counterMeasures.slice(
          0,
          1,
        );
      const secondElement = instanceToPlain(defaultMetaMajorCategories[0]);
      secondElement.subCategories = secondElement.subCategories.slice(0, 1);
      secondElement.subCategories[0].riskFactors =
        secondElement.subCategories[0].riskFactors.slice(0, 1);
      secondElement.subCategories[0].riskFactors[0].counterMeasures =
        secondElement.subCategories[0].riskFactors[0].counterMeasures.slice(
          0,
          1,
        );
      const firstConstructionRiskLevelTypeItem =
        new firstConstructionRiskLevelTypeItemModel({
          majorCategory: new majorRiskCategoryItemModel({
            uuid: firstElement.uuid,
            text: firstElement.text,
            subRiskCategories: [
              new subRiskCategoryItemModel({
                uuid: firstElement.subCategories[0].uuid,
                text: firstElement.subCategories[0].text,
                riskFactorCategories: [
                  new firstAssessmentRiskFactorCategoryItemModel({
                    uuid: firstElement.subCategories[0].riskFactors[0].uuid,
                    text: firstElement.subCategories[0].riskFactors[0].text,
                    riskLevel: RiskLevel.HIGH,
                    constructionStartDate: new Date(),
                    constructionEndDate: new Date(),
                    counterMeasureCategory:
                      new riskCounterMeasureCategoryItemModel({
                        uuid: firstElement.subCategories[0].riskFactors[0]
                          .counterMeasures[0].uuid,
                        text: firstElement.subCategories[0].riskFactors[0]
                          .counterMeasures[0].text,
                      }),
                  }),
                ],
              }),
            ],
          }),
          constructionStartDate: new Date(),
          constructionEndDate: new Date(),
        });
      const secondConstructionRiskLevelTypeItem =
        new firstConstructionRiskLevelTypeItemModel({
          majorCategory: new majorRiskCategoryItemModel({
            uuid: secondElement.uuid,
            text: secondElement.text,
            subRiskCategories: [
              new subRiskCategoryItemModel({
                uuid: secondElement.subCategories[0].uuid,
                text: secondElement.subCategories[0].text,
                riskFactorCategories: [
                  new firstAssessmentRiskFactorCategoryItemModel({
                    uuid: secondElement.subCategories[0].riskFactors[0].uuid,
                    text: secondElement.subCategories[0].riskFactors[0].text,
                    riskLevel: RiskLevel.HIGH,
                    constructionStartDate: new Date(),
                    constructionEndDate: new Date(),
                    counterMeasureCategory:
                      new riskCounterMeasureCategoryItemModel({
                        uuid: secondElement.subCategories[0].riskFactors[0]
                          .counterMeasures[0].uuid,
                        text: secondElement.subCategories[0].riskFactors[0]
                          .counterMeasures[0].text,
                      }),
                  }),
                ],
              }),
            ],
          }),
        });
      const testRiskFactor = new firstAssessmentRiskFactorCategoryItemModel({
        riskLevel: RiskLevel.HIGH,
        uuid: secondElement.subCategories[0].riskFactors[0].uuid,
        text: secondElement.subCategories[0].riskFactors[0].text,
        constructionStartDate: new Date(),
        constructionEndDate: new Date(),
        counterMeasureCategory: new riskCounterMeasureCategoryItemModel({
          uuid: secondElement.subCategories[0].riskFactors[0].counterMeasures[0]
            .uuid,
          text: secondElement.subCategories[0].riskFactors[0].counterMeasures[0]
            .text,
        }),
      });
      await testRiskFactor.save();
      const constructionTypes = [
        firstConstructionRiskLevelTypeItem,
        secondConstructionRiskLevelTypeItem,
      ];
      const contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const partnerCompanyMock = {
        uuid: generateUUID(),
        name: '가짜 협력사',
      };
      const partnerCompanyDocument = new partnerCompanyModel(
        partnerCompanyMock,
      );
      const tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      const riskAssessmentDocument = new firstRiskAssessmentModel({
        authorName: '테스트유저',
        contractor: contractorDocument,
        partnerCompany: partnerCompanyDocument,
        tongPlace: tongPlaceDocument,
        kind: FirstRiskAssessmentDocument.getCollectionName(),
        approvalLine: approvalLine,
        riskLevelMode: RiskLevelMode.RiskLevel,
        constructionTypes,
        isSingleTongPlaceDocument: false,
      });
      return await riskAssessmentDocument.save();
    }
    async function saveRegularRiskAssessmentDocument() {
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          ownerUUID: decoded2.user.uuid,
          name: '테스트 유저1',
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      const approvalLine = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      const firstElement = instanceToPlain(defaultMetaMajorCategories[0]);
      firstElement.subCategories = firstElement.subCategories.slice(0, 1);
      firstElement.subCategories[0].riskFactors =
        firstElement.subCategories[0].riskFactors.slice(0, 1);
      firstElement.subCategories[0].riskFactors[0].counterMeasures =
        firstElement.subCategories[0].riskFactors[0].counterMeasures.slice(
          0,
          1,
        );
      const secondElement = instanceToPlain(defaultMetaMajorCategories[0]);
      secondElement.subCategories = secondElement.subCategories.slice(0, 1);
      secondElement.subCategories[0].riskFactors =
        secondElement.subCategories[0].riskFactors.slice(0, 1);
      secondElement.subCategories[0].riskFactors[0].counterMeasures =
        secondElement.subCategories[0].riskFactors[0].counterMeasures.slice(
          0,
          1,
        );
      const firstConstructionRiskLevelTypeItem =
        new firstConstructionRiskLevelTypeItemModel({
          majorCategory: new majorRiskCategoryItemModel({
            uuid: firstElement.uuid,
            text: firstElement.text,
            subRiskCategories: [
              new subRiskCategoryItemModel({
                uuid: firstElement.subCategories[0].uuid,
                text: firstElement.subCategories[0].text,
                riskFactorCategories: [
                  new firstAssessmentRiskFactorCategoryItemModel({
                    uuid: firstElement.subCategories[0].riskFactors[0].uuid,
                    text: firstElement.subCategories[0].riskFactors[0].text,
                    riskLevel: RiskLevel.HIGH,
                    constructionStartDate: new Date(),
                    constructionEndDate: new Date(),
                    counterMeasureCategory:
                      new riskCounterMeasureCategoryItemModel({
                        uuid: firstElement.subCategories[0].riskFactors[0]
                          .counterMeasures[0].uuid,
                        text: firstElement.subCategories[0].riskFactors[0]
                          .counterMeasures[0].text,
                      }),
                  }),
                ],
              }),
            ],
          }),
          constructionStartDate: new Date(),
          constructionEndDate: new Date(),
        });
      const secondConstructionRiskLevelTypeItem =
        new firstConstructionRiskLevelTypeItemModel({
          majorCategory: new majorRiskCategoryItemModel({
            uuid: secondElement.uuid,
            text: secondElement.text,
            subRiskCategories: [
              new subRiskCategoryItemModel({
                uuid: secondElement.subCategories[0].uuid,
                text: secondElement.subCategories[0].text,
                riskFactorCategories: [
                  new firstAssessmentRiskFactorCategoryItemModel({
                    uuid: secondElement.subCategories[0].riskFactors[0].uuid,
                    text: secondElement.subCategories[0].riskFactors[0].text,
                    riskLevel: RiskLevel.HIGH,
                    constructionStartDate: new Date(),
                    constructionEndDate: new Date(),
                    counterMeasureCategory:
                      new riskCounterMeasureCategoryItemModel({
                        uuid: secondElement.subCategories[0].riskFactors[0]
                          .counterMeasures[0].uuid,
                        text: secondElement.subCategories[0].riskFactors[0]
                          .counterMeasures[0].text,
                      }),
                  }),
                ],
              }),
            ],
          }),
        });
      const testRiskFactor = new firstAssessmentRiskFactorCategoryItemModel({
        riskLevel: RiskLevel.HIGH,
        uuid: secondElement.subCategories[0].riskFactors[0].uuid,
        text: secondElement.subCategories[0].riskFactors[0].text,
        constructionStartDate: new Date(),
        constructionEndDate: new Date(),
        counterMeasureCategory: new riskCounterMeasureCategoryItemModel({
          uuid: secondElement.subCategories[0].riskFactors[0].counterMeasures[0]
            .uuid,
          text: secondElement.subCategories[0].riskFactors[0].counterMeasures[0]
            .text,
        }),
      });
      await testRiskFactor.save();
      const constructionTypes = [
        firstConstructionRiskLevelTypeItem,
        secondConstructionRiskLevelTypeItem,
      ];
      const contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const partnerCompanyMock = {
        uuid: generateUUID(),
        name: '가짜 협력사',
      };
      const partnerCompanyDocument = new partnerCompanyModel(
        partnerCompanyMock,
      );
      const tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      const riskAssessmentDocument = new regularRiskAssessmentModel({
        authorName: '테스트유저',
        contractor: contractorDocument,
        partnerCompany: partnerCompanyDocument,
        tongPlace: tongPlaceDocument,
        kind: RegularRiskAssessmentDocument.getCollectionName(),
        approvalLine: approvalLine,
        riskLevelMode: RiskLevelMode.RiskLevel,
        constructionTypes,
        isSingleTongPlaceDocument: false,
      });
      return await riskAssessmentDocument.save();
    }
    beforeEach(async () => {
      defaultMetaMajorCategories =
        await setDefaultMetaMajorCategoriesFromXLSX();
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      const CREATE_USER_ALL_TASKS_LABEL = 'CREATE_USER_ALL_TASKS_LABEL';
      const CREATE_USER_SINGLE_TASKS_LABEL = 'CREATE_USER_SINGLE_TASKS_LABEL';
      let callCount = 1;
      console.time(CREATE_USER_ALL_TASKS_LABEL);
      while (callCount < 21) {
        console.time(CREATE_USER_SINGLE_TASKS_LABEL);
        console.log(callCount);
        const results = await Promise.all(
          Array.from({ length: userCreateWindowSize }, (k, taskIndex) =>
            createTestUser(
              usersController,
              multerService,
              redisService,
              true,
              `010100${genNumberStringFivePad(
                k,
                taskIndex + (callCount - 1) * userCreateWindowSize,
              )}`,
            ),
          ),
        );
        testUserList.push(...results);
        callCount += 1;
        console.timeEnd(CREATE_USER_SINGLE_TASKS_LABEL);
      }
      console.timeEnd(CREATE_USER_ALL_TASKS_LABEL);
      contractorOwner = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01012340001',
      );
      partnerCompanyLGOwner = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01012340002',
      );

      const headers = new AuthorizationHeaderDTO();
      headers.authorization = contractorOwner.accessToken;
      const decoded: any = verifyJWT(
        contractorOwner.accessToken,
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
      headers2.authorization = partnerCompanyLGOwner.accessToken;
      decoded2 = verifyJWT(
        partnerCompanyLGOwner.accessToken,
        process.env.JWT_SECRET,
      );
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
      const [first, regular] = await Promise.all([
        saveFirstRiskAssessmentDocument(),
        saveRegularRiskAssessmentDocument(),
      ]);
      firstRiskAssessmentDocument = first;
      regularRiskAssessmentDocument = regular;
      console.log(firstRiskAssessmentDocument);
    }, 1000 * 60 * 60);
    it('should return modified document', async () => {
      const constructionTypes =
        firstRiskAssessmentDocument.toJSON().constructionTypes;
      expect(constructionTypes).toBeInstanceOf(Array);
      const modifyRiskAssessmentDocumentBodyBaseDto = plainToInstance(
        ModifyRiskAssessmentDocumentBodyBaseDto,
        {
          constructionTypes,
        },
      );
      expect(modifyRiskAssessmentDocumentBodyBaseDto).toBeInstanceOf(
        ModifyRiskAssessmentDocumentBodyBaseDto,
      );
      expect(
        modifyRiskAssessmentDocumentBodyBaseDto.constructionTypes[0],
      ).toBeInstanceOf(ModifyRiskAssessmentConstructionTypeItemDto);
      const constructionTypeDocuments =
        service.transformToConstructionTypesDocumentForModifyConstructionTypes(
          modifyRiskAssessmentDocumentBodyBaseDto,
        );
      firstRiskAssessmentDocument.constructionTypes = constructionTypeDocuments;
      const modified = await firstRiskAssessmentModel
        .findOneAndUpdate(
          { _id: firstRiskAssessmentDocument._id },
          firstRiskAssessmentDocument,
          { new: true },
        )
        .exec();
      expect(modified).toBeDefined();
      const json = modified.toJSON();
      const transformedJson = JSON.parse(
        JSON.stringify(constructionTypeDocuments),
      );
      json.constructionTypes.forEach((item, index) => {
        Object.entries(item).forEach(([key, value]) => {
          if (key === 'createdAt' || key === 'updatedAt') {
            expect(value).not.toEqual(transformedJson[index][key]);
            return;
          } else if (key === 'majorCategory') {
            Object.entries(value).forEach(([majorKey, majorCategoryValue]) => {
              if (majorKey === 'createdAt' || majorKey === 'updatedAt') {
                expect(value).not.toEqual(
                  transformedJson[index][key][majorKey],
                );
                return;
              }
              if (majorKey === 'subRiskCategories') {
                (
                  majorCategoryValue as unknown as Array<FirstSubRiskCategoryItemDocument>
                ).forEach((subRiskCategoryItem, subRiskCategoryIndex) => {
                  Object.entries(subRiskCategoryItem).forEach(
                    ([subRiskKey, subRiskItemValue]) => {
                      if (
                        subRiskKey === 'createdAt' ||
                        subRiskKey === 'updatedAt'
                      ) {
                        expect(subRiskItemValue).not.toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
                        );
                        return;
                      }
                      if (
                        subRiskKey === 'constructionEndDate' ||
                        subRiskKey === 'constructionStartDate'
                      ) {
                        expect(new Date(subRiskItemValue)).not.toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
                        );
                        return;
                      }
                      if (subRiskKey === 'riskFactorCategories') {
                        subRiskItemValue.forEach(
                          (riskFactorItem, riskFactorIndex) => {
                            Object.entries(riskFactorItem).forEach(
                              ([riskFactorItemKey, riskFactorItemValue]) => {
                                if (
                                  riskFactorItemKey === 'createdAt' ||
                                  riskFactorItemKey === 'updatedAt'
                                ) {
                                  expect(riskFactorItemValue).not.toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                                if (
                                  riskFactorItemKey === 'constructionEndDate' ||
                                  riskFactorItemKey === 'constructionStartDate'
                                ) {
                                  expect(
                                    new Date(subRiskItemValue),
                                  ).not.toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                                if (riskFactorItemKey === 'riskLevel') {
                                  expect(
                                    riskFactorItemValue.toString(),
                                  ).toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ].toString(),
                                  );
                                  return;
                                }
                                if (
                                  riskFactorItemKey === 'counterMeasureCategory'
                                ) {
                                  Object.entries(riskFactorItemValue).forEach(
                                    ([
                                      counterMeasureCategoryKey,
                                      counterMeasureCategoryValue,
                                    ]) => {
                                      if (
                                        counterMeasureCategoryKey ===
                                          'createdAt' ||
                                        counterMeasureCategoryKey ===
                                          'updatedAt'
                                      ) {
                                        expect(
                                          counterMeasureCategoryValue,
                                        ).not.toEqual(
                                          transformedJson[index][key][majorKey][
                                            subRiskCategoryIndex
                                          ][subRiskKey][riskFactorIndex][
                                            riskFactorItemKey
                                          ][counterMeasureCategoryKey],
                                        );
                                        return;
                                      }
                                      expect(
                                        counterMeasureCategoryValue.toString(),
                                      ).toEqual(
                                        transformedJson[index][key][majorKey][
                                          subRiskCategoryIndex
                                        ][subRiskKey][riskFactorIndex][
                                          riskFactorItemKey
                                        ][counterMeasureCategoryKey],
                                      );
                                      return;
                                    },
                                  );
                                  return;
                                }
                                expect(riskFactorItemValue.toString()).toEqual(
                                  transformedJson[index][key][majorKey][
                                    subRiskCategoryIndex
                                  ][subRiskKey][riskFactorIndex][
                                    riskFactorItemKey
                                  ],
                                );
                              },
                            );
                            return;
                          },
                        );
                        return;
                      }
                      expect(subRiskItemValue.toString()).toEqual(
                        transformedJson[index][key][majorKey][
                          subRiskCategoryIndex
                        ][subRiskKey],
                      );
                    },
                  );
                  return;
                });
                return;
              }
              expect(majorCategoryValue.toString()).toEqual(
                transformedJson[index][key][majorKey],
              );
            });
            return;
          }
          expect(value.toString()).toEqual(transformedJson[index][key]);
        });
      });
    });
  });
});
