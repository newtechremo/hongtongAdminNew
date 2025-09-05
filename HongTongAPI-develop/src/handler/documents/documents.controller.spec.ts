import { createMock } from '@golevelup/ts-jest';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import { instanceToPlain } from 'class-transformer';
import * as ExcelJS from 'exceljs';
import { app } from 'firebase-admin';
import { Redis } from 'ioredis';
import { map } from 'lodash';
import * as moment from 'moment-timezone';
import mongoose, { Model } from 'mongoose';
import * as Path from 'path';
import { join } from 'path';
import * as process from 'process';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { AwsModule } from '../../aws/aws.module';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH,
} from '../../constants/MongoConstraintConstants';
import { PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME } from '../../constants/PreparedTemplateFileConstants';
import {
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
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
import { approvalLinesProviders } from '../../group-providers/approval-lines.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { documentsProviders } from '../../group-providers/documents.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { riskCategoriesProviders } from '../../group-providers/risk-categories.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { verifyJWT } from '../../utils/JWTUtil';
import { genNumberStringThreePad } from '../../utils/StringUtil';
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import { generateUUID } from '../../utils/UUIDUtils';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
import { CreateApprovalItemDto } from '../approval-items/dto/create-approval-item.dto';
import { ApprovalItem } from '../approval-items/entities/approval-item.entity';
import {
  ApprovalItem as ApprovalItemSchema,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import { ApprovalLinesController } from '../approval-lines/approval-lines.controller';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import {
  CreateApprovalLineDto,
  CreateApprovalLineWithApprovalItemsDto,
} from '../approval-lines/dto/create-approval-line.dto';
import { FindApprovalLineDto } from '../approval-lines/dto/find-approval-line.dto';
import { ApprovalLine } from '../approval-lines/entities/approval-line.entity';
import { APPROVAL_LINE_CATEGORY } from '../approval-lines/enum/approval-line-category.enum';
import {
  ApprovalLine as ApprovalLineSchema,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
import { AttendancesService } from '../attendances/attendances.service';
import {
  CreateContractorAttendanceBodyDto,
  CreateContractorAttendanceDto,
  CreatePartnerCompanyAttendanceBodyDto,
  CreatePartnerCompanyAttendanceDto,
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { ContractorsService } from '../contractors/contractors.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import { CreateFCMMessageTypeDto } from '../emergency-sirens/dto/create-fcm-notification.dto';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from '../emergency-sirens/dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { FcmMessageTypeEnum } from '../emergency-sirens/enum/fcm-message.enum';
import { fcmProvider } from '../emergency-sirens/fcm.provider';
import { FcmService } from '../emergency-sirens/fcm.service';
import { GlobalHttpModule } from '../http.module';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { CreatePartnerCompanyBodyDto } from '../partner-companies/dto/create-partner-company.dto';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { Profile } from '../profiles/entities/profile.entity';
import { RiskMetaCounterMeasureCategory } from '../risk-categories/entities/risk-meta-counter-measure-category.entity';
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { RiskMetaRiskFactorCategory } from '../risk-categories/entities/risk-meta-risk-factor-category.entity';
import { RiskMetaSubCategory } from '../risk-categories/entities/risk-meta-sub-category.entity';
import { RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS } from '../risk-categories/risk-categories-default-templates.provider';
import { FirstAssessmentRiskFactorCategoryItemDocument } from '../risk-categories/schemas/first-assessment-risk-factor-category-item.schema';
import {
  MajorRiskCategoryItemDocument,
  MajorRiskCategoryItemSchema,
} from '../risk-categories/schemas/major-risk-category-item.schema';
import {
  OccasionalAssessmentLevelRiskFactorCategoryItemDocument,
  OccasionalAssessmentLevelRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/occasional-assessment-level-risk-factor-category-item.schema';
import {
  OccasionalSubRiskCategoryItemDocument,
  OccasionalSubRiskCategoryItemSchema,
} from '../risk-categories/schemas/occasional-sub-risk-category-item.schema';
import {
  RiskCategoryItemDocument,
  RiskCategoryItemSchema,
} from '../risk-categories/schemas/risk-category-item.schema';
import {
  RiskCounterMeasureCategoryItemDocument,
  RiskCounterMeasureCategoryItemSchema,
} from '../risk-categories/schemas/risk-counter-measure-category-item.schema';
import {
  RiskFactorCategoryItemDocument,
  RiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/risk-factor-category-item.schema';
import {
  SubRiskCategoryItemDocument,
  SubRiskCategoryItemSchema,
} from '../risk-categories/schemas/sub-risk-category-item.schema';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { Team } from '../teams/entities/team.entity';
import { TeamsService } from '../teams/teams.service';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TIME_ZONE } from '../tong-places/enum/tong-place-time-zone';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { User } from '../users/entities/user.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UsersController } from '../users/users.controller';
import { DocumentsContractorsController } from './documents-contractors.controller';
import { DocumentsPartnerCompaniesController } from './documents-partner-companies.controller';
import { DocumentsTongPlacesController } from './documents-tong-places.controller';
import { DocumentsController } from './documents.controller';
import { DocumentsModule } from './documents.module';
import { DocumentsService } from './documents.service';
import {
  CreateContractorDocumentParamsDto,
  CreateContractorFirstRiskAssessmentDocumentBodyDto,
  CreateContractorTBMDocumentBodyDto,
  CreatePartnerCompanyDocumentParamsDto,
  CreatePartnerCompanyTBMDocumentBodyDto,
  CreateRiskAssessmentConstructionTypeItemDto,
  CreateTBMDocumentDto,
  CreateTongPlaceDocumentParamsDto,
  CreateTongPlaceTBMDocumentBodyDto,
} from './dto/create-document.dto';
import {
  CreateCircuitAcceptablePointItemDto,
  CreateNoteItemDto,
} from './dto/create-optional-information.dto';
import { SendFirstRiskAssessmentDto } from './dto/send-risk-assessment.dto';
import {
  UpdateContractorTBMDocumentParamsDto,
  UpdateTBMDocumentBodyDto,
} from './dto/update-tbm-document.dto';
import { DOCUMENT_API_PATH_ENUM } from './enum/document-type.enum';
import {
  AcceptTargetItemDocument,
  AcceptTargetItemSchema,
} from './schemas/accept-target-item.schema';
import {
  ConstructionFrequencyTypeItemDocument,
  ConstructionFrequencyTypeItemSchema,
} from './schemas/construction-frequency-type-item.schema';
import {
  ConstructionTypeItemDocument,
  ConstructionTypeItemSchema,
} from './schemas/construction-type-item.schema';
import {
  FirstConstructionRiskLevelTypeItemDocument,
  FirstConstructionRiskLevelTypeItemSchema,
} from './schemas/first-construction-risk-level-type-item.schema';
import {
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
  RiskLevel,
  RiskLevelMode,
  TBMRiskLevelMode,
} from './schemas/first-risk-assessment-document.schema';
import {
  OccasionalRiskLevelConstructionTypeItemDocument,
  OccasionalRiskLevelConstructionTypeItemSchema,
} from './schemas/occasioanl-risk-level-construction-type-item.schema';
import {
  OccasionalRiskAssessmentDocument,
  OccasionalRiskAssessmentDocumentDocument,
} from './schemas/occasional-risk-assessment-document.schema';
import {
  OptionalInformationItemDocument,
  OptionalInformationItemSchema,
} from './schemas/optional-information-item.schema';
import {
  PermissionProfileAndAttendanceInfoTypeEnum,
  ReviewItemDocument,
  ReviewItemSchema,
} from './schemas/review-item.schema';
import {
  RiskAssessmentCheckUserDocument,
  RiskAssessmentCheckUserSchema,
} from './schemas/risk-assessment-check-user.schema';
import {
  RiskAssessmentConfirmedListDocument,
  RiskAssessmentConfirmedListSchema,
} from './schemas/risk-assessment-confirmed-list.schema';
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from './schemas/risk-assessment-document.schema';
import {
  RiskAssessmentUnConfirmedListDocument,
  RiskAssessmentUnConfirmedListSchema,
} from './schemas/risk-assessment-unconfirmed-list.schema';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from './schemas/simple-text-item-schema';
import {
  TakeActorDocument,
  TakeActorSchema,
} from './schemas/take-actor.schema';
import { TBMDocumentSchema } from './schemas/tbm-document.schema';
import App = app.App;

describe('DocumentsController', () => {
  let documentsContractorsController: DocumentsContractorsController;
  let documentsPartnerCompaniesController: DocumentsPartnerCompaniesController;
  let documentsTongPlacesController: DocumentsTongPlacesController;
  let tongPlacesController: TongPlacesController;
  let partnerCompaniesController: PartnerCompaniesController;
  let approvalLinesController: ApprovalLinesController;
  let service: DocumentsService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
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
  let attendancesService: AttendancesService;
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let fcmService: FcmService;
  let approvalLinesService: ApprovalLinesService;
  let approvalItemsService: ApprovalItemsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;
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

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;
  let riskAssessmentModel: Model<RiskAssessmentDocumentDocument>;
  let firstRiskAssessmentModel: Model<FirstRiskAssessmentDocumentDocument>;
  let firstConstructionRiskLevelTypeItemModel: Model<FirstConstructionRiskLevelTypeItemDocument>;
  let constructionFrequencyTypeItemModel: Model<ConstructionFrequencyTypeItemDocument>;
  let riskCategoryItemModel: Model<RiskCategoryItemDocument>;

  let majorRiskCategoryItemModel: Model<MajorRiskCategoryItemDocument>;
  let subRiskCategoryItemModel: Model<SubRiskCategoryItemDocument>;
  let occasionalSubRiskCategoryItemModel: Model<OccasionalSubRiskCategoryItemDocument>;
  let riskFactorCategoryItemModel: Model<RiskFactorCategoryItemDocument>;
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

  let riskAssessmentConfirmedListModel: Model<RiskAssessmentConfirmedListDocument>;
  let riskAssessmentUnConfirmedListModel: Model<RiskAssessmentUnConfirmedListDocument>;
  let riskAssessmentCheckUserModel: Model<RiskAssessmentCheckUserDocument>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeAll(async () => {
    module = await Test.createTestingModule({
      controllers: [
        DocumentsController,
        DocumentsContractorsController,
        DocumentsPartnerCompaniesController,
        DocumentsTongPlacesController,
        TongPlacesController,
        PartnerCompaniesController,
        UsersController,
        ApprovalLinesController,
      ],
      providers: [
        ...usersProviders,
        ...approvalLinesProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...tongPlacesProviders,
        ...teamsProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
        ...attendancesProviders,
        ...permissionsProviders,
        ...riskCategoriesProviders,
        ...documentsProviders,
        fcmProvider,
      ],
      imports: [
        DatabaseModule,
        MongodbModule.forRootAsync(
          [join(process.cwd(), '/src/**', '*.schema{.ts,.js}')],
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
    documentsContractorsController = module.get<DocumentsContractorsController>(
      DocumentsContractorsController,
    );
    documentsPartnerCompaniesController =
      module.get<DocumentsPartnerCompaniesController>(
        DocumentsPartnerCompaniesController,
      );
    documentsTongPlacesController = module.get<DocumentsTongPlacesController>(
      DocumentsTongPlacesController,
    );
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    approvalLinesController = module.get<ApprovalLinesController>(
      ApprovalLinesController,
    );
    service = module.get<DocumentsService>(DocumentsService);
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
    usersController = module.get<UsersController>(UsersController);
    attendancesService = module.get<AttendancesService>(AttendancesService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    fcmService = module.get<FcmService>(FcmService);
    approvalLinesService =
      module.get<ApprovalLinesService>(ApprovalLinesService);
    approvalItemsService =
      module.get<ApprovalItemsService>(ApprovalItemsService);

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
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
    partnerCompanyAttendancesRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    partnerCompanyAttendanceInfosRepository = module.get<
      Repository<PartnerCompanyAttendanceInfo>
    >(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY);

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
      ApprovalItemSchema.getModelInjectName(),
    );
    approvalLineModel = module.get<Model<ApprovalLineDocument>>(
      ApprovalLineSchema.getModelInjectName(),
    );
    riskAssessmentModel = module.get<Model<RiskAssessmentDocumentDocument>>(
      RiskAssessmentDocument.getModelInjectName(),
    );
    firstRiskAssessmentModel = module.get<
      Model<FirstRiskAssessmentDocumentDocument>
    >(FirstRiskAssessmentDocument.getModelInjectName());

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

    riskAssessmentCheckUserModel = module.get<
      Model<RiskAssessmentCheckUserDocument>
    >(RiskAssessmentCheckUserSchema.getModelInjectName());
    riskAssessmentConfirmedListModel = module.get<
      Model<RiskAssessmentConfirmedListDocument>
    >(RiskAssessmentConfirmedListSchema.getModelInjectName());
    riskAssessmentUnConfirmedListModel = module.get<
      Model<RiskAssessmentUnConfirmedListDocument>
    >(RiskAssessmentUnConfirmedListSchema.getModelInjectName());
  });

  afterEach(async () => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
    await Promise.all([
      riskAssessmentCheckUserModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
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
      constructionFrequencyTypeItemModel.deleteMany({ _id: { $ne: null } }),
      firstRiskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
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

    // attendances & attendanceInfos
    await Promise.all([
      contractorAttendanceInfosRepository.delete({
        uuid: Not(IsNull()),
      }),
      contractorAttendancesRepository.delete({ uuid: Not(IsNull()) }),
      partnerCompanyAttendanceInfosRepository.delete({
        uuid: Not(IsNull()),
      }),
      partnerCompanyAttendancesRepository.delete({
        uuid: Not(IsNull()),
      }),
      tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) }),
      tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) }),
    ]);
    // permissions & permissionProfiles
    await Promise.all([
      contractorPermissionProfilesRepository.delete({
        uuid: Not(IsNull()),
      }),
      contractorPermissionsRepository.delete({ uuid: Not(IsNull()) }),
      partnerCompanyPermissionProfilesRepository.delete({
        uuid: Not(IsNull()),
      }),
      partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) }),
      partnerCompaniesRepository.delete({ uuid: Not(IsNull()) }),
      tongPlacePermissionProfilesRepository.delete({
        uuid: Not(IsNull()),
      }),
      tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) }),
    ]);
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
  });
  afterAll(async () => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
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
      riskAssessmentCheckUserModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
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
      constructionFrequencyTypeItemModel.deleteMany({ _id: { $ne: null } }),
      firstRiskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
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

    // attendances & attendanceInfos
    await Promise.all([
      contractorAttendanceInfosRepository.delete({
        uuid: Not(IsNull()),
      }),
      contractorAttendancesRepository.delete({ uuid: Not(IsNull()) }),
      partnerCompanyAttendanceInfosRepository.delete({
        uuid: Not(IsNull()),
      }),
      partnerCompanyAttendancesRepository.delete({
        uuid: Not(IsNull()),
      }),
      tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) }),
      tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) }),
    ]);
    // permissions & permissionProfiles
    await Promise.all([
      contractorPermissionProfilesRepository.delete({
        uuid: Not(IsNull()),
      }),
      contractorPermissionsRepository.delete({ uuid: Not(IsNull()) }),
      partnerCompanyPermissionProfilesRepository.delete({
        uuid: Not(IsNull()),
      }),
      partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) }),
      partnerCompaniesRepository.delete({ uuid: Not(IsNull()) }),
      tongPlacePermissionProfilesRepository.delete({
        uuid: Not(IsNull()),
      }),
      tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) }),
    ]);
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${DocumentsController.name} createContractorFirstAssessmentDocument spec`, () => {
    const dataSize = 5;
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider: createTestUserResult;
    let user: createTestUserResult;
    let userList: createTestUserResult[];
    let tongPlace: TongPlace & any;
    let contractor: Contractor & any;
    let approvalLineList: ApprovalLine[];
    beforeEach(async () => {
      const HEADER_ROW_NUMBER = 1;
      const workbook: ExcelJS.Workbook = new ExcelJS.Workbook();
      const path = Path.resolve(
        __dirname,
        '../risk-categories/templates/',
        PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME,
      );
      await workbook.xlsx.readFile(path);
      const sheet: ExcelJS.Worksheet = workbook.worksheets[0];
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
            categoryMap[majorCategoryValue][subCategoryValue][
              riskFactorCategoryValue
            ] = row.values[4];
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
      defaultMetaMajorCategories = await riskMetaMajorCategoryRepository.find(
        RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
      );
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
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `01014122${genNumberStringThreePad(k, v)}`,
          );
        }),
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve(true);
      });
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
        new CreateFCMMessageDto<FirstRiskAssessmentDocumentDocument>();
      const dataPayloadDto = new SendFirstRiskAssessmentDto({
        resourceType: 'FirstRiskAssessmentDocument',
        data: { test: 'test' } as any,
      });
      messageParam.notification = {
        title: `[최초 위험성 평가] 결재`,
        body: `최초 위험성 평가 결재가 필요합니다.`,
      };
      messageParam.webpush = {
        notification: {
          title: `[최초 위험성 평가] 결재`,
          body: `최초 위험성 평가 결재가 필요합니다.`,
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
              title: `[최초 위험성 평가] 결재`,
              body: `최초 위험성 평가 결재가 필요합니다.`,
            },
            category: 'NEW_MESSAGE_CATEGORY',
            data: dataPayloadDto,
          },
        },
      };
      messageParam.android = {
        priority: AndroidMessagePriorityEnum.high,
        notification: {
          title: `[최초 위험성 평가] 결재`,
          body: `최초 위험성 평가 결재가 필요합니다.`,
          priority: FCMNotificationPriorityEnum.max,
        },
        data: dataPayloadDto,
      };
      const messages = (await fcmService.generateFCMMessage(
        messageParam,
        messageTypeDto,
        FcmMessageTypeEnum.MULTICAST,
      )) as FCMMulticastMessage<FirstRiskAssessmentDocumentDocument>;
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
      const decoded2: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );

      approvalLineList = await Promise.all([
        ...Array.from({ length: dataSize }, () => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: '세팅1',
            pinState: false,
            contractorUUID: generateUUID(),
            approvalItems: Array.from({ length: dataSize }, (_, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return approvalLinesController.createApprovalLine(params, body);
        }),
        ...Array.from({ length: dataSize }, () => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: '세팅1',
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: 3 }, (_, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return approvalLinesController.createApprovalLine(params, body);
        }),
      ]);
    });
    it('should be return created firstAssessmentDocument', async () => {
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
      const params = new CreateContractorDocumentParamsDto({
        contractorUUID: contractor.uuid,
      });
      const body = new CreateContractorFirstRiskAssessmentDocumentBodyDto();

      body.riskMode = RiskLevelMode.RiskLevel;
      body.type = DOCUMENT_API_PATH_ENUM['FIRST-RISK-ASSESSMENT'];
      body.tongPlaceUUID = tongPlace.uuid;
      body.approveLineUUID = approvalLineList[0].uuid;
      body.constructionTypes = defaultMetaMajorCategories.map(
        (majorCategory) => {
          const dto = new CreateRiskAssessmentConstructionTypeItemDto();
          const subCategories: any = [majorCategory.subCategories[0]];
          subCategories[0].riskFactors[0].riskCounterMeasureCategory =
            subCategories[0].riskFactors[0].counterMeasures[0];
          subCategories[0].riskFactors = subCategories[0].riskFactors[0];
          subCategories[0].riskFactors.constructionStartDate = new Date();
          subCategories[0].riskFactors.constructionEndDate = new Date();
          subCategories[0].riskFactorCategories = [
            subCategories[0].riskFactors,
          ];
          dto.majorCategory = {
            ...majorCategory,
            subCategories,
          };
          return dto;
        },
      );
      body.startDate = new Date();
      body.endDate = new Date();
      const result =
        await documentsContractorsController.createContractorFirstAssessmentDocument(
          params,
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

      expect(result).toBeDefined();
      expect(result.firstAssessmentDocument).toBeDefined();
      expect(result.firstAssessmentDocument).not.toBeNull();
      expect(result.firstAssessmentDocument._id).toBeDefined();
      expect(result.firstAssessmentDocument.isSingleTongPlaceDocument).toEqual(
        false,
      );
      expect(result.firstAssessmentDocument.riskLevelMode).toEqual(
        RiskLevelMode.RiskLevel,
      );
      expect(result.firstAssessmentDocument.kind).toEqual(
        FirstRiskAssessmentDocument.getCollectionName(),
      );
      expect(result.firstAssessmentDocument.constructionTypes).toBeDefined();

      result.firstAssessmentDocument.constructionTypes.forEach(
        (constructionTypeItem: FirstConstructionRiskLevelTypeItemDocument) => {
          expect(constructionTypeItem._id).toBeDefined();
          expect(constructionTypeItem.majorCategory).toBeDefined();
          expect(constructionTypeItem.majorCategory._id).toBeDefined();
          expect(constructionTypeItem.majorCategory.uuid).toBeDefined();
          expect(constructionTypeItem.majorCategory.text).toBeDefined();
          expect(constructionTypeItem.createdAt).toBeInstanceOf(Date);
          expect(constructionTypeItem.updatedAt).toBeInstanceOf(Date);
          expect(
            constructionTypeItem.majorCategory.subRiskCategories,
          ).toBeDefined();
          constructionTypeItem.majorCategory.subRiskCategories.forEach(
            (subCategory: SubRiskCategoryItemDocument) => {
              expect(subCategory._id).toBeDefined();
              expect(subCategory.uuid).toBeDefined();
              expect(subCategory.text).toBeDefined();
              expect(subCategory.createdAt).toBeInstanceOf(Date);
              expect(subCategory.updatedAt).toBeInstanceOf(Date);
              expect(subCategory.riskFactorCategories).toBeDefined();
              subCategory.riskFactorCategories.forEach(
                (
                  riskFactorCategory: FirstAssessmentRiskFactorCategoryItemDocument,
                ) => {
                  expect(riskFactorCategory._id).toBeDefined();
                  expect(riskFactorCategory.uuid).toBeDefined();
                  expect(riskFactorCategory.text).toBeDefined();
                  expect(riskFactorCategory.createdAt).toBeInstanceOf(Date);
                  expect(riskFactorCategory.updatedAt).toBeInstanceOf(Date);
                  expect(
                    riskFactorCategory.constructionStartDate,
                  ).toBeInstanceOf(Date);
                  expect(riskFactorCategory.constructionEndDate).toBeInstanceOf(
                    Date,
                  );
                  expect(
                    riskFactorCategory.counterMeasureCategory,
                  ).toBeDefined();
                },
              );
            },
          );
        },
      );
    });
  });
  describe('createTBMDocument(contractor, partnerCompany, tongPlace) spec', () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider: createTestUserResult;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: any;
    let contractor: any;
    let decoded2: TAuthGuardDataTypes & any;
    let testApprovalLineEntity: ApprovalLine;
    let testDocument: any;
    beforeEach(async () => {
      const HEADER_ROW_NUMBER = 1;
      const workbook: ExcelJS.Workbook = new ExcelJS.Workbook();
      const path = Path.resolve(
        __dirname,
        '../risk-categories/templates/',
        PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME,
      );
      await workbook.xlsx.readFile(path);
      const sheet: ExcelJS.Worksheet = workbook.worksheets[0];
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
            categoryMap[majorCategoryValue][subCategoryValue][
              riskFactorCategoryValue
            ] = row.values[4];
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
      defaultMetaMajorCategories = await riskMetaMajorCategoryRepository.find(
        RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
      );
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
      await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      const jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.user.uuid;
      const team = await teamsService.createTeam(teamParams);
      const createPartnerCompanyBodyDto = new CreatePartnerCompanyBodyDto();
      createPartnerCompanyBodyDto.name = `(주)모리${genNumberStringThreePad(
        0,
        0,
      )}`;
      createPartnerCompanyBodyDto.businessRegisterNumber = `123-456-${genNumberStringThreePad(
        0,
        0,
      )}`;
      createPartnerCompanyBodyDto.tongPlaceUUID = tongPlace.uuid;
      createPartnerCompanyBodyDto.contractorUUID = contractor.uuid;
      partnerCompany = await partnerCompaniesController.createPartnerCompany(
        createPartnerCompanyBodyDto,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      const createContractorAttendanceDto = new CreateContractorAttendanceDto();
      const createContractorAttendanceBodyDto =
        new CreateContractorAttendanceBodyDto({
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          attendanceTime: new Date(),
          affiliatedCompany: '시공사',
          attendanceApproved: true,
          isFirstAttendance: true,
          role: USER_TYPE.COMMON_MEMBER,
          isAttendanceApprovedForceTrue: true,
        });
      createContractorAttendanceDto.userUUID = user.user.uuid;
      createContractorAttendanceDto.body = createContractorAttendanceBodyDto;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          await attendancesService.contractorAttendanceAndAttendanceInfo(
            createContractorAttendanceDto,
            queryRunner,
          );
        },
        (e) => {
          throw e;
        },
      );

      const createPartnerCompanyAttendanceDto =
        new CreatePartnerCompanyAttendanceDto();
      const createPartnerCompanyAttendanceBodyDto =
        new CreatePartnerCompanyAttendanceBodyDto({
          partnerCompanyUUID: partnerCompany.uuid,
          tongPlaceUUID: tongPlace.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          attendanceTime: new Date(),
          affiliatedCompany: '협력사',
          attendanceApproved: true,
          isFirstAttendance: true,
          role: USER_TYPE.OWNER,
          isAttendanceApprovedForceTrue: true,
        });
      createPartnerCompanyAttendanceDto.userUUID = user.user.uuid;
      createPartnerCompanyAttendanceDto.body =
        createPartnerCompanyAttendanceBodyDto;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
            createPartnerCompanyAttendanceDto,
            queryRunner,
          );
        },
        (e) => {
          throw e;
        },
      );
      const createTongPlaceAttendanceDto = new CreateTongPlaceAttendanceDto();
      const createTongPlaceAttendanceBodyDto =
        new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          tongPlaceUUID: tongPlace.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          attendanceTime: new Date(),
          affiliatedCompany: '시공사',
          attendanceApproved: true,
          isFirstAttendance: true,
          role: USER_TYPE.OWNER,
          isAttendanceApprovedForceTrue: true,
        });
      createTongPlaceAttendanceDto.userUUID = user.user.uuid;
      createTongPlaceAttendanceDto.body = createTongPlaceAttendanceBodyDto;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
            createTongPlaceAttendanceDto,
            queryRunner,
          );
        },
        (e) => {
          throw e;
        },
      );
      const createApprovalLineDto = new CreateApprovalLineDto();
      createApprovalLineDto.name = '테스트 결제라인';
      createApprovalLineDto.tongPlaceUUID = tongPlace.uuid;
      createApprovalLineDto.category = APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT;
      createApprovalLineDto.pinState = true;
      createApprovalLineDto.contractorUUID = generateUUID();
      const approvalLine = await approvalLinesService.createApprovalLine(
        createApprovalLineDto,
      );
      const createApprovalItemDto = new CreateApprovalItemDto({
        sequenceNo: 0,
        approvalItemPosition: '과장',
        workersRepresentationStatus: true,
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      await approvalItemsService.createApprovalItem(createApprovalItemDto);
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      const approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      const aChaAccidentsParams = [
        new simpleTextItemDocumentModel({
          authorUUID: user.user.uuid,
          text: '아차아차1',
        }),
        new simpleTextItemDocumentModel({
          authorUUID: user.user.uuid,
          text: '아차아차2',
        }),
      ];
      const circuitAcceptablePointsParams = [
        new simpleTextItemDocumentModel({
          authorUUID: user.user.uuid,
          text: '순회 점검 1',
        }),
        new simpleTextItemDocumentModel({
          authorUUID: user.user.uuid,
          text: '순회 점검 2',
        }),
      ];
      const optionalInformationParams =
        new optionalInformationItemDocumentModel({
          aChaAccidents: aChaAccidentsParams,
          circuitAcceptablePoints: circuitAcceptablePointsParams,
        });
      const acceptAssignTeamsDocuments = [
        new acceptTargetItemDocumentModel({
          uuid: generateUUID(),
          teamUUID: generateUUID(),
          name: '테스트 가짜팀',
        }),
      ];
      const takeActorDocument = new takeActorDocumentModel({
        uuid: user.user.uuid,
        permissionProfileUUID: generateUUID(),
        profileType:
          PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
        name: user.user.name,
        contractorName: contractor.name,
        affiliatedCompany: contractor.name,
        jobTitle: '테스트직종',
      });
      const takeActionCheckerDocument = new takeActorDocumentModel({
        uuid: user.user.uuid,
        permissionProfileUUID: generateUUID(),
        profileType:
          PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
        name: user.user.name,
        contractorName: contractor.name,
        affiliatedCompany: contractor.name,
        jobTitle: '테스트직종',
      });
      const reviewItemDocuments = [
        new reviewItemDocumentModel({
          uuid: user.user.uuid,
          permissionProfileUUID: generateUUID(),
          profileType:
            PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
          name: user.user.name,
          contractorName: contractor.name,
          affiliatedCompany: contractor.name,
          jobTitle: '테스트직종',
          text: '리뷰리뷰리뷰',
        }),
      ];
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
      const riskCounterMeasureCategoryItemDocument =
        new riskCounterMeasureCategoryItemModel({
          uuid: firstElement.subCategories[0].riskFactors[0].counterMeasures[0]
            .uuid,
          text: firstElement.subCategories[0].riskFactors[0].counterMeasures[0]
            .text,
        });

      await riskCounterMeasureCategoryItemDocument.save();
      const riskFactorCategoryDocument =
        new occasionalAssessmentLevelRiskFactorCategoryItemModel({
          uuid: firstElement.subCategories[0].riskFactors[0].uuid,
          text: firstElement.subCategories[0].riskFactors[0].text,
          isAcceptable: true,
          acceptAssignTeams: acceptAssignTeamsDocuments,
          counterMeasureCategory: riskCounterMeasureCategoryItemDocument,
          constructionStartDate: new Date(),
          constructionEndDate: new Date(),
        });

      await riskFactorCategoryDocument.save();
      const riskFactorCategories = [riskFactorCategoryDocument];
      const subRiskCategoryDocument = new occasionalSubRiskCategoryItemModel({
        uuid: firstElement.subCategories[0].uuid,
        text: firstElement.subCategories[0].text,
        riskLevel: RiskLevel.HIGH,
        takeActionDate: new Date(),
        takeActor: takeActorDocument,
        takeActionChecker: takeActionCheckerDocument,
        reviewItems: reviewItemDocuments,
        riskFactorCategories,
      });
      await subRiskCategoryDocument.save();
      const subRiskCategories = [subRiskCategoryDocument];
      const majorCategoryDocument = new majorRiskCategoryItemModel({
        uuid: firstElement.uuid,
        text: firstElement.text,
        subRiskCategories,
      });
      await majorCategoryDocument.save();
      const firstConstructionRiskLevelTypeItem =
        new occasionalConstructionTypeItemModel({
          riskLevel: RiskLevel.HIGH,
          majorCategory: majorCategoryDocument,
        });
      const secondConstructionRiskLevelTypeItem =
        new occasionalConstructionTypeItemModel({
          riskLevel: RiskLevel.LOW,
          isAcceptable: false,
          takeActionDate: new Date(),
          takeActor: takeActorDocument,
          takeActionChecker: takeActionCheckerDocument,
          majorCategory: new majorRiskCategoryItemModel({
            uuid: secondElement.uuid,
            text: secondElement.text,
            subRiskCategories: [
              new subRiskCategoryItemModel({
                uuid: secondElement.subCategories[0].uuid,
                text: secondElement.subCategories[0].text,
                riskFactorCategories: [
                  new riskFactorCategoryItemModel({
                    uuid: secondElement.subCategories[0].riskFactors[0].uuid,
                    text: secondElement.subCategories[0].riskFactors[0].text,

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
      await firstConstructionRiskLevelTypeItem.save();
      const tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      const constructionTypes = [
        firstConstructionRiskLevelTypeItem,
        secondConstructionRiskLevelTypeItem,
      ];
      const occasionalRiskAssessmentDocument =
        new occasionalRiskAssessmentDocumentModel({
          tongPlace: tongPlaceDocument,
          authorName: '테스트유저',
          approvalLine: approvalLineDocument,
          riskLevelMode: RiskLevelMode.RiskLevel,
          constructionTypes,
          optionalInformation: optionalInformationParams,
        });
      testDocument = await occasionalRiskAssessmentDocument.save();
    });
    it("should return create TBM document(default and Contractor's) and create confirm & unConfirm list", async () => {
      const files = {
        tbm_images: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          } as unknown as Express.Multer.File,
        ],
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
      const now = new Date();
      const approvalLine =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          new FindApprovalLineDto({
            approvalLineUUID: testApprovalLineEntity.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      const createNoteDtoList = Array.from(
        { length: CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createNoteItemDto = new CreateNoteItemDto();
          createNoteItemDto.authorUUID = decoded2.user.uuid;
          createNoteItemDto.text = `${v} 순회점검 사항`;
          return createNoteItemDto;
        },
      );
      const createAChaAccidentDtoList = Array.from(
        { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      const createContractorDocumentParamsDto =
        new CreateContractorDocumentParamsDto();
      const createContractorTBMDocumentBodyDto =
        new CreateContractorTBMDocumentBodyDto();
      createContractorDocumentParamsDto.contractorUUID = contractor.uuid;
      createContractorTBMDocumentBodyDto.riskLevelMode =
        TBMRiskLevelMode.Default;
      createContractorTBMDocumentBodyDto.tongPlaceUUID = tongPlace.uuid;
      createContractorTBMDocumentBodyDto.taskDescription = '작업 내용';
      createContractorTBMDocumentBodyDto.riskFactor = '위험요인';
      createContractorTBMDocumentBodyDto.safetyMeasure = '안전 대책';
      createContractorTBMDocumentBodyDto.approveLineUUID = approvalLine.uuid;
      createContractorTBMDocumentBodyDto.workingDay =
        now.toISOString() as unknown as Date;
      createContractorTBMDocumentBodyDto.aChaAccidents =
        createAChaAccidentDtoList;
      createContractorTBMDocumentBodyDto.notes = createNoteDtoList;
      const [confirmListCount, unConfirmListCount] = await Promise.all([
        riskAssessmentConfirmedListModel.countDocuments({}).exec(),
        riskAssessmentUnConfirmedListModel.countDocuments({}).exec(),
      ]);

      expect(confirmListCount).toEqual(0);
      expect(unConfirmListCount).toEqual(0);
      const { tbmDocument } =
        await documentsContractorsController.createContractorTBMDocument(
          createContractorDocumentParamsDto,
          createContractorTBMDocumentBodyDto,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(tbmDocument).toBeDefined();
      expect(tbmDocument).not.toBeNull();
      expect(tbmDocument._id).toBeDefined();
      expect(tbmDocument.kind).toEqual(TBMDocumentSchema.getCollectionName());
      expect(tbmDocument.riskLevelMode).toEqual(TBMRiskLevelMode.Default);
      expect(tbmDocument.approvalLine).toBeDefined();
      expect(approvalLine.approvalItemList).toBeDefined();
      expect(approvalLine.approvalItemList).not.toBeNull();
      expect(tbmDocument.constructionTypes).toBeInstanceOf(Array);
      expect(tbmDocument.taskDescription).toEqual(
        createContractorTBMDocumentBodyDto.taskDescription,
      );
      expect(tbmDocument.riskFactor).toEqual(
        createContractorTBMDocumentBodyDto.riskFactor,
      );
      expect(tbmDocument.safetyMeasure).toEqual(
        createContractorTBMDocumentBodyDto.safetyMeasure,
      );
      expect(tbmDocument.workingDay).toEqual(
        moment
          .tz(
            createContractorTBMDocumentBodyDto.workingDay,
            TIME_ZONE['Asia/Seoul'],
          )
          .startOf('day')
          .toDate(),
      );
      const [confirmList, unConfirmList] = await Promise.all([
        riskAssessmentConfirmedListModel
          .findOne({
            document: tbmDocument._id,
          })
          .exec(),
        riskAssessmentUnConfirmedListModel
          .findOne({
            document: tbmDocument._id,
          })
          .exec(),
      ]);
      expect(confirmList).not.toBeNull();
      expect(unConfirmList).not.toBeNull();
      expect(unConfirmList.unConfirmedUserList[0]).toBeDefined();
      expect(unConfirmList.unConfirmedUserList[0].uuid).toEqual(user.user.uuid);
    });
    it("should return create TBM document(default and PartnerCompany's) and create confirm & unConfirm list", async () => {
      const files = {
        tbm_images: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          } as unknown as Express.Multer.File,
        ],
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
      const now = new Date();
      const approvalLine =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          new FindApprovalLineDto({
            approvalLineUUID: testApprovalLineEntity.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      const createNoteDtoList = Array.from(
        { length: CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createNoteItemDto = new CreateNoteItemDto();
          createNoteItemDto.authorUUID = decoded2.user.uuid;
          createNoteItemDto.text = `${v} 순회점검 사항`;
          return createNoteItemDto;
        },
      );
      const createAChaAccidentDtoList = Array.from(
        { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      const createPartnerCompanyDocumentParamsDto =
        new CreatePartnerCompanyDocumentParamsDto();
      const createPartnerCompanyTBMDocumentBodyDto =
        new CreatePartnerCompanyTBMDocumentBodyDto();
      createPartnerCompanyDocumentParamsDto.partnerCompanyUUID =
        partnerCompany.uuid;
      createPartnerCompanyTBMDocumentBodyDto.riskLevelMode =
        TBMRiskLevelMode.Default;
      createPartnerCompanyTBMDocumentBodyDto.tongPlaceUUID = tongPlace.uuid;
      createPartnerCompanyTBMDocumentBodyDto.taskDescription = '작업 내용';
      createPartnerCompanyTBMDocumentBodyDto.riskFactor = '위험요인';
      createPartnerCompanyTBMDocumentBodyDto.safetyMeasure = '안전 대책';
      createPartnerCompanyTBMDocumentBodyDto.approveLineUUID =
        approvalLine.uuid;
      createPartnerCompanyTBMDocumentBodyDto.workingDay =
        now.toISOString() as unknown as Date;
      createPartnerCompanyTBMDocumentBodyDto.aChaAccidents =
        createAChaAccidentDtoList;
      createPartnerCompanyTBMDocumentBodyDto.notes = createNoteDtoList;
      const [confirmListCount, unConfirmListCount] = await Promise.all([
        riskAssessmentConfirmedListModel.countDocuments({}).exec(),
        riskAssessmentUnConfirmedListModel.countDocuments({}).exec(),
      ]);

      expect(confirmListCount).toEqual(0);
      expect(unConfirmListCount).toEqual(0);
      const { tbmDocument } =
        await documentsPartnerCompaniesController.createPartnerCompanyTBMDocument(
          createPartnerCompanyDocumentParamsDto,
          createPartnerCompanyTBMDocumentBodyDto,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(tbmDocument).toBeDefined();
      expect(tbmDocument).not.toBeNull();
      expect(tbmDocument._id).toBeDefined();
      expect(tbmDocument.kind).toEqual(TBMDocumentSchema.getCollectionName());
      expect(tbmDocument.riskLevelMode).toEqual(TBMRiskLevelMode.Default);
      expect(tbmDocument.approvalLine).toBeDefined();
      expect(approvalLine.approvalItemList).toBeDefined();
      expect(approvalLine.approvalItemList).not.toBeNull();
      expect(tbmDocument.constructionTypes).toBeInstanceOf(Array);
      expect(tbmDocument.taskDescription).toEqual(
        createPartnerCompanyTBMDocumentBodyDto.taskDescription,
      );
      expect(tbmDocument.riskFactor).toEqual(
        createPartnerCompanyTBMDocumentBodyDto.riskFactor,
      );
      expect(tbmDocument.safetyMeasure).toEqual(
        createPartnerCompanyTBMDocumentBodyDto.safetyMeasure,
      );
      expect(tbmDocument.workingDay).toEqual(
        moment
          .tz(
            createPartnerCompanyTBMDocumentBodyDto.workingDay,
            TIME_ZONE['Asia/Seoul'],
          )
          .startOf('day')
          .toDate(),
      );
      const [confirmList, unConfirmList] = await Promise.all([
        riskAssessmentConfirmedListModel
          .findOne({
            document: tbmDocument._id,
          })
          .exec(),
        riskAssessmentUnConfirmedListModel
          .findOne({
            document: tbmDocument._id,
          })
          .exec(),
      ]);
      expect(confirmList).not.toBeNull();
      expect(unConfirmList).not.toBeNull();
      expect(unConfirmList.unConfirmedUserList[0]).toBeDefined();
      expect(unConfirmList.unConfirmedUserList[0].uuid).toEqual(user.user.uuid);
    });
    it("should return create TBM document(default and TongPlace's) and create confirm & unConfirm list", async () => {
      const files = {
        tbm_images: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          } as unknown as Express.Multer.File,
        ],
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
      const now = new Date();
      const approvalLine =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          new FindApprovalLineDto({
            approvalLineUUID: testApprovalLineEntity.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      const createNoteDtoList = Array.from(
        { length: CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createNoteItemDto = new CreateNoteItemDto();
          createNoteItemDto.authorUUID = decoded2.user.uuid;
          createNoteItemDto.text = `${v} 순회점검 사항`;
          return createNoteItemDto;
        },
      );
      const createAChaAccidentDtoList = Array.from(
        { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      const createTongPlaceDocumentParamsDto =
        new CreateTongPlaceDocumentParamsDto();
      const createTongPlaceTBMDocumentBodyDto =
        new CreateTongPlaceTBMDocumentBodyDto();
      createTongPlaceDocumentParamsDto.tongPlaceUUID = tongPlace.uuid;
      createTongPlaceTBMDocumentBodyDto.riskLevelMode =
        TBMRiskLevelMode.Default;
      createTongPlaceTBMDocumentBodyDto.tongPlaceUUID = tongPlace.uuid;
      createTongPlaceTBMDocumentBodyDto.taskDescription = '작업 내용';
      createTongPlaceTBMDocumentBodyDto.riskFactor = '위험요인';
      createTongPlaceTBMDocumentBodyDto.safetyMeasure = '안전 대책';
      createTongPlaceTBMDocumentBodyDto.approveLineUUID = approvalLine.uuid;
      createTongPlaceTBMDocumentBodyDto.workingDay =
        now.toISOString() as unknown as Date;
      createTongPlaceTBMDocumentBodyDto.aChaAccidents =
        createAChaAccidentDtoList;
      createTongPlaceTBMDocumentBodyDto.notes = createNoteDtoList;
      const [confirmListCount, unConfirmListCount] = await Promise.all([
        riskAssessmentConfirmedListModel.countDocuments({}).exec(),
        riskAssessmentUnConfirmedListModel.countDocuments({}).exec(),
      ]);

      expect(confirmListCount).toEqual(0);
      expect(unConfirmListCount).toEqual(0);
      const { tbmDocument } =
        await documentsTongPlacesController.createTongPlaceTBMDocument(
          createTongPlaceDocumentParamsDto,
          createTongPlaceTBMDocumentBodyDto,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(tbmDocument).toBeDefined();
      expect(tbmDocument).not.toBeNull();
      expect(tbmDocument._id).toBeDefined();
      expect(tbmDocument.kind).toEqual(TBMDocumentSchema.getCollectionName());
      expect(tbmDocument.riskLevelMode).toEqual(TBMRiskLevelMode.Default);
      expect(tbmDocument.approvalLine).toBeDefined();
      expect(approvalLine.approvalItemList).toBeDefined();
      expect(approvalLine.approvalItemList).not.toBeNull();
      expect(tbmDocument.constructionTypes).toBeInstanceOf(Array);
      expect(tbmDocument.taskDescription).toEqual(
        createTongPlaceTBMDocumentBodyDto.taskDescription,
      );
      expect(tbmDocument.riskFactor).toEqual(
        createTongPlaceTBMDocumentBodyDto.riskFactor,
      );
      expect(tbmDocument.safetyMeasure).toEqual(
        createTongPlaceTBMDocumentBodyDto.safetyMeasure,
      );
      expect(tbmDocument.workingDay).toEqual(
        moment
          .tz(
            createTongPlaceTBMDocumentBodyDto.workingDay,
            TIME_ZONE['Asia/Seoul'],
          )
          .startOf('day')
          .toDate(),
      );
      const [confirmList, unConfirmList] = await Promise.all([
        riskAssessmentConfirmedListModel
          .findOne({
            document: tbmDocument._id,
          })
          .exec(),
        riskAssessmentUnConfirmedListModel
          .findOne({
            document: tbmDocument._id,
          })
          .exec(),
      ]);
      expect(confirmList).not.toBeNull();
      expect(unConfirmList).not.toBeNull();
      expect(unConfirmList.unConfirmedUserList[0]).toBeDefined();
      expect(unConfirmList.unConfirmedUserList[0].uuid).toEqual(user.user.uuid);
    });
    it('should return create TBM document from First and regular risk assessment document', async () => {
      const now = new Date();
      const approvalLine =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          new FindApprovalLineDto({
            approvalLineUUID: testApprovalLineEntity.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      const createNoteDtoList = Array.from(
        { length: CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createNoteItemDto = new CreateNoteItemDto();
          createNoteItemDto.authorUUID = decoded2.user.uuid;
          createNoteItemDto.text = `${v} 순회점검 사항`;
          return createNoteItemDto;
        },
      );
      const createAChaAccidentDtoList = Array.from(
        { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      const paramsDto = new CreateTBMDocumentDto();
      paramsDto.riskLevelMode = TBMRiskLevelMode.Default;
      paramsDto.authorName = decoded2.user.profile.name;
      paramsDto.contractor = contractor;
      paramsDto.tongPlace = tongPlace;
      paramsDto.approvalLine = approvalLine;
      paramsDto.taskDescription = '작업 내용';
      paramsDto.riskFactor = '위험요인';
      paramsDto.safetyMeasure = '안전 대책';
      paramsDto.workingDay = moment
        .tz(now, TIME_ZONE['Asia/Seoul'])
        .startOf('day')
        .toDate();
      paramsDto.aChaAccidents = createAChaAccidentDtoList;
      paramsDto.notes = createNoteDtoList;
      paramsDto.tbmImages = ['https://example.com/images/1'];
      paramsDto.riskAssessmentDocumentId = testDocument._id.toString();
      const TBMRiskAssessmentDocument = await service.createTBMDocument(
        paramsDto,
        tongPlace,
      );
      expect(TBMRiskAssessmentDocument).toBeDefined();
      expect(TBMRiskAssessmentDocument).not.toBeNull();
      expect(TBMRiskAssessmentDocument._id).toBeDefined();
      expect(
        TBMRiskAssessmentDocument.sourceRiskAssessmentDocumentId.toString(),
      ).toEqual(paramsDto.riskAssessmentDocumentId.toString());
      expect(TBMRiskAssessmentDocument.kind).toEqual(
        TBMDocumentSchema.getCollectionName(),
      );
      expect(TBMRiskAssessmentDocument.riskLevelMode).toEqual(
        TBMRiskLevelMode.RiskLevel,
      );
      expect(TBMRiskAssessmentDocument.approvalLine).toBeDefined();
      expect(approvalLine.approvalItemList).toBeDefined();
      expect(approvalLine.approvalItemList).not.toBeNull();
      expect(TBMRiskAssessmentDocument.constructionTypes).toBeInstanceOf(Array);
      expect(TBMRiskAssessmentDocument.constructionTypes.length).toEqual(
        testDocument.constructionTypes.length,
      );
      expect(TBMRiskAssessmentDocument.taskDescription).toEqual(
        paramsDto.taskDescription,
      );
      expect(TBMRiskAssessmentDocument.riskFactor).not.toBeDefined();
      expect(TBMRiskAssessmentDocument.safetyMeasure).not.toBeDefined();
      expect(TBMRiskAssessmentDocument.workingDay).toEqual(
        moment
          .tz(paramsDto.workingDay, TIME_ZONE['Asia/Seoul'])
          .startOf('day')
          .toDate(),
      );
      TBMRiskAssessmentDocument.constructionTypes.forEach(
        (constructionType: ConstructionTypeItemDocument, index: number) => {
          expect(constructionType._id).toBeDefined();
          expect(constructionType.majorCategory).toBeDefined();
          expect(constructionType.majorCategory._id).toBeDefined();
          expect(constructionType._id).toEqual(
            testDocument.constructionTypes[index]._id,
          );
          expect(constructionType.majorCategory._id).toEqual(
            testDocument.constructionTypes[index].majorCategory._id,
          );
          expect(constructionType.majorCategory.text).toEqual(
            testDocument.constructionTypes[index].majorCategory.text,
          );
          expect(constructionType.majorCategory.createdAt).toEqual(
            testDocument.constructionTypes[index].majorCategory.createdAt,
          );
          expect(constructionType.majorCategory.updatedAt).toEqual(
            testDocument.constructionTypes[index].majorCategory.updatedAt,
          );
        },
      );
    });
  });
  describe('updateTBMDocument(contractor, partnerCompany, tongPlace) spec', () => {
    let provider: createTestUserResult;
    let user: createTestUserResult;
    let partnerCompany: PartnerCompany;
    let tongPlace: any;
    let contractor: Contractor;
    let decoded2: any;
    let testApprovalLineEntity: any;
    let testTBMDocument: any;
    beforeEach(async () => {
      const HEADER_ROW_NUMBER = 1;
      const workbook: ExcelJS.Workbook = new ExcelJS.Workbook();
      const path = Path.resolve(
        __dirname,
        '../risk-categories/templates/',
        PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME,
      );
      await workbook.xlsx.readFile(path);
      const sheet: ExcelJS.Worksheet = workbook.worksheets[0];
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
            categoryMap[majorCategoryValue][subCategoryValue][
              riskFactorCategoryValue
            ] = row.values[4];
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
      await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      const jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.user.uuid;
      const team = await teamsService.createTeam(teamParams);
      const createPartnerCompanyBodyDto = new CreatePartnerCompanyBodyDto();
      createPartnerCompanyBodyDto.name = `(주)모리${genNumberStringThreePad(
        0,
        0,
      )}`;
      createPartnerCompanyBodyDto.businessRegisterNumber = `123-456-${genNumberStringThreePad(
        0,
        0,
      )}`;
      createPartnerCompanyBodyDto.tongPlaceUUID = tongPlace.uuid;
      createPartnerCompanyBodyDto.contractorUUID = contractor.uuid;
      partnerCompany = await partnerCompaniesController.createPartnerCompany(
        createPartnerCompanyBodyDto,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      const createContractorAttendanceDto = new CreateContractorAttendanceDto();
      const createContractorAttendanceBodyDto =
        new CreateContractorAttendanceBodyDto({
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          attendanceTime: new Date(),
          affiliatedCompany: '시공사',
          attendanceApproved: true,
          isFirstAttendance: true,
          role: USER_TYPE.OWNER,
          isAttendanceApprovedForceTrue: true,
        });
      createContractorAttendanceDto.userUUID = user.user.uuid;
      createContractorAttendanceDto.body = createContractorAttendanceBodyDto;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          await attendancesService.contractorAttendanceAndAttendanceInfo(
            createContractorAttendanceDto,
            queryRunner,
          );
        },
        (e) => {
          throw e;
        },
      );

      const createPartnerCompanyAttendanceDto =
        new CreatePartnerCompanyAttendanceDto();
      const createPartnerCompanyAttendanceBodyDto =
        new CreatePartnerCompanyAttendanceBodyDto({
          partnerCompanyUUID: partnerCompany.uuid,
          tongPlaceUUID: tongPlace.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          attendanceTime: new Date(),
          affiliatedCompany: '협력사',
          attendanceApproved: true,
          isFirstAttendance: true,
          role: USER_TYPE.OWNER,
          isAttendanceApprovedForceTrue: true,
        });
      createPartnerCompanyAttendanceDto.userUUID = user.user.uuid;
      createPartnerCompanyAttendanceDto.body =
        createPartnerCompanyAttendanceBodyDto;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await attendancesService.partnerCompanyAttendanceAndAttendanceInfo(
            createPartnerCompanyAttendanceDto,
            queryRunner,
          );
        },
        (e) => {
          throw e;
        },
      );
      const createTongPlaceAttendanceDto = new CreateTongPlaceAttendanceDto();
      const createTongPlaceAttendanceBodyDto =
        new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          tongPlaceUUID: tongPlace.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          attendanceTime: new Date(),
          affiliatedCompany: '시공사',
          attendanceApproved: true,
          isFirstAttendance: true,
          role: USER_TYPE.OWNER,
          isAttendanceApprovedForceTrue: true,
        });
      createTongPlaceAttendanceDto.userUUID = user.user.uuid;
      createTongPlaceAttendanceDto.body = createTongPlaceAttendanceBodyDto;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
            createTongPlaceAttendanceDto,
            queryRunner,
          );
        },
        (e) => {
          throw e;
        },
      );
      const createApprovalLineDto = new CreateApprovalLineDto();
      createApprovalLineDto.name = '테스트 결제라인';
      createApprovalLineDto.tongPlaceUUID = tongPlace.uuid;
      createApprovalLineDto.category = APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT;
      createApprovalLineDto.pinState = true;
      createApprovalLineDto.contractorUUID = generateUUID();
      const approvalLine = await approvalLinesService.createApprovalLine(
        createApprovalLineDto,
      );
      const createApprovalItemDto = new CreateApprovalItemDto({
        sequenceNo: 0,
        approvalItemPosition: '과장',
        workersRepresentationStatus: true,
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      await approvalItemsService.createApprovalItem(createApprovalItemDto);
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });

      const tbmFiles = {
        tbm_images: [
          {
            fieldname: 'placeImg',
            originalname: 'asdf.png',
            encoding: '7bit',
            mimetype: 'image/png',
            buffer: 'buffer',
            size: 38126,
          } as unknown as Express.Multer.File,
        ],
      };
      const tbmHeaders = new AuthorizationHeaderDTO();
      tbmHeaders.authorization = provider.accessToken;
      const tbmDecoded: any = verifyJWT(
        provider.accessToken,
        process.env.JWT_SECRET,
      );
      const tbmDecodedToken: TAuthGuardDataTypes = {};
      tbmDecodedToken.user = tbmDecoded;
      const tbmMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: tbmHeaders,
              decodedToken: tbmDecodedToken,
            };
          },
        }),
      });
      const now = new Date();
      const tbmApprovalLine =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          new FindApprovalLineDto({
            approvalLineUUID: testApprovalLineEntity.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      const createNoteDtoList = Array.from(
        { length: CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createNoteItemDto = new CreateNoteItemDto();
          createNoteItemDto.authorUUID = decoded2.user.uuid;
          createNoteItemDto.text = `${v} 순회점검 사항`;
          return createNoteItemDto;
        },
      );
      const createAChaAccidentDtoList = Array.from(
        { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
        (_, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      const createContractorDocumentParamsDto =
        new CreateContractorDocumentParamsDto();
      const createContractorTBMDocumentBodyDto =
        new CreateContractorTBMDocumentBodyDto();
      createContractorDocumentParamsDto.contractorUUID = contractor.uuid;
      createContractorTBMDocumentBodyDto.riskLevelMode =
        TBMRiskLevelMode.Default;
      createContractorTBMDocumentBodyDto.tongPlaceUUID = tongPlace.uuid;
      createContractorTBMDocumentBodyDto.taskDescription = '작업 내용';
      createContractorTBMDocumentBodyDto.riskFactor = '위험요인';
      createContractorTBMDocumentBodyDto.safetyMeasure = '안전 대책';
      createContractorTBMDocumentBodyDto.approveLineUUID = tbmApprovalLine.uuid;
      createContractorTBMDocumentBodyDto.workingDay = moment
        .tz(now, TIME_ZONE['Asia/Seoul'])
        .add(1, 'day')
        .startOf('day')
        .toDate()
        .toISOString() as unknown as Date;
      createContractorTBMDocumentBodyDto.aChaAccidents =
        createAChaAccidentDtoList;
      createContractorTBMDocumentBodyDto.notes = createNoteDtoList;
      const { tbmDocument } =
        await documentsContractorsController.createContractorTBMDocument(
          createContractorDocumentParamsDto,
          createContractorTBMDocumentBodyDto,
          tbmFiles,
          tbmMockContext.switchToHttp().getRequest() as any,
        );
      testTBMDocument = tbmDocument;
    });
    it("should return updated TBM document(default and Contractor's).", async () => {
      const updateTBMParamsDto = new UpdateContractorTBMDocumentParamsDto();
      updateTBMParamsDto.contractorUUID = contractor.uuid;
      updateTBMParamsDto.documentId = testTBMDocument._id;
      const updateTBMBodyDto = new UpdateTBMDocumentBodyDto();
      updateTBMBodyDto.taskDescription = 'TBM 작업내용 수정 테스트';
      updateTBMBodyDto.riskFactor = 'TBM 위험요인 수정 테스트';
      updateTBMBodyDto.safetyMeasure = 'TBM 안전대책 수정 테스트';
      updateTBMBodyDto.workingDay = moment
        .tz(new Date(), TIME_ZONE['Asia/Seoul'])
        .add(2, 'day')
        .startOf('day')
        .toDate()
        .toISOString() as unknown as Date;
      const updateResult =
        await documentsContractorsController.updateContractorTBMDocument(
          updateTBMParamsDto,
          updateTBMBodyDto,
        );
      expect(updateResult).toBeDefined();
      expect(updateResult.tbmDocument).toBeDefined();
      expect(updateResult.tbmDocument).not.toBeNull();
      Object.entries(updateTBMBodyDto).forEach(([key, value]) => {
        if (key === 'workingDay') {
          expect(updateResult.tbmDocument[key]).toEqual(new Date(value));
          return;
        }
        expect(updateResult.tbmDocument[key]).toEqual(value);
      });
    });
    it('should throw BadRequestException', async () => {
      const updateTBMParamsDto = new UpdateContractorTBMDocumentParamsDto();
      updateTBMParamsDto.contractorUUID = contractor.uuid;
      updateTBMParamsDto.documentId = testTBMDocument._id;
      const updateTBMBodyDto = new UpdateTBMDocumentBodyDto();
      updateTBMBodyDto.taskDescription = 'TBM 작업내용 수정 테스트';
      updateTBMBodyDto.riskFactor = 'TBM 위험요인 수정 테스트';
      updateTBMBodyDto.safetyMeasure = 'TBM 안전대책 수정 테스트';
      updateTBMBodyDto.workingDay = moment
        .tz(new Date(), TIME_ZONE['Asia/Seoul'])
        .startOf('day')
        .toDate()
        .toISOString() as unknown as Date;
      let isError = null;
      try {
        await documentsContractorsController.updateContractorTBMDocument(
          updateTBMParamsDto,
          updateTBMBodyDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} working day parameter must be greater than now`,
      );
    });
  });
});
