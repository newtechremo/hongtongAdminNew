import { Test, TestingModule } from '@nestjs/testing';
import { DocumentsService } from './documents.service';
import { documentsProviders } from '../../group-providers/documents.providers';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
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
  TBMRiskLevelMode,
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
import { instanceToPlain } from 'class-transformer';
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
import { OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument } from '../risk-categories/schemas/occasional-assessment-frequency-risk-factor-category-item.schema';
import {
  OccasionalAssessmentLevelRiskFactorCategoryItemDocument,
  OccasionalAssessmentLevelRiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/occasional-assessment-level-risk-factor-category-item.schema';
import * as process from 'process';
import { GetAllDocumentDto } from './dto/get-document.dto';
import {
  UpdateContractorApprovalItemDto,
  UpdateContractorApprovalItemParamsDto,
} from './dto/update-approval-line.dto';
import { add, addDays, sub } from 'date-fns';
import {
  CreateRiskAssessmentConstructionTypeItemPropertyDto,
  CreateTBMDocumentDto,
} from './dto/create-document.dto';
import {
  CreateContractorOccasionalRiskLevelAssessmentDocumentDto,
  CreateOccasionalRiskAssessmentAssignTeamItemDto,
  CreateOccasionalRiskAssessmentReviewItemDto,
  CreateOccasionalRiskAssessmentTakeActorItemDto,
  CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto,
  CreateOccasionalRiskLevelAssessmentRiskFactorCategoryItemDto,
  CreateOccasionalRiskLevelAssessmentSubCategoryItemDto,
  CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
} from './dto/create-occasional-risk-level-assessment.dto';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
import { CreateApprovalLineDto } from '../approval-lines/dto/create-approval-line.dto';
import { APPROVAL_LINE_CATEGORY } from '../approval-lines/enum/approval-line-category.enum';
import { CreateApprovalItemDto } from '../approval-items/dto/create-approval-item.dto';
import {
  OccasionalSubRiskCategoryItemDocument,
  OccasionalSubRiskCategoryItemSchema,
} from '../risk-categories/schemas/occasional-sub-risk-category-item.schema';
import {
  AddAChaAccidentItemDto,
  AddCircuitAcceptablePointItemDto,
  CreateCircuitAcceptablePointItemDto,
  CreateNoteItemDto,
  CreateOptionalInformationBodyDto,
} from './dto/create-optional-information.dto';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH,
} from '../../constants/MongoConstraintConstants';
import {
  CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto,
  CreateOccasionalRiskFrequencyAssessmentMajorCategoryItemDto,
  CreateOccasionalRiskFrequencyAssessmentRiskFactorCategoryItemDto,
  CreateOccasionalRiskFrequencyAssessmentSubCategoryItemDto,
  CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
  CreateRiskFrequencyDataDto,
} from './dto/create-occasional-risk-frequency-assessment.dto';
import { CreateReviewItemDto } from './dto/create-review-item.dto';
import { AddAdditionalRiskFactorDto } from './dto/create-additional-risk-factor.dto';
import { DeleteAChaAccidentItemDto } from './dto/delete-optional-information.dto';
import { ModifyAdditionalRiskFactorItemDto } from './dto/update-additional-risk-factor.dto';
import {
  AddTakeActionResultItemDto,
  CreateTakeActionRiskCategoryDto,
} from './dto/create-take-action-result.dto';
import { FindApprovalLineDto } from '../approval-lines/dto/find-approval-line.dto';
import { DeleteTakeActionResultItemDto } from './dto/delete-take-action-result.dto';
import { ModifyTakeActionResultItemDto } from './dto/update-take-action-result.dto';
import { DeleteRiskAssessmentItemDto } from './dto/delete-risk-assessment.dto';
import { isDate } from 'class-validator';
import {
  RegularRiskAssessmentDocument,
  RegularRiskAssessmentDocumentDocument,
} from './schemas/regular-risk-assessment-document.schema';
import { TBMDocumentSchema } from './schemas/tbm-document.schema';
import { CreateTbmAChaAccidentDto } from './dto/create-tbm-acha-accident.dto';
import { DeleteTbmAChaAccidentDto } from './dto/delete-tbm-acha-accident.dto';
import { DeleteTbmNoteDto } from './dto/delete-tbm-note.dto';
import { CreateTbmNoteDto } from './dto/create-tbm-note.dto';
import { UpdateTBMDocumentDto } from './dto/update-tbm-document.dto';
import { AddTBMImageDto } from './dto/create-tbm-image.dto';
import { DeleteTBMImageDto } from './dto/delete-tbm-image.dto';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import * as moment from 'moment-timezone';
import { TIME_ZONE } from '../tong-places/enum/tong-place-time-zone';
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
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('DocumentsService', () => {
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
  describe('create first risk assessment document & regular risk assessment document spec', () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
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
    });

    it('should be first risk assessment document defined', async () => {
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
      await riskAssessmentDocument.save();
      expect(approvalLine).toBeDefined();
      expect(approvalLine).not.toBeNull();
      expect(approvalLine.approvalItemList).toBeDefined();
      expect(approvalLine.approvalItemList).not.toBeNull();
      expect(approvalLine.contractorUUID).not.toBeNull();
      const inserted: ApprovalItemDocument =
        approvalLine.approvalItemList[0].toJSON({
          versionKey: false,
        });
      delete inserted.createdAt;
      delete inserted.updatedAt;
      expect(inserted).toEqual(
        approvalItemListParam[0].toJSON({ versionKey: false }),
      );
      expect(riskAssessmentDocument).toBeDefined();
      expect(riskAssessmentDocument).not.toBeNull();
      const created = await riskAssessmentModel.find();
      const exist = created[0].toJSON() as FirstRiskAssessmentDocumentDocument;
      expect(exist).toBeDefined();
      expect(exist._id).toBeDefined();
      expect(exist.isSingleTongPlaceDocument).toEqual(false);
      expect(exist.kind).toEqual(
        FirstRiskAssessmentDocument.getCollectionName(),
      );
      expect(exist.contractor).toBeDefined();
      expect(exist.contractor._id).toBeDefined();
      expect(exist.contractor.uuid).toEqual(contractor.uuid);
      expect(exist.contractor.name).toEqual(contractor.name);
      expect(exist.contractor.createdAt).toBeInstanceOf(Date);
      expect(exist.contractor.updatedAt).toBeInstanceOf(Date);
      expect(exist.partnerCompany).toBeDefined();
      expect(exist.partnerCompany._id).toBeDefined();
      expect(exist.partnerCompany.uuid).toEqual(partnerCompanyMock.uuid);
      expect(exist.partnerCompany.name).toEqual(partnerCompanyMock.name);
      expect(exist.partnerCompany.createdAt).toBeInstanceOf(Date);
      expect(exist.partnerCompany.updatedAt).toBeInstanceOf(Date);
      expect(exist.tongPlace).toBeDefined();
      expect(exist.tongPlace._id).toBeDefined();
      expect(exist.tongPlace.uuid).toEqual(tongPlace.uuid);
      expect(exist.tongPlace.name).toEqual(tongPlace.name);
      expect(exist.tongPlace.createdAt).toBeInstanceOf(Date);
      expect(exist.tongPlace.updatedAt).toBeInstanceOf(Date);
      expect(exist.approvalLine).toBeDefined();
      expect(exist.approvalLine.uuid).toBeDefined();
      expect(exist.approvalLine.name).toEqual(approvalLine.name);
      expect(exist.approvalLine.createdAt).toBeInstanceOf(Date);
      expect(exist.approvalLine.updatedAt).toBeInstanceOf(Date);
      expect(exist.approvalLine.approvalItemList).toBeInstanceOf(Array);
      exist.approvalLine.approvalItemList.forEach((approveItem) => {
        expect(approveItem._id).toBeDefined();
        expect(approveItem.sequenceNo).toBeDefined();
        expect(approveItem.name).toBeDefined();
        expect(approveItem.approvalState).toBeDefined();
        expect(approveItem.approvalItemPosition).toBeDefined();
        expect(approveItem.workersRepresentationStatus).toBeDefined();
        expect(approveItem.createdAt).toBeDefined();
        expect(approveItem.updatedAt).toBeDefined();
        expect(approveItem.deletedAt).not.toBeDefined();
      });
      expect(exist.riskLevelMode).toEqual(RiskLevelMode.RiskLevel);
      expect(exist.constructionTypes).toBeInstanceOf(Array);
      exist.constructionTypes.forEach((constructionType) => {
        expect(constructionType._id).toBeDefined();
        expect(constructionType.majorCategory).toBeDefined();
        expect(constructionType.majorCategory._id).toBeDefined();
        expect(constructionType.majorCategory.text).toBeDefined();
        expect(constructionType.majorCategory.uuid).toBeDefined();
        expect(constructionType.createdAt).toBeInstanceOf(Date);
        expect(constructionType.updatedAt).toBeInstanceOf(Date);
        constructionType.majorCategory.subRiskCategories.forEach(
          (subRiskCategory) => {
            expect(subRiskCategory._id).toBeDefined();
            expect(subRiskCategory.text).toBeDefined();
            expect(subRiskCategory.uuid).toBeDefined();
            expect(subRiskCategory.riskFactorCategories).toBeDefined();
            expect(subRiskCategory.createdAt).toBeInstanceOf(Date);
            expect(subRiskCategory.updatedAt).toBeInstanceOf(Date);
            subRiskCategory.riskFactorCategories.forEach(
              (
                riskFactorCategory: FirstAssessmentRiskFactorCategoryItemDocument,
              ) => {
                expect(riskFactorCategory._id).toBeDefined();
                expect(riskFactorCategory.text).toBeDefined();
                expect(riskFactorCategory.uuid).toBeDefined();
                expect(riskFactorCategory.counterMeasureCategory).toBeDefined();
                expect(riskFactorCategory.createdAt).toBeInstanceOf(Date);
                expect(riskFactorCategory.updatedAt).toBeInstanceOf(Date);

                expect(riskFactorCategory.constructionStartDate).toBeInstanceOf(
                  Date,
                );
                expect(riskFactorCategory.constructionEndDate).toBeInstanceOf(
                  Date,
                );
              },
            );
          },
        );
      });
    });
    it('should be regular risk assessment document defined', async () => {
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
      await riskAssessmentDocument.save();
      expect(approvalLine).toBeDefined();
      expect(approvalLine).not.toBeNull();
      expect(approvalLine.approvalItemList).toBeDefined();
      expect(approvalLine.approvalItemList).not.toBeNull();
      const inserted: ApprovalItemDocument =
        approvalLine.approvalItemList[0].toJSON({
          versionKey: false,
        });
      delete inserted.createdAt;
      delete inserted.updatedAt;
      expect(inserted).toEqual(
        approvalItemListParam[0].toJSON({ versionKey: false }),
      );
      expect(riskAssessmentDocument).toBeDefined();
      expect(riskAssessmentDocument).not.toBeNull();
      const created = await riskAssessmentModel.find();
      const exist =
        created[0].toJSON() as RegularRiskAssessmentDocumentDocument;
      expect(exist).toBeDefined();
      expect(exist._id).toBeDefined();
      expect(exist.isSingleTongPlaceDocument).toEqual(false);
      expect(exist.kind).toEqual(
        RegularRiskAssessmentDocument.getCollectionName(),
      );
      expect(exist.contractor).toBeDefined();
      expect(exist.contractor._id).toBeDefined();
      expect(exist.contractor.uuid).toEqual(contractor.uuid);
      expect(exist.contractor.name).toEqual(contractor.name);
      expect(exist.contractor.createdAt).toBeInstanceOf(Date);
      expect(exist.contractor.updatedAt).toBeInstanceOf(Date);
      expect(exist.partnerCompany).toBeDefined();
      expect(exist.partnerCompany._id).toBeDefined();
      expect(exist.partnerCompany.uuid).toEqual(partnerCompanyMock.uuid);
      expect(exist.partnerCompany.name).toEqual(partnerCompanyMock.name);
      expect(exist.partnerCompany.createdAt).toBeInstanceOf(Date);
      expect(exist.partnerCompany.updatedAt).toBeInstanceOf(Date);
      expect(exist.tongPlace).toBeDefined();
      expect(exist.tongPlace._id).toBeDefined();
      expect(exist.tongPlace.uuid).toEqual(tongPlace.uuid);
      expect(exist.tongPlace.name).toEqual(tongPlace.name);
      expect(exist.tongPlace.createdAt).toBeInstanceOf(Date);
      expect(exist.tongPlace.updatedAt).toBeInstanceOf(Date);
      expect(exist.approvalLine).toBeDefined();
      expect(exist.approvalLine.uuid).toBeDefined();
      expect(exist.approvalLine.name).toEqual(approvalLine.name);
      expect(exist.approvalLine.createdAt).toBeInstanceOf(Date);
      expect(exist.approvalLine.updatedAt).toBeInstanceOf(Date);
      expect(exist.approvalLine.approvalItemList).toBeInstanceOf(Array);
      exist.approvalLine.approvalItemList.forEach((approveItem) => {
        expect(approveItem._id).toBeDefined();
        expect(approveItem.sequenceNo).toBeDefined();
        expect(approveItem.name).toBeDefined();
        expect(approveItem.approvalState).toBeDefined();
        expect(approveItem.approvalItemPosition).toBeDefined();
        expect(approveItem.workersRepresentationStatus).toBeDefined();
        expect(approveItem.createdAt).toBeDefined();
        expect(approveItem.updatedAt).toBeDefined();
        expect(approveItem.deletedAt).not.toBeDefined();
      });
      expect(exist.riskLevelMode).toEqual(RiskLevelMode.RiskLevel);
      expect(exist.constructionTypes).toBeInstanceOf(Array);
      exist.constructionTypes.forEach((constructionType) => {
        expect(constructionType._id).toBeDefined();
        expect(constructionType.majorCategory).toBeDefined();
        expect(constructionType.majorCategory._id).toBeDefined();
        expect(constructionType.majorCategory.text).toBeDefined();
        expect(constructionType.majorCategory.uuid).toBeDefined();
        expect(constructionType.createdAt).toBeInstanceOf(Date);
        expect(constructionType.updatedAt).toBeInstanceOf(Date);
        constructionType.majorCategory.subRiskCategories.forEach(
          (subRiskCategory) => {
            expect(subRiskCategory._id).toBeDefined();
            expect(subRiskCategory.text).toBeDefined();
            expect(subRiskCategory.uuid).toBeDefined();
            expect(subRiskCategory.riskFactorCategories).toBeDefined();
            expect(subRiskCategory.createdAt).toBeInstanceOf(Date);
            expect(subRiskCategory.updatedAt).toBeInstanceOf(Date);
            subRiskCategory.riskFactorCategories.forEach(
              (
                riskFactorCategory: FirstAssessmentRiskFactorCategoryItemDocument,
              ) => {
                expect(riskFactorCategory._id).toBeDefined();
                expect(riskFactorCategory.text).toBeDefined();
                expect(riskFactorCategory.uuid).toBeDefined();
                expect(riskFactorCategory.counterMeasureCategory).toBeDefined();
                expect(riskFactorCategory.createdAt).toBeInstanceOf(Date);
                expect(riskFactorCategory.updatedAt).toBeInstanceOf(Date);

                expect(riskFactorCategory.constructionStartDate).toBeInstanceOf(
                  Date,
                );
                expect(riskFactorCategory.constructionEndDate).toBeInstanceOf(
                  Date,
                );
              },
            );
          },
        );
      });
    });
  });
  describe('findDocuments spec', () => {
    const testDocumentsLength = 40;
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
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
      await Promise.all(
        Array.from({ length: testDocumentsLength }, () => {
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
                        uuid: secondElement.subCategories[0].riskFactors[0]
                          .uuid,
                        text: secondElement.subCategories[0].riskFactors[0]
                          .text,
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
            startedAt: new Date(`2024-04-01`),
            endedAt: new Date(`2024-05-01`),
          });
          return riskAssessmentDocument.save();
        }),
      );
    });
    it('should return all documents', async () => {
      const paramsDto = new GetAllDocumentDto();
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      const { documents } = await service.findDocuments(paramsDto);
      expect(documents).toBeInstanceOf(Array);
      expect(documents.length).toEqual(20);
    });
    it(`should return date in working day`, async () => {
      const paramsDto = new GetAllDocumentDto();
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      paramsDto.checkWorkingDate = new Date(`2024-04-20`);
      let result = await service.findDocuments(paramsDto);
      expect(result.documents).toBeInstanceOf(Array);
      expect(result.documents.length).toEqual(20);

      paramsDto.checkWorkingDate = new Date(`2025-04-04`);
      result = await service.findDocuments(paramsDto);
      expect(result.documents).toHaveLength(0);
    });
  });
  describe('findAggregatedDocuments spec', () => {
    const testDocumentsLength = 40;
    let testDocuments;
    let partnerCompanyMockUUIDList = [];
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    beforeEach(async () => {
      partnerCompanyMockUUIDList = [];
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
      const contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const testContractorDocument = await contractorDocument.save();
      testDocuments = await Promise.all(
        Array.from({ length: testDocumentsLength }, () => {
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
                        uuid: secondElement.subCategories[0].riskFactors[0]
                          .uuid,
                        text: secondElement.subCategories[0].riskFactors[0]
                          .text,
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
          const constructionTypes = [
            firstConstructionRiskLevelTypeItem,
            secondConstructionRiskLevelTypeItem,
          ];
          const contractorDocument = new contractorModel({
            uuid: contractor.uuid,
            name: contractor.name,
          });
          const mockPartnerCompanyUUID = generateUUID();
          partnerCompanyMockUUIDList.push(mockPartnerCompanyUUID);
          const partnerCompanyMock = {
            uuid: mockPartnerCompanyUUID,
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
            authorName: '테스트 유저',
            contractor: contractorDocument,
            partnerCompany: partnerCompanyDocument,
            tongPlace: tongPlaceDocument,
            kind: FirstRiskAssessmentDocument.getCollectionName(),
            approvalLine: approvalLine,
            riskLevelMode: RiskLevelMode.RiskLevel,
            constructionTypes,
            isSingleTongPlaceDocument: false,
            startedAt: add(new Date(), { days: 1 }),
            endedAt: add(new Date(), { days: 2 }),
          });
          return riskAssessmentDocument.save();
        }),
      );
      const operatingData = await Promise.all(
        partnerCompanyMockUUIDList.map((mockPartnerCompanyUUID) => {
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
                        uuid: secondElement.subCategories[0].riskFactors[0]
                          .uuid,
                        text: secondElement.subCategories[0].riskFactors[0]
                          .text,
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
          const constructionTypes = [
            firstConstructionRiskLevelTypeItem,
            secondConstructionRiskLevelTypeItem,
          ];
          const contractorDocument = new contractorModel({
            uuid: contractor.uuid,
            name: contractor.name,
          });
          const partnerCompanyMock = {
            uuid: mockPartnerCompanyUUID,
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
            startedAt: sub(new Date(), { days: 1 }),
            endedAt: add(new Date(), { days: 1 }),
          });
          return riskAssessmentDocument.save();
        }),
      );
      await Promise.all(
        partnerCompanyMockUUIDList.map((mockPartnerCompanyUUID) => {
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
                        uuid: secondElement.subCategories[0].riskFactors[0]
                          .uuid,
                        text: secondElement.subCategories[0].riskFactors[0]
                          .text,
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
          const constructionTypes = [
            firstConstructionRiskLevelTypeItem,
            secondConstructionRiskLevelTypeItem,
          ];
          const contractorDocument = new contractorModel({
            uuid: contractor.uuid,
            name: contractor.name,
          });
          const partnerCompanyMock = {
            uuid: mockPartnerCompanyUUID,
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
            startedAt: sub(new Date(), { days: 3 }),
            endedAt: sub(new Date(), { days: 2 }),
          });
          return riskAssessmentDocument.save();
        }),
      );
      await Promise.all(
        partnerCompanyMockUUIDList.map((mockPartnerCompanyUUID) => {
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
                        uuid: secondElement.subCategories[0].riskFactors[0]
                          .uuid,
                        text: secondElement.subCategories[0].riskFactors[0]
                          .text,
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
          const constructionTypes = [
            firstConstructionRiskLevelTypeItem,
            secondConstructionRiskLevelTypeItem,
          ];
          const contractorDocument = new contractorModel({
            uuid: contractor.uuid,
            name: contractor.name,
          });
          const partnerCompanyMock = {
            uuid: mockPartnerCompanyUUID,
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
            startedAt: sub(new Date(), { days: 3 }),
            endedAt: sub(new Date(), { days: 2 }),
          });
          return riskAssessmentDocument.save();
        }),
      );
    });
    it('should return approve state updated(toggle) approvalItem', async () => {
      /**
       * startedAt add 1 day
       * startedAt sub 1 day and endedAt add 1 day
       */
      const paramsDto = new GetAllDocumentDto();
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      paramsDto.contractorUUID = contractor.uuid;
      paramsDto.joinedPartnerCompanyUUIDList = partnerCompanyMockUUIDList;
      const result = await service.findAggregatedDocuments(paramsDto);
      expect(result).toBeDefined();
      expect(result.count).toBeDefined();
      expect(result.partnerCompanyCountList).toBeDefined();
      expect(result.partnerCompanyCountList.length).toEqual(
        partnerCompanyMockUUIDList.length,
      );
      expect(result.count._id).toEqual(paramsDto.contractorUUID);
      expect(result.count.name).toEqual(contractor.name);
      expect(result.count.operatingCount).toEqual(0);
      expect(result.count.notApprovedCount).toEqual(0);
      expect(result.count.waitingCount).toEqual(0);
      expect(result.count.operatingEndCount).toEqual(0);
      result.partnerCompanyCountList.forEach((partnerCompanyCount) => {
        const isInclude = partnerCompanyMockUUIDList.includes(
          partnerCompanyCount._id,
        );
        expect(isInclude).toEqual(true);
        expect(partnerCompanyCount.operatingCount).toEqual(1);
        expect(result.count.notApprovedCount).toEqual(0);
        expect(partnerCompanyCount.waitingCount).toEqual(1);
        expect(partnerCompanyCount.operatingEndCount).toEqual(2);
      });
    });
  });
  describe('toggleApproveState spec', () => {
    const testDocumentsLength = 40;
    let testDocuments;
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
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
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          ownerUUID: decoded2.user.uuid,
          name: '테스트 유저1',
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: false,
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
      testDocuments = await Promise.all(
        Array.from({ length: testDocumentsLength }, () => {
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
                        uuid: secondElement.subCategories[0].riskFactors[0]
                          .uuid,
                        text: secondElement.subCategories[0].riskFactors[0]
                          .text,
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
            authorName: '테스트유조',
            contractor: contractorDocument,
            partnerCompany: partnerCompanyDocument,
            tongPlace: tongPlaceDocument,
            kind: FirstRiskAssessmentDocument.getCollectionName(),
            approvalLine: approvalLine,
            riskLevelMode: RiskLevelMode.RiskLevel,
            constructionTypes,
            isSingleTongPlaceDocument: false,
          });
          return riskAssessmentDocument.save();
        }),
      );
    });
    it('should return approve state updated(toggle) approvalItem', async () => {
      const testDocument = testDocuments[0];
      const params = new UpdateContractorApprovalItemParamsDto();
      params.documentId = testDocument._id.toString();
      params.approvalItemId =
        testDocument.approvalLine.approvalItemList[0]._id.toString();
      params.contractorUUID = testDocument.contractor.uuid;
      const paramsDto = new UpdateContractorApprovalItemDto();
      paramsDto.documentId = params.documentId;
      paramsDto.approvalItemId = params.approvalItemId;
      paramsDto.contractorUUID = params.contractorUUID;
      paramsDto.profileUUID = decoded2.user.profile.uuid;
      const approvedDocument = await service.toggleApproveState(paramsDto);
      expect(approvedDocument._id.toString()).toEqual(paramsDto.approvalItemId);
      expect(approvedDocument.approvalState).not.toEqual(
        testDocument.approvalLine.approvalItemList[0].approvalState,
      );
      const notApprovedDocument = await service.toggleApproveState(paramsDto);
      expect(notApprovedDocument._id.toString()).toEqual(
        paramsDto.approvalItemId,
      );
      expect(notApprovedDocument.approvalState).not.toEqual(
        approvedDocument.approvalState,
      );
    });
    it('should change isApproved state document', async () => {
      const testDocument = testDocuments[0];
      await Promise.all(
        testDocument.approvalLine.approvalItemList.map((approvalItem: any) => {
          const params = new UpdateContractorApprovalItemParamsDto();
          params.documentId = testDocument._id.toString();
          params.approvalItemId = approvalItem._id.toString();
          params.contractorUUID = testDocument.contractor.uuid;
          const paramsDto = new UpdateContractorApprovalItemDto();
          paramsDto.documentId = params.documentId;
          paramsDto.approvalItemId = params.approvalItemId;
          paramsDto.contractorUUID = params.contractorUUID;
          paramsDto.profileUUID = decoded2.user.profile.uuid;
          return service.toggleApproveState(paramsDto);
        }),
      );
      const modifiedDocument = await riskAssessmentModel.findOne({
        _id: testDocument._id,
      });
      expect(modifiedDocument).not.toBeNull();
      expect(modifiedDocument.isApproved).toEqual(true);
    });
  });
  describe('calculateRiskLevelGrade spec', () => {
    it('should return RiskGrade(LOW)', () => {
      let result = service.calculateRiskLevelGrade(
        RiskPriority.SMALL,
        RiskFrequency.LOWEST,
      );
      expect(result).toEqual(RiskGrade.LOW);
      result = service.calculateRiskLevelGrade(
        RiskPriority.SMALL,
        RiskFrequency.LOW,
      );
      expect(result).toEqual(RiskGrade.LOW);
      result = service.calculateRiskLevelGrade(
        RiskPriority.SMALL,
        RiskFrequency.MIDDLE,
      );
      expect(result).toEqual(RiskGrade.LOW);
      result = service.calculateRiskLevelGrade(
        RiskPriority.SMALL,
        RiskFrequency.HIGH,
      );
      expect(result).toEqual(RiskGrade.LOW);
      result = service.calculateRiskLevelGrade(
        RiskPriority.SMALL,
        RiskFrequency.HIGHEST,
      );
      expect(result).toEqual(RiskGrade.LOW);
      result = service.calculateRiskLevelGrade(
        RiskPriority.MIDDLE,
        RiskFrequency.LOWEST,
      );
      expect(result).toEqual(RiskGrade.LOW);
      result = service.calculateRiskLevelGrade(
        RiskPriority.MIDDLE,
        RiskFrequency.LOW,
      );
      expect(result).toEqual(RiskGrade.LOW);
      result = service.calculateRiskLevelGrade(
        RiskPriority.MIDDLE,
        RiskFrequency.MIDDLE,
      );
      expect(result).toEqual(RiskGrade.LOW);
      result = service.calculateRiskLevelGrade(
        RiskPriority.LARGE,
        RiskFrequency.LOWEST,
      );
      expect(result).toEqual(RiskGrade.LOW);
      result = service.calculateRiskLevelGrade(
        RiskPriority.LARGE,
        RiskFrequency.LOW,
      );
      expect(result).toEqual(RiskGrade.LOW);
    });
    it('should return RiskGrade(MIDDLE)', () => {
      let result = service.calculateRiskLevelGrade(
        RiskPriority.MIDDLE,
        RiskFrequency.HIGH,
      );
      expect(result).toEqual(RiskGrade.MIDDLE);
      result = service.calculateRiskLevelGrade(
        RiskPriority.MIDDLE,
        RiskFrequency.HIGHEST,
      );
      expect(result).toEqual(RiskGrade.MIDDLE);
      result = service.calculateRiskLevelGrade(
        RiskPriority.LARGE,
        RiskFrequency.MIDDLE,
      );
      expect(result).toEqual(RiskGrade.MIDDLE);
      result = service.calculateRiskLevelGrade(
        RiskPriority.LARGE,
        RiskFrequency.HIGH,
      );
      expect(result).toEqual(RiskGrade.MIDDLE);
      result = service.calculateRiskLevelGrade(
        RiskPriority.MAXIMUM,
        RiskFrequency.LOW,
      );
      expect(result).toEqual(RiskGrade.MIDDLE);
      result = service.calculateRiskLevelGrade(
        RiskPriority.MAXIMUM,
        RiskFrequency.MIDDLE,
      );
      expect(result).toEqual(RiskGrade.MIDDLE);
    });
    it('should return RiskGrade(HIGH)', () => {
      let result = service.calculateRiskLevelGrade(
        RiskPriority.LARGE,
        RiskFrequency.HIGHEST,
      );
      expect(result).toEqual(RiskGrade.HIGH);
      result = service.calculateRiskLevelGrade(
        RiskPriority.MAXIMUM,
        RiskFrequency.HIGH,
      );
      expect(result).toEqual(RiskGrade.HIGH);
      result = service.calculateRiskLevelGrade(
        RiskPriority.MAXIMUM,
        RiskFrequency.HIGHEST,
      );
      expect(result).toEqual(RiskGrade.HIGH);
    });
  });
  describe('createOccasionalRiskAssessmentDocument spec', () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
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
      const createApprovalLineDto = new CreateApprovalLineDto();
      createApprovalLineDto.name = '테스트 결제라인';
      createApprovalLineDto.tongPlaceUUID = tongPlace.uuid;
      createApprovalLineDto.category = APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT;
      createApprovalLineDto.pinState = true;
      createApprovalLineDto.contractorUUID = contractor.uuid;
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
    it('should return created risk level document', async () => {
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
      const approvalLine = await approvalLineModel.create({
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
      const riskFactorCategoryDocument = new riskFactorCategoryItemModel({
        uuid: firstElement.subCategories[0].riskFactors[0].uuid,
        text: firstElement.subCategories[0].riskFactors[0].text,
        counterMeasureCategory: riskCounterMeasureCategoryItemDocument,
        constructionStartDate: new Date(),
        constructionEndDate: new Date(),
      });

      await riskFactorCategoryDocument.save();
      const riskFactorCategories = [riskFactorCategoryDocument];
      const subRiskCategoryDocument = new subRiskCategoryItemModel({
        uuid: firstElement.subCategories[0].uuid,
        text: firstElement.subCategories[0].text,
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
          isAcceptable: true,
          acceptAssignTeams: acceptAssignTeamsDocuments,
          takeActionDate: new Date(),
          takeActor: takeActorDocument,
          takeActionChecker: takeActionCheckerDocument,
          reviewItems: reviewItemDocuments,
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
      const constructionTypes = [
        firstConstructionRiskLevelTypeItem,
        secondConstructionRiskLevelTypeItem,
      ];
      const occasionalRiskAssessmentDocument =
        new occasionalRiskAssessmentDocumentModel({
          authorName: '테스트유저',
          approvalLine,
          riskLevelMode: RiskLevelMode.RiskLevel,
          constructionTypes,
          optionalInformation: optionalInformationParams,
        });
      await occasionalRiskAssessmentDocument.save();
      expect(occasionalRiskAssessmentDocument).not.toBeNull();
      expect(occasionalRiskAssessmentDocument._id).toBeDefined();
      expect(occasionalRiskAssessmentDocument.kind).toEqual(
        OccasionalRiskAssessmentDocument.getCollectionName(),
      );
      expect(occasionalRiskAssessmentDocument.riskLevelMode).toEqual(
        RiskLevelMode.RiskLevel,
      );
      expect(occasionalRiskAssessmentDocument.approvalLine).toBeDefined();
      expect(approvalLine.approvalItemList).toBeDefined();
      expect(approvalLine.approvalItemList).not.toBeNull();
      const inserted: ApprovalItemDocument =
        approvalLine.approvalItemList[0].toJSON({
          versionKey: false,
        });
      delete inserted.createdAt;
      delete inserted.updatedAt;
      expect(inserted).toEqual(
        approvalItemListParam[0].toJSON({ versionKey: false }),
      );
      expect(occasionalRiskAssessmentDocument.constructionTypes).toBeInstanceOf(
        Array,
      );
      occasionalRiskAssessmentDocument.constructionTypes.forEach((item) => {
        expect(item._id).toBeDefined();
        expect(item.majorCategory).toBeDefined();
        expect(item.createdAt).toBeInstanceOf(Date);
        expect(item.updatedAt).toBeInstanceOf(Date);
      });
      expect(occasionalRiskAssessmentDocument.createdAt).toBeInstanceOf(Date);
      expect(occasionalRiskAssessmentDocument.updatedAt).toBeInstanceOf(Date);
      expect(occasionalRiskAssessmentDocument.startedAt).toBeInstanceOf(Date);
      expect(occasionalRiskAssessmentDocument.endedAt).toBeInstanceOf(Date);
    });
    it('should return create risk level document from service', async () => {
      const now = new Date();
      const approvalLine =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          new FindApprovalLineDto({
            approvalLineUUID: testApprovalLineEntity.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      const firstElement = instanceToPlain(defaultMetaMajorCategories[0]);
      firstElement.subCategories = firstElement.subCategories.slice(0, 1);
      firstElement.subCategories[0].riskFactors =
        firstElement.subCategories[0].riskFactors.slice(0, 1);
      firstElement.subCategories[0].riskFactors[0].counterMeasures =
        firstElement.subCategories[0].riskFactors[0].counterMeasures.slice(
          0,
          1,
        );
      const createSubCategoryParamDto =
        new CreateOccasionalRiskLevelAssessmentSubCategoryItemDto();
      const createRiskFactorParamDto =
        new CreateOccasionalRiskLevelAssessmentRiskFactorCategoryItemDto();
      const createCounterMeasureDto =
        new CreateRiskAssessmentConstructionTypeItemPropertyDto();
      const createAcceptAssignTeamDto =
        new CreateOccasionalRiskAssessmentAssignTeamItemDto();
      const createTakeActorItemDto =
        new CreateOccasionalRiskAssessmentTakeActorItemDto();
      const createTakeActionCheckerItemDto =
        new CreateOccasionalRiskAssessmentTakeActorItemDto();
      const createReviewItemDto =
        new CreateOccasionalRiskAssessmentReviewItemDto();
      createReviewItemDto.uuid = decoded2.user.uuid;
      createReviewItemDto.contractorName = contractor.name;
      createReviewItemDto.affiliatedCompany = contractor.name;
      createReviewItemDto.name = decoded2.user.profile.name;
      createReviewItemDto.profileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createReviewItemDto.permissionProfileUUID = generateUUID();
      createReviewItemDto.jobTitle = '테스트 잡 타이틀';
      createReviewItemDto.text = '검토내용 검토해라';

      createTakeActorItemDto.uuid = decoded2.user.uuid;
      createTakeActorItemDto.contractorName = contractor.name;
      createTakeActorItemDto.affiliatedCompany = contractor.name;
      createTakeActorItemDto.name = decoded2.user.profile.name;
      createTakeActorItemDto.profileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createTakeActorItemDto.permissionProfileUUID = generateUUID();
      createTakeActorItemDto.jobTitle = '테스트 잡 타이틀';

      createTakeActionCheckerItemDto.uuid = decoded2.user.uuid;
      createTakeActionCheckerItemDto.contractorName = contractor.name;
      createTakeActionCheckerItemDto.affiliatedCompany = contractor.name;
      createTakeActionCheckerItemDto.name = decoded2.user.profile.name;
      createTakeActionCheckerItemDto.profileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createTakeActionCheckerItemDto.permissionProfileUUID = generateUUID();
      createTakeActionCheckerItemDto.jobTitle = '테스트 잡 타이틀';
      createAcceptAssignTeamDto.uuid = generateUUID();
      createAcceptAssignTeamDto.name = '테스트 팀';
      createCounterMeasureDto.uuid =
        firstElement.subCategories[0].riskFactors[0].counterMeasures[0].uuid;
      createCounterMeasureDto.text =
        firstElement.subCategories[0].riskFactors[0].counterMeasures[0].text;
      createRiskFactorParamDto.uuid =
        firstElement.subCategories[0].riskFactors[0].uuid;
      createRiskFactorParamDto.text =
        firstElement.subCategories[0].riskFactors[0].text;
      createRiskFactorParamDto.riskLevel = RiskLevel.HIGH;
      createRiskFactorParamDto.isAcceptable = true;
      createRiskFactorParamDto.riskCounterMeasureCategory =
        createCounterMeasureDto;
      createRiskFactorParamDto.acceptAssignTeams = [createAcceptAssignTeamDto];
      createSubCategoryParamDto.uuid = firstElement.subCategories[0].uuid;
      createSubCategoryParamDto.text = firstElement.subCategories[0].text;
      createSubCategoryParamDto.riskFactorCategories = [
        createRiskFactorParamDto,
      ];
      createSubCategoryParamDto.takeActionDate = now;
      createSubCategoryParamDto.takeActor = createTakeActorItemDto;
      createSubCategoryParamDto.takeActionChecker =
        createTakeActionCheckerItemDto;
      createSubCategoryParamDto.reviewItems = [createReviewItemDto];
      const createOccasionalRiskLevelConstructionTypeItemDto =
        new CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto();
      const createMajorCategoryParamDto =
        new CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto();
      createMajorCategoryParamDto.uuid = firstElement.uuid;
      createMajorCategoryParamDto.text = firstElement.text;
      createMajorCategoryParamDto.subCategories = [createSubCategoryParamDto];

      createOccasionalRiskLevelConstructionTypeItemDto.majorCategory =
        createMajorCategoryParamDto;
      const createOptionalInformationBodyDto =
        new CreateOptionalInformationBodyDto();
      const createCircuitAcceptablePointDtoList = Array.from(
        { length: CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH },
        (k, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      const createAChaAccidentDtoList = Array.from(
        { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
        (k, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      createOptionalInformationBodyDto.circuitAcceptablePoints =
        createCircuitAcceptablePointDtoList;
      createOptionalInformationBodyDto.aChaAccidents =
        createAChaAccidentDtoList;
      const paramsDto =
        new CreateContractorOccasionalRiskLevelAssessmentDocumentDto();
      paramsDto.authorName = decoded2.user.profile.name;
      paramsDto.contractor = contractor;
      paramsDto.tongPlace = tongPlace;
      paramsDto.approvalLine = approvalLine;
      paramsDto.startedAt = now;
      paramsDto.endedAt = add(now, { days: 1 });
      paramsDto.constructionTypes = [
        createOccasionalRiskLevelConstructionTypeItemDto,
      ];
      paramsDto.isUseOptionalInformationInput = true;
      paramsDto.optionalInformation = createOptionalInformationBodyDto;
      const occasionalRiskAssessmentDocument =
        await service.createOccasionalRiskAssessmentDocument(paramsDto);
      expect(occasionalRiskAssessmentDocument).toBeDefined();
      expect(occasionalRiskAssessmentDocument).not.toBeNull();
      expect(occasionalRiskAssessmentDocument._id).toBeDefined();
      expect(occasionalRiskAssessmentDocument.kind).toEqual(
        OccasionalRiskAssessmentDocument.getCollectionName(),
      );
      expect(occasionalRiskAssessmentDocument.riskLevelMode).toEqual(
        RiskLevelMode.RiskLevel,
      );
      expect(occasionalRiskAssessmentDocument.approvalLine).toBeDefined();
      expect(approvalLine.approvalItemList).toBeDefined();
      expect(approvalLine.approvalItemList).not.toBeNull();
      expect(occasionalRiskAssessmentDocument.constructionTypes).toBeInstanceOf(
        Array,
      );
      occasionalRiskAssessmentDocument.constructionTypes.forEach((item) => {
        expect(item._id).toBeDefined();
        expect(item.majorCategory).toBeDefined();
        expect(item.majorCategory.uuid).toEqual(
          createMajorCategoryParamDto.uuid,
        );
        expect(item.majorCategory.text).toEqual(
          createMajorCategoryParamDto.text,
        );
        expect(item.createdAt).toBeInstanceOf(Date);
        expect(item.updatedAt).toBeInstanceOf(Date);
        item.majorCategory.subRiskCategories.forEach(
          (subCategory: OccasionalSubRiskCategoryItemDocument) => {
            expect(subCategory._id).toBeDefined();
            expect(subCategory.uuid).toEqual(createSubCategoryParamDto.uuid);
            expect(subCategory.text).toEqual(createSubCategoryParamDto.text);
            expect(subCategory.takeActionDate).toBeInstanceOf(Date);
            expect(subCategory.takeActionDate).toEqual(now);
            expect(subCategory.takeActor).toBeDefined();
            expect(subCategory.takeActor._id).toBeDefined();
            expect(subCategory.takeActor.uuid).toEqual(
              createTakeActorItemDto.uuid,
            );
            expect(subCategory.takeActor.name).toEqual(
              createTakeActorItemDto.name,
            );
            expect(subCategory.takeActor.contractorName).toEqual(
              createTakeActorItemDto.contractorName,
            );
            expect(subCategory.takeActor.affiliatedCompany).toEqual(
              createTakeActorItemDto.affiliatedCompany,
            );
            expect(subCategory.takeActor.jobTitle).toEqual(
              createTakeActorItemDto.jobTitle,
            );
            expect(subCategory.takeActor.permissionProfileUUID).toEqual(
              createTakeActorItemDto.permissionProfileUUID,
            );
            expect(subCategory.takeActor.profileType).toEqual(
              createTakeActorItemDto.profileType,
            );
            expect(subCategory.takeActionChecker).toBeDefined();
            expect(subCategory.takeActionChecker._id).toBeDefined();
            expect(subCategory.takeActionChecker.uuid).toEqual(
              createTakeActionCheckerItemDto.uuid,
            );
            expect(subCategory.takeActionChecker.name).toEqual(
              createTakeActionCheckerItemDto.name,
            );
            expect(subCategory.takeActionChecker.contractorName).toEqual(
              createTakeActionCheckerItemDto.contractorName,
            );
            expect(subCategory.takeActionChecker.affiliatedCompany).toEqual(
              createTakeActionCheckerItemDto.affiliatedCompany,
            );
            expect(subCategory.takeActionChecker.jobTitle).toEqual(
              createTakeActionCheckerItemDto.jobTitle,
            );
            expect(subCategory.takeActionChecker.permissionProfileUUID).toEqual(
              createTakeActionCheckerItemDto.permissionProfileUUID,
            );
            expect(subCategory.takeActionChecker.profileType).toEqual(
              createTakeActionCheckerItemDto.profileType,
            );
            expect(subCategory.reviewItems).toBeDefined();
            expect(subCategory.reviewItems).toBeInstanceOf(Array);
            expect(subCategory.reviewItems.length).toEqual(1);
            expect(subCategory.reviewItems[0]._id).toBeDefined();
            expect(subCategory.reviewItems[0].uuid).toEqual(
              createReviewItemDto.uuid,
            );
            expect(subCategory.reviewItems[0].text).toEqual(
              createReviewItemDto.text,
            );
            expect(subCategory.reviewItems[0].name).toEqual(
              createReviewItemDto.name,
            );
            expect(subCategory.reviewItems[0].contractorName).toEqual(
              createReviewItemDto.contractorName,
            );
            expect(subCategory.reviewItems[0].affiliatedCompany).toEqual(
              createReviewItemDto.affiliatedCompany,
            );
            expect(subCategory.reviewItems[0].jobTitle).toEqual(
              createReviewItemDto.jobTitle,
            );
            expect(subCategory.reviewItems[0].permissionProfileUUID).toEqual(
              createReviewItemDto.permissionProfileUUID,
            );
            expect(subCategory.reviewItems[0].profileType).toEqual(
              createReviewItemDto.profileType,
            );
            expect(subCategory.createdAt).toBeInstanceOf(Date);
            expect(subCategory.updatedAt).toBeInstanceOf(Date);
          },
        );
      });
      expect(occasionalRiskAssessmentDocument.createdAt).toBeInstanceOf(Date);
      expect(occasionalRiskAssessmentDocument.updatedAt).toBeInstanceOf(Date);
      expect(occasionalRiskAssessmentDocument.startedAt).toBeInstanceOf(Date);
      expect(occasionalRiskAssessmentDocument.endedAt).toBeInstanceOf(Date);
      expect(
        occasionalRiskAssessmentDocument.optionalInformation,
      ).toBeDefined();
      expect(
        occasionalRiskAssessmentDocument.optionalInformation,
      ).not.toBeNull();
      expect(
        occasionalRiskAssessmentDocument.optionalInformation.aChaAccidents,
      ).toBeInstanceOf(Array);
      expect(
        occasionalRiskAssessmentDocument.optionalInformation
          .circuitAcceptablePoints,
      ).toBeInstanceOf(Array);
      occasionalRiskAssessmentDocument.optionalInformation.aChaAccidents.forEach(
        (aChaAccident, index) => {
          expect(aChaAccident._id).toBeDefined();
          expect(aChaAccident.authorUUID).toEqual(
            createOptionalInformationBodyDto.aChaAccidents[index].authorUUID,
          );
          expect(aChaAccident.text).toEqual(
            createOptionalInformationBodyDto.aChaAccidents[index].text,
          );
          expect(aChaAccident.createdAt).toBeInstanceOf(Date);
          expect(aChaAccident.updatedAt).toBeInstanceOf(Date);
        },
      );
      occasionalRiskAssessmentDocument.optionalInformation.circuitAcceptablePoints.forEach(
        (circuitAcceptablePoint, index) => {
          expect(circuitAcceptablePoint._id).toBeDefined();
          expect(circuitAcceptablePoint.authorUUID).toEqual(
            createOptionalInformationBodyDto.circuitAcceptablePoints[index]
              .authorUUID,
          );
          expect(circuitAcceptablePoint.text).toEqual(
            createOptionalInformationBodyDto.circuitAcceptablePoints[index]
              .text,
          );
          expect(circuitAcceptablePoint.createdAt).toBeInstanceOf(Date);
          expect(circuitAcceptablePoint.updatedAt).toBeInstanceOf(Date);
        },
      );
    });
    it('should throw BadRequest Exception from service', async () => {
      const now = new Date();
      const approvalLine =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          new FindApprovalLineDto({
            approvalLineUUID: testApprovalLineEntity.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      const firstElement = instanceToPlain(defaultMetaMajorCategories[0]);
      firstElement.subCategories = firstElement.subCategories.slice(0, 1);
      firstElement.subCategories[0].riskFactors =
        firstElement.subCategories[0].riskFactors.slice(0, 1);
      firstElement.subCategories[0].riskFactors[0].counterMeasures =
        firstElement.subCategories[0].riskFactors[0].counterMeasures.slice(
          0,
          1,
        );
      const createSubCategoryParamDto =
        new CreateOccasionalRiskLevelAssessmentSubCategoryItemDto();
      const createRiskFactorParamDto =
        new CreateOccasionalRiskLevelAssessmentRiskFactorCategoryItemDto();
      const createCounterMeasureDto =
        new CreateRiskAssessmentConstructionTypeItemPropertyDto();
      const createAcceptAssignTeamDto =
        new CreateOccasionalRiskAssessmentAssignTeamItemDto();
      const createTakeActorItemDto =
        new CreateOccasionalRiskAssessmentTakeActorItemDto();
      const createTakeActionCheckerItemDto =
        new CreateOccasionalRiskAssessmentTakeActorItemDto();
      const createReviewItemDto =
        new CreateOccasionalRiskAssessmentReviewItemDto();
      createReviewItemDto.uuid = decoded2.user.uuid;
      createReviewItemDto.contractorName = contractor.name;
      createReviewItemDto.affiliatedCompany = contractor.name;
      createReviewItemDto.name = decoded2.user.profile.name;
      createReviewItemDto.profileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createReviewItemDto.permissionProfileUUID = generateUUID();
      createReviewItemDto.jobTitle = '테스트 잡 타이틀';
      createReviewItemDto.text = '검토내용 검토해라';

      createTakeActorItemDto.uuid = decoded2.user.uuid;
      createTakeActorItemDto.contractorName = contractor.name;
      createTakeActorItemDto.affiliatedCompany = contractor.name;
      createTakeActorItemDto.name = decoded2.user.profile.name;
      createTakeActorItemDto.profileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createTakeActorItemDto.permissionProfileUUID = generateUUID();
      createTakeActorItemDto.jobTitle = '테스트 잡 타이틀';

      createTakeActionCheckerItemDto.uuid = decoded2.user.uuid;
      createTakeActionCheckerItemDto.contractorName = contractor.name;
      createTakeActionCheckerItemDto.affiliatedCompany = contractor.name;
      createTakeActionCheckerItemDto.name = decoded2.user.profile.name;
      createTakeActionCheckerItemDto.profileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createTakeActionCheckerItemDto.permissionProfileUUID = generateUUID();
      createTakeActionCheckerItemDto.jobTitle = '테스트 잡 타이틀';
      createAcceptAssignTeamDto.uuid = generateUUID();
      createAcceptAssignTeamDto.name = '테스트 팀';
      createCounterMeasureDto.uuid =
        firstElement.subCategories[0].riskFactors[0].counterMeasures[0].uuid;
      createCounterMeasureDto.text =
        firstElement.subCategories[0].riskFactors[0].counterMeasures[0].text;
      createRiskFactorParamDto.uuid =
        firstElement.subCategories[0].riskFactors[0].uuid;
      createRiskFactorParamDto.text =
        firstElement.subCategories[0].riskFactors[0].text;
      createRiskFactorParamDto.riskLevel = RiskLevel.HIGH;
      createRiskFactorParamDto.isAcceptable = true;
      createRiskFactorParamDto.riskCounterMeasureCategory =
        createCounterMeasureDto;
      createRiskFactorParamDto.acceptAssignTeams = [createAcceptAssignTeamDto];
      createSubCategoryParamDto.uuid = firstElement.subCategories[0].uuid;
      createSubCategoryParamDto.text = firstElement.subCategories[0].text;
      createSubCategoryParamDto.riskFactorCategories = [
        createRiskFactorParamDto,
      ];
      createSubCategoryParamDto.takeActionDate = now;
      createSubCategoryParamDto.takeActor = createTakeActorItemDto;
      createSubCategoryParamDto.takeActionChecker =
        createTakeActionCheckerItemDto;
      createSubCategoryParamDto.reviewItems = [createReviewItemDto];
      const createOccasionalRiskLevelConstructionTypeItemDto =
        new CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto();
      const createMajorCategoryParamDto =
        new CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto();
      createMajorCategoryParamDto.uuid = firstElement.uuid;
      createMajorCategoryParamDto.text = firstElement.text;
      createMajorCategoryParamDto.subCategories = [createSubCategoryParamDto];

      createOccasionalRiskLevelConstructionTypeItemDto.majorCategory =
        createMajorCategoryParamDto;
      const createOptionalInformationBodyDto =
        new CreateOptionalInformationBodyDto();
      const createCircuitAcceptablePointDtoList = Array.from(
        { length: CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH },
        (k, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      const createAChaAccidentDtoList = Array.from(
        { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
        (k, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      createOptionalInformationBodyDto.circuitAcceptablePoints =
        createCircuitAcceptablePointDtoList;
      createOptionalInformationBodyDto.aChaAccidents =
        createAChaAccidentDtoList;
      const paramsDto =
        new CreateContractorOccasionalRiskLevelAssessmentDocumentDto();
      paramsDto.authorName = decoded2.user.profile.name;
      paramsDto.contractor = contractor;
      paramsDto.tongPlace = tongPlace;
      paramsDto.approvalLine = approvalLine;
      paramsDto.startedAt = now;
      paramsDto.endedAt = add(now, { days: 1 });
      paramsDto.constructionTypes = [
        createOccasionalRiskLevelConstructionTypeItemDto,
      ];
      paramsDto.isUseOptionalInformationInput = true;
      let isError = null;
      try {
        await service.createOccasionalRiskAssessmentDocument(paramsDto);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      isError = null;
      paramsDto.optionalInformation = {};
      try {
        await service.createOccasionalRiskAssessmentDocument(paramsDto);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
    });
    it('should return create risk frequency document from service', async () => {
      const now = new Date();
      const approvalLine =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          new FindApprovalLineDto({
            approvalLineUUID: testApprovalLineEntity.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      const firstElement = instanceToPlain(defaultMetaMajorCategories[0]);
      firstElement.subCategories = firstElement.subCategories.slice(0, 1);
      firstElement.subCategories[0].riskFactors =
        firstElement.subCategories[0].riskFactors.slice(0, 1);
      firstElement.subCategories[0].riskFactors[0].counterMeasures =
        firstElement.subCategories[0].riskFactors[0].counterMeasures.slice(
          0,
          1,
        );
      const createRiskLevelDto = new CreateRiskFrequencyDataDto();
      const createPostImprovementRatingDto = new CreateRiskFrequencyDataDto();
      const createSubCategoryParamDto =
        new CreateOccasionalRiskFrequencyAssessmentSubCategoryItemDto();
      const createRiskFactorParamDto =
        new CreateOccasionalRiskFrequencyAssessmentRiskFactorCategoryItemDto();
      const createCounterMeasureDto =
        new CreateRiskAssessmentConstructionTypeItemPropertyDto();
      const createAcceptAssignTeamDto =
        new CreateOccasionalRiskAssessmentAssignTeamItemDto();
      const createTakeActorItemDto =
        new CreateOccasionalRiskAssessmentTakeActorItemDto();
      const createTakeActionCheckerItemDto =
        new CreateOccasionalRiskAssessmentTakeActorItemDto();
      const createReviewItemDto =
        new CreateOccasionalRiskAssessmentReviewItemDto();
      createRiskLevelDto.riskPriority = RiskPriority.MIDDLE;
      createRiskLevelDto.riskFrequency = RiskFrequency.MIDDLE;
      createPostImprovementRatingDto.riskPriority = RiskPriority.MIDDLE;
      createPostImprovementRatingDto.riskFrequency = RiskFrequency.MIDDLE;

      createReviewItemDto.uuid = decoded2.user.uuid;
      createReviewItemDto.contractorName = contractor.name;
      createReviewItemDto.affiliatedCompany = contractor.name;
      createReviewItemDto.name = decoded2.user.profile.name;
      createReviewItemDto.profileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createReviewItemDto.permissionProfileUUID = generateUUID();
      createReviewItemDto.jobTitle = '테스트 잡 타이틀';
      createReviewItemDto.text = '검토내용 검토해라';

      createTakeActorItemDto.uuid = decoded2.user.uuid;
      createTakeActorItemDto.contractorName = contractor.name;
      createTakeActorItemDto.affiliatedCompany = contractor.name;
      createTakeActorItemDto.name = decoded2.user.profile.name;
      createTakeActorItemDto.profileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createTakeActorItemDto.permissionProfileUUID = generateUUID();
      createTakeActorItemDto.jobTitle = '테스트 잡 타이틀';

      createTakeActionCheckerItemDto.uuid = decoded2.user.uuid;
      createTakeActionCheckerItemDto.contractorName = contractor.name;
      createTakeActionCheckerItemDto.affiliatedCompany = contractor.name;
      createTakeActionCheckerItemDto.name = decoded2.user.profile.name;
      createTakeActionCheckerItemDto.profileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createTakeActionCheckerItemDto.permissionProfileUUID = generateUUID();
      createTakeActionCheckerItemDto.jobTitle = '테스트 잡 타이틀';
      createAcceptAssignTeamDto.uuid = generateUUID();
      createAcceptAssignTeamDto.name = '테스트 팀';
      createCounterMeasureDto.uuid =
        firstElement.subCategories[0].riskFactors[0].counterMeasures[0].uuid;
      createCounterMeasureDto.text =
        firstElement.subCategories[0].riskFactors[0].counterMeasures[0].text;
      createRiskFactorParamDto.uuid =
        firstElement.subCategories[0].riskFactors[0].uuid;
      createRiskFactorParamDto.text =
        firstElement.subCategories[0].riskFactors[0].text;
      createRiskFactorParamDto.riskLevel = createRiskLevelDto;
      createRiskFactorParamDto.postImprovementRating =
        createPostImprovementRatingDto;
      createRiskFactorParamDto.isAcceptable = true;
      createRiskFactorParamDto.riskCounterMeasureCategory =
        createCounterMeasureDto;
      createRiskFactorParamDto.acceptAssignTeams = [createAcceptAssignTeamDto];
      createSubCategoryParamDto.uuid = firstElement.subCategories[0].uuid;
      createSubCategoryParamDto.text = firstElement.subCategories[0].text;
      createSubCategoryParamDto.riskFactorCategories = [
        createRiskFactorParamDto,
      ];
      createSubCategoryParamDto.takeActionDate = now;
      createSubCategoryParamDto.takeActor = createTakeActorItemDto;
      createSubCategoryParamDto.takeActionChecker =
        createTakeActionCheckerItemDto;
      createSubCategoryParamDto.reviewItems = [createReviewItemDto];
      const createOccasionalRiskLevelConstructionTypeItemDto =
        new CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto();
      const createMajorCategoryParamDto =
        new CreateOccasionalRiskFrequencyAssessmentMajorCategoryItemDto();
      createMajorCategoryParamDto.uuid = firstElement.uuid;
      createMajorCategoryParamDto.text = firstElement.text;
      createMajorCategoryParamDto.subCategories = [createSubCategoryParamDto];

      createOccasionalRiskLevelConstructionTypeItemDto.majorCategory =
        createMajorCategoryParamDto;
      const createOptionalInformationBodyDto =
        new CreateOptionalInformationBodyDto();
      const createCircuitAcceptablePointDtoList = Array.from(
        { length: CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH },
        (k, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      const createAChaAccidentDtoList = Array.from(
        { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
        (k, v) => {
          const createAcceptablePointDto =
            new CreateCircuitAcceptablePointItemDto();
          createAcceptablePointDto.authorUUID = decoded2.user.uuid;
          createAcceptablePointDto.text = `${v} 순회점검 사항`;
          return createAcceptablePointDto;
        },
      );
      createOptionalInformationBodyDto.circuitAcceptablePoints =
        createCircuitAcceptablePointDtoList;
      createOptionalInformationBodyDto.aChaAccidents =
        createAChaAccidentDtoList;
      const paramsDto =
        new CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto();
      paramsDto.authorName = decoded2.user.profile.name;
      paramsDto.contractor = contractor;
      paramsDto.tongPlace = tongPlace;
      paramsDto.approvalLine = approvalLine;
      paramsDto.startedAt = now;
      paramsDto.endedAt = add(now, { days: 1 });
      paramsDto.constructionTypes = [
        createOccasionalRiskLevelConstructionTypeItemDto,
      ];
      paramsDto.isUseOptionalInformationInput = true;
      paramsDto.optionalInformation = createOptionalInformationBodyDto;
      const occasionalRiskAssessmentDocument =
        await service.createOccasionalRiskAssessmentDocument(paramsDto);
      expect(occasionalRiskAssessmentDocument).toBeDefined();
      expect(occasionalRiskAssessmentDocument).not.toBeNull();
      expect(occasionalRiskAssessmentDocument._id).toBeDefined();
      expect(occasionalRiskAssessmentDocument.kind).toEqual(
        OccasionalRiskAssessmentDocument.getCollectionName(),
      );
      expect(occasionalRiskAssessmentDocument.riskLevelMode).toEqual(
        RiskLevelMode.Frequency,
      );
      expect(occasionalRiskAssessmentDocument.approvalLine).toBeDefined();
      expect(approvalLine.approvalItemList).toBeDefined();
      expect(approvalLine.approvalItemList).not.toBeNull();
      expect(occasionalRiskAssessmentDocument.constructionTypes).toBeInstanceOf(
        Array,
      );
      occasionalRiskAssessmentDocument.constructionTypes.forEach((item) => {
        expect(item._id).toBeDefined();
        expect(item.majorCategory).toBeDefined();
        expect(item.majorCategory.uuid).toEqual(
          createMajorCategoryParamDto.uuid,
        );
        expect(item.majorCategory.text).toEqual(
          createMajorCategoryParamDto.text,
        );
        expect(item.createdAt).toBeInstanceOf(Date);
        expect(item.updatedAt).toBeInstanceOf(Date);
        item.majorCategory.subRiskCategories.forEach(
          (subCategory: OccasionalSubRiskCategoryItemDocument) => {
            expect(subCategory._id).toBeDefined();
            expect(subCategory.uuid).toEqual(createSubCategoryParamDto.uuid);
            expect(subCategory.text).toEqual(createSubCategoryParamDto.text);
            expect(subCategory.takeActionDate).toBeInstanceOf(Date);
            expect(subCategory.takeActionDate).toEqual(now);
            expect(subCategory.takeActor).toBeDefined();
            expect(subCategory.takeActor._id).toBeDefined();
            expect(subCategory.takeActor.uuid).toEqual(
              createTakeActorItemDto.uuid,
            );
            expect(subCategory.takeActor.name).toEqual(
              createTakeActorItemDto.name,
            );
            expect(subCategory.takeActor.contractorName).toEqual(
              createTakeActorItemDto.contractorName,
            );
            expect(subCategory.takeActor.affiliatedCompany).toEqual(
              createTakeActorItemDto.affiliatedCompany,
            );
            expect(subCategory.takeActor.jobTitle).toEqual(
              createTakeActorItemDto.jobTitle,
            );
            expect(subCategory.takeActor.permissionProfileUUID).toEqual(
              createTakeActorItemDto.permissionProfileUUID,
            );
            expect(subCategory.takeActor.profileType).toEqual(
              createTakeActorItemDto.profileType,
            );
            expect(subCategory.takeActionChecker).toBeDefined();
            expect(subCategory.takeActionChecker._id).toBeDefined();
            expect(subCategory.takeActionChecker.uuid).toEqual(
              createTakeActionCheckerItemDto.uuid,
            );
            expect(subCategory.takeActionChecker.name).toEqual(
              createTakeActionCheckerItemDto.name,
            );
            expect(subCategory.takeActionChecker.contractorName).toEqual(
              createTakeActionCheckerItemDto.contractorName,
            );
            expect(subCategory.takeActionChecker.affiliatedCompany).toEqual(
              createTakeActionCheckerItemDto.affiliatedCompany,
            );
            expect(subCategory.takeActionChecker.jobTitle).toEqual(
              createTakeActionCheckerItemDto.jobTitle,
            );
            expect(subCategory.takeActionChecker.permissionProfileUUID).toEqual(
              createTakeActionCheckerItemDto.permissionProfileUUID,
            );
            expect(subCategory.takeActionChecker.profileType).toEqual(
              createTakeActionCheckerItemDto.profileType,
            );
            expect(subCategory.reviewItems).toBeDefined();
            expect(subCategory.reviewItems).toBeInstanceOf(Array);
            expect(subCategory.reviewItems.length).toEqual(1);
            expect(subCategory.reviewItems[0]._id).toBeDefined();
            expect(subCategory.reviewItems[0].uuid).toEqual(
              createReviewItemDto.uuid,
            );
            expect(subCategory.reviewItems[0].text).toEqual(
              createReviewItemDto.text,
            );
            expect(subCategory.reviewItems[0].name).toEqual(
              createReviewItemDto.name,
            );
            expect(subCategory.reviewItems[0].contractorName).toEqual(
              createReviewItemDto.contractorName,
            );
            expect(subCategory.reviewItems[0].affiliatedCompany).toEqual(
              createReviewItemDto.affiliatedCompany,
            );
            expect(subCategory.reviewItems[0].jobTitle).toEqual(
              createReviewItemDto.jobTitle,
            );
            expect(subCategory.reviewItems[0].permissionProfileUUID).toEqual(
              createReviewItemDto.permissionProfileUUID,
            );
            expect(subCategory.reviewItems[0].profileType).toEqual(
              createReviewItemDto.profileType,
            );
            expect(subCategory.createdAt).toBeInstanceOf(Date);
            expect(subCategory.updatedAt).toBeInstanceOf(Date);
            expect(subCategory.riskFactorCategories).toBeInstanceOf(Array);
            subCategory.riskFactorCategories.forEach(
              (
                riskFactor: OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument,
              ) => {
                expect(riskFactor._id).toBeDefined();
                expect(riskFactor.riskLevel).toBeDefined();
                expect(riskFactor.riskLevel.riskPriority).toEqual(
                  createRiskLevelDto.riskPriority,
                );
                expect(riskFactor.riskLevel.riskFrequency).toEqual(
                  createRiskLevelDto.riskFrequency,
                );
                expect(riskFactor.riskLevelGrade).toEqual(
                  service.calculateRiskLevelGrade(
                    createRiskLevelDto.riskPriority,
                    createRiskLevelDto.riskFrequency,
                  ),
                );
                expect(riskFactor.postImprovementRating.riskPriority).toEqual(
                  createPostImprovementRatingDto.riskPriority,
                );
                expect(riskFactor.postImprovementRating.riskFrequency).toEqual(
                  createPostImprovementRatingDto.riskFrequency,
                );
                expect(riskFactor.postImprovementRatingGrade).toEqual(
                  service.calculateRiskLevelGrade(
                    createPostImprovementRatingDto.riskPriority,
                    createPostImprovementRatingDto.riskFrequency,
                  ),
                );
              },
            );
          },
        );
      });
      expect(occasionalRiskAssessmentDocument.createdAt).toBeInstanceOf(Date);
      expect(occasionalRiskAssessmentDocument.updatedAt).toBeInstanceOf(Date);
      expect(occasionalRiskAssessmentDocument.startedAt).toBeInstanceOf(Date);
      expect(occasionalRiskAssessmentDocument.endedAt).toBeInstanceOf(Date);
      expect(
        occasionalRiskAssessmentDocument.optionalInformation,
      ).toBeDefined();
      expect(
        occasionalRiskAssessmentDocument.optionalInformation,
      ).not.toBeNull();
      expect(
        occasionalRiskAssessmentDocument.optionalInformation.aChaAccidents,
      ).toBeInstanceOf(Array);
      expect(
        occasionalRiskAssessmentDocument.optionalInformation
          .circuitAcceptablePoints,
      ).toBeInstanceOf(Array);
      occasionalRiskAssessmentDocument.optionalInformation.aChaAccidents.forEach(
        (aChaAccident, index) => {
          expect(aChaAccident._id).toBeDefined();
          expect(aChaAccident.authorUUID).toEqual(
            createOptionalInformationBodyDto.aChaAccidents[index].authorUUID,
          );
          expect(aChaAccident.text).toEqual(
            createOptionalInformationBodyDto.aChaAccidents[index].text,
          );
          expect(aChaAccident.createdAt).toBeInstanceOf(Date);
          expect(aChaAccident.updatedAt).toBeInstanceOf(Date);
        },
      );
      occasionalRiskAssessmentDocument.optionalInformation.circuitAcceptablePoints.forEach(
        (circuitAcceptablePoint, index) => {
          expect(circuitAcceptablePoint._id).toBeDefined();
          expect(circuitAcceptablePoint.authorUUID).toEqual(
            createOptionalInformationBodyDto.circuitAcceptablePoints[index]
              .authorUUID,
          );
          expect(circuitAcceptablePoint.text).toEqual(
            createOptionalInformationBodyDto.circuitAcceptablePoints[index]
              .text,
          );
          expect(circuitAcceptablePoint.createdAt).toBeInstanceOf(Date);
          expect(circuitAcceptablePoint.updatedAt).toBeInstanceOf(Date);
        },
      );
    });
  });
  describe(
    'addReviewItem & addCircuitAcceptablePoint' +
      ' & addAChaAccident & addAdditionalRiskFactor' +
      ' & deleteAdditionalRiskFactor & modifyAdditionalRiskFactor' +
      ' & deleteAChaAccident & addTakeActionResultItem' +
      ' & deleteTakeActionResultItem & modifyTakeActionResult' +
      ' & softRemoveRiskAssessmentDocument spec',
    () => {
      let defaultMetaMajorCategories: RiskMetaMajorCategory[];
      let provider;
      let user;
      let tongPlace;
      let tongPlace2;
      let contractor;
      let decoded2;
      let testApprovalLineEntity;
      let testDocument;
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
                  return Object.keys(
                    categoryMap[riskMetaMajorCategory.text],
                  ).map((subCategoryText: string) =>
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
            const counterMeasureCreateList: RiskMetaCounterMeasureCategory[] =
              [];
            riskMetaRiskFactorCategories.forEach((factor) => {
              riskMetaSubCategories.forEach((sub) => {
                riskMetaMajorCategories.forEach((major) => {
                  if (
                    sub.majorCategoryUUID === major.uuid &&
                    factor.subCategoryUUID === sub.uuid
                  ) {
                    counterMeasureCreateList.push(
                      queryRunner.manager.create(
                        RiskMetaCounterMeasureCategory,
                        {
                          text: map(
                            categoryMap[major.text][sub.text][factor.text],
                            'text',
                          )
                            .join('')
                            .normalize('NFC'),
                          default: true,
                          riskFactorCategoryUUID: factor.uuid,
                        },
                      ),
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
        jest
          .spyOn(multerService, 'uploadPrivateFile')
          .mockImplementation(() => {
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
            uuid: firstElement.subCategories[0].riskFactors[0]
              .counterMeasures[0].uuid,
            text: firstElement.subCategories[0].riskFactors[0]
              .counterMeasures[0].text,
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
      it('should return document that is inserted review item ', async () => {
        const paramsDto = new CreateReviewItemDto();
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.constructionTypeId = testDocument.constructionTypes[0]._id;
        paramsDto.majorCategoryId =
          testDocument.constructionTypes[0].majorCategory._id;
        paramsDto.subCategoryId =
          testDocument.constructionTypes[0].majorCategory.subRiskCategories[0]._id;
        paramsDto.uuid = decoded2.user.uuid;
        paramsDto.affiliatedCompany = contractor.name;
        paramsDto.contractorName = contractor.name;
        paramsDto.permissionProfileUUID = generateUUID();
        paramsDto.profileType = ContractorPermissionProfile.name;
        paramsDto.text = '테스트 삽입 리뷰 아이템';
        paramsDto.jobTitle = '테스트 직책 직종';
        const document = await service.addReviewItem(paramsDto);
        expect(document).toBeDefined();
        expect(document.constructionTypes.length).toEqual(
          testDocument.constructionTypes.length,
        );
        expect(
          document.constructionTypes[0].majorCategory.subRiskCategories.length,
        ).toEqual(
          testDocument.constructionTypes[0].majorCategory.subRiskCategories
            .length,
        );
        expect(
          (
            document.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems.length,
        ).not.toEqual(
          testDocument.constructionTypes[0].majorCategory.subRiskCategories[0]
            .reviewItems.length,
        );
        expect(
          (
            document.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems.length,
        ).toBeGreaterThan(
          testDocument.constructionTypes[0].majorCategory.subRiskCategories[0]
            .reviewItems.length,
        );
        expect(
          (
            document.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems[1].text,
        ).toEqual(paramsDto.text);
        expect(
          (
            document.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems[1].jobTitle,
        ).toEqual(paramsDto.jobTitle);
        expect(
          (
            document.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems[1].permissionProfileUUID,
        ).toEqual(paramsDto.permissionProfileUUID);
        expect(
          (
            document.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems[1].profileType,
        ).toEqual(paramsDto.profileType);
        expect(
          (
            document.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems[1].affiliatedCompany,
        ).toEqual(paramsDto.affiliatedCompany);
        expect(
          (
            document.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems[1].contractorName,
        ).toEqual(paramsDto.contractorName);
        expect(
          (
            document.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems[1].uuid,
        ).toEqual(paramsDto.uuid);
        paramsDto.text = '노노노 다음';
        const secondAdd = await service.addReviewItem(paramsDto);
        expect(
          (
            secondAdd.constructionTypes[0].majorCategory
              .subRiskCategories[0] as OccasionalSubRiskCategoryItemDocument
          ).reviewItems[2].text,
        ).toEqual(paramsDto.text);
      });
      it('should return document that is inserted circuit acceptable point item ', async () => {
        const paramsDto = new AddCircuitAcceptablePointItemDto();
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.authorUUID = decoded2.user.uuid;
        paramsDto.text = '테스트 삽입 순회점검사항 아이템';
        const document = await service.addCircuitAcceptablePoint(paramsDto);
        expect(document).toBeDefined();
        expect(document.optionalInformation).toBeDefined();
        expect(
          document.optionalInformation.circuitAcceptablePoints.length,
        ).not.toEqual(
          testDocument.optionalInformation.circuitAcceptablePoints.length,
        );
        expect(
          document.optionalInformation.circuitAcceptablePoints[
            document.optionalInformation.circuitAcceptablePoints.length - 1
          ].authorUUID,
        ).toEqual(paramsDto.authorUUID);
        expect(
          document.optionalInformation.circuitAcceptablePoints[
            document.optionalInformation.circuitAcceptablePoints.length - 1
          ].text,
        ).toEqual(paramsDto.text);
      });
      it('should return document that is inserted aCha accident item ', async () => {
        const paramsDto = new AddAChaAccidentItemDto();
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.authorUUID = decoded2.user.uuid;
        paramsDto.text = '테스트 삽입 아차사고 아이템';
        const document = await service.addAChaAccident(paramsDto);
        expect(document).toBeDefined();
        expect(document.optionalInformation).toBeDefined();
        expect(document.optionalInformation.aChaAccidents.length).not.toEqual(
          testDocument.optionalInformation.aChaAccidents.length,
        );
        expect(
          document.optionalInformation.aChaAccidents[
            document.optionalInformation.aChaAccidents.length - 1
          ].authorUUID,
        ).toEqual(paramsDto.authorUUID);
        expect(
          document.optionalInformation.aChaAccidents[
            document.optionalInformation.aChaAccidents.length - 1
          ].text,
        ).toEqual(paramsDto.text);
      });
      it('should return document that is deleted aCha accident item ', async () => {
        const paramsDto = new AddAChaAccidentItemDto();
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.authorUUID = decoded2.user.uuid;
        paramsDto.text = '테스트 삽입 아차사고 아이템';
        const document = await service.addAChaAccident(paramsDto);
        const deleteParamsDto = new DeleteAChaAccidentItemDto();
        deleteParamsDto.riskAssessmentId = document._id;
        deleteParamsDto.aChaAccidentId =
          document.optionalInformation.aChaAccidents[0]._id.toHexString();
        const deletedDocument = await service.deleteAChaAccident(
          deleteParamsDto,
        );
        expect(document).toBeDefined();
        expect(document.optionalInformation).toBeDefined();
        expect(document.optionalInformation.aChaAccidents.length).not.toEqual(
          testDocument.optionalInformation.aChaAccidents.length,
        );
        expect(
          document.optionalInformation.aChaAccidents[
            document.optionalInformation.aChaAccidents.length - 1
          ].authorUUID,
        ).toEqual(paramsDto.authorUUID);
        expect(
          document.optionalInformation.aChaAccidents[
            document.optionalInformation.aChaAccidents.length - 1
          ].text,
        ).toEqual(paramsDto.text);
        expect(
          deletedDocument.optionalInformation.aChaAccidents.find(
            (item) => item._id.toHexString() === deleteParamsDto.aChaAccidentId,
          ),
        ).not.toBeDefined();
      });
      it('should return document that is inserted Additional risk factor item ', async () => {
        const paramsDto = new AddAdditionalRiskFactorDto();
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.authorUUID = decoded2.user.uuid;
        paramsDto.text = '테스트 삽입 추가위험요인 아이템';
        paramsDto.contractorName = contractor.name;
        paramsDto.permissionProfileUUID = generateUUID();
        paramsDto.profileType = ContractorPermissionProfile.name;
        paramsDto.affiliatedCompany = contractor.name;
        paramsDto.jobTitle = '직책-직종';
        paramsDto.imgURL = 'https://example.com/images/1';
        const document = await service.addAdditionalRiskFactor(paramsDto);
        expect(document).toBeDefined();
        expect(document.additionalRiskFactors).toBeDefined();
        expect(document.additionalRiskFactors.length).not.toEqual(
          testDocument.additionalRiskFactors.length,
        );
        expect(
          document.additionalRiskFactors[
            document.additionalRiskFactors.length - 1
          ].uuid,
        ).toEqual(paramsDto.authorUUID);
        expect(
          document.additionalRiskFactors[
            document.additionalRiskFactors.length - 1
          ].text,
        ).toEqual(paramsDto.text);
        expect(
          document.additionalRiskFactors[
            document.additionalRiskFactors.length - 1
          ].jobTitle,
        ).toEqual(paramsDto.jobTitle);
        expect(
          document.additionalRiskFactors[
            document.additionalRiskFactors.length - 1
          ].permissionProfileUUID,
        ).toEqual(paramsDto.permissionProfileUUID);
        expect(
          document.additionalRiskFactors[
            document.additionalRiskFactors.length - 1
          ].profileType,
        ).toEqual(paramsDto.profileType);
        expect(
          document.additionalRiskFactors[
            document.additionalRiskFactors.length - 1
          ].affiliatedCompany,
        ).toEqual(paramsDto.affiliatedCompany);
        expect(
          document.additionalRiskFactors[
            document.additionalRiskFactors.length - 1
          ].contractorName,
        ).toEqual(paramsDto.contractorName);
      });
      it('should return document that is delete Additional risk factor item ', async () => {
        const paramsDto = new AddAdditionalRiskFactorDto();
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.authorUUID = decoded2.user.uuid;
        paramsDto.text = '테스트 삽입 추가위험요인 아이템';
        paramsDto.contractorName = contractor.name;
        paramsDto.permissionProfileUUID = generateUUID();
        paramsDto.profileType = ContractorPermissionProfile.name;
        paramsDto.affiliatedCompany = contractor.name;
        paramsDto.jobTitle = '직책-직종';
        paramsDto.imgURL = 'https://example.com/images/1';
        const document = await service.addAdditionalRiskFactor(paramsDto);
        const deleteParamsDto: any = {};
        deleteParamsDto.riskAssessmentId = document._id;
        deleteParamsDto.additionalRiskFactorId =
          document.additionalRiskFactors[0]._id;
        const deletedDocument = await service.deleteAdditionalRiskFactor(
          deleteParamsDto,
        );
        expect(document).toBeDefined();
        expect(document.additionalRiskFactors).toBeDefined();
        expect(deletedDocument.additionalRiskFactors.length).not.toEqual(
          document.additionalRiskFactors.length,
        );
        expect(deletedDocument.additionalRiskFactors.length).toEqual(0);
      });
      it('should return document that is modified Additional risk factor item ', async () => {
        const paramsDto = new AddAdditionalRiskFactorDto();
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.authorUUID = decoded2.user.uuid;
        paramsDto.text = '테스트 삽입 추가위험요인 아이템';
        paramsDto.contractorName = contractor.name;
        paramsDto.permissionProfileUUID = generateUUID();
        paramsDto.profileType = ContractorPermissionProfile.name;
        paramsDto.affiliatedCompany = contractor.name;
        paramsDto.jobTitle = '직책-직종';
        paramsDto.imgURL = 'https://example.com/images/1';
        const document = await service.addAdditionalRiskFactor(paramsDto);
        const modifyParamsDto: any = new ModifyAdditionalRiskFactorItemDto();
        modifyParamsDto.riskAssessmentId = document._id;
        modifyParamsDto.additionalRiskFactorId =
          document.additionalRiskFactors[0]._id;
        modifyParamsDto.text = '수정된 추가위험요인';
        modifyParamsDto.imgURL = 'https://example.com/images/999';
        const modifiedDocument = await service.modifyAdditionalRiskFactor(
          modifyParamsDto,
        );
        expect(modifiedDocument).toBeDefined();
        expect(modifiedDocument.additionalRiskFactors).toBeDefined();
        expect(modifiedDocument.additionalRiskFactors[0].text).toEqual(
          modifyParamsDto.text,
        );
        expect(modifiedDocument.additionalRiskFactors[0].imgURL).toEqual(
          modifyParamsDto.imgURL,
        );
      });
      it('should return document that is add take action result item ', async () => {
        const paramsDto = new AddTakeActionResultItemDto();
        const testDocumentFirstMajorCategory =
          testDocument.constructionTypes[0].majorCategory;
        const testDocumentFirstSubCategory =
          testDocumentFirstMajorCategory.subRiskCategories[0];
        const testDocumentFirstRiskFactorCategory =
          testDocumentFirstSubCategory.riskFactorCategories[0];
        const testDocumentFirstCounterMeasuresCategory =
          testDocumentFirstRiskFactorCategory.counterMeasureCategory;
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.authorUUID = decoded2.user.uuid;
        paramsDto.text = '테스트 삽입 추가위험요인 아이템';
        paramsDto.contractorName = contractor.name;
        paramsDto.permissionProfileUUID = generateUUID();
        paramsDto.profileType = ContractorPermissionProfile.name;
        paramsDto.affiliatedCompany = contractor.name;
        paramsDto.jobTitle = '직책-직종';
        paramsDto.imgURL = 'https://example.com/images/1';
        paramsDto.majorCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstMajorCategory._id,
          text: testDocumentFirstMajorCategory.text,
        });
        paramsDto.subCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstSubCategory._id,
          text: testDocumentFirstSubCategory.text,
        });
        paramsDto.riskFactorCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstRiskFactorCategory._id,
          text: testDocumentFirstRiskFactorCategory.text,
        });
        paramsDto.counterMeasureCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstCounterMeasuresCategory._id,
          text: testDocumentFirstCounterMeasuresCategory.text,
        });
        const document = await service.addTakeActionResultItem(paramsDto);
        expect(document).toBeDefined();
        expect(document.takeActionResultItems).toBeDefined();
        const takeActionResultItem = document.takeActionResultItems[0];
        expect(takeActionResultItem).toBeDefined();
        expect(takeActionResultItem.text).toEqual(paramsDto.text);
        expect(takeActionResultItem.majorCategory.categoryId).toEqual(
          paramsDto.majorCategory.id,
        );
        expect(takeActionResultItem.majorCategory.text).toEqual(
          paramsDto.majorCategory.text,
        );
        expect(takeActionResultItem.subCategory.categoryId).toEqual(
          paramsDto.subCategory.id,
        );
        expect(takeActionResultItem.subCategory.text).toEqual(
          paramsDto.subCategory.text,
        );
        expect(takeActionResultItem.riskFactorCategory.categoryId).toEqual(
          paramsDto.riskFactorCategory.id,
        );
        expect(takeActionResultItem.riskFactorCategory.text).toEqual(
          paramsDto.riskFactorCategory.text,
        );
        expect(takeActionResultItem.counterMeasureCategory.categoryId).toEqual(
          paramsDto.counterMeasureCategory.id,
        );
        expect(takeActionResultItem.counterMeasureCategory.text).toEqual(
          paramsDto.counterMeasureCategory.text,
        );
        expect(takeActionResultItem.imgURL).toEqual(paramsDto.imgURL);
      });
      it('should return document that is deleted take action result item ', async () => {
        const paramsDto = new AddTakeActionResultItemDto();
        const testDocumentFirstMajorCategory =
          testDocument.constructionTypes[0].majorCategory;
        const testDocumentFirstSubCategory =
          testDocumentFirstMajorCategory.subRiskCategories[0];
        const testDocumentFirstRiskFactorCategory =
          testDocumentFirstSubCategory.riskFactorCategories[0];
        const testDocumentFirstCounterMeasuresCategory =
          testDocumentFirstRiskFactorCategory.counterMeasureCategory;
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.authorUUID = decoded2.user.uuid;
        paramsDto.text = '테스트 삽입 추가위험요인 아이템';
        paramsDto.contractorName = contractor.name;
        paramsDto.permissionProfileUUID = generateUUID();
        paramsDto.profileType = ContractorPermissionProfile.name;
        paramsDto.affiliatedCompany = contractor.name;
        paramsDto.jobTitle = '직책-직종';
        paramsDto.imgURL = 'https://example.com/images/1';
        paramsDto.majorCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstMajorCategory._id,
          text: testDocumentFirstMajorCategory.text,
        });
        paramsDto.subCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstSubCategory._id,
          text: testDocumentFirstSubCategory.text,
        });
        paramsDto.riskFactorCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstRiskFactorCategory._id,
          text: testDocumentFirstRiskFactorCategory.text,
        });
        paramsDto.counterMeasureCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstCounterMeasuresCategory._id,
          text: testDocumentFirstCounterMeasuresCategory.text,
        });
        const document = await service.addTakeActionResultItem(paramsDto);
        expect(document).toBeDefined();
        expect(document.takeActionResultItems).toBeDefined();
        const takeActionResultItem = document.takeActionResultItems[0];
        const deleteParam = new DeleteTakeActionResultItemDto();
        deleteParam.riskAssessmentId = document._id.toHexString();
        deleteParam.takeActionResultId = takeActionResultItem._id.toHexString();
        const expectDocument = await service.deleteTakeActionResultItem(
          deleteParam,
        );
        expect(expectDocument).toBeDefined();
        expect(takeActionResultItem).toBeDefined();
        expect(expectDocument.takeActionResultItems).toBeDefined();
        expect(expectDocument.takeActionResultItems.length).not.toEqual(
          document.takeActionResultItems.length,
        );
        expect(expectDocument.takeActionResultItems.length).toEqual(0);
      });
      it('should return document that is modified take action result item ', async () => {
        const paramsDto = new AddTakeActionResultItemDto();
        const testDocumentFirstMajorCategory =
          testDocument.constructionTypes[0].majorCategory;
        const testDocumentFirstSubCategory =
          testDocumentFirstMajorCategory.subRiskCategories[0];
        const testDocumentFirstRiskFactorCategory =
          testDocumentFirstSubCategory.riskFactorCategories[0];
        const testDocumentFirstCounterMeasuresCategory =
          testDocumentFirstRiskFactorCategory.counterMeasureCategory;
        paramsDto.riskAssessmentId = testDocument._id;
        paramsDto.authorUUID = decoded2.user.uuid;
        paramsDto.text = '테스트 삽입 추가위험요인 아이템';
        paramsDto.contractorName = contractor.name;
        paramsDto.permissionProfileUUID = generateUUID();
        paramsDto.profileType = ContractorPermissionProfile.name;
        paramsDto.affiliatedCompany = contractor.name;
        paramsDto.jobTitle = '직책-직종';
        paramsDto.imgURL = 'https://example.com/images/1';
        paramsDto.majorCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstMajorCategory._id,
          text: testDocumentFirstMajorCategory.text,
        });
        paramsDto.subCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstSubCategory._id,
          text: testDocumentFirstSubCategory.text,
        });
        paramsDto.riskFactorCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstRiskFactorCategory._id,
          text: testDocumentFirstRiskFactorCategory.text,
        });
        paramsDto.counterMeasureCategory = new CreateTakeActionRiskCategoryDto({
          id: testDocumentFirstCounterMeasuresCategory._id,
          text: testDocumentFirstCounterMeasuresCategory.text,
        });
        const document = await service.addTakeActionResultItem(paramsDto);
        expect(document).toBeDefined();
        expect(document.takeActionResultItems).toBeDefined();
        const takeActionResultItem = document.takeActionResultItems[0];
        const modifyParam = new ModifyTakeActionResultItemDto();
        modifyParam.riskAssessmentId = document._id.toHexString();
        modifyParam.takeActionResultId = takeActionResultItem._id.toHexString();
        modifyParam.text = '수정된 조치결과';
        modifyParam.imgURL = 'https://example.com/images/999';
        const modifiedDocument = await service.modifyTakeActionResult(
          modifyParam,
        );
        expect(modifiedDocument).toBeDefined();
        expect(modifiedDocument.takeActionResultItems).toBeDefined();
        expect(modifiedDocument.takeActionResultItems[0].text).toEqual(
          modifyParam.text,
        );
        expect(modifiedDocument.takeActionResultItems[0].imgURL).toEqual(
          modifyParam.imgURL,
        );
      });
      it('should return soft removed risk assessment document', async () => {
        const paramsDto = new DeleteRiskAssessmentItemDto();
        const getAllDocumentDto = new GetAllDocumentDto();
        getAllDocumentDto.tongPlaceUUID = tongPlace.uuid;
        paramsDto.riskAssessmentId = testDocument._id.toHexString();
        const removeBeforeDocuments = await service.findDocuments(
          getAllDocumentDto,
        );
        const softRemovedDocument =
          await service.softRemoveRiskAssessmentDocument(paramsDto);
        const removeAfterDocuments = await service.findDocuments(
          getAllDocumentDto,
        );
        expect(softRemovedDocument).toBeDefined();
        expect(softRemovedDocument.deletedAt).toBeDefined();
        expect(isDate(softRemovedDocument.deletedAt)).toEqual(true);
        expect(
          removeBeforeDocuments.documents.find(
            (item) =>
              item._id.toHexString() === softRemovedDocument._id.toHexString(),
          ),
        ).toBeDefined();
        expect(
          removeAfterDocuments.documents.find(
            (item) =>
              item._id.toHexString() === softRemovedDocument._id.toHexString(),
          ),
        ).not.toBeDefined();
      });
    },
  );
  describe(
    'createTBMDocument & addTBMaChaAccidentItem' +
      '& addTBMNoteItem &  deleteTBMaChaAccidentItem ' +
      '& deleteTBMNoteItem & modifyTBMDocument' +
      '& addTBMImage & removeTBMImage' +
      '& changeRiskAssessmentDocumentConfirmState spec',
    () => {
      let defaultMetaMajorCategories: RiskMetaMajorCategory[];
      let provider;
      let user;
      let tongPlace;
      let tongPlace2;
      let contractor;
      let decoded2;
      let testApprovalLineEntity;
      let testDocument;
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
                  return Object.keys(
                    categoryMap[riskMetaMajorCategory.text],
                  ).map((subCategoryText: string) =>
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
            const counterMeasureCreateList: RiskMetaCounterMeasureCategory[] =
              [];
            riskMetaRiskFactorCategories.forEach((factor) => {
              riskMetaSubCategories.forEach((sub) => {
                riskMetaMajorCategories.forEach((major) => {
                  if (
                    sub.majorCategoryUUID === major.uuid &&
                    factor.subCategoryUUID === sub.uuid
                  ) {
                    counterMeasureCreateList.push(
                      queryRunner.manager.create(
                        RiskMetaCounterMeasureCategory,
                        {
                          text: map(
                            categoryMap[major.text][sub.text][factor.text],
                            'text',
                          )
                            .join('')
                            .normalize('NFC'),
                          default: true,
                          riskFactorCategoryUUID: factor.uuid,
                        },
                      ),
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
        jest
          .spyOn(multerService, 'uploadPrivateFile')
          .mockImplementation(() => {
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
            uuid: firstElement.subCategories[0].riskFactors[0]
              .counterMeasures[0].uuid,
            text: firstElement.subCategories[0].riskFactors[0]
              .counterMeasures[0].text,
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
      it('should return create risk level document(default)', async () => {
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
          (k, v) => {
            const createNoteItemDto = new CreateNoteItemDto();
            createNoteItemDto.authorUUID = decoded2.user.uuid;
            createNoteItemDto.text = `${v} 순회점검 사항`;
            return createNoteItemDto;
          },
        );
        const createAChaAccidentDtoList = Array.from(
          { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
          (k, v) => {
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
        paramsDto.workingDay = now;
        paramsDto.aChaAccidents = createAChaAccidentDtoList;
        paramsDto.notes = createNoteDtoList;
        paramsDto.tbmImages = ['https://example.com/images/1'];
        const defaultTBMRiskAssessmentDocument =
          await service.createTBMDocument(paramsDto, tongPlace);
        expect(defaultTBMRiskAssessmentDocument).toBeDefined();
        expect(defaultTBMRiskAssessmentDocument).not.toBeNull();
        expect(defaultTBMRiskAssessmentDocument._id).toBeDefined();
        expect(defaultTBMRiskAssessmentDocument.kind).toEqual(
          TBMDocumentSchema.getCollectionName(),
        );
        expect(defaultTBMRiskAssessmentDocument.riskLevelMode).toEqual(
          TBMRiskLevelMode.Default,
        );
        expect(defaultTBMRiskAssessmentDocument.approvalLine).toBeDefined();
        expect(approvalLine.approvalItemList).toBeDefined();
        expect(approvalLine.approvalItemList).not.toBeNull();
        expect(
          defaultTBMRiskAssessmentDocument.constructionTypes,
        ).toBeInstanceOf(Array);
        expect(defaultTBMRiskAssessmentDocument.taskDescription).toEqual(
          paramsDto.taskDescription,
        );
        expect(defaultTBMRiskAssessmentDocument.riskFactor).toEqual(
          paramsDto.riskFactor,
        );
        expect(defaultTBMRiskAssessmentDocument.safetyMeasure).toEqual(
          paramsDto.safetyMeasure,
        );
        expect(defaultTBMRiskAssessmentDocument.workingDay).toEqual(
          moment
            .tz(paramsDto.workingDay, TIME_ZONE['Asia/Seoul'])
            .startOf('day')
            .toDate(),
        );
      });
      it('should return create document from First and regular risk assessment document', async () => {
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
          (k, v) => {
            const createNoteItemDto = new CreateNoteItemDto();
            createNoteItemDto.authorUUID = decoded2.user.uuid;
            createNoteItemDto.text = `${v} 순회점검 사항`;
            return createNoteItemDto;
          },
        );
        const createAChaAccidentDtoList = Array.from(
          { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
          (k, v) => {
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
        expect(TBMRiskAssessmentDocument.constructionTypes).toBeInstanceOf(
          Array,
        );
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
      it('should return deleted aChaAccident & inserted aChaAccident item to TBMDocument', async () => {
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
          (k, v) => {
            const createNoteItemDto = new CreateNoteItemDto();
            createNoteItemDto.authorUUID = decoded2.user.uuid;
            createNoteItemDto.text = `${v} 순회점검 사항`;
            return createNoteItemDto;
          },
        );
        const createAChaAccidentDtoList = Array.from(
          { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
          (k, v) => {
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
        paramsDto.workingDay = now;
        paramsDto.aChaAccidents = createAChaAccidentDtoList;
        paramsDto.notes = createNoteDtoList;
        paramsDto.tbmImages = ['https://example.com/images/1'];
        paramsDto.riskAssessmentDocumentId = testDocument._id.toString();
        const TBMRiskAssessmentDocument = await service.createTBMDocument(
          paramsDto,
          tongPlace,
        );
        expect(TBMRiskAssessmentDocument.aChaAccidents.length).toEqual(
          A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
        );
        const deletedAChaAccident = await service.deleteTBMaChaAccidentItem(
          new DeleteTbmAChaAccidentDto({
            documentId: TBMRiskAssessmentDocument._id.toString(),
            aChaAccidentId:
              TBMRiskAssessmentDocument.aChaAccidents[0]._id.toString(),
          }),
        );
        expect(deletedAChaAccident).toBeDefined();
        const addAChaAccidentParamsDto = new CreateTbmAChaAccidentDto();
        addAChaAccidentParamsDto.documentId =
          TBMRiskAssessmentDocument._id.toHexString();
        addAChaAccidentParamsDto.authorUUID = decoded2.user.uuid;
        addAChaAccidentParamsDto.text = '테스트 TBM 아차사고 텍스트';
        const insertedAChaAccident = await service.addTBMaChaAccidentItem(
          addAChaAccidentParamsDto,
        );
        expect(insertedAChaAccident).toBeDefined();
        expect(insertedAChaAccident._id).toBeDefined();
        expect(insertedAChaAccident.authorUUID).toEqual(
          addAChaAccidentParamsDto.authorUUID,
        );
        expect(insertedAChaAccident.text).toEqual(
          addAChaAccidentParamsDto.text,
        );
      });
      it('should return deleted note & inserted note item to TBMDocument', async () => {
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
          (k, v) => {
            const createNoteItemDto = new CreateNoteItemDto();
            createNoteItemDto.authorUUID = decoded2.user.uuid;
            createNoteItemDto.text = `${v} 순회점검 사항`;
            return createNoteItemDto;
          },
        );
        const createAChaAccidentDtoList = Array.from(
          { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
          (k, v) => {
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
        paramsDto.workingDay = now;
        paramsDto.aChaAccidents = createAChaAccidentDtoList;
        paramsDto.notes = createNoteDtoList;
        paramsDto.tbmImages = ['https://example.com/images/1'];
        paramsDto.riskAssessmentDocumentId = testDocument._id.toString();
        const TBMRiskAssessmentDocument = await service.createTBMDocument(
          paramsDto,
          tongPlace,
        );
        expect(TBMRiskAssessmentDocument.notes.length).toEqual(
          CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH,
        );
        const deletedNote = await service.deleteTBMNoteItem(
          new DeleteTbmNoteDto({
            documentId: TBMRiskAssessmentDocument._id.toString(),
            noteId: TBMRiskAssessmentDocument.notes[0]._id.toString(),
          }),
        );
        expect(deletedNote).toBeDefined();
        const addNoteParamsDto = new CreateTbmNoteDto();
        addNoteParamsDto.documentId =
          TBMRiskAssessmentDocument._id.toHexString();
        addNoteParamsDto.authorUUID = decoded2.user.uuid;
        addNoteParamsDto.text = '테스트 TBM 아차사고 텍스트';
        const insertedAChaAccident = await service.addTBMNoteItem(
          addNoteParamsDto,
        );
        expect(insertedAChaAccident).toBeDefined();
        expect(insertedAChaAccident._id).toBeDefined();
        expect(insertedAChaAccident.authorUUID).toEqual(
          addNoteParamsDto.authorUUID,
        );
        expect(insertedAChaAccident.text).toEqual(addNoteParamsDto.text);
      });
      it('should return modify TBMDocument info', async () => {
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
          (k, v) => {
            const createNoteItemDto = new CreateNoteItemDto();
            createNoteItemDto.authorUUID = decoded2.user.uuid;
            createNoteItemDto.text = `${v} 순회점검 사항`;
            return createNoteItemDto;
          },
        );
        const createAChaAccidentDtoList = Array.from(
          { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
          (k, v) => {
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
        paramsDto.workingDay = addDays(now, 1);
        paramsDto.aChaAccidents = createAChaAccidentDtoList;
        paramsDto.notes = createNoteDtoList;
        paramsDto.tbmImages = ['https://example.com/images/1'];
        paramsDto.riskAssessmentDocumentId = testDocument._id.toString();
        const TBMRiskAssessmentDocument = await service.createTBMDocument(
          paramsDto,
          tongPlace,
        );

        const updateTBMDocumentDto = new UpdateTBMDocumentDto();
        updateTBMDocumentDto.documentId =
          TBMRiskAssessmentDocument._id.toHexString();
        updateTBMDocumentDto.taskDescription = '수정된 작업내용이야';
        const taskDescriptionModifiedTBM = await service.modifyTBMDocument(
          updateTBMDocumentDto,
          tongPlace,
        );
        expect(taskDescriptionModifiedTBM).toBeDefined();
        expect(taskDescriptionModifiedTBM._id.toHexString()).toEqual(
          updateTBMDocumentDto.documentId,
        );
        expect(taskDescriptionModifiedTBM.taskDescription).toEqual(
          updateTBMDocumentDto.taskDescription,
        );
        updateTBMDocumentDto.riskFactor = '수정된 위험요인이야';
        const riskFactorModifiedTBM = await service.modifyTBMDocument(
          updateTBMDocumentDto,
          tongPlace,
        );
        expect(riskFactorModifiedTBM.riskFactor).toEqual(
          updateTBMDocumentDto.riskFactor,
        );
        updateTBMDocumentDto.safetyMeasure = '수정된 위험요인이야';
        const safetyMeasureModifiedTBM = await service.modifyTBMDocument(
          updateTBMDocumentDto,
          tongPlace,
        );
        expect(safetyMeasureModifiedTBM.safetyMeasure).toEqual(
          updateTBMDocumentDto.safetyMeasure,
        );
        updateTBMDocumentDto.workingDay = addDays(
          moment
            .tz(new Date(), TIME_ZONE['Asia/Seoul'])
            .startOf('day')
            .toDate(),
          3,
        );
        const workingDayModifiedTBM = await service.modifyTBMDocument(
          updateTBMDocumentDto,
          tongPlace,
        );
        expect(workingDayModifiedTBM.workingDay).toEqual(
          moment
            .tz(updateTBMDocumentDto.workingDay, TIME_ZONE['Asia/Seoul'])
            .startOf('day')
            .toDate(),
        );
      });
      it('should return image removed TBMDocument & image inserted TBMDocument', async () => {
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
          (k, v) => {
            const createNoteItemDto = new CreateNoteItemDto();
            createNoteItemDto.authorUUID = decoded2.user.uuid;
            createNoteItemDto.text = `${v} 순회점검 사항`;
            return createNoteItemDto;
          },
        );
        const createAChaAccidentDtoList = Array.from(
          { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
          (k, v) => {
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
        paramsDto.workingDay = now;
        paramsDto.aChaAccidents = createAChaAccidentDtoList;
        paramsDto.notes = createNoteDtoList;
        paramsDto.tbmImages = ['https://example.com/images/1'];
        paramsDto.riskAssessmentDocumentId = testDocument._id.toString();
        const TBMRiskAssessmentDocument = await service.createTBMDocument(
          paramsDto,
          tongPlace,
        );
        const addImageDto = new AddTBMImageDto();
        addImageDto.documentId = TBMRiskAssessmentDocument._id.toHexString();
        addImageDto.tbmImage = 'https://example.com/images/12';
        const imageInsertedDocument = await service.addTBMImage(addImageDto);
        expect(imageInsertedDocument).toBeDefined();
        expect(imageInsertedDocument._id.toHexString()).toEqual(
          addImageDto.documentId,
        );
        expect(
          imageInsertedDocument.tbmImages.find(
            (item) => item === addImageDto.tbmImage,
          ),
        ).toBeDefined();
        const deleteImageDto = new DeleteTBMImageDto();
        deleteImageDto.documentId = addImageDto.documentId;
        deleteImageDto.tbmImage = addImageDto.tbmImage;
        const imageDeletedDocument = await service.removeTBMImage(
          deleteImageDto,
        );
        expect(imageDeletedDocument).toBeDefined();
        expect(imageDeletedDocument._id.toHexString()).toEqual(
          addImageDto.documentId,
        );
        expect(
          imageDeletedDocument.tbmImages.find(
            (item) => item === deleteImageDto.tbmImage,
          ),
        ).not.toBeDefined();
      });
      it('should return Confirm data TBMDocument', async () => {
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
          (k, v) => {
            const createNoteItemDto = new CreateNoteItemDto();
            createNoteItemDto.authorUUID = decoded2.user.uuid;
            createNoteItemDto.text = `${v} 순회점검 사항`;
            return createNoteItemDto;
          },
        );
        const createAChaAccidentDtoList = Array.from(
          { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
          (k, v) => {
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
        paramsDto.workingDay = now;
        paramsDto.aChaAccidents = createAChaAccidentDtoList;
        paramsDto.notes = createNoteDtoList;
        paramsDto.tbmImages = ['https://example.com/images/1'];
        paramsDto.riskAssessmentDocumentId = testDocument._id.toString();
        const TBMRiskAssessmentDocument = await service.createTBMDocument(
          paramsDto,
          tongPlace,
        );
        expect(TBMRiskAssessmentDocument).toBeDefined();
      });
    },
  );
});
