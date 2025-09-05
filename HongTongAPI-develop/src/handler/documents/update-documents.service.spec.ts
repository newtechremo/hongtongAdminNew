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
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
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
  RiskFrequency,
  RiskGrade,
  RiskLevel,
  RiskLevelMode,
  RiskPriority,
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
import { createTestUser, isErrorNull } from '../../utils/TestUtil';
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
  PermissionProfileAndAttendanceInfoTypeEnum,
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
import {
  OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument,
  OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/occasional-assessment-frequency-risk-factor-category-item.schema';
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
  ModifyRiskAssessmentMongoDBDocumentBaseDto,
} from './dto/update-document.dto';
import {
  InitializeConflictError,
  NotInitializedError,
} from '../../exceptions/documents/modify-risk-assessment.error';
import { FirstSubRiskCategoryItemDocument } from '../risk-categories/schemas/first-sub-risk-category-item.schema';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import {
  RiskFrequencyDataDocument,
  RiskFrequencyDataSchema,
} from './schemas/risk-frequency-data.schema';
import {
  ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto,
  ModifyOccasionalRiskAssessmentConstructionTypeItemDto,
  ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
  ModifyOccasionalRiskAssessmentSubCategoryItemDto,
} from './dto/update-occasional-document.dto';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('위험성평가 작업공종 수정 위한 함수 및 객체 spec', () => {
  let controller: DocumentsController;
  let tongPlacesController: TongPlacesController;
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
  let riskFrequencyDataDocumentModel: Model<RiskFrequencyDataDocument>;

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
        UsersController,
        TongPlaceAttendancesController,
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
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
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
    occasionalAssessmentFrequencyRiskFactorCategoryItemModel = module.get<
      Model<OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument>
    >(
      OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema.getModelInjectName(),
    );
    riskFrequencyDataDocumentModel = module.get<
      Model<RiskFrequencyDataDocument>
    >(RiskFrequencyDataSchema.getModelInjectName());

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
  describe('ModifyRiskAssessmentMongoDBDocumentBaseDto class spec', () => {
    it('should be throw InitializeConflictError', () => {
      const baseDto =
        new ModifyRiskAssessmentMongoDBDocumentBaseDto<SubRiskCategoryItemDocument>();
      baseDto.initialize(subRiskCategoryItemModel);
      let isError = null;
      try {
        baseDto.initialize(subRiskCategoryItemModel);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(InitializeConflictError);
    });
    it('should be throw NotInitializedError', () => {
      const baseDto =
        new ModifyRiskAssessmentMongoDBDocumentBaseDto<SubRiskCategoryItemDocument>();
      let isError = null;
      try {
        baseDto.getDocument();
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotInitializedError);
    });
    it('should return successfully transform data', async () => {
      const baseDto =
        new ModifyRiskAssessmentMongoDBDocumentBaseDto<SubRiskCategoryItemDocument>();
      baseDto.initialize(subRiskCategoryItemModel);
      const document = baseDto.getDocument();
      expect(document).not.toBeNull();
      expect(document).toBeDefined();
      expect(document._id).toBeDefined();
      expect(document.riskFactorCategories).toBeDefined();
      const savedDocument = await document.save({});
      expect(savedDocument._id).toBeDefined();
      expect(savedDocument.riskFactorCategories).toBeDefined();
      expect(savedDocument.riskFactorCategories).toBeInstanceOf(Array);
      expect(savedDocument.createdAt).toBeDefined();
      expect(savedDocument.updatedAt).toBeDefined();
    });
  });
  describe('ModifyRiskAssessmentConstructionTypes, transformToConstructionTypesDocumentForModifyConstructionTypes, transformToConstructionTypesDocumentForModifyOccasionalDocumentConstructionTypes spec', () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let firstRiskAssessmentDocument;
    let regularRiskAssessmentDocument;
    let ocassionalLevelRiskAssessmentDocument;
    let ocassionalFrequencyRiskAssessmentDocument;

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

    async function saveOccasionalLevelRiskAssessmentDocument() {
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
        new occasionalConstructionTypeItemModel({
          majorCategory: new majorRiskCategoryItemModel({
            uuid: firstElement.uuid,
            text: firstElement.text,
            subRiskCategories: [
              new occasionalSubRiskCategoryItemModel({
                uuid: firstElement.subCategories[0].uuid,
                text: firstElement.subCategories[0].text,
                takeActor: new takeActorDocumentModel({
                  uuid: generateUUID(),
                  permissionProfileUUID: generateUUID(),
                  profileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  name: '테스트 조치자',
                  contractorName: contractor.name,
                  affiliatedCompany: contractor.name,
                  jobTitle: '없음',
                }),
                takeActionChecker: new takeActorDocumentModel({
                  uuid: generateUUID(),
                  permissionProfileUUID: generateUUID(),
                  profileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  name: '테스트 조치자',
                  contractorName: contractor.name,
                  affiliatedCompany: contractor.name,
                  jobTitle: '없음',
                }),
                reviewItems: [
                  new reviewItemDocumentModel({
                    uuid: generateUUID(),
                    permissionProfileUUID: generateUUID(),
                    profileType:
                      PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                    name: '테스트 조치자',
                    contractorName: contractor.name,
                    affiliatedCompany: contractor.name,
                    jobTitle: '없음',
                    text: '리뷰리뷰리뷰',
                  }),
                ],
                riskFactorCategories: [
                  new occasionalAssessmentLevelRiskFactorCategoryItemModel({
                    uuid: firstElement.subCategories[0].riskFactors[0].uuid,
                    text: firstElement.subCategories[0].riskFactors[0].text,
                    riskLevel: RiskLevel.HIGH,
                    constructionStartDate: new Date(),
                    constructionEndDate: new Date(),
                    isAcceptable: true,
                    acceptAssignTeams: [
                      new acceptTargetItemDocumentModel({
                        uuid: generateUUID(),
                        name: '테스트 유저',
                      }),
                    ],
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
        new occasionalConstructionTypeItemModel({
          majorCategory: new majorRiskCategoryItemModel({
            uuid: secondElement.uuid,
            text: secondElement.text,
            subRiskCategories: [
              new occasionalSubRiskCategoryItemModel({
                uuid: secondElement.subCategories[0].uuid,
                text: secondElement.subCategories[0].text,
                takeActor: new takeActorDocumentModel({
                  uuid: generateUUID(),
                  permissionProfileUUID: generateUUID(),
                  profileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  name: '테스트 조치자',
                  contractorName: contractor.name,
                  affiliatedCompany: contractor.name,
                  jobTitle: '없음',
                }),
                takeActionChecker: new takeActorDocumentModel({
                  uuid: generateUUID(),
                  permissionProfileUUID: generateUUID(),
                  profileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  name: '테스트 조치자',
                  contractorName: contractor.name,
                  affiliatedCompany: contractor.name,
                  jobTitle: '없음',
                }),
                reviewItems: [
                  new reviewItemDocumentModel({
                    uuid: generateUUID(),
                    permissionProfileUUID: generateUUID(),
                    profileType:
                      PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                    name: '테스트 조치자',
                    contractorName: contractor.name,
                    affiliatedCompany: contractor.name,
                    jobTitle: '없음',
                    text: '리뷰리뷰리뷰',
                  }),
                ],
                riskFactorCategories: [
                  new occasionalAssessmentLevelRiskFactorCategoryItemModel({
                    uuid: secondElement.subCategories[0].riskFactors[0].uuid,
                    text: secondElement.subCategories[0].riskFactors[0].text,
                    riskLevel: RiskLevel.HIGH,
                    constructionStartDate: new Date(),
                    constructionEndDate: new Date(),
                    isAcceptable: true,
                    acceptAssignTeams: [
                      new acceptTargetItemDocumentModel({
                        uuid: generateUUID(),
                        name: '테스트 유저',
                      }),
                    ],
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
      const riskAssessmentDocument = new occasionalRiskAssessmentDocumentModel({
        authorName: '테스트유저',
        contractor: contractorDocument,
        partnerCompany: partnerCompanyDocument,
        tongPlace: tongPlaceDocument,
        kind: OccasionalRiskAssessmentDocument.getCollectionName(),
        approvalLine: approvalLine,
        riskLevelMode: RiskLevelMode.RiskLevel,
        constructionTypes,
        isSingleTongPlaceDocument: false,
      });
      return await riskAssessmentDocument.save();
    }

    async function saveOccasionalFrequencyRiskAssessmentDocument() {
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
      const firstConstructionRiskFrequencyTypeItem =
        new occasionalConstructionTypeItemModel({
          majorCategory: new majorRiskCategoryItemModel({
            uuid: firstElement.uuid,
            text: firstElement.text,
            subRiskCategories: [
              new occasionalSubRiskCategoryItemModel({
                uuid: firstElement.subCategories[0].uuid,
                text: firstElement.subCategories[0].text,
                takeActor: new takeActorDocumentModel({
                  uuid: generateUUID(),
                  permissionProfileUUID: generateUUID(),
                  profileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  name: '테스트 조치자',
                  contractorName: contractor.name,
                  affiliatedCompany: contractor.name,
                  jobTitle: '없음',
                }),
                takeActionChecker: new takeActorDocumentModel({
                  uuid: generateUUID(),
                  permissionProfileUUID: generateUUID(),
                  profileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  name: '테스트 조치자',
                  contractorName: contractor.name,
                  affiliatedCompany: contractor.name,
                  jobTitle: '없음',
                }),
                reviewItems: [
                  new reviewItemDocumentModel({
                    uuid: generateUUID(),
                    permissionProfileUUID: generateUUID(),
                    profileType:
                      PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                    name: '테스트 조치자',
                    contractorName: contractor.name,
                    affiliatedCompany: contractor.name,
                    jobTitle: '없음',
                    text: '리뷰리뷰리뷰',
                  }),
                ],
                riskFactorCategories: [
                  new occasionalAssessmentFrequencyRiskFactorCategoryItemModel({
                    uuid: firstElement.subCategories[0].riskFactors[0].uuid,
                    text: firstElement.subCategories[0].riskFactors[0].text,
                    riskLevel: new riskFrequencyDataDocumentModel({
                      riskPriority: RiskPriority.MAXIMUM,
                      riskFrequency: RiskFrequency.HIGH,
                    }),
                    riskLevelGrade: RiskGrade.HIGH,
                    postImprovementRating: new riskFrequencyDataDocumentModel({
                      riskPriority: RiskPriority.MAXIMUM,
                      riskFrequency: RiskFrequency.HIGH,
                    }),
                    postImprovementRatingGrade: RiskGrade.HIGH,
                    isAcceptable: true,
                    acceptAssignTeams: [
                      new acceptTargetItemDocumentModel({
                        uuid: generateUUID(),
                        name: '테스트 유저',
                      }),
                    ],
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
      const secondConstructionRiskFrequencyTypeItem =
        new occasionalConstructionTypeItemModel({
          majorCategory: new majorRiskCategoryItemModel({
            uuid: secondElement.uuid,
            text: secondElement.text,
            subRiskCategories: [
              new occasionalSubRiskCategoryItemModel({
                uuid: secondElement.subCategories[0].uuid,
                text: secondElement.subCategories[0].text,
                takeActor: new takeActorDocumentModel({
                  uuid: generateUUID(),
                  permissionProfileUUID: generateUUID(),
                  profileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  name: '테스트 조치자',
                  contractorName: contractor.name,
                  affiliatedCompany: contractor.name,
                  jobTitle: '없음',
                }),
                takeActionChecker: new takeActorDocumentModel({
                  uuid: generateUUID(),
                  permissionProfileUUID: generateUUID(),
                  profileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  name: '테스트 조치자',
                  contractorName: contractor.name,
                  affiliatedCompany: contractor.name,
                  jobTitle: '없음',
                }),
                reviewItems: [
                  new reviewItemDocumentModel({
                    uuid: generateUUID(),
                    permissionProfileUUID: generateUUID(),
                    profileType:
                      PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                    name: '테스트 조치자',
                    contractorName: contractor.name,
                    affiliatedCompany: contractor.name,
                    jobTitle: '없음',
                    text: '리뷰리뷰리뷰',
                  }),
                ],
                riskFactorCategories: [
                  new occasionalAssessmentFrequencyRiskFactorCategoryItemModel({
                    uuid: secondElement.subCategories[0].riskFactors[0].uuid,
                    text: secondElement.subCategories[0].riskFactors[0].text,
                    riskLevel: new riskFrequencyDataDocumentModel({
                      riskPriority: RiskPriority.MAXIMUM,
                      riskFrequency: RiskFrequency.HIGH,
                    }),
                    riskLevelGrade: RiskGrade.HIGH,
                    postImprovementRating: new riskFrequencyDataDocumentModel({
                      riskPriority: RiskPriority.MAXIMUM,
                      riskFrequency: RiskFrequency.HIGH,
                    }),
                    postImprovementRatingGrade: RiskGrade.HIGH,
                    isAcceptable: true,
                    acceptAssignTeams: [
                      new acceptTargetItemDocumentModel({
                        uuid: generateUUID(),
                        name: '테스트 유저',
                      }),
                    ],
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
      const constructionTypes = [
        firstConstructionRiskFrequencyTypeItem,
        secondConstructionRiskFrequencyTypeItem,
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
      const riskAssessmentDocument = new occasionalRiskAssessmentDocumentModel({
        authorName: '테스트유저',
        contractor: contractorDocument,
        partnerCompany: partnerCompanyDocument,
        tongPlace: tongPlaceDocument,
        kind: OccasionalRiskAssessmentDocument.getCollectionName(),
        approvalLine: approvalLine,
        riskLevelMode: RiskLevelMode.Frequency,
        constructionTypes,
        isSingleTongPlaceDocument: false,
      });
      return await riskAssessmentDocument.save();
    }

    beforeEach(async () => {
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
      tongPlace2 = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
      const [first, regular, level, frequency] = await Promise.all([
        saveFirstRiskAssessmentDocument(),
        saveRegularRiskAssessmentDocument(),
        saveOccasionalLevelRiskAssessmentDocument(),
        saveOccasionalFrequencyRiskAssessmentDocument(),
      ]);
      firstRiskAssessmentDocument = first;
      regularRiskAssessmentDocument = regular;
      ocassionalLevelRiskAssessmentDocument = level;
      ocassionalFrequencyRiskAssessmentDocument = frequency;
    });
    it('should return modified first document', async () => {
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
    it('should return modified regular document', async () => {
      const constructionTypes =
        regularRiskAssessmentDocument.toJSON().constructionTypes;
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
      regularRiskAssessmentDocument.constructionTypes =
        constructionTypeDocuments;
      const modified = await regularRiskAssessmentModel
        .findOneAndUpdate(
          { _id: regularRiskAssessmentDocument._id },
          regularRiskAssessmentDocument,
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
    it('should return modified occasional level document', async () => {
      const constructionTypes =
        ocassionalLevelRiskAssessmentDocument.toJSON().constructionTypes;
      expect(constructionTypes).toBeInstanceOf(Array);
      const modifyRiskAssessmentDocumentBodyBaseDto = plainToInstance(
        ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
        {
          constructionTypes,
        },
      );
      expect(modifyRiskAssessmentDocumentBodyBaseDto).toBeInstanceOf(
        ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
      );
      expect(
        modifyRiskAssessmentDocumentBodyBaseDto.constructionTypes[0],
      ).toBeInstanceOf(ModifyOccasionalRiskAssessmentConstructionTypeItemDto);
      const constructionTypeDocuments =
        service.transformToConstructionTypesDocumentForModifyOccasionalDocumentConstructionTypes(
          modifyRiskAssessmentDocumentBodyBaseDto,
        );
      ocassionalLevelRiskAssessmentDocument.constructionTypes =
        constructionTypeDocuments;
      const modified = await occasionalRiskAssessmentDocumentModel
        .findOneAndUpdate(
          { _id: ocassionalLevelRiskAssessmentDocument._id },
          ocassionalLevelRiskAssessmentDocument,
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
                  majorCategoryValue as unknown as Array<OccasionalSubRiskCategoryItemDocument>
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
                                if (riskFactorItemKey === 'isAcceptable') {
                                  expect(riskFactorItemValue).toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                                if (riskFactorItemKey === 'acceptAssignTeams') {
                                  const newJSON = (
                                    riskFactorItemValue as any
                                  ).map((item) =>
                                    JSON.parse(JSON.stringify(item)),
                                  );
                                  expect(newJSON).toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                              },
                            );
                            return;
                          },
                        );
                        return;
                      }
                      if (subRiskKey === 'takeActionDate') {
                        expect(new Date(subRiskItemValue)).toEqual(
                          new Date(
                            transformedJson[index][key][majorKey][
                              subRiskCategoryIndex
                            ][subRiskKey],
                          ),
                        );
                        return;
                      }
                      if (
                        subRiskKey === 'takeActor' ||
                        subRiskKey === 'takeActionChecker'
                      ) {
                        expect(
                          JSON.parse(JSON.stringify(subRiskItemValue)),
                        ).toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
                        );
                        return;
                      }
                      if (subRiskKey === 'reviewItems') {
                        const newJSON = (subRiskItemValue as any).map((item) =>
                          JSON.parse(JSON.stringify(item)),
                        );
                        expect(newJSON).toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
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
    it('should return modified occasional frequency document', async () => {
      const constructionTypes =
        ocassionalFrequencyRiskAssessmentDocument.toJSON().constructionTypes;
      expect(constructionTypes).toBeInstanceOf(Array);
      const modifyRiskAssessmentDocumentBodyBaseDto = plainToInstance(
        ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
        {
          constructionTypes,
        },
      );
      expect(modifyRiskAssessmentDocumentBodyBaseDto).toBeInstanceOf(
        ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
      );
      expect(
        modifyRiskAssessmentDocumentBodyBaseDto.constructionTypes[0],
      ).toBeInstanceOf(ModifyOccasionalRiskAssessmentConstructionTypeItemDto);
      const constructionTypeDocuments =
        service.transformToConstructionTypesDocumentForModifyOccasionalDocumentConstructionTypes(
          modifyRiskAssessmentDocumentBodyBaseDto,
        );
      ocassionalFrequencyRiskAssessmentDocument.constructionTypes =
        constructionTypeDocuments;
      const modified = await occasionalRiskAssessmentDocumentModel
        .findOneAndUpdate(
          { _id: ocassionalFrequencyRiskAssessmentDocument._id },
          ocassionalFrequencyRiskAssessmentDocument,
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
                  majorCategoryValue as unknown as Array<OccasionalSubRiskCategoryItemDocument>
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
                                if (riskFactorItemKey === 'isAcceptable') {
                                  expect(riskFactorItemValue).toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                                if (riskFactorItemKey === 'acceptAssignTeams') {
                                  const newJSON = (
                                    riskFactorItemValue as any
                                  ).map((item) =>
                                    JSON.parse(JSON.stringify(item)),
                                  );
                                  expect(newJSON).toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                              },
                            );
                            return;
                          },
                        );
                        return;
                      }
                      if (subRiskKey === 'takeActionDate') {
                        expect(new Date(subRiskItemValue)).toEqual(
                          new Date(
                            transformedJson[index][key][majorKey][
                              subRiskCategoryIndex
                            ][subRiskKey],
                          ),
                        );
                        return;
                      }
                      if (
                        subRiskKey === 'takeActor' ||
                        subRiskKey === 'takeActionChecker'
                      ) {
                        expect(
                          JSON.parse(JSON.stringify(subRiskItemValue)),
                        ).toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
                        );
                        return;
                      }
                      if (subRiskKey === 'reviewItems') {
                        const newJSON = (subRiskItemValue as any).map((item) =>
                          JSON.parse(JSON.stringify(item)),
                        );
                        expect(newJSON).toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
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
    it('should return modified occasional level document(add and remove subDocument)', async () => {
      const constructionTypes =
        ocassionalLevelRiskAssessmentDocument.toJSON().constructionTypes;
      expect(constructionTypes).toBeInstanceOf(Array);
      const modifyRiskAssessmentDocumentBodyBaseDto = plainToInstance(
        ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
        {
          constructionTypes,
        },
      );
      const majorCategory = instanceToPlain(defaultMetaMajorCategories[0]);
      const subRiskCategoryParam = plainToInstance(
        ModifyOccasionalRiskAssessmentSubCategoryItemDto,
        new occasionalSubRiskCategoryItemModel({
          uuid: majorCategory.subCategories[0].uuid,
          text: majorCategory.subCategories[0].text,
          takeActor: new takeActorDocumentModel({
            uuid: generateUUID(),
            permissionProfileUUID: generateUUID(),
            profileType:
              PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
            name: '추가 테스트 조치자',
            contractorName: contractor.name,
            affiliatedCompany: contractor.name,
            jobTitle: '추가 없음',
          }),
          takeActionChecker: new takeActorDocumentModel({
            uuid: generateUUID(),
            permissionProfileUUID: generateUUID(),
            profileType:
              PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
            name: '추가 테스트 조치자',
            contractorName: contractor.name,
            affiliatedCompany: contractor.name,
            jobTitle: '추가 없음',
          }),
          reviewItems: [
            new reviewItemDocumentModel({
              uuid: generateUUID(),
              permissionProfileUUID: generateUUID(),
              profileType:
                PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
              name: '추가 테스트 조치자',
              contractorName: contractor.name,
              affiliatedCompany: contractor.name,
              jobTitle: '추가 없음',
              text: '추가 리뷰리뷰리뷰',
            }),
          ],
          riskFactorCategories: [
            new occasionalAssessmentLevelRiskFactorCategoryItemModel({
              uuid: majorCategory.subCategories[0].riskFactors[0].uuid,
              text: majorCategory.subCategories[0].riskFactors[0].text,
              riskLevel: RiskLevel.HIGH,
              constructionStartDate: new Date(),
              constructionEndDate: new Date(),
              isAcceptable: true,
              acceptAssignTeams: [
                new acceptTargetItemDocumentModel({
                  uuid: generateUUID(),
                  name: '추가 테스트 유저',
                }),
              ],
              counterMeasureCategory: new riskCounterMeasureCategoryItemModel({
                uuid: majorCategory.subCategories[0].riskFactors[0]
                  .counterMeasures[0].uuid,
                text: majorCategory.subCategories[0].riskFactors[0]
                  .counterMeasures[0].text,
              }),
            }),
          ],
        }).toJSON(),
      );
      modifyRiskAssessmentDocumentBodyBaseDto.constructionTypes[0].majorCategory.subRiskCategories =
        [subRiskCategoryParam];
      const constructionTypeDocuments =
        service.transformToConstructionTypesDocumentForModifyOccasionalDocumentConstructionTypes(
          modifyRiskAssessmentDocumentBodyBaseDto,
        );
      ocassionalLevelRiskAssessmentDocument.constructionTypes =
        constructionTypeDocuments;
      const modified = await occasionalRiskAssessmentDocumentModel
        .findOneAndUpdate(
          { _id: ocassionalLevelRiskAssessmentDocument._id },
          ocassionalLevelRiskAssessmentDocument,
          { new: true },
        )
        .exec();
      expect(modified).toBeDefined();
      const json = modified.toJSON();
      const transformedJson = JSON.parse(
        JSON.stringify(constructionTypeDocuments),
      );
      expect(
        modified.constructionTypes[0].majorCategory.subRiskCategories.length,
      ).toEqual(1);
      expect(
        constructionTypes[0].majorCategory.subRiskCategories.length,
      ).toEqual(
        modified.constructionTypes[0].majorCategory.subRiskCategories.length,
      );
      expect(
        (
          modified.constructionTypes[0].majorCategory
            .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
        ).takeActor.name,
      ).toEqual(subRiskCategoryParam.takeActor.name);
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
                  majorCategoryValue as unknown as Array<OccasionalSubRiskCategoryItemDocument>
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
                                if (riskFactorItemKey === 'isAcceptable') {
                                  expect(riskFactorItemValue).toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                                if (riskFactorItemKey === 'acceptAssignTeams') {
                                  const newJSON = (
                                    riskFactorItemValue as any
                                  ).map((item) =>
                                    JSON.parse(JSON.stringify(item)),
                                  );
                                  expect(newJSON).toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                              },
                            );
                            return;
                          },
                        );
                        return;
                      }
                      if (subRiskKey === 'takeActionDate') {
                        expect(new Date(subRiskItemValue)).toEqual(
                          new Date(
                            transformedJson[index][key][majorKey][
                              subRiskCategoryIndex
                            ][subRiskKey],
                          ),
                        );
                        return;
                      }
                      if (
                        subRiskKey === 'takeActor' ||
                        subRiskKey === 'takeActionChecker'
                      ) {
                        expect(
                          JSON.parse(JSON.stringify(subRiskItemValue)),
                        ).toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
                        );
                        return;
                      }
                      if (subRiskKey === 'reviewItems') {
                        const newJSON = (subRiskItemValue as any).map((item) =>
                          JSON.parse(JSON.stringify(item)),
                        );
                        expect(newJSON).toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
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
    it('should return modified occasional frequency document(add and remove subDocument)', async () => {
      const constructionTypes =
        ocassionalFrequencyRiskAssessmentDocument.toJSON().constructionTypes;
      expect(constructionTypes).toBeInstanceOf(Array);
      const modifyRiskAssessmentDocumentBodyBaseDto = plainToInstance(
        ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
        {
          constructionTypes,
        },
      );
      const majorCategory = instanceToPlain(defaultMetaMajorCategories[0]);
      const subRiskCategoryParam = plainToInstance(
        ModifyOccasionalRiskAssessmentSubCategoryItemDto,
        new occasionalSubRiskCategoryItemModel({
          uuid: majorCategory.subCategories[0].uuid,
          text: majorCategory.subCategories[0].text,
          takeActor: new takeActorDocumentModel({
            uuid: generateUUID(),
            permissionProfileUUID: generateUUID(),
            profileType:
              PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
            name: '추가 테스트 조치자',
            contractorName: contractor.name,
            affiliatedCompany: contractor.name,
            jobTitle: '추가 없음',
          }),
          takeActionChecker: new takeActorDocumentModel({
            uuid: generateUUID(),
            permissionProfileUUID: generateUUID(),
            profileType:
              PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
            name: '추가 테스트 조치자',
            contractorName: contractor.name,
            affiliatedCompany: contractor.name,
            jobTitle: '추가 없음',
          }),
          reviewItems: [
            new reviewItemDocumentModel({
              uuid: generateUUID(),
              permissionProfileUUID: generateUUID(),
              profileType:
                PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
              name: '추가 테스트 조치자',
              contractorName: contractor.name,
              affiliatedCompany: contractor.name,
              jobTitle: '추가 없음',
              text: '추가 리뷰리뷰리뷰',
            }),
          ],
          riskFactorCategories: [
            new occasionalAssessmentFrequencyRiskFactorCategoryItemModel({
              uuid: majorCategory.subCategories[0].riskFactors[0].uuid,
              text: majorCategory.subCategories[0].riskFactors[0].text,
              riskLevel: new riskFrequencyDataDocumentModel({
                riskPriority: RiskPriority.MAXIMUM,
                riskFrequency: RiskFrequency.HIGH,
              }),
              riskLevelGrade: RiskGrade.HIGH,
              postImprovementRating: new riskFrequencyDataDocumentModel({
                riskPriority: RiskPriority.MAXIMUM,
                riskFrequency: RiskFrequency.HIGH,
              }),
              postImprovementRatingGrade: RiskGrade.HIGH,
              isAcceptable: true,
              acceptAssignTeams: [
                new acceptTargetItemDocumentModel({
                  uuid: generateUUID(),
                  name: '테스트 유저',
                }),
              ],
              constructionStartDate: new Date(),
              constructionEndDate: new Date(),
              counterMeasureCategory: new riskCounterMeasureCategoryItemModel({
                uuid: majorCategory.subCategories[0].riskFactors[0]
                  .counterMeasures[0].uuid,
                text: majorCategory.subCategories[0].riskFactors[0]
                  .counterMeasures[0].text,
              }),
            }),
          ],
        }).toJSON(),
      );
      modifyRiskAssessmentDocumentBodyBaseDto.constructionTypes[0].majorCategory.subRiskCategories =
        [subRiskCategoryParam];
      const constructionTypeDocuments =
        service.transformToConstructionTypesDocumentForModifyOccasionalDocumentConstructionTypes(
          modifyRiskAssessmentDocumentBodyBaseDto,
        );
      ocassionalFrequencyRiskAssessmentDocument.constructionTypes =
        constructionTypeDocuments;
      const modified = await occasionalRiskAssessmentDocumentModel
        .findOneAndUpdate(
          { _id: ocassionalFrequencyRiskAssessmentDocument._id },
          ocassionalFrequencyRiskAssessmentDocument,
          { new: true },
        )
        .exec();
      expect(modified).toBeDefined();
      const json = modified.toJSON();
      const transformedJson = JSON.parse(
        JSON.stringify(constructionTypeDocuments),
      );
      expect(
        modified.constructionTypes[0].majorCategory.subRiskCategories.length,
      ).toEqual(1);
      expect(
        constructionTypes[0].majorCategory.subRiskCategories.length,
      ).toEqual(
        modified.constructionTypes[0].majorCategory.subRiskCategories.length,
      );
      expect(
        (
          modified.constructionTypes[0].majorCategory
            .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
        ).takeActor.name,
      ).toEqual(subRiskCategoryParam.takeActor.name);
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
                  majorCategoryValue as unknown as Array<OccasionalSubRiskCategoryItemDocument>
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
                                if (riskFactorItemKey === 'isAcceptable') {
                                  expect(riskFactorItemValue).toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                                if (riskFactorItemKey === 'acceptAssignTeams') {
                                  const newJSON = (
                                    riskFactorItemValue as any
                                  ).map((item) =>
                                    JSON.parse(JSON.stringify(item)),
                                  );
                                  expect(newJSON).toEqual(
                                    transformedJson[index][key][majorKey][
                                      subRiskCategoryIndex
                                    ][subRiskKey][riskFactorIndex][
                                      riskFactorItemKey
                                    ],
                                  );
                                  return;
                                }
                              },
                            );
                            return;
                          },
                        );
                        return;
                      }
                      if (subRiskKey === 'takeActionDate') {
                        expect(new Date(subRiskItemValue)).toEqual(
                          new Date(
                            transformedJson[index][key][majorKey][
                              subRiskCategoryIndex
                            ][subRiskKey],
                          ),
                        );
                        return;
                      }
                      if (
                        subRiskKey === 'takeActor' ||
                        subRiskKey === 'takeActionChecker'
                      ) {
                        expect(
                          JSON.parse(JSON.stringify(subRiskItemValue)),
                        ).toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
                        );
                        return;
                      }
                      if (subRiskKey === 'reviewItems') {
                        const newJSON = (subRiskItemValue as any).map((item) =>
                          JSON.parse(JSON.stringify(item)),
                        );
                        expect(newJSON).toEqual(
                          transformedJson[index][key][majorKey][
                            subRiskCategoryIndex
                          ][subRiskKey],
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
    it('transform with Expose property', async () => {
      const plain = {
        uuid: 'c82af2f6-8a46-48ca-92b4-29d4f3924bc3',
        text: '심정블럭 내부 작업을 위해 넘어 들어가는 둥 전도',
        isAcceptable: true,
        riskLevelGrade: { riskPriority: 4, riskFrequency: 4 },
        postImprovementRatingGrade: { riskPriority: 4, riskFrequency: 5 },
        acceptAssignTeams: [
          { uuid: '817181c9-9848-4b54-8f57-4c01fcde44aa', name: '근로자' },
          { uuid: '27378419-61c2-46f5-92f2-8e3181f743bb', name: '안전팀' },
        ],
        counterMeasureCategory: {
          uuid: '3e81d6f6-575c-4a36-9721-19e8d3f696c1',
          text: '심정블럭 내부에 들어가는 등 작업시 사다리 등 설치하여 이동',
        },
      };
      const transformed = plainToInstance(
        ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto,
        plain,
      );
      expect(transformed.initialize).toBeDefined();
    });
    it('should return modified frequency document', async () => {
      const constructionTypes =
        ocassionalFrequencyRiskAssessmentDocument.toJSON().constructionTypes;
      expect(constructionTypes).toBeInstanceOf(Array);
      const modifyRiskAssessmentDocumentBodyBaseDto = plainToInstance(
        ModifyOccasionalRiskAssessmentDocumentBodyBaseDto,
        {
          constructionTypes,
        },
      );
      const majorCategory = instanceToPlain(defaultMetaMajorCategories[0]);
      const subRiskCategoryParam = Array.from({ length: 10 }, (k, v) =>
        plainToInstance(
          ModifyOccasionalRiskAssessmentSubCategoryItemDto,
          new occasionalSubRiskCategoryItemModel({
            uuid: majorCategory.subCategories[0].uuid,
            text: majorCategory.subCategories[0].text,
            takeActor: new takeActorDocumentModel({
              uuid: generateUUID(),
              permissionProfileUUID: generateUUID(),
              profileType:
                PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
              name: '추가 테스트 조치자',
              contractorName: contractor.name,
              affiliatedCompany: contractor.name,
              jobTitle: '추가 없음',
            }),
            takeActionChecker: new takeActorDocumentModel({
              uuid: generateUUID(),
              permissionProfileUUID: generateUUID(),
              profileType:
                PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
              name: '추가 테스트 조치자',
              contractorName: contractor.name,
              affiliatedCompany: contractor.name,
              jobTitle: '추가 없음',
            }),
            reviewItems: Array.from(
              { length: 10 },
              (k, v) =>
                new reviewItemDocumentModel({
                  uuid: generateUUID(),
                  permissionProfileUUID: generateUUID(),
                  profileType:
                    PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
                  name: `추가 테스트 조치자${v}`,
                  contractorName: contractor.name,
                  affiliatedCompany: contractor.name,
                  jobTitle: `추가 없음${v}`,
                  text: `추가 리뷰리뷰리뷰${v}`,
                }),
            ),
            riskFactorCategories: Array.from(
              { length: 10 },
              (k, v) =>
                new occasionalAssessmentFrequencyRiskFactorCategoryItemModel({
                  uuid: majorCategory.subCategories[0].riskFactors[0].uuid,
                  text: majorCategory.subCategories[0].riskFactors[0].text,
                  riskLevel: new riskFrequencyDataDocumentModel({
                    riskPriority: RiskPriority.MAXIMUM,
                    riskFrequency: RiskFrequency.HIGH,
                  }),
                  riskLevelGrade: RiskGrade.HIGH,
                  postImprovementRating: new riskFrequencyDataDocumentModel({
                    riskPriority: RiskPriority.MAXIMUM,
                    riskFrequency: RiskFrequency.HIGH,
                  }),
                  postImprovementRatingGrade: RiskGrade.HIGH,
                  isAcceptable: true,
                  acceptAssignTeams: Array.from(
                    { length: 10 },
                    (k, v) =>
                      new acceptTargetItemDocumentModel({
                        uuid: generateUUID(),
                        name: '테스트 유저',
                      }),
                  ),
                  constructionStartDate: new Date(),
                  constructionEndDate: new Date(),
                  counterMeasureCategory:
                    new riskCounterMeasureCategoryItemModel({
                      uuid: majorCategory.subCategories[0].riskFactors[0]
                        .counterMeasures[0].uuid,
                      text: majorCategory.subCategories[0].riskFactors[0]
                        .counterMeasures[0].text,
                    }),
                }),
            ),
          }).toJSON(),
        ),
      );
      modifyRiskAssessmentDocumentBodyBaseDto.constructionTypes[0].majorCategory.subRiskCategories =
        subRiskCategoryParam;
      const constructionTypeDocuments =
        service.transformToConstructionTypesDocumentForModifyOccasionalDocumentConstructionTypes(
          modifyRiskAssessmentDocumentBodyBaseDto,
        );
      ocassionalFrequencyRiskAssessmentDocument.constructionTypes =
        constructionTypeDocuments;
      const modified = await occasionalRiskAssessmentDocumentModel
        .findOneAndUpdate(
          { _id: ocassionalFrequencyRiskAssessmentDocument._id },
          ocassionalFrequencyRiskAssessmentDocument,
          { new: true },
        )
        .exec();
      expect(modified).toBeDefined();
      expect(
        modified.constructionTypes[0].majorCategory.subRiskCategories.length,
      ).toEqual(10);
      expect(
        modified.constructionTypes[0].majorCategory.subRiskCategories[0]
          .riskFactorCategories.length,
      ).toEqual(10);
      expect(
        (
          modified.constructionTypes[0].majorCategory
            .subRiskCategories[0] as any
        ).reviewItems.length,
      ).toEqual(10);
      expect(
        (
          modified.constructionTypes[0].majorCategory.subRiskCategories[0]
            .riskFactorCategories[0] as any
        ).acceptAssignTeams.length,
      ).toEqual(10);
    });
  });
});
