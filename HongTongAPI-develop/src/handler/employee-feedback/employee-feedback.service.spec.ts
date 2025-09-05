import { Test, TestingModule } from '@nestjs/testing';
import { EmployeeFeedbackService } from './employee-feedback.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import Redis from 'ioredis';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { delay, Queue } from 'bullmq';
import { employeeFeedbackProviders } from '../../group-providers/employee-feedback-providers';
import { usersProviders } from '../../group-providers/users.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { DatabaseModule } from '../../database/database.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { DocumentsModule } from '../documents/documents.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import {
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
  ATTENDANCE_ACCIDENTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  EMPLOYEE_FEED_BACK_REPOSITORY,
  FCM,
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
import mongoose, { Model } from 'mongoose';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { UsersController } from '../users/users.controller';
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
  ApprovalItem,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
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
  RiskAssessmentConfirmedListDocument,
  RiskAssessmentConfirmedListSchema,
} from '../documents/schemas/risk-assessment-confirmed-list.schema';
import {
  RiskAssessmentUnConfirmedListDocument,
  RiskAssessmentUnConfirmedListSchema,
} from '../documents/schemas/risk-assessment-unconfirmed-list.schema';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { Team } from '../teams/entities/team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { AttendanceAccident } from '../attendance-accidents/entities/attendance-accident.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from '../risk-categories/entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from '../risk-categories/entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from '../risk-categories/entities/risk-meta-counter-measure-category.entity';
import { documentsProviders } from '../../group-providers/documents.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { tongPlaceAttendanceCountsProviders } from '../../group-providers/tong-place-attendance-counts.providers';
import { tongPlaceAttendanceInfosProviders } from '../../group-providers/tong-place-attendance-infos.providers';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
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
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorsService } from '../contractors/contractors.service';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
import {
  CreateAfterEmployeeFeedbackDto,
  CreateEmployeeFeedbackDto,
} from './dto/create-employee-feedback.dto';
import { EmployeeFeedback } from './entities/employee-feedback.entity';
import { RiskTypeEnum } from './enum/risk-type.enum';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  FindEmployeeFeedbackDto,
  FindOneForDetailEmployeeFeedbackDto,
} from './dto/find-employee-feedback.dto';
import { genNumberStringTwoPad } from '../../utils/StringUtil';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import {
  ToggleEmployeeFeedBackPublicStateDto,
  UpdateAfterEmployeeFeedBackInformationDto,
  UpdateBeforeEmployeeFeedBackInformationDto,
} from './dto/update-employee-feedback.dto';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { DeleteEmployeeFeedbackDto } from './dto/delete-employee-feedback.dto';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('EmployeeFeedbackService', () => {
  let usersController: UsersController;
  let tongPlacesController: TongPlacesController;
  let service: EmployeeFeedbackService;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let approvalLinesService: ApprovalLinesService;
  let approvalItemsService: ApprovalItemsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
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
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;
  let attendanceAccidentsRepository: Repository<AttendanceAccident>;
  let employeeFeedbackRepository: Repository<EmployeeFeedback>;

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

  let riskAssessmentConfirmedListModel: Model<RiskAssessmentConfirmedListDocument>;
  let riskAssessmentUnConfirmedListModel: Model<RiskAssessmentUnConfirmedListDocument>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [TongPlacesController, UsersController],
      providers: [
        ...employeeFeedbackProviders,
        ...documentsProviders,
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlaceAttendanceCountsProviders,
        ...tongPlaceAttendanceInfosProviders,
        ...tongPlaceJobTitlesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...contractorsProviders,
        ...contractorAttendancesProviders,
        ...contractorAttendanceCountsProviders,
        ...contractorJobTitlesProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...partnerCompaniesProviders,
        ...partnerCompanyAttendancesProviders,
        ...partnerCompanyAttendanceCountsProviders,
        ...partnerCompanyAttendanceInfosProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...teamsProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
        ...jobTitlesProviders,
        ...partnerCompanyJoinToTongPlacesProviders,
        ...attendancesProviders,
        ...attendanceCountsProviders,
        ...permissionsProviders,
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
    usersController = module.get<UsersController>(UsersController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    service = module.get<EmployeeFeedbackService>(EmployeeFeedbackService);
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

    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    approvalLinesService =
      module.get<ApprovalLinesService>(ApprovalLinesService);
    approvalItemsService =
      module.get<ApprovalItemsService>(ApprovalItemsService);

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
    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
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
    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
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
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
    );
    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
    joinsRepository = module.get<Repository<PartnerCompanyJoinToTongPlace>>(
      PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
    );
    attendanceAccidentsRepository = module.get<Repository<AttendanceAccident>>(
      ATTENDANCE_ACCIDENTS_REPOSITORY,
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
    employeeFeedbackRepository = module.get<Repository<EmployeeFeedback>>(
      EMPLOYEE_FEED_BACK_REPOSITORY,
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
    riskAssessmentConfirmedListModel = module.get<
      Model<RiskAssessmentConfirmedListDocument>
    >(RiskAssessmentConfirmedListSchema.getModelInjectName());
    riskAssessmentUnConfirmedListModel = module.get<
      Model<RiskAssessmentUnConfirmedListDocument>
    >(RiskAssessmentUnConfirmedListSchema.getModelInjectName());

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
      constructionTypeItemModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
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
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    await attendanceAccidentsRepository.delete({ uuid: Not(IsNull()) });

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

    // employee feedback
    await employeeFeedbackRepository.update(
      { uuid: Not(IsNull()) },
      {
        beforeFeedBackUUID: null,
        afterFeedBackUUID: null,
      },
    );
    await employeeFeedbackRepository.delete({ uuid: Not(IsNull()) });

    // resource job title & join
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

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${EmployeeFeedbackService.name} isCreateAfterEmployeeFeedbackDto, create, createAfterEmployeeFeedBack spec`, () => {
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
    it('should return false(isCreateAfterEmployeeFeedbackDto)', async () => {
      const paramsDto = new CreateEmployeeFeedbackDto();
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      paramsDto.content = '종사자 처리전 의견청취 내용';
      paramsDto.isProcessing = false;
      paramsDto.authorUUID = user.user.uuid;
      paramsDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile;
      paramsDto.permissionProfileUUID = userTongPlacePermissionProfile.uuid;
      paramsDto.images = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
        'https://example.com/images/3.jpg',
      ];
      const result = service.isCreateAfterEmployeeFeedbackDto(paramsDto);
      expect(result).toEqual(false);
    });
    it('should return true(isCreateAfterEmployeeFeedbackDto)', async () => {
      const paramsDto = new CreateEmployeeFeedbackDto();
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      paramsDto.content = '종사자 처리전 의견청취 내용';
      paramsDto.isProcessing = true;
      paramsDto.authorUUID = user.user.uuid;
      paramsDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile;
      paramsDto.permissionProfileUUID = userTongPlacePermissionProfile.uuid;
      paramsDto.images = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
        'https://example.com/images/3.jpg',
      ];
      paramsDto.riskType = RiskTypeEnum.FIRE;
      paramsDto.beforeFeedBackUUID = generateUUID();
      const result = service.isCreateAfterEmployeeFeedbackDto(paramsDto);
      expect(result).toEqual(true);
    });
    it('should return successfully created before Employee FeedBack(create method)', async () => {
      const paramsDto = new CreateEmployeeFeedbackDto();
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      paramsDto.content = '종사자 처리전 의견청취 내용';
      paramsDto.isProcessing = false;
      paramsDto.authorUUID = user.user.uuid;
      paramsDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile;
      paramsDto.permissionProfileUUID = userTongPlacePermissionProfile.uuid;
      paramsDto.images = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
        'https://example.com/images/3.jpg',
      ];
      const result = await service.create(paramsDto);
      expect(result).not.toBeNull();
      Object.entries(paramsDto).forEach(([key, value]) => {
        if (key === 'images')
          return expect(result[key].length).toEqual(value.length);
        expect(result[key]).toEqual(value);
      });
    });
    it('should return successfully created before Employee FeedBack(createAfterEmployeeFeedBack method)', async () => {
      const paramsDto = new CreateEmployeeFeedbackDto();
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      paramsDto.content = '종사자 처리전 의견청취 내용';
      paramsDto.isProcessing = true;
      paramsDto.authorUUID = user.user.uuid;
      paramsDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile;
      paramsDto.permissionProfileUUID = userTongPlacePermissionProfile.uuid;
      paramsDto.images = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
        'https://example.com/images/3.jpg',
      ];
      const beforeEmployeeFeedBack = await service.create(paramsDto);
      paramsDto.riskType = RiskTypeEnum.FIRE;
      paramsDto.beforeFeedBackUUID = beforeEmployeeFeedBack.uuid;
      const isAfterEmployeeFeedbackParam =
        service.isCreateAfterEmployeeFeedbackDto(paramsDto);
      expect(isAfterEmployeeFeedbackParam).toEqual(true);
      const afterEmployeeFeedBackDto = new CreateAfterEmployeeFeedbackDto({
        ...paramsDto,
        riskType: paramsDto.riskType,
        beforeFeedBackUUID: paramsDto.beforeFeedBackUUID,
      });
      const afterEmployeeFeedBack = await service.createAfterEmployeeFeedBack(
        afterEmployeeFeedBackDto,
      );
      expect(afterEmployeeFeedBack).not.toBeNull();
      Object.entries(afterEmployeeFeedBackDto).forEach(([key, value]) => {
        if (key === 'images')
          return expect(afterEmployeeFeedBack[key].length).toEqual(
            value.length,
          );
        else if (key === 'isProcessing') {
          return expect(afterEmployeeFeedBack[key]).toEqual(false);
        }
        expect(afterEmployeeFeedBack[key]).toEqual(value);
      });
    });
  });
  describe(`${EmployeeFeedbackService.name} findAll, findOnePublicForDetail, findOneAllForDetailForContractorManager spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;

    const employeeFeedBackDataSize = 40;
    let beforeEmployeeFeedbackList;
    let afterEmployeeFeedbackList;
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

      const createBeforeEmployeeFeedBackParamsList = Array.from(
        { length: employeeFeedBackDataSize },
        (k, v) => {
          const paramsDto = new CreateEmployeeFeedbackDto();
          paramsDto.tongPlaceUUID = tongPlace.uuid;
          paramsDto.content = `종사자 처리전 의견청취 내용${genNumberStringTwoPad(
            k,
            v,
          )}`;
          paramsDto.isProcessing = true;
          paramsDto.authorUUID = user.user.uuid;
          paramsDto.permissionProfileType =
            PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile;
          paramsDto.permissionProfileUUID = userTongPlacePermissionProfile.uuid;
          paramsDto.images = [
            'https://example.com/images/1.jpg',
            'https://example.com/images/2.jpg',
            'https://example.com/images/3.jpg',
          ];
          return paramsDto;
        },
      );
      beforeEmployeeFeedbackList = await Promise.all(
        createBeforeEmployeeFeedBackParamsList.map((params) =>
          service.create(params),
        ),
      );
      const createAfterEmployeeFeedBackParamsList =
        createBeforeEmployeeFeedBackParamsList.map((param, index) => {
          const afterEmployeeFeedBackDto = new CreateAfterEmployeeFeedbackDto({
            ...param,
            riskType: param.riskType,
            beforeFeedBackUUID: beforeEmployeeFeedbackList[index].uuid,
          });
          return afterEmployeeFeedBackDto;
        });
      afterEmployeeFeedbackList = await Promise.all(
        createAfterEmployeeFeedBackParamsList.map((params) =>
          service.createAfterEmployeeFeedBack(params),
        ),
      );
    });
    it('should return All list(findAll) not public and not exist mine', async () => {
      const paramsDto = new FindEmployeeFeedbackDto();
      paramsDto.userUUID = user.user.uuid;
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      paramsDto.count = 20;
      paramsDto.isPublic = false;

      const iterationCount = employeeFeedBackDataSize / paramsDto.count;
      for (let page = 1; page <= iterationCount; page += 1) {
        paramsDto.page = 1;
        const result = await service.findAll(paramsDto);
        expect(result.list).toBeDefined();
        expect(result.totalCount).toBeDefined();
        expect(result.list.length).toEqual(paramsDto.count);
        expect(result.totalCount).toEqual(employeeFeedBackDataSize);
        result.list.forEach((employeeFeedBack) => {
          expect(employeeFeedBack.beforeFeedBackUUID).toBeNull();
        });
      }
    });
    it('should return empty list(findAll)', async () => {
      const paramsDto = new FindEmployeeFeedbackDto();
      paramsDto.userUUID = provider.user.uuid;
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      paramsDto.count = 20;
      paramsDto.isPublic = true;

      const iterationCount = employeeFeedBackDataSize / paramsDto.count;
      for (let page = 1; page <= iterationCount; page += 1) {
        paramsDto.page = 1;
        const result = await service.findAll(paramsDto);
        expect(result.list).toBeDefined();
        expect(result.totalCount).toBeDefined();
        expect(result.list.length).toEqual(0);
        expect(result.totalCount).toEqual(0);
      }
    });
    it('should return All list(findAll) not public but exist mine', async () => {
      const paramsDto = new FindEmployeeFeedbackDto();
      paramsDto.userUUID = user.user.uuid;
      paramsDto.tongPlaceUUID = tongPlace.uuid;
      paramsDto.count = 20;
      paramsDto.isPublic = true;

      const iterationCount = employeeFeedBackDataSize / paramsDto.count;
      for (let page = 1; page <= iterationCount; page += 1) {
        paramsDto.page = 1;
        const result = await service.findAll(paramsDto);
        expect(result.list).toBeDefined();
        expect(result.totalCount).toBeDefined();
        expect(result.list.length).toEqual(paramsDto.count);
        expect(result.totalCount).toEqual(employeeFeedBackDataSize);
        result.list.forEach((employeeFeedBack) => {
          expect(employeeFeedBack.authorUUID).toEqual(paramsDto.userUUID);
          expect(employeeFeedBack.isPublic).toEqual(false);
          expect(employeeFeedBack.beforeFeedBackUUID).toBeNull();
        });
      }
    });
    it('should return employee feedback (findOnePublicForDetail)', async () => {
      const toggleEmployeeFeedBackPublicStateDto =
        new ToggleEmployeeFeedBackPublicStateDto();
      toggleEmployeeFeedBackPublicStateDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      toggleEmployeeFeedBackPublicStateDto.tongPlaceUUID = tongPlace.uuid;
      await service.togglePublicState(toggleEmployeeFeedBackPublicStateDto);
      const findOneForDetailEmployeeFeedbackDto =
        new FindOneForDetailEmployeeFeedbackDto();
      findOneForDetailEmployeeFeedbackDto.userUUID = provider.user.uuid;
      findOneForDetailEmployeeFeedbackDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      findOneForDetailEmployeeFeedbackDto.tongPlaceUUID = tongPlace.uuid;
      const employeeFeedback = await service.findOnePublicForDetail(
        findOneForDetailEmployeeFeedbackDto,
      );
      expect(employeeFeedback).toBeDefined();
      expect(employeeFeedback).not.toBeNull();
      expect(employeeFeedback.beforeFeedBackUUID).toBeNull();
      expect(employeeFeedback.isPublic).toEqual(true);
    });
    it('should throw BadRequestException (findOnePublicForDetail)', async () => {
      const findOneForDetailEmployeeFeedbackDto =
        new FindOneForDetailEmployeeFeedbackDto();
      findOneForDetailEmployeeFeedbackDto.userUUID = user.user.uuid;
      findOneForDetailEmployeeFeedbackDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      findOneForDetailEmployeeFeedbackDto.tongPlaceUUID = generateUUID();
      let isError = null;
      try {
        await service.findOnePublicForDetail(
          findOneForDetailEmployeeFeedbackDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
      );
      isError = null;
      findOneForDetailEmployeeFeedbackDto.userUUID = user.user.uuid;
      findOneForDetailEmployeeFeedbackDto.employeeFeedBackUUID = generateUUID();
      findOneForDetailEmployeeFeedbackDto.tongPlaceUUID = tongPlace.uuid;
      try {
        await service.findOnePublicForDetail(
          findOneForDetailEmployeeFeedbackDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
      );
      isError = null;
      findOneForDetailEmployeeFeedbackDto.userUUID = generateUUID();
      findOneForDetailEmployeeFeedbackDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      findOneForDetailEmployeeFeedbackDto.tongPlaceUUID = tongPlace.uuid;
      try {
        await service.findOnePublicForDetail(
          findOneForDetailEmployeeFeedbackDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
      );
      isError = null;
      findOneForDetailEmployeeFeedbackDto.userUUID = user.user.uuid;
      findOneForDetailEmployeeFeedbackDto.employeeFeedBackUUID =
        afterEmployeeFeedbackList[0].uuid;
      findOneForDetailEmployeeFeedbackDto.tongPlaceUUID = tongPlace.uuid;
      try {
        await service.findOnePublicForDetail(
          findOneForDetailEmployeeFeedbackDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
      );
    });
    it('should return employee feedback (findOneAllForDetailForContractorManager)', async () => {
      const findOneForDetailEmployeeFeedbackDto =
        new FindOneForDetailEmployeeFeedbackDto();
      findOneForDetailEmployeeFeedbackDto.userUUID = user.user.uuid;
      findOneForDetailEmployeeFeedbackDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      findOneForDetailEmployeeFeedbackDto.tongPlaceUUID = tongPlace.uuid;
      const employeeFeedback =
        await service.findOneAllForDetailForContractorManager(
          findOneForDetailEmployeeFeedbackDto,
        );
      expect(employeeFeedback).toBeDefined();
      expect(employeeFeedback).not.toBeNull();
      expect(employeeFeedback.beforeFeedBackUUID).toBeNull();
      expect(employeeFeedback.author).toBeInstanceOf(User);
      expect(employeeFeedback.images).toBeInstanceOf(Array<File>);
      expect(employeeFeedback.tongPlace).toBeInstanceOf(TongPlace);
    });
    it('should throw BadRequestException (findOneAllForDetailForContractorManager)', async () => {
      const findOneForDetailEmployeeFeedbackDto =
        new FindOneForDetailEmployeeFeedbackDto();
      let isError = null;
      findOneForDetailEmployeeFeedbackDto.userUUID = user.user.uuid;
      findOneForDetailEmployeeFeedbackDto.employeeFeedBackUUID = generateUUID();
      findOneForDetailEmployeeFeedbackDto.tongPlaceUUID = tongPlace.uuid;
      try {
        await service.findOneAllForDetailForContractorManager(
          findOneForDetailEmployeeFeedbackDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
      );
      isError = null;
      findOneForDetailEmployeeFeedbackDto.userUUID = user.user.uuid;
      findOneForDetailEmployeeFeedbackDto.employeeFeedBackUUID =
        afterEmployeeFeedbackList[0].uuid;
      findOneForDetailEmployeeFeedbackDto.tongPlaceUUID = tongPlace.uuid;
      try {
        await service.findOneAllForDetailForContractorManager(
          findOneForDetailEmployeeFeedbackDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
      );
      isError = null;
      findOneForDetailEmployeeFeedbackDto.userUUID = user.user.uuid;
      findOneForDetailEmployeeFeedbackDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      findOneForDetailEmployeeFeedbackDto.tongPlaceUUID = generateUUID();
      try {
        await service.findOneAllForDetailForContractorManager(
          findOneForDetailEmployeeFeedbackDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid `,
      );
    });
  });
  describe(`${EmployeeFeedbackService.name} togglePublicState, updateEmployeeFeedbackInformation spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;

    const employeeFeedBackDataSize = 40;
    let beforeEmployeeFeedbackList;
    let afterEmployeeFeedbackList;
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

      const createBeforeEmployeeFeedBackParamsList = Array.from(
        { length: employeeFeedBackDataSize },
        (k, v) => {
          const paramsDto = new CreateEmployeeFeedbackDto();
          paramsDto.tongPlaceUUID = tongPlace.uuid;
          paramsDto.content = `종사자 처리전 의견청취 내용${genNumberStringTwoPad(
            k,
            v,
          )}`;
          paramsDto.isProcessing = true;
          paramsDto.authorUUID = user.user.uuid;
          paramsDto.permissionProfileType =
            PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile;
          paramsDto.permissionProfileUUID = userTongPlacePermissionProfile.uuid;
          paramsDto.images = [
            'https://example.com/images/1.jpg',
            'https://example.com/images/2.jpg',
            'https://example.com/images/3.jpg',
          ];
          return paramsDto;
        },
      );
      beforeEmployeeFeedbackList = await Promise.all(
        createBeforeEmployeeFeedBackParamsList.map((params) =>
          service.create(params),
        ),
      );
      const createAfterEmployeeFeedBackParamsList =
        createBeforeEmployeeFeedBackParamsList.map((param, index) => {
          const afterEmployeeFeedBackDto = new CreateAfterEmployeeFeedbackDto({
            ...param,
            riskType: param.riskType,
            beforeFeedBackUUID: beforeEmployeeFeedbackList[index].uuid,
          });
          return afterEmployeeFeedBackDto;
        });
      afterEmployeeFeedbackList = await Promise.all(
        createAfterEmployeeFeedBackParamsList.map((params) =>
          service.createAfterEmployeeFeedBack(params),
        ),
      );
    });
    it('should return toggled public state employee feedback from togglePublicState', async () => {
      const toggleEmployeeFeedBackPublicStateDto =
        new ToggleEmployeeFeedBackPublicStateDto();
      toggleEmployeeFeedBackPublicStateDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      toggleEmployeeFeedBackPublicStateDto.tongPlaceUUID = tongPlace.uuid;
      const toggledEmployeeFeedBack = await service.togglePublicState(
        toggleEmployeeFeedBackPublicStateDto,
      );
      expect(toggledEmployeeFeedBack).toBeDefined();
      expect(toggledEmployeeFeedBack).not.toBeNull();
      expect(toggledEmployeeFeedBack.isPublic).not.toEqual(
        beforeEmployeeFeedbackList[0].isPublic,
      );
      const secondToggledEmployeeFeedBack = await service.togglePublicState(
        toggleEmployeeFeedBackPublicStateDto,
      );
      expect(secondToggledEmployeeFeedBack).toBeDefined();
      expect(secondToggledEmployeeFeedBack).not.toBeNull();
      expect(secondToggledEmployeeFeedBack.isPublic).toEqual(
        beforeEmployeeFeedbackList[0].isPublic,
      );
    });
    it('should throw BadRequestException from togglePublicState', async () => {
      const toggleEmployeeFeedBackPublicStateDto =
        new ToggleEmployeeFeedBackPublicStateDto();
      toggleEmployeeFeedBackPublicStateDto.employeeFeedBackUUID =
        generateUUID();
      toggleEmployeeFeedBackPublicStateDto.tongPlaceUUID = tongPlace.uuid;
      let isError = null;
      try {
        await service.togglePublicState(toggleEmployeeFeedBackPublicStateDto);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
      );
    });
    it('should return updated employee feedback from updateEmployeeFeedbackInformation', async () => {
      const updateBeforeEmployeeFeedBackInformationDto =
        new UpdateBeforeEmployeeFeedBackInformationDto();
      updateBeforeEmployeeFeedBackInformationDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      updateBeforeEmployeeFeedBackInformationDto.tongPlaceUUID = tongPlace.uuid;
      updateBeforeEmployeeFeedBackInformationDto.content =
        '종사자 의견청취 내용 수정 테스트';
      updateBeforeEmployeeFeedBackInformationDto.isProcessing = true;
      updateBeforeEmployeeFeedBackInformationDto.place =
        '종사자 의견청취 장소 수정 테스트';
      const updatedEmployeeFeedBack =
        await service.updateEmployeeFeedbackInformation(
          updateBeforeEmployeeFeedBackInformationDto,
        );
      expect(updatedEmployeeFeedBack).toBeDefined();
      expect(updatedEmployeeFeedBack).not.toBeNull();
      Object.entries(updateBeforeEmployeeFeedBackInformationDto).forEach(
        ([key, value]) => {
          if (key === 'employeeFeedBackUUID' || key === 'tongPlaceUUID') return;
          expect(updatedEmployeeFeedBack[key]).toEqual(value);
        },
      );
      const updateAfterEmployeeFeedBackInformationDto =
        new UpdateAfterEmployeeFeedBackInformationDto();
      updateAfterEmployeeFeedBackInformationDto.employeeFeedBackUUID =
        afterEmployeeFeedbackList[0].uuid;
      updateAfterEmployeeFeedBackInformationDto.tongPlaceUUID = tongPlace.uuid;
      updateAfterEmployeeFeedBackInformationDto.content =
        '종사자 의견청취 내용 수정 테스트';
      updateAfterEmployeeFeedBackInformationDto.isProcessing = true;
      updateAfterEmployeeFeedBackInformationDto.place =
        '종사자 의견청취 장소 수정 테스트';
      const updatedAfterEmployeeFeedBack =
        await service.updateEmployeeFeedbackInformation(
          updateAfterEmployeeFeedBackInformationDto,
        );
      expect(updatedEmployeeFeedBack).toBeDefined();
      expect(updatedEmployeeFeedBack).not.toBeNull();
      Object.entries(updateAfterEmployeeFeedBackInformationDto).forEach(
        ([key, value]) => {
          if (key === 'employeeFeedBackUUID' || key === 'tongPlaceUUID') return;
          expect(updatedAfterEmployeeFeedBack[key]).toEqual(value);
        },
      );
    });
    it('should throw BadRequestException from updateEmployeeFeedbackInformation', async () => {
      const updateBeforeEmployeeFeedBackInformationDto =
        new UpdateBeforeEmployeeFeedBackInformationDto();
      updateBeforeEmployeeFeedBackInformationDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      updateBeforeEmployeeFeedBackInformationDto.tongPlaceUUID = generateUUID();
      updateBeforeEmployeeFeedBackInformationDto.content =
        '종사자 의견청취 내용 수정 테스트';
      updateBeforeEmployeeFeedBackInformationDto.isProcessing = true;
      updateBeforeEmployeeFeedBackInformationDto.place =
        '종사자 의견청취 장소 수정 테스트';
      let isError = null;
      try {
        await service.updateEmployeeFeedbackInformation(
          updateBeforeEmployeeFeedBackInformationDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
      );
      isError = null;
      updateBeforeEmployeeFeedBackInformationDto.employeeFeedBackUUID =
        generateUUID();
      updateBeforeEmployeeFeedBackInformationDto.tongPlaceUUID = tongPlace.uuid;
      try {
        await service.updateEmployeeFeedbackInformation(
          updateBeforeEmployeeFeedBackInformationDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
      );
      const updateAfterEmployeeFeedBackInformationDto =
        new UpdateAfterEmployeeFeedBackInformationDto();
      updateAfterEmployeeFeedBackInformationDto.employeeFeedBackUUID =
        afterEmployeeFeedbackList[0].uuid;
      updateAfterEmployeeFeedBackInformationDto.tongPlaceUUID = generateUUID();
      updateAfterEmployeeFeedBackInformationDto.content =
        '종사자 의견청취 내용 수정 테스트';
      updateAfterEmployeeFeedBackInformationDto.isProcessing = true;
      updateAfterEmployeeFeedBackInformationDto.place =
        '종사자 의견청취 장소 수정 테스트';
      isError = null;
      try {
        await service.updateEmployeeFeedbackInformation(
          updateAfterEmployeeFeedBackInformationDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
      );
      isError = null;
      updateAfterEmployeeFeedBackInformationDto.employeeFeedBackUUID =
        generateUUID();
      updateAfterEmployeeFeedBackInformationDto.tongPlaceUUID = tongPlace.uuid;
      try {
        await service.updateEmployeeFeedbackInformation(
          updateAfterEmployeeFeedBackInformationDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employeeFeedBackUUID`,
      );

      isError = null;
      try {
        await service.updateEmployeeFeedbackInformation({} as any);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} unsupported update params.`,
      );
    });
  });
  describe(`${EmployeeFeedbackService.name} removeEmployeeFeedBackByContractorManager spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;

    const employeeFeedBackDataSize = 40;
    let beforeEmployeeFeedbackList;
    let afterEmployeeFeedbackList;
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

      const createBeforeEmployeeFeedBackParamsList = Array.from(
        { length: employeeFeedBackDataSize },
        (k, v) => {
          const paramsDto = new CreateEmployeeFeedbackDto();
          paramsDto.tongPlaceUUID = tongPlace.uuid;
          paramsDto.content = `종사자 처리전 의견청취 내용${genNumberStringTwoPad(
            k,
            v,
          )}`;
          paramsDto.isProcessing = true;
          paramsDto.authorUUID = user.user.uuid;
          paramsDto.permissionProfileType =
            PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile;
          paramsDto.permissionProfileUUID = userTongPlacePermissionProfile.uuid;
          paramsDto.images = [
            'https://example.com/images/1.jpg',
            'https://example.com/images/2.jpg',
            'https://example.com/images/3.jpg',
          ];
          return paramsDto;
        },
      );
      beforeEmployeeFeedbackList = await Promise.all(
        createBeforeEmployeeFeedBackParamsList.map((params) =>
          service.create(params),
        ),
      );
      const createAfterEmployeeFeedBackParamsList =
        createBeforeEmployeeFeedBackParamsList.map((param, index) => {
          return new CreateAfterEmployeeFeedbackDto({
            ...param,
            riskType: param.riskType,
            beforeFeedBackUUID: beforeEmployeeFeedbackList[index].uuid,
          });
        });
      afterEmployeeFeedbackList = await Promise.all(
        createAfterEmployeeFeedBackParamsList.map((params) =>
          service.createAfterEmployeeFeedBack(params),
        ),
      );
    });
    it('should return removed employee feedback from removeEmployeeFeedBackByContractorManager', async () => {
      const deleteEmployeeFeedbackDto = new DeleteEmployeeFeedbackDto();
      deleteEmployeeFeedbackDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      deleteEmployeeFeedbackDto.tongPlaceUUID = tongPlace.uuid;
      const removedEmployeeFeedBack =
        await service.removeEmployeeFeedBackByContractorManager(
          deleteEmployeeFeedbackDto,
        );
      expect(removedEmployeeFeedBack).toBeDefined();
      expect(removedEmployeeFeedBack).not.toBeNull();
      expect(removedEmployeeFeedBack.deletedAt).not.toBeNull();
    });
    it('should throw BadRequestException from removeEmployeeFeedBackByContractorManager', async () => {
      const deleteEmployeeFeedbackDto = new DeleteEmployeeFeedbackDto();
      deleteEmployeeFeedbackDto.employeeFeedBackUUID =
        beforeEmployeeFeedbackList[0].uuid;
      deleteEmployeeFeedbackDto.tongPlaceUUID = generateUUID();
      let isError = null;
      try {
        await service.removeEmployeeFeedBackByContractorManager(
          deleteEmployeeFeedbackDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employee feedback uuid. not exist.`,
      );
      isError = null;
      deleteEmployeeFeedbackDto.employeeFeedBackUUID = generateUUID();
      deleteEmployeeFeedbackDto.tongPlaceUUID = tongPlace.uuid;
      try {
        await service.removeEmployeeFeedBackByContractorManager(
          deleteEmployeeFeedbackDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid employee feedback uuid. not exist.`,
      );
    });
  });
});
