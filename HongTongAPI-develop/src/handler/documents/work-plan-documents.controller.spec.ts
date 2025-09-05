import { createMock } from '@golevelup/ts-jest';
import { ExecutionContext, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import * as ExcelJS from 'exceljs';
import { app } from 'firebase-admin';
import { Redis } from 'ioredis';
import { map } from 'lodash';
import * as moment from 'moment-timezone';
import mongoose, { Model } from 'mongoose';
import { join, resolve } from 'path';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { AwsModule } from '../../aws/aws.module';
import { UploadSingleFileParamsDto } from '../../aws/multerStorageService/dto/upload-file-params.dto';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import {
  ADDITIONAL_ATTACHMENTS,
  ATTACHMENTS,
  FILE_KEY_OPERATOR_CERTIFICATE_OF_COMPLETION_IMAGES,
  FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
} from '../../constants/FileMimeConstants';
import { PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME } from '../../constants/PreparedTemplateFileConstants';
import {
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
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
import { DatabaseModule } from '../../database/database.module';
import { documentsProviders } from '../../group-providers/documents.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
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
import { fileNameConverter } from '../../utils/fileNameConverter';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { verifyJWT } from '../../utils/JWTUtil';
import { createTestUser, createTestUserResult } from '../../utils/TestUtil';
import { generateUUID } from '../../utils/UUIDUtils';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
import { CreateApprovalItemDto } from '../approval-items/dto/create-approval-item.dto';
import {
  ApprovalItem,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { CreateApprovalLineDto } from '../approval-lines/dto/create-approval-line.dto';
import { FindApprovalLineDto } from '../approval-lines/dto/find-approval-line.dto';
import { APPROVAL_LINE_CATEGORY } from '../approval-lines/enum/approval-line-category.enum';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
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
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../files/schemas/default-file.schema';
import { GlobalHttpModule } from '../http.module';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { CreatePartnerCompanyBodyDto } from '../partner-companies/dto/create-partner-company.dto';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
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
import {
  FirstAssessmentRiskFactorCategoryItemDocument,
  FirstAssessmentRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/first-assessment-risk-factor-category-item.schema';
import {
  MajorRiskCategoryItemDocument,
  MajorRiskCategoryItemSchema,
} from '../risk-categories/schemas/major-risk-category-item.schema';
import { OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument } from '../risk-categories/schemas/occasional-assessment-frequency-risk-factor-category-item.schema';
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
import { Team } from '../teams/entities/team.entity';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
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
import { DocumentsController } from './documents.controller';
import { DocumentsModule } from './documents.module';
import { DocumentsService } from './documents.service';
import { CreateDefaultFileDto } from './dto/create-default-file.dto';
import {
  CreateContractorDocumentParamsDto,
  CreateContractorWorkPlanForVehicleDocumentBodyDto,
} from './dto/create-document.dto';
import { CreatePreliminaryResearchDto } from './dto/create-preliminary-research.dto';
import { CreateWorkPlanActorDto } from './dto/create-work-plan-actor.dto';
import { CreateWorkSafetyCheckListDto } from './dto/create-work-safety-check-list.dto';
import {
  GetAllDocumentParamsDto,
  GetAllDocumentQueryDto,
  GetOrganizationDocumentAggregationQueryDto,
} from './dto/get-document.dto';
import { SearchTongPlaceCategoryTypeParamsDto } from './dto/search-risk-category.dto';
import { UpdateContractorApprovalItemParamsDto } from './dto/update-approval-line.dto';
import {
  UpdateContractorWorkPlanDocumentParamsDto,
  UpdateWorkPlanActorSettledBodyDto,
  UpdateWorkPlanForVehicleDocumentBodyDto,
} from './dto/update-work-plan-document.dto';
import {
  WORK_PLAN_ACTOR_CATEGORY_ENUM,
  WORK_PLAN_WORKING_CATEGORY_ENUM,
} from './enum/document-type.enum';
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
  PreliminaryResearchItemDocument,
  PreliminaryResearchItemSchema,
} from './schemas/preliminary-research-item.schema';
import {
  RegularRiskAssessmentDocument,
  RegularRiskAssessmentDocumentDocument,
} from './schemas/regular-risk-assessment-document.schema';
import {
  ReviewItemDocument,
  ReviewItemSchema,
} from './schemas/review-item.schema';
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from './schemas/risk-assessment-document.schema';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from './schemas/simple-text-item-schema';
import {
  TakeActorDocument,
  TakeActorSchema,
} from './schemas/take-actor.schema';
import {
  WorkPlanActorDocument,
  WorkPlanActorSchema,
} from './schemas/work-plan-actor.schema';
import {
  WorkPlanForVehicleOperationsDocument,
  WorkPlanForVehicleOperationsDocumentSchema,
} from './schemas/work-plan-for-vehicle-operation-document.schema';
import {
  WorkSafetyCheckItemDocument,
  WorkSafetyCheckItemSchema,
} from './schemas/work-safety-check-item.schema';
import App = app.App;

describe('DocumentsController 작업계획서 spec', () => {
  let controller: DocumentsController;
  let documentsContractorsController: DocumentsContractorsController;
  let tongPlacesController: TongPlacesController;
  let partnerCompaniesController: PartnerCompaniesController;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let approvalLinesService: ApprovalLinesService;
  let approvalItemsService: ApprovalItemsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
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

  let workPlanForVehicleOperationsDocumentModel: Model<WorkPlanForVehicleOperationsDocument>;
  let workSafetyCheckItemDocumentModel: Model<WorkSafetyCheckItemDocument>;
  let workPlanActorDocumentModel: Model<WorkPlanActorDocument>;
  let defaultFileDocumentModel: Model<DefaultFileDocument>;
  let preliminaryResearchItemDocumentModel: Model<PreliminaryResearchItemDocument>;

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
        DocumentsContractorsController,
      ],
      providers: [
        ...documentsProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlacesProviders,
        ...usersProviders,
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
    controller = module.get<DocumentsController>(DocumentsController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    documentsContractorsController = module.get<DocumentsContractorsController>(
      DocumentsContractorsController,
    );
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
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
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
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

    service = module.get<DocumentsService>(DocumentsService);
    dataSource = module.get<DataSource>(DATA_SOURCE);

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
    workPlanForVehicleOperationsDocumentModel = module.get<
      Model<WorkPlanForVehicleOperationsDocument>
    >(WorkPlanForVehicleOperationsDocumentSchema.getModelInjectName());
    workSafetyCheckItemDocumentModel = module.get<
      Model<WorkSafetyCheckItemDocument>
    >(WorkSafetyCheckItemSchema.getModelInjectName());
    workPlanActorDocumentModel = module.get<Model<WorkPlanActorDocument>>(
      WorkPlanActorSchema.getModelInjectName(),
    );
    defaultFileDocumentModel = module.get<Model<DefaultFileDocument>>(
      DefaultFileSchema.getModelInjectName(),
    );
    preliminaryResearchItemDocumentModel = module.get<
      Model<PreliminaryResearchItemDocument>
    >(PreliminaryResearchItemSchema.getModelInjectName());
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
      workPlanForVehicleOperationsDocumentModel.deleteMany({
        _id: { $ne: null },
      }),
      workSafetyCheckItemDocumentModel.deleteMany({ _id: { $ne: null } }),
      workPlanActorDocumentModel.deleteMany({ _id: { $ne: null } }),
      defaultFileDocumentModel.deleteMany({ _id: { $ne: null } }),
      preliminaryResearchItemDocumentModel.deleteMany({ _id: { $ne: null } }),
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
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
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
  describe('WorkPlanDto spec', () => {
    it('should return exposed file data from CreateContractorWorkPlanForVehicleDocumentBodyDto', () => {
      const dto = new CreateContractorWorkPlanForVehicleDocumentBodyDto();
      dto.tongPlaceUUID = generateUUID();
      dto.operator_certification_images = ['test'];
      const plain = instanceToPlain(dto);
      expect(plain.operator_certification_images).toBeUndefined();
      const notExistOperatorCertificationImagesDto = plainToInstance(
        CreateContractorWorkPlanForVehicleDocumentBodyDto,
        plain,
      );
      const existOperatorCertificationImagesDto = plainToInstance(
        CreateContractorWorkPlanForVehicleDocumentBodyDto,
        Object.assign({ operator_certification_images: ['test'] }, plain),
      );
      expect(existOperatorCertificationImagesDto.tongPlaceUUID).toEqual(
        dto.tongPlaceUUID,
      );
      expect(notExistOperatorCertificationImagesDto.tongPlaceUUID).toEqual(
        dto.tongPlaceUUID,
      );
      expect(
        existOperatorCertificationImagesDto.operator_certification_images[0],
      ).toEqual('test');
      expect(
        notExistOperatorCertificationImagesDto.operator_certification_images,
      ).toBeUndefined();
    });
  });
  describe('createWorkPlanForVehicleOperationsDocument,updateContractorWorkPlanForVehicleOperationDocument, updateWorkPlanActorSettled spec', () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider: createTestUserResult;
    let user: createTestUserResult;
    let partnerCompanyUser: createTestUserResult;
    let tongPlace: Record<any, any>;
    let partnerCompany: PartnerCompany;
    let contractor: Contractor;
    let testApprovalLineEntity;
    beforeEach(async () => {
      const HEADER_ROW_NUMBER = 1;
      const workbook = new ExcelJS.Workbook();
      const path = resolve(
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
      partnerCompanyUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01044443333',
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest
        .spyOn(
          multerService,
          'uploadExtensionNotLimitedWithOriginalNamePrivateFile',
        )
        .mockImplementation((params: UploadSingleFileParamsDto) => {
          return Promise.resolve({
            url: `https://localhost:3000/${params.prefix}/${
              params.file.fieldname
            }/${fileNameConverter(params.file)}`,
            name: fileNameConverter(params.file),
            sizeInBytes: params.file.size,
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
      const createPartnerCompanyBodyDto = new CreatePartnerCompanyBodyDto();
      createPartnerCompanyBodyDto.tongPlaceUUID = tongPlace.uuid;
      createPartnerCompanyBodyDto.contractorUUID = contractor.uuid;
      createPartnerCompanyBodyDto.name = '강서23 마포 상암';
      createPartnerCompanyBodyDto.address = '서울특별시 강남구';
      createPartnerCompanyBodyDto.addressDetail = '테헤란로77길';
      createPartnerCompanyBodyDto.phone = '01011112222';
      createPartnerCompanyBodyDto.businessRegisterNumber = '123-56-78944';
      createPartnerCompanyBodyDto.businessRegisterNumberImg = 'image';
      createPartnerCompanyBodyDto.email = 'email';
      createPartnerCompanyBodyDto.locale = 'ko-KR';
      createPartnerCompanyBodyDto.timeZoneLocale = TIME_ZONE['Asia/Seoul'];
      createPartnerCompanyBodyDto.tel = '01011112222';
      partnerCompany = await partnerCompaniesController.createPartnerCompany(
        createPartnerCompanyBodyDto,
        files,
        {
          headers: partnerCompanyUser.accessToken,
          decodedToken: {
            user: verifyJWT(
              partnerCompanyUser.accessToken,
              process.env.JWT_SECRET,
            ),
          },
        } as any,
      );
      const createApprovalLineDto = new CreateApprovalLineDto();
      createApprovalLineDto.name = '테스트 결제라인';
      createApprovalLineDto.tongPlaceUUID = tongPlace.uuid;
      createApprovalLineDto.category = APPROVAL_LINE_CATEGORY.WORK_PLAN;
      createApprovalLineDto.pinState = true;
      createApprovalLineDto.contractorUUID = generateUUID();
      const approvalLine = await approvalLinesService.createApprovalLine(
        createApprovalLineDto,
      );
      const createApprovalItemDto = new CreateApprovalItemDto({
        sequenceNo: 0,
        approvalItemPosition: '과장',
        workersRepresentationStatus: true,
        userUUID: decoded.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
    });
    it('should return successfully created WorkPlanForVehicleOperationsDocument', async () => {
      const startedAt = new Date();
      const endedAt = moment.tz(startedAt, 'utc').add(2, 'year').toDate();
      const firstOperatorCertificationImageParams = [
        {
          fieldname: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
          originalname: Buffer.from(`operator0_image0.jpeg`, 'utf8').toString(
            'latin1',
          ),
          encoding: '7bit',
          mimetype: 'image/png',
          size: 38126,
        } as unknown as Express.Multer.File,
        {
          fieldname: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
          originalname: Buffer.from(`operator0_image1.jpeg`, 'utf8').toString(
            'latin1',
          ),
          encoding: '7bit',
          mimetype: 'image/png',
          size: 38126,
        } as unknown as Express.Multer.File,
      ];
      const secondOperatorCertificationImageParams = [
        {
          fieldname: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
          originalname: Buffer.from(`operator1_imageA0.jpeg`, 'utf8').toString(
            'latin1',
          ),
          encoding: '7bit',
          mimetype: 'image/png',
          size: 38126,
        } as unknown as Express.Multer.File,
        {
          fieldname: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
          originalname: Buffer.from(`operator1_imageB1.jpeg`, 'utf8').toString(
            'latin1',
          ),
          encoding: '7bit',
          mimetype: 'image/png',
          size: 38126,
        } as unknown as Express.Multer.File,
      ];
      const firstOperatorCertificationCompletionImageParams = [
        {
          fieldname: FILE_KEY_OPERATOR_CERTIFICATE_OF_COMPLETION_IMAGES,
          originalname: Buffer.from(
            `operator_completion0_image0.jpeg`,
            'utf8',
          ).toString('latin1'),
          encoding: '7bit',
          mimetype: 'image/png',
          size: 38126,
        } as unknown as Express.Multer.File,
        {
          fieldname: FILE_KEY_OPERATOR_CERTIFICATE_OF_COMPLETION_IMAGES,
          originalname: Buffer.from(
            `operator_completion0_image1.jpeg`,
            'utf8',
          ).toString('latin1'),
          encoding: '7bit',
          mimetype: 'image/png',
          size: 38126,
        } as unknown as Express.Multer.File,
      ];
      const attachmentParams = [
        {
          fieldname: ATTACHMENTS,
          originalname: Buffer.from(`안녕1.png`, 'utf8').toString('latin1'),
          encoding: '7bit',
          mimetype: 'image/png',
          size: 38126,
        } as unknown as Express.Multer.File,
      ];
      const params = new CreateContractorDocumentParamsDto();
      const body = new CreateContractorWorkPlanForVehicleDocumentBodyDto();
      const createOperatingPathAndMethodDto = new CreatePreliminaryResearchDto({
        text: 'ddd',
        files: [],
      });
      const createPreliminaryResearchDto = new CreatePreliminaryResearchDto({
        text: 'ddd',
        files: [],
      });
      const createMachineEquipmentSpecificationsDto =
        new CreatePreliminaryResearchDto({
          text: 'ddd',
          files: [],
        });
      params.contractorUUID = contractor.uuid;
      body.startDate = startedAt;
      body.endDate = endedAt;
      body.tongPlaceUUID = tongPlace.uuid;
      body.workingCategory = WORK_PLAN_WORKING_CATEGORY_ENUM.GENERAL;
      body.workerCount = 1;
      body.workingName = '운행작업';
      body.workingPlace = '장소';
      body.operators = [
        new CreateWorkPlanActorDto({
          phone: provider.user.profile.phone,
          affiliatedCompany: '블라블라',
          category: WORK_PLAN_ACTOR_CATEGORY_ENUM.OPERATOR,
          certificateOfCompletionImages: [],
          certificationImages: [],
          isSettled: false,
          jobTitle: '테스트 작성자 직책직종',
          locale: 'ko-KR',
          name: '블라블라',
        }),
        new CreateWorkPlanActorDto({
          phone: provider.user.profile.phone,
          affiliatedCompany: '블라블라2',
          category: WORK_PLAN_ACTOR_CATEGORY_ENUM.OPERATOR,
          certificateOfCompletionImages: [],
          certificationImages: [],
          isSettled: false,
          jobTitle: '테스트 작성자 직책직종2',
          locale: 'ko-KR',
          name: '블라블라',
        }),
      ];
      body.flaggers = [
        new CreateWorkPlanActorDto({
          phone: user.user.profile.phone,
          affiliatedCompany: '블라블라',
          category: WORK_PLAN_ACTOR_CATEGORY_ENUM.FLAGGER,
          certificateOfCompletionImages: [],
          certificationImages: [],
          isSettled: false,
          jobTitle: '테스트 작성자 직책직종',
          locale: 'ko-KR',
          name: '블라블라',
        }),
      ];
      body.workplaceSafetyCheckList = [];
      body.operatingPathAndMethod = createOperatingPathAndMethodDto;
      body.preliminaryResearch = createPreliminaryResearchDto;
      body.machineEquipmentSpecifications =
        createMachineEquipmentSpecificationsDto;
      const files: {
        operator_certification_images?: Express.Multer.File[];
        operator_certificate_of_completion_images?: Express.Multer.File[];
        flagger_certification_images?: Express.Multer.File[];
        flagger_certificate_of_completion_images?: Express.Multer.File[];
        preliminary_research_files?: Express.Multer.File[];
        machine_equipment_specification_files?: Express.Multer.File[];
        operating_path_and_method_files?: Express.Multer.File[];
        attachments?: Express.Multer.File[];
      } = {
        operator_certification_images: [
          ...firstOperatorCertificationImageParams,
          ...secondOperatorCertificationImageParams,
        ],
        operator_certificate_of_completion_images: [
          ...firstOperatorCertificationCompletionImageParams,
        ],
        attachments: [...attachmentParams],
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
      const workPlanForVehicleOperationsDocumentResponse =
        await documentsContractorsController.createContractorWorkPlanForVehicleOperationDocument(
          params,
          body,
          files,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(workPlanForVehicleOperationsDocumentResponse).toBeDefined();
      expect(
        workPlanForVehicleOperationsDocumentResponse.workPlanDocument,
      ).toBeDefined();
      expect(
        workPlanForVehicleOperationsDocumentResponse.workPlanDocument.operators,
      ).toBeDefined();
      expect(
        workPlanForVehicleOperationsDocumentResponse.workPlanDocument
          .operators[0],
      ).toBeDefined();
      expect(
        workPlanForVehicleOperationsDocumentResponse.workPlanDocument
          .operators[0].certificationImages,
      ).toBeDefined();
      expect(
        workPlanForVehicleOperationsDocumentResponse.workPlanDocument
          .operators[0].certificationImages.length,
      ).toEqual(2);
      expect(
        workPlanForVehicleOperationsDocumentResponse.workPlanDocument
          .operators[1].certificationImages.length,
      ).toEqual(2);
      firstOperatorCertificationImageParams.forEach((param, index) => {
        expect(
          Buffer.from(param.originalname, 'latin1').toString('utf8'),
        ).toEqual(
          workPlanForVehicleOperationsDocumentResponse.workPlanDocument
            .operators[0].certificationImages[index].name,
        );
      });
      secondOperatorCertificationImageParams.forEach((param, index) => {
        expect(
          Buffer.from(param.originalname, 'latin1').toString('utf8'),
        ).toEqual(
          workPlanForVehicleOperationsDocumentResponse.workPlanDocument
            .operators[1].certificationImages[index].name,
        );
      });
      expect(
        workPlanForVehicleOperationsDocumentResponse.workPlanDocument
          .attachments,
      ).toBeDefined();
      expect(
        workPlanForVehicleOperationsDocumentResponse.workPlanDocument
          .attachments.length,
      ).toEqual(attachmentParams.length);
    });

    describe('updateContractorWorkPlanForVehicleOperationDocument, updateWorkPlanActorSettled spec', () => {
      let mockWorkPlanDocuments = [];
      beforeEach(async () => {
        mockWorkPlanDocuments = [];
        const startedAt = new Date();
        const endedAt = moment.tz(startedAt, 'utc').add(2, 'year').toDate();

        const params = new CreateContractorDocumentParamsDto();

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
        const workPlanForVehicleOperationsDocumentResponses = await Promise.all(
          Array.from({ length: 40 }, (k, v) => {
            const body =
              new CreateContractorWorkPlanForVehicleDocumentBodyDto();
            const firstOperatorCertificationImageParams = [
              {
                fieldname: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
                originalname: Buffer.from(
                  `operator0_image0.jpeg`,
                  'utf8',
                ).toString('latin1'),
                encoding: '7bit',
                mimetype: 'image/png',
                size: 38126,
              } as unknown as Express.Multer.File,
              {
                fieldname: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
                originalname: Buffer.from(
                  `operator0_image1.jpeg`,
                  'utf8',
                ).toString('latin1'),
                encoding: '7bit',
                mimetype: 'image/png',
                size: 38126,
              } as unknown as Express.Multer.File,
            ];
            const secondOperatorCertificationImageParams = [
              {
                fieldname: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
                originalname: Buffer.from(
                  `operator1_imageA0.jpeg`,
                  'utf8',
                ).toString('latin1'),
                encoding: '7bit',
                mimetype: 'image/png',
                size: 38126,
              } as unknown as Express.Multer.File,
              {
                fieldname: FILE_KEY_OPERATOR_CERTIFICATION_IMAGES,
                originalname: Buffer.from(
                  `operator1_imageB1.jpeg`,
                  'utf8',
                ).toString('latin1'),
                encoding: '7bit',
                mimetype: 'image/png',
                size: 38126,
              } as unknown as Express.Multer.File,
            ];
            const firstOperatorCertificationCompletionImageParams = [
              {
                fieldname: FILE_KEY_OPERATOR_CERTIFICATE_OF_COMPLETION_IMAGES,
                originalname: Buffer.from(
                  `operator_completion0_image0.jpeg`,
                  'utf8',
                ).toString('latin1'),
                encoding: '7bit',
                mimetype: 'image/png',
                size: 38126,
              } as unknown as Express.Multer.File,
              {
                fieldname: FILE_KEY_OPERATOR_CERTIFICATE_OF_COMPLETION_IMAGES,
                originalname: Buffer.from(
                  `operator_completion0_image1.jpeg`,
                  'utf8',
                ).toString('latin1'),
                encoding: '7bit',
                mimetype: 'image/png',
                size: 38126,
              } as unknown as Express.Multer.File,
            ];
            const createOperatingPathAndMethodDto =
              new CreatePreliminaryResearchDto({
                text: 'ddd',
                files: [],
              });
            const createPreliminaryResearchDto =
              new CreatePreliminaryResearchDto({
                text: 'ddd',
                files: [],
              });
            const createMachineEquipmentSpecificationsDto =
              new CreatePreliminaryResearchDto({
                text: 'ddd',
                files: [],
              });
            const attachmentFileMockDtoList = [
              {
                fieldname: ATTACHMENTS,
                originalname: Buffer.from(`첨부파일1.png`, 'utf8').toString(
                  'latin1',
                ),
                encoding: '7bit',
                mimetype: 'image/png',
                size: 38126,
              } as unknown as Express.Multer.File,
            ];
            params.contractorUUID = contractor.uuid;
            body.startDate = startedAt;
            body.endDate = endedAt;
            body.tongPlaceUUID = tongPlace.uuid;
            body.workingCategory = WORK_PLAN_WORKING_CATEGORY_ENUM.GENERAL;
            body.workerCount = 1;
            body.workingName = '운행작업';
            body.workingPlace = '장소';
            body.operators = [
              new CreateWorkPlanActorDto({
                phone: provider.user.profile.phone,
                affiliatedCompany: '블라블라',
                category: WORK_PLAN_ACTOR_CATEGORY_ENUM.OPERATOR,
                certificateOfCompletionImages: [],
                certificationImages: [],
                isSettled: false,
                jobTitle: '테스트 작성자 직책직종',
                locale: 'ko-KR',
                name: '블라블라',
              }),
              new CreateWorkPlanActorDto({
                phone: provider.user.profile.phone,
                affiliatedCompany: '블라블라2',
                category: WORK_PLAN_ACTOR_CATEGORY_ENUM.OPERATOR,
                certificateOfCompletionImages: [],
                certificationImages: [],
                isSettled: false,
                jobTitle: '테스트 작성자 직책직종2',
                locale: 'ko-KR',
                name: '블라블라',
              }),
            ];
            body.flaggers = [
              new CreateWorkPlanActorDto({
                phone: user.user.profile.phone,
                affiliatedCompany: '블라블라',
                category: WORK_PLAN_ACTOR_CATEGORY_ENUM.FLAGGER,
                certificateOfCompletionImages: [],
                certificationImages: [],
                isSettled: false,
                jobTitle: '테스트 작성자 직책직종',
                locale: 'ko-KR',
                name: '블라블라',
              }),
            ];
            body.workplaceSafetyCheckList = [];
            body.operatingPathAndMethod = createOperatingPathAndMethodDto;
            body.preliminaryResearch = createPreliminaryResearchDto;
            body.machineEquipmentSpecifications =
              createMachineEquipmentSpecificationsDto;
            const files: {
              operator_certification_images?: Express.Multer.File[];
              operator_certificate_of_completion_images?: Express.Multer.File[];
              flagger_certification_images?: Express.Multer.File[];
              flagger_certificate_of_completion_images?: Express.Multer.File[];
              preliminary_research_files?: Express.Multer.File[];
              machine_equipment_specification_files?: Express.Multer.File[];
              operating_path_and_method_files?: Express.Multer.File[];
              attachments?: Express.Multer.File[];
            } = {
              operator_certification_images: [
                ...firstOperatorCertificationImageParams,
                ...secondOperatorCertificationImageParams,
              ],
              operator_certificate_of_completion_images: [
                ...firstOperatorCertificationCompletionImageParams,
              ],
              attachments: [...attachmentFileMockDtoList],
            };
            return documentsContractorsController.createContractorWorkPlanForVehicleOperationDocument(
              params,
              body,
              files,
              mockContext.switchToHttp().getRequest() as any,
            );
          }),
        );
        mockWorkPlanDocuments.push(
          ...workPlanForVehicleOperationsDocumentResponses.map(
            (item) => item.workPlanDocument,
          ),
        );
      });
      it('should return modified workPlanDocument(updateContractorWorkPlanForVehicleOperationDocument)', async () => {
        const startedAt = moment
          .tz(new Date(), TIME_ZONE['Asia/Seoul'])
          .add(1, 'year')
          .startOf('days')
          .toDate();
        const endedAt = moment
          .tz(startedAt, TIME_ZONE['Asia/Seoul'])
          .add(2, 'year')
          .toDate();
        const params = new UpdateContractorWorkPlanDocumentParamsDto();
        params.contractorUUID = contractor.uuid;
        params.workPlanDocumentId = mockWorkPlanDocuments[0]._id.toString();
        const bodyDto = new UpdateWorkPlanForVehicleDocumentBodyDto();
        bodyDto._id = mockWorkPlanDocuments[0]._id.toString();
        bodyDto.workingCategory = WORK_PLAN_WORKING_CATEGORY_ENUM.GENERAL;
        bodyDto.workingPlace = '테스트 수정 작성 장소설명';
        bodyDto.workingName = '테스트 수정 작업 이름';
        bodyDto.workerCount = 0;
        bodyDto.authorName = '테스트 수정 작성자';
        bodyDto.jobTitle = '테스트 수정 작성자 직책직종';
        bodyDto.approveLineUUID = testApprovalLineEntity.uuid;
        bodyDto.startDate = startedAt;
        bodyDto.endDate = endedAt;
        bodyDto.operators = [
          new CreateWorkPlanActorDto({
            _id: mockWorkPlanDocuments[0].operators[0]._id.toString(),
            phone: provider.user.profile.phone,
            affiliatedCompany: '수정',
            category: WORK_PLAN_ACTOR_CATEGORY_ENUM.OPERATOR,
            certificateOfCompletionImages: [],
            certificationImages: [],
            isSettled: false,
            jobTitle: '테스트 수정 작성자 직책직종',
            locale: 'ko-KR',
            name: '수정 블라블라',
          }),
        ];
        bodyDto.flaggers = [
          new CreateWorkPlanActorDto({
            _id: mockWorkPlanDocuments[0].flaggers[0]._id.toString(),
            phone: provider.user.profile.phone,
            affiliatedCompany: '수정',
            category: WORK_PLAN_ACTOR_CATEGORY_ENUM.FLAGGER,
            certificateOfCompletionImages: [],
            certificationImages: [],
            isSettled: false,
            jobTitle: '수정 테스트 작성자 직책직종',
            locale: 'ko-KR',
            name: '수정 블라블라',
          }),
        ];
        bodyDto.workplaceSafetyCheckList = [];
        bodyDto.operatingPathAndMethod = new CreatePreliminaryResearchDto({
          _id: mockWorkPlanDocuments[0].operatingPathAndMethod._id.toString(),
          text: '테스트 추가 운행경로및방법수정',
          files: [],
          workplaceSafetyCheckList: [],
        });
        bodyDto.machineEquipmentSpecifications =
          new CreatePreliminaryResearchDto({
            _id: mockWorkPlanDocuments[0].machineEquipmentSpecifications._id.toString(),
            text: '테스트 기기장비재원수정',
            files: [],
            workplaceSafetyCheckList: [],
          });
        bodyDto.preliminaryResearch = new CreatePreliminaryResearchDto({
          _id: mockWorkPlanDocuments[0].preliminaryResearch._id.toString(),
          text: '태스트 사전 조사 내용수정',
          files: [],
          workplaceSafetyCheckList: [],
        });
        const existAttachments = plainToInstance(
          CreateDefaultFileDto,
          mockWorkPlanDocuments[0].attachments.map((attachment) => {
            return {
              ...attachment,
              _id: attachment._id.toString(),
              createdAt: attachment.createdAt.toISOString(),
              updatedAt: attachment.updatedAt.toISOString(),
            };
          }),
        );
        bodyDto.attachments = existAttachments as any;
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
        const updateResult =
          await documentsContractorsController.updateContractorWorkPlanForVehicleOperationDocument(
            params,
            bodyDto,
            {
              additionalAttachments: [
                {
                  fieldname: ADDITIONAL_ATTACHMENTS,
                  originalname: Buffer.from(
                    `추가첨부파일.jpeg`,
                    'utf8',
                  ).toString('latin1'),
                  encoding: '7bit',
                  mimetype: 'image/png',
                  size: 38126,
                } as unknown as Express.Multer.File,
              ],
            },
            mockContext.switchToHttp().getRequest() as any,
          );
        expect(updateResult).toBeDefined();
        expect(updateResult.workPlanDocument).toBeDefined();
        expect(updateResult.workPlanDocument.operators).toBeDefined();
        expect(updateResult.workPlanDocument.operators.length).not.toEqual(
          mockWorkPlanDocuments[0].operators.length,
        );
        expect(updateResult.workPlanDocument.operators[0]).toBeDefined();
        expect(
          updateResult.workPlanDocument.operators[0].certificationImages,
        ).toBeDefined();
        expect(
          updateResult.workPlanDocument.operators[0].certificationImages.length,
        ).toEqual(0);
        expect(updateResult.workPlanDocument.flaggers).toBeDefined();
        expect(updateResult.workPlanDocument.flaggers.length).toEqual(
          mockWorkPlanDocuments[0].flaggers.length,
        );

        expect(updateResult.workPlanDocument._id).toBeDefined();
        expect(updateResult.workPlanDocument.isSettled).toEqual(false);
        expect(updateResult.workPlanDocument.workingCategory).toEqual(
          bodyDto.workingCategory,
        );
        expect(updateResult.workPlanDocument.workingPlace).toEqual(
          bodyDto.workingPlace,
        );
        expect(updateResult.workPlanDocument.workingName).toEqual(
          bodyDto.workingName,
        );
        expect(updateResult.workPlanDocument.authorName).toEqual(
          bodyDto.authorName,
        );
        expect(updateResult.workPlanDocument.workerCount).toEqual(
          bodyDto.workerCount,
        );
        updateResult.workPlanDocument.operators.forEach(
          (operator: WorkPlanActorDocument, index) => {
            Object.entries(bodyDto.operators[index]).forEach(([key, value]) => {
              if (key === '_initialized' || key === '_model') return;
              if (key === '_id') {
                expect(operator._id.equals(value)).toBeTruthy();
                return;
              }
              expect(operator[key]).toEqual(value);
            });
          },
        );
        updateResult.workPlanDocument.flaggers.forEach(
          (flagger: WorkPlanActorDocument, index) => {
            Object.entries(bodyDto.flaggers[index]).forEach(([key, value]) => {
              if (key === '_initialized' || key === '_model') return;
              if (key === '_id') {
                expect(flagger._id.equals(value)).toBeTruthy();
                return;
              }
              expect(flagger[key]).toEqual(value);
            });
          },
        );
        expect(updateResult.workPlanDocument.workplaceSafetyCheckList).toEqual(
          bodyDto.workplaceSafetyCheckList,
        );
        expect(updateResult.workPlanDocument.preliminaryResearch).toBeDefined();
        Object.entries(bodyDto.preliminaryResearch).forEach(([key, value]) => {
          if (key === '_initialized' || key === '_model') return;
          if (key === '_id') {
            expect(
              updateResult.workPlanDocument.preliminaryResearch._id.equals(
                value,
              ),
            ).toBeTruthy();
            return;
          }
          if (key === 'files') return;
          if (key === 'workplaceSafetyCheckList') {
            value.forEach(
              (dto: CreateWorkSafetyCheckListDto, index: number) => {
                dto.items.forEach(
                  (createWorkSafetyCheckItemDto, checkItemDtoIndex: number) => {
                    Object.entries(createWorkSafetyCheckItemDto).forEach(
                      ([innerKey, innerValue]) => {
                        if (
                          innerKey === '_initialized' ||
                          innerKey === '_model'
                        )
                          return;
                        if (innerKey === '_id') {
                          expect(
                            (
                              updateResult.workPlanDocument.preliminaryResearch[
                                key
                              ][index]['items'][
                                checkItemDtoIndex
                              ] as unknown as PreliminaryResearchItemDocument
                            )._id.equals(innerValue),
                          ).toBeTruthy();
                          return;
                        }
                        expect(
                          updateResult.workPlanDocument.preliminaryResearch[
                            key
                          ][index]['items'][checkItemDtoIndex][innerKey],
                        ).toEqual(innerValue);
                      },
                    );
                  },
                );
              },
            );
          }
          expect(
            updateResult.workPlanDocument.preliminaryResearch[key],
          ).toEqual(value);
        });

        expect(
          updateResult.workPlanDocument.machineEquipmentSpecifications,
        ).toBeDefined();
        Object.entries(bodyDto.machineEquipmentSpecifications).forEach(
          ([key, value]) => {
            if (key === '_initialized' || key === '_model') return;
            if (key === '_id') {
              expect(
                updateResult.workPlanDocument.machineEquipmentSpecifications._id.equals(
                  value,
                ),
              ).toBeTruthy();
              return;
            }
            if (key === 'files') return;
            if (key === 'workplaceSafetyCheckList') {
              value.forEach(
                (dto: CreateWorkSafetyCheckListDto, index: number) => {
                  dto.items.forEach(
                    (
                      createWorkSafetyCheckItemDto,
                      checkItemDtoIndex: number,
                    ) => {
                      Object.entries(createWorkSafetyCheckItemDto).forEach(
                        ([innerKey, innerValue]) => {
                          if (
                            innerKey === '_initialized' ||
                            innerKey === '_model'
                          )
                            return;
                          if (innerKey === '_id') {
                            expect(
                              (
                                updateResult.workPlanDocument
                                  .machineEquipmentSpecifications[key][index][
                                  'items'
                                ][
                                  checkItemDtoIndex
                                ] as unknown as PreliminaryResearchItemDocument
                              )._id.equals(innerValue),
                            ).toBeTruthy();
                            return;
                          }
                          expect(
                            updateResult.workPlanDocument
                              .machineEquipmentSpecifications[key][index][
                              'items'
                            ][checkItemDtoIndex][innerKey],
                          ).toEqual(innerValue);
                        },
                      );
                    },
                  );
                },
              );
              return;
            }
            expect(
              updateResult.workPlanDocument.machineEquipmentSpecifications[key],
            ).toEqual(value);
          },
        );

        expect(
          updateResult.workPlanDocument.operatingPathAndMethod,
        ).toBeDefined();
        Object.entries(bodyDto.operatingPathAndMethod).forEach(
          ([key, value]) => {
            if (key === '_initialized' || key === '_model') return;
            if (key === '_id') {
              expect(
                updateResult.workPlanDocument.operatingPathAndMethod._id.equals(
                  value,
                ),
              ).toBeTruthy();
              return;
            }
            if (key === 'files') return;
            if (key === 'workplaceSafetyCheckList') {
              value.forEach(
                (dto: CreateWorkSafetyCheckListDto, index: number) => {
                  dto.items.forEach(
                    (
                      createWorkSafetyCheckItemDto,
                      checkItemDtoIndex: number,
                    ) => {
                      Object.entries(createWorkSafetyCheckItemDto).forEach(
                        ([innerKey, innerValue]) => {
                          if (
                            innerKey === '_initialized' ||
                            innerKey === '_model'
                          )
                            return;
                          if (innerKey === '_id') {
                            expect(
                              (
                                updateResult.workPlanDocument
                                  .operatingPathAndMethod[key][index]['items'][
                                  checkItemDtoIndex
                                ] as unknown as PreliminaryResearchItemDocument
                              )._id.equals(innerValue),
                            ).toBeTruthy();
                            return;
                          }
                          expect(
                            updateResult.workPlanDocument
                              .operatingPathAndMethod[key][index]['items'][
                              checkItemDtoIndex
                            ][innerKey],
                          ).toEqual(innerValue);
                        },
                      );
                    },
                  );
                },
              );
              return;
            }
            expect(
              updateResult.workPlanDocument.operatingPathAndMethod[key],
            ).toEqual(value);
          },
        );

        expect(updateResult.workPlanDocument.jobTitle).toEqual(
          bodyDto.jobTitle,
        );
        expect(updateResult.workPlanDocument.startedAt).toEqual(
          bodyDto.startDate,
        );
        expect(updateResult.workPlanDocument.endedAt).toEqual(bodyDto.endDate);
        expect(updateResult.workPlanDocument.isApproved).toEqual(false);
        expect(updateResult.workPlanDocument.attachments).toBeDefined();
        expect(updateResult.workPlanDocument.attachments.length).toEqual(
          mockWorkPlanDocuments[0].attachments.length + 1,
        );
      });
      it('should return workPlanDocument that has modified WorkPlanActor', async () => {
        const params = new UpdateContractorWorkPlanDocumentParamsDto({
          contractorUUID: contractor.uuid,
          workPlanDocumentId: mockWorkPlanDocuments[0]._id.toString(),
        });
        const bodyDto = new UpdateWorkPlanActorSettledBodyDto({
          _id: mockWorkPlanDocuments[0].operators[0]._id.toString(),
          isSettled: true,
          target: 'operator',
        });
        const result =
          await documentsContractorsController.updateWorkPlanActorSettled(
            params,
            bodyDto,
          );
        expect(result).toBeDefined();
        expect(result.workPlanDocument).toBeDefined();
        expect(result.workPlanDocument.operators[0].isSettled).toEqual(
          bodyDto.isSettled,
        );
        expect(result.workPlanDocument.operators[0].isSettled).not.toEqual(
          mockWorkPlanDocuments[0].operators[0].isSettled,
        );
      });
      it('should return workPlanDocumentList and totalCount ', async () => {
        const updateResult =
          await workPlanForVehicleOperationsDocumentModel.updateMany(
            {
              _id: {
                $in: mockWorkPlanDocuments.slice(0, 20).map((item) => item._id),
              },
            },
            {
              $set: {
                operatingState: 1,
              },
            },
          );
        const params = new GetAllDocumentParamsDto();
        const query = new GetAllDocumentQueryDto();
        params.tongPlaceUUID = tongPlace.uuid;
        query.contractorUUID = contractor.uuid;
        query.page = 1;
        query.count = 20;
        const firstPageResponse = await controller.GetAllWorkPlanDocument(
          params,
          query,
        );
        expect(firstPageResponse).toBeDefined();
        expect(firstPageResponse.documents).toBeInstanceOf(Array);
        expect(firstPageResponse.totalCount).toBeDefined();
        expect(firstPageResponse.documents.length).toEqual(20);
        expect(firstPageResponse.totalCount).toEqual(40);
        firstPageResponse.documents.forEach((document) => {
          expect(document.operatingState).toEqual(1);
        });
        query.page = 2;
        const secondPageResponse = await controller.GetAllWorkPlanDocument(
          params,
          query,
        );
        expect(secondPageResponse).toBeDefined();
        expect(secondPageResponse.documents).toBeInstanceOf(Array);
        expect(secondPageResponse.totalCount).toBeDefined();
        expect(secondPageResponse.documents.length).toEqual(20);
        expect(secondPageResponse.totalCount).toEqual(40);
        secondPageResponse.documents.forEach((document) => {
          expect(document._id).toBeDefined();
          expect(document.isSingleTongPlaceDocument).toBeDefined();
          expect(document.approvalLine).toBeDefined();
          expect(document.contractor).toBeDefined();
          expect(document.tongPlace).toBeDefined();
          expect(document.authorName).toBeDefined();
          expect(document.jobTitle).toBeDefined();
          expect(document.kind).toBeDefined();
          expect(document.startedAt).toBeDefined();
          expect(document.endedAt).toBeDefined();
          expect(document.workingCategory).toBeDefined();
          expect(document.workingName).toBeDefined();
          expect(document.workingPlace).toBeDefined();
          expect(document.workerCount).toBeDefined();
          expect(document.isSettled).toBeDefined();
          expect(document.operatingState).toBeDefined();
          expect(document.isApproved).toBeDefined();
          expect(document.operators).toBeDefined();
          expect(document.flaggers).toBeDefined();
          expect(document.preliminaryResearch).toBeDefined();
          expect(document.machineEquipmentSpecifications).toBeDefined();
          expect(document.workplaceSafetyCheckList).toBeDefined();
          expect(document.operatingPathAndMethod).toBeDefined();
          expect(document.createdAt).toBeDefined();
          expect(document.updatedAt).toBeDefined();
          expect(document.operatingState).toEqual(0);
        });
      });
      it('should return workPlanDocument Aggregate data list', async () => {
        const params = new SearchTongPlaceCategoryTypeParamsDto();
        const query = new GetOrganizationDocumentAggregationQueryDto();
        params.tongPlaceUUID = tongPlace.uuid;
        query.contractorUUID = contractor.uuid;
        query.page = 1;
        query.count = 20;
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = provider.accessToken;
        const decoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        const mockPermission = { Contractor: {} };
        mockPermission.Contractor[contractor.uuid] = [USER_TYPE.OWNER];
        decoded.permission = mockPermission;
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
        const response =
          await controller.getOrganizationWorkPlanDocumentAggregationList(
            params,
            query,
            mockContext.switchToHttp().getRequest() as any,
          );
        expect(response).toBeDefined();
        expect(response.count).toBeDefined();
        expect(response.partnerCompanyCountList).toBeDefined();
        expect(response.partnerCompanyCountList).toBeInstanceOf(Array);
        expect(response.partnerCompanyTotalCount).toBeDefined();
        expect(response.count._id).toEqual(contractor.uuid);
        expect(response.count.name).toEqual(contractor.name);
        expect(response.count.notApprovedCount).toEqual(40);
        expect(response.count.waitingCount).toEqual(0);
        expect(response.count.operatingCount).toEqual(40);
        expect(response.count.operatingEndCount).toEqual(0);
        expect(response.partnerCompanyTotalCount).toEqual(1);
      });
      it('should return approve state toggled approvalItem Document data', async () => {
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
        const params = new UpdateContractorApprovalItemParamsDto();
        params.contractorUUID = contractor.uuid;
        params.approvalItemId =
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0]._id.toString();
        params.documentId = mockWorkPlanDocuments[0]._id.toString();
        const response =
          await documentsContractorsController.toggleApproveStateInDocument(
            params,
            mockContext.switchToHttp().getRequest() as any,
          );
        expect(response).toBeDefined();
        expect(response.uuid).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0].uuid,
        );
        expect(response.ownerUUID).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0].ownerUUID,
        );
        expect(response.name).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0].name,
        );
        expect(response.sequenceNo).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0].sequenceNo,
        );
        expect(response.approvalState).not.toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0]
            .approvalState,
        );
        expect(response.approvalItemPosition).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0]
            .approvalItemPosition,
        );
        expect(response.workersRepresentationStatus).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0]
            .workersRepresentationStatus,
        );
        expect(response.profileUUID).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0].profileUUID,
        );
        expect(response.signImageURL).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0]
            .signImageURL,
        );
        expect(response._id.toString()).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0]._id.toString(),
        );
        expect(response.createdAt).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0].createdAt,
        );
        expect(response.updatedAt).toEqual(
          mockWorkPlanDocuments[0].approvalLine.approvalItemList[0].updatedAt,
        );
        const approvedWorkPlanDocument =
          await workPlanForVehicleOperationsDocumentModel
            .findOne({ _id: mockWorkPlanDocuments[0]._id })
            .exec();

        expect(approvedWorkPlanDocument.isApproved).not.toEqual(
          mockWorkPlanDocuments[0].isApproved,
        );
        expect(approvedWorkPlanDocument.isApproved).toEqual(true);
      });
    });
  });
});
