import { addDays } from 'date-fns';
import { Test, TestingModule } from '@nestjs/testing';
import { TongPlaceAttendancesController } from './tong-place-attendances.controller';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlaceAttendancesModule } from './tong-place-attendances.module';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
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
import { UsersController } from '../users/users.controller';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceAttendance } from './entities/tong-place-attendance.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { ContractorsService } from '../contractors/contractors.service';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { delay, Queue } from 'bullmq';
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
import { AddContractorToTongPlaceDto } from '../tong-places/dto/add-contractor-to-tong-place.dto';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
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
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorAttendancesController } from '../contractor-attendances/contractor-attendances.controller';
import { PartnerCompanyAttendancesController } from '../partner-company-attendances/partner-company-attendances.controller';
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
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { AttendanceAccident } from '../attendance-accidents/entities/attendance-accident.entity';
import { DocumentsController } from '../documents/documents.controller';
import { documentsProviders } from '../../group-providers/documents.providers';
import { TongPlacesController } from '../tong-places/tong-places.controller';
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
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from '../documents/schemas/risk-assessment-document.schema';
import {
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
} from '../documents/schemas/first-risk-assessment-document.schema';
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
  RiskFactorCategoryItemDocument,
  RiskFactorCategoryItemSchema,
} from '../risk-categories/schemas/risk-factor-category-item.schema';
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
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { RemoveAttendanceDto } from '../attendances/dto/remove-attendance.dto';
import { app } from 'firebase-admin';
import { SignInUserDto } from '../users/dto/sign-in-user.dto';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import { UpdateTongPlaceAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { CreateFCMMessageTypeDto } from '../emergency-sirens/dto/create-fcm-notification.dto';
import { FcmService } from '../emergency-sirens/fcm.service';
import { SendOccasionalRiskAssessmentDto } from '../documents/dto/send-risk-assessment.dto';
import {
  CreateFCMMessageDto,
  FCMMulticastMessage,
} from '../emergency-sirens/dto/fcm-module-base.dto';
import {
  AndroidMessagePriorityEnum,
  FCMNotificationPriorityEnum,
} from '../emergency-sirens/enum/fcm-android.enum';
import { FcmMessageTypeEnum } from '../emergency-sirens/enum/fcm-message.enum';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TongPlaceAttendancesController', () => {
  let controller: TongPlaceAttendancesController;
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
  let tongPlacesService: TongPlacesService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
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
  let firstConstructionRiskLevelTypeItemModel: Model<FirstConstructionRiskLevelTypeItemDocument>;
  let constructionFrequencyTypeItemModel: Model<ConstructionFrequencyTypeItemDocument>;
  let riskCategoryItemModel: Model<RiskCategoryItemDocument>;

  let majorRiskCategoryItemModel: Model<MajorRiskCategoryItemDocument>;
  let subRiskCategoryItemModel: Model<SubRiskCategoryItemDocument>;
  let riskFactorCategoryItemModel: Model<RiskFactorCategoryItemDocument>;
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
      controllers: [
        DocumentsController,
        TongPlacesController,
        TongPlaceAttendancesController,
        UsersController,
        PartnerCompaniesController,
        ContractorAttendancesController,
        PartnerCompanyAttendancesController,
      ],
      providers: [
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
        RemoLoggerModule.register(new Logger(TongPlaceAttendancesModule.name)),
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();
    controller = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    fcmService = module.get<FcmService>(FcmService);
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
    riskFactorCategoryItemModel = module.get<
      Model<RiskFactorCategoryItemDocument>
    >(RiskFactorCategoryItemSchema.getModelInjectName());
    riskCounterMeasureCategoryItemModel = module.get<
      Model<RiskCounterMeasureCategoryItemDocument>
    >(RiskCounterMeasureCategoryItemSchema.getModelInjectName());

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

  describe(`${TongPlaceAttendancesController.name} removeTongPlaceAttendance spec`, () => {
    let signInUser: createTestUserResult;
    let contractor: Contractor;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      await profilesRepository.update(
        { owner: { uuid: signInUser.user.uuid } },
        { birthDay: new Date('1910-01-01') },
      );
      const signInParams = new SignInUserDto();
      signInParams.phone = '01011112222';
      signInParams.password = '123456';
      signInUser = await usersController.signInUser(signInParams);
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve(true);
      });

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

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

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    describe(`첫출근 승인 안 받은 상태 (attendance, attendanceInfo삭제)`, () => {
      it(`affiliatedCompanyType CONTRACTOR: should return success remove tong place attendance`, async () => {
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = contractor.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.contractorUUID = contractor.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          contractorAttendance,
          contractorAttendanceInfo,
          contractorAttendanceCount,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          tongPlaceAttendanceCount,
        ] = await Promise.all([
          contractorAttendancesRepository.findOne({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceInfosRepository.findOne({
            where: {
              contractorUUID: Equal(contractor.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceCountsRepository.findOne({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.findOne({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(contractorAttendance).not.toBeNull();
        expect(contractorAttendanceInfo).not.toBeNull();
        expect(contractorAttendanceCount.counting).toEqual(0);
        expect(tongPlaceAttendance).not.toBeNull();
        expect(tongPlaceAttendanceInfo).not.toBeNull();
        expect(tongPlaceAttendanceCount.counting).toEqual(0);

        const result = await controller.removeTongPlaceAttendance(
          new RemoveAttendanceDto({
            tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        expect(result.uuid).toEqual(tongPlaceAttendance.uuid);
        const [
          afterRemoveContractorAttendance,
          afterRemoveContractorAttendanceInfo,
          afterRemoveContractorAttendanceCount,
          afterRemoveTongPlaceAttendance,
          afterRemoveTongPlaceAttendanceInfo,
          afterRemoveTongPlaceAttendanceCount,
        ] = await Promise.all([
          contractorAttendancesRepository.findOne({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceInfosRepository.findOne({
            where: {
              contractorUUID: Equal(contractor.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceCountsRepository.findOne({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.findOne({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(afterRemoveContractorAttendance).toBeNull();
        expect(afterRemoveContractorAttendanceInfo).toBeNull();
        expect(afterRemoveContractorAttendanceCount.counting).toEqual(0);
        expect(afterRemoveTongPlaceAttendance).toBeNull();
        expect(afterRemoveTongPlaceAttendanceInfo).toBeNull();
        expect(afterRemoveTongPlaceAttendanceCount.counting).toEqual(0);
      });
      it(`affiliatedCompanyType PARTNER_COMPANY: should return success remove tong place attendance`, async () => {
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        body.affiliatedCompany = partnerCompany.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          partnerCompanyAttendanceCount,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          tongPlaceAttendanceCount,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.findOne({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              partnerCompanyUUID: Equal(partnerCompany.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceCountsRepository.findOne({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.findOne({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(partnerCompanyAttendance).not.toBeNull();
        expect(partnerCompanyAttendanceInfo).not.toBeNull();
        expect(partnerCompanyAttendanceCount.counting).toEqual(0);
        expect(tongPlaceAttendance).not.toBeNull();
        expect(tongPlaceAttendanceInfo).not.toBeNull();
        expect(tongPlaceAttendanceCount.counting).toEqual(0);

        const result = await controller.removeTongPlaceAttendance(
          new RemoveAttendanceDto({
            tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        expect(result.uuid).toEqual(tongPlaceAttendance.uuid);
        const [
          afterRemovePartnerCompanyAttendance,
          afterRemovePartnerCompanyAttendanceInfo,
          afterRemovePartnerCompanyAttendanceCount,
          afterRemoveTongPlaceAttendance,
          afterRemoveTongPlaceAttendanceInfo,
          afterRemoveTongPlaceAttendanceCount,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.findOne({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              partnerCompanyUUID: Equal(partnerCompany.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceCountsRepository.findOne({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.findOne({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(afterRemovePartnerCompanyAttendance).toBeNull();
        expect(afterRemovePartnerCompanyAttendanceInfo).toBeNull();
        expect(afterRemovePartnerCompanyAttendanceCount.counting).toEqual(0);
        expect(afterRemoveTongPlaceAttendance).toBeNull();
        expect(afterRemoveTongPlaceAttendanceInfo).toBeNull();
        expect(afterRemoveTongPlaceAttendanceCount.counting).toEqual(0);
      });
    });
    describe(`첫출근 승인 받은 상태 (attendance, attendanceInfo삭제, count 감소)`, () => {
      it(`affiliatedCompanyType CONTRACTOR: should return success remove tong place attendance`, async () => {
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = contractor.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.contractorUUID = contractor.uuid;
        body.isAttendanceApprovedForceTrue = true;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          contractorAttendance,
          contractorAttendanceInfo,
          contractorAttendanceCount,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          tongPlaceAttendanceCount,
        ] = await Promise.all([
          contractorAttendancesRepository.findOne({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceInfosRepository.findOne({
            where: {
              contractorUUID: Equal(contractor.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceCountsRepository.findOne({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.findOne({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(contractorAttendance).not.toBeNull();
        expect(contractorAttendanceInfo).not.toBeNull();
        expect(contractorAttendanceCount.counting).toEqual(1);
        expect(tongPlaceAttendance).not.toBeNull();
        expect(tongPlaceAttendanceInfo).not.toBeNull();
        expect(tongPlaceAttendanceCount.counting).toEqual(1);

        const result = await controller.removeTongPlaceAttendance(
          new RemoveAttendanceDto({
            tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        expect(result.uuid).toEqual(tongPlaceAttendance.uuid);
        const [
          afterRemoveContractorAttendance,
          afterRemoveContractorAttendanceInfo,
          afterRemoveContractorAttendanceCount,
          afterRemoveTongPlaceAttendance,
          afterRemoveTongPlaceAttendanceInfo,
          afterRemoveTongPlaceAttendanceCount,
        ] = await Promise.all([
          contractorAttendancesRepository.findOne({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceInfosRepository.findOne({
            where: {
              contractorUUID: Equal(contractor.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceCountsRepository.findOne({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.findOne({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(afterRemoveContractorAttendance).toBeNull();
        expect(afterRemoveContractorAttendanceInfo).toBeNull();
        expect(afterRemoveContractorAttendanceCount.counting).toEqual(0);
        Object.entries(afterRemoveContractorAttendanceCount).forEach(
          ([key, value]) => {
            if (key.includes('Counting')) {
              expect(value).toEqual(0);
            }
          },
        );
        expect(afterRemoveTongPlaceAttendance).toBeNull();
        expect(afterRemoveTongPlaceAttendanceInfo).toBeNull();
        expect(afterRemoveTongPlaceAttendanceCount.counting).toEqual(0);
        Object.entries(afterRemoveTongPlaceAttendanceCount).forEach(
          ([key, value]) => {
            if (key.includes('Counting')) {
              expect(value).toEqual(0);
            }
          },
        );
      });
      it(`affiliatedCompanyType PARTNER_COMPANY: should return success remove tong place attendance`, async () => {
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        body.affiliatedCompany = contractor.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.isAttendanceApprovedForceTrue = true;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          partnerCompanyAttendanceCount,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          tongPlaceAttendanceCount,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.findOne({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              partnerCompanyUUID: Equal(partnerCompany.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceCountsRepository.findOne({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.findOne({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(partnerCompanyAttendance).not.toBeNull();
        expect(partnerCompanyAttendanceInfo).not.toBeNull();
        expect(partnerCompanyAttendanceCount.counting).toEqual(1);
        expect(tongPlaceAttendance).not.toBeNull();
        expect(tongPlaceAttendanceInfo).not.toBeNull();
        expect(tongPlaceAttendanceCount.counting).toEqual(1);

        const result = await controller.removeTongPlaceAttendance(
          new RemoveAttendanceDto({
            tongPlaceAttendanceUUID: tongPlaceAttendance.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        expect(result.uuid).toEqual(tongPlaceAttendance.uuid);
        const [
          afterRemovePartnerCompanyAttendance,
          afterRemovePartnerCompanyAttendanceInfo,
          afterRemovePartnerCompanyAttendanceCount,
          afterRemoveTongPlaceAttendance,
          afterRemoveTongPlaceAttendanceInfo,
          afterRemoveTongPlaceAttendanceCount,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.findOne({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceInfosRepository.findOne({
            where: {
              partnerCompanyUUID: Equal(partnerCompany.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceCountsRepository.findOne({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.findOne({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.findOne({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(afterRemovePartnerCompanyAttendance).toBeNull();
        expect(afterRemovePartnerCompanyAttendanceInfo).toBeNull();
        expect(afterRemovePartnerCompanyAttendanceCount.counting).toEqual(0);
        Object.entries(afterRemovePartnerCompanyAttendanceCount).forEach(
          ([key, value]) => {
            if (key.includes('Counting')) {
              expect(value).toEqual(0);
            }
          },
        );
        expect(afterRemoveTongPlaceAttendance).toBeNull();
        expect(afterRemoveTongPlaceAttendanceInfo).toBeNull();
        expect(afterRemoveTongPlaceAttendanceCount.counting).toEqual(0);
        Object.entries(afterRemoveTongPlaceAttendanceCount).forEach(
          ([key, value]) => {
            if (key.includes('Counting')) {
              expect(value).toEqual(0);
            }
          },
        );
      });
    });
    describe(`첫출근 아니고 승인 안 받은 상태 (attendance삭제, attendanceInfo 수정)`, () => {
      it(`affiliatedCompanyType CONTRACTOR: should return success remove tong place attendance`, async () => {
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = addDays(new Date(), -1);
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = contractor.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.contractorUUID = contractor.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        await controller.approveTongPlaceAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateTongPlaceAttendanceApproveDto({
            targetDay: addDays(new Date(), -1),
            tongPlaceUUID: tongPlace.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );

        body.attendanceTime = new Date();
        const secondAttendance = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          contractorAttendance,
          contractorAttendanceInfo,
          contractorAttendanceCount,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          tongPlaceAttendanceCount,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceInfosRepository.find({
            where: {
              contractorUUID: Equal(contractor.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceCountsRepository.find({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.find({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(contractorAttendance).toHaveLength(2);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(contractorAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          contractorAttendanceInfo[0].lastAttendanceTime,
        );
        expect(contractorAttendanceCount).toHaveLength(2);
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          tongPlaceAttendanceInfo[0].lastAttendanceTime,
        );
        expect(tongPlaceAttendanceCount).toHaveLength(2);

        const result = await controller.removeTongPlaceAttendance(
          new RemoveAttendanceDto({
            tongPlaceAttendanceUUID: secondAttendance.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        expect(result.uuid).toEqual(secondAttendance.uuid);
        const [
          afterRemoveContractorAttendance,
          afterRemoveContractorAttendanceInfo,
          afterRemoveTongPlaceAttendance,
          afterRemoveTongPlaceAttendanceInfo,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceInfosRepository.find({
            where: {
              contractorUUID: Equal(contractor.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendancesRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.find({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
        ]);
        expect(afterRemoveContractorAttendance).toHaveLength(1);
        expect(
          afterRemoveContractorAttendanceInfo[0].firstAttendanceTime,
        ).toEqual(afterRemoveContractorAttendanceInfo[0].lastAttendanceTime);
        expect(afterRemoveTongPlaceAttendance).toHaveLength(1);
        expect(
          afterRemoveTongPlaceAttendanceInfo[0].firstAttendanceTime,
        ).toEqual(afterRemoveTongPlaceAttendanceInfo[0].lastAttendanceTime);
      });
      it(`affiliatedCompanyType PARTNER_COMPANY: should return success remove tong place attendance`, async () => {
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = addDays(new Date(), -1);
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        body.affiliatedCompany = contractor.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        await controller.approveTongPlaceAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateTongPlaceAttendanceApproveDto({
            targetDay: addDays(new Date(), -1),
            tongPlaceUUID: tongPlace.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );

        body.attendanceTime = new Date();
        const secondAttendance = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          partnerCompanyAttendanceCount,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          tongPlaceAttendanceCount,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceInfosRepository.find({
            where: {
              partnerCompanyUUID: Equal(partnerCompany.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceCountsRepository.find({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
          tongPlaceAttendancesRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.find({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
          }),
        ]);
        expect(partnerCompanyAttendance).toHaveLength(2);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          partnerCompanyAttendanceInfo[0].lastAttendanceTime,
        );
        expect(partnerCompanyAttendanceCount).toHaveLength(2);
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          tongPlaceAttendanceInfo[0].lastAttendanceTime,
        );
        expect(tongPlaceAttendanceCount).toHaveLength(2);

        const result = await controller.removeTongPlaceAttendance(
          new RemoveAttendanceDto({
            tongPlaceAttendanceUUID: secondAttendance.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        expect(result.uuid).toEqual(secondAttendance.uuid);
        const [
          afterRemovePartnerCompanyAttendance,
          afterRemovePartnerCompanyAttendanceInfo,
          afterRemoveTongPlaceAttendance,
          afterRemoveTongPlaceAttendanceInfo,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceInfosRepository.find({
            where: {
              partnerCompanyUUID: Equal(partnerCompany.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendancesRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.find({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
        ]);
        expect(afterRemovePartnerCompanyAttendance).toHaveLength(1);
        expect(
          afterRemovePartnerCompanyAttendanceInfo[0].firstAttendanceTime,
        ).toEqual(
          afterRemovePartnerCompanyAttendanceInfo[0].lastAttendanceTime,
        );
        expect(afterRemoveTongPlaceAttendance).toHaveLength(1);
        expect(
          afterRemoveTongPlaceAttendanceInfo[0].firstAttendanceTime,
        ).toEqual(afterRemoveTongPlaceAttendanceInfo[0].lastAttendanceTime);
      });
    });
    describe(`첫출근 아니고 승인 받은 상태 (attendance삭제, attendanceInfo수정, count 감소)`, () => {
      it(`affiliatedCompanyType CONTRACTOR: should return success remove tong place attendance`, async () => {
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = addDays(new Date(), -1);
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = contractor.name;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.contractorUUID = contractor.uuid;
        body.isAttendanceApprovedForceTrue = true;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        body.attendanceTime = new Date();
        const secondAttendance = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          contractorAttendance,
          contractorAttendanceInfo,
          contractorAttendanceCount,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          tongPlaceAttendanceCount,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceInfosRepository.find({
            where: {
              contractorUUID: Equal(contractor.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceCountsRepository.find({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlaceAttendancesRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.find({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
            order: {
              targetDay: 'DESC',
            },
          }),
        ]);
        expect(contractorAttendance).toHaveLength(2);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(contractorAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          contractorAttendanceInfo[0].lastAttendanceTime,
        );
        expect(contractorAttendanceCount[0].counting).toEqual(1);
        expect(contractorAttendanceCount).toHaveLength(2);
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          tongPlaceAttendanceInfo[0].lastAttendanceTime,
        );
        expect(tongPlaceAttendanceCount).toHaveLength(2);
        expect(tongPlaceAttendanceCount[0].counting).toEqual(1);
        const result = await controller.removeTongPlaceAttendance(
          new RemoveAttendanceDto({
            tongPlaceAttendanceUUID: secondAttendance.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        expect(result.uuid).toEqual(secondAttendance.uuid);
        const [
          afterRemoveContractorAttendance,
          afterRemoveContractorAttendanceInfo,
          afterRemoveContractorAttendanceCount,
          afterRemoveTongPlaceAttendance,
          afterRemoveTongPlaceAttendanceInfo,
          afterRemoveTongPlaceAttendanceCount,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceInfosRepository.find({
            where: {
              contractorUUID: Equal(contractor.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          contractorAttendanceCountsRepository.find({
            where: {
              contractor: Equal(contractor.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlaceAttendancesRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.find({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
            order: {
              targetDay: 'DESC',
            },
          }),
        ]);
        expect(afterRemoveContractorAttendance).toHaveLength(1);
        expect(
          afterRemoveContractorAttendanceInfo[0].firstAttendanceTime,
        ).toEqual(afterRemoveContractorAttendanceInfo[0].lastAttendanceTime);
        Object.entries(afterRemoveContractorAttendanceCount[0]).forEach(
          ([key, value]) => {
            if (key.includes('Counting')) {
              expect(value).toEqual(0);
            }
          },
        );
        expect(afterRemoveTongPlaceAttendance).toHaveLength(1);
        expect(
          afterRemoveTongPlaceAttendanceInfo[0].firstAttendanceTime,
        ).toEqual(afterRemoveTongPlaceAttendanceInfo[0].lastAttendanceTime);
        Object.entries(afterRemoveTongPlaceAttendanceCount[0]).forEach(
          ([key, value]) => {
            if (key.includes('Counting')) {
              expect(value).toEqual(0);
            }
          },
        );
      });
      it(`affiliatedCompanyType PARTNER_COMPANY: should return success remove tong place attendance`, async () => {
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = addDays(new Date(), -1);
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        body.affiliatedCompany = contractor.name;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.isAttendanceApprovedForceTrue = true;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        body.attendanceTime = new Date();
        const secondAttendance = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          partnerCompanyAttendanceCount,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          tongPlaceAttendanceCount,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceInfosRepository.find({
            where: {
              partnerCompanyUUID: Equal(partnerCompany.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceCountsRepository.find({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlaceAttendancesRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.find({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
            order: {
              targetDay: 'DESC',
            },
          }),
        ]);
        expect(partnerCompanyAttendance).toHaveLength(2);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          partnerCompanyAttendanceInfo[0].lastAttendanceTime,
        );
        expect(partnerCompanyAttendanceCount[0].counting).toEqual(1);
        expect(partnerCompanyAttendanceCount).toHaveLength(2);
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          tongPlaceAttendanceInfo[0].lastAttendanceTime,
        );
        expect(tongPlaceAttendanceCount).toHaveLength(2);
        expect(tongPlaceAttendanceCount[0].counting).toEqual(1);
        const result = await controller.removeTongPlaceAttendance(
          new RemoveAttendanceDto({
            tongPlaceAttendanceUUID: secondAttendance.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        expect(result.uuid).toEqual(secondAttendance.uuid);
        const [
          afterRemovePartnerCompanyAttendance,
          afterRemovePartnerCompanyAttendanceInfo,
          afterRemovePartnerCompanyAttendanceCount,
          afterRemoveTongPlaceAttendance,
          afterRemoveTongPlaceAttendanceInfo,
          afterRemoveTongPlaceAttendanceCount,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceInfosRepository.find({
            where: {
              partnerCompanyUUID: Equal(partnerCompany.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          partnerCompanyAttendanceCountsRepository.find({
            where: {
              partnerCompany: Equal(partnerCompany.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlaceAttendancesRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
              user: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceInfosRepository.find({
            where: {
              tongPlaceUUID: Equal(tongPlace.uuid),
              userUUID: Equal(signInUser.user.uuid),
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            where: {
              tongPlace: Equal(tongPlace.uuid),
            },
            order: {
              targetDay: 'DESC',
            },
          }),
        ]);
        expect(afterRemovePartnerCompanyAttendance).toHaveLength(1);
        expect(
          afterRemovePartnerCompanyAttendanceInfo[0].firstAttendanceTime,
        ).toEqual(
          afterRemovePartnerCompanyAttendanceInfo[0].lastAttendanceTime,
        );
        Object.entries(afterRemovePartnerCompanyAttendanceCount[0]).forEach(
          ([key, value]) => {
            if (key.includes('Counting')) {
              expect(value).toEqual(0);
            }
          },
        );
        expect(afterRemoveTongPlaceAttendance).toHaveLength(1);
        expect(
          afterRemoveTongPlaceAttendanceInfo[0].firstAttendanceTime,
        ).toEqual(afterRemoveTongPlaceAttendanceInfo[0].lastAttendanceTime);
        Object.entries(afterRemoveTongPlaceAttendanceCount[0]).forEach(
          ([key, value]) => {
            if (key.includes('Counting')) {
              expect(value).toEqual(0);
            }
          },
        );
      });
    });
  });
  describe(`${TongPlaceAttendancesController.name} createModifyTongPlaceAttendance spec`, () => {
    let signInUser: createTestUserResult;
    let contractor: Contractor;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve(true);
      });

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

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

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = signInUser.user.uuid;
      team = await teamsService.createTeam(teamParams);

      /**
       * fcm mocking
       */
      const messageTypeDto = new CreateFCMMessageTypeDto();
      const androidDeviceToken = signInUser.user.deviceToken;
      const appleDeviceToken = signInUser.user.appleDeviceToken;
      const webDeviceToken = signInUser.user.webDeviceToken;
      messageTypeDto.tokens = [
        androidDeviceToken,
        appleDeviceToken,
        webDeviceToken,
      ].filter((value) => value !== null && value !== undefined);
      const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
        resourceType: 'OccasionalRiskAssessmentDocument',
        data: { _id: '507f1f77bcf86cd799439011' } as any,
      });
      const messageParam =
        new CreateFCMMessageDto<OccasionalRiskAssessmentDocument>();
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
      )) as FCMMulticastMessage<OccasionalRiskAssessmentDocument>;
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
    });
    it(`should return success modify affiliated company (최초 출근일 떄)`, async () => {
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

      // 첫 번째 출근
      const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
      attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
      attendanceBody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      attendanceBody.affiliatedCompany = contractor.name;
      attendanceBody.attendanceApproved = false;
      attendanceBody.teamUUID = team.uuid;
      attendanceBody.jobTitleUUID = jobTitle.uuid;
      attendanceBody.tongPlaceUUID = tongPlace.uuid;
      attendanceBody.contractorUUID = contractor.uuid;
      await controller.createTongPlaceAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );

      const newAttendanceBody = new CreateTongPlaceAttendanceBodyDto();
      newAttendanceBody.attendanceTime = new Date('2024-01-18T08:13:56.419Z');
      newAttendanceBody.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      newAttendanceBody.affiliatedCompany = partnerCompany.name;
      newAttendanceBody.attendanceApproved = false;
      newAttendanceBody.teamUUID = team.uuid;
      newAttendanceBody.jobTitleUUID = jobTitle.uuid;
      newAttendanceBody.tongPlaceUUID = tongPlace.uuid;
      newAttendanceBody.partnerCompanyUUID = partnerCompany.uuid;
      const result = await controller.createModifyTongPlaceAttendance(
        tongPlace.uuid,
        newAttendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(newAttendanceBody).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(result[key]).toEqual(value);
      });

      const [
        contractorAttendance,
        contractorAttendanceInfo,
        partnerCompanyAttendance,
        partnerCompanyAttendanceInfo,
        tongPlaceAttendance,
        tongPlaceAttendanceInfo,
      ] = await Promise.all([
        contractorAttendancesRepository.find(),
        contractorAttendanceInfosRepository.find(),
        partnerCompanyAttendancesRepository.find(),
        partnerCompanyAttendanceInfosRepository.find(),
        tongPlaceAttendancesRepository.find(),
        tongPlaceAttendanceInfosRepository.find(),
      ]);
      expect(contractorAttendance).toHaveLength(0);
      expect(contractorAttendanceInfo).toHaveLength(0);
      expect(partnerCompanyAttendance).toHaveLength(1);
      expect(partnerCompanyAttendanceInfo).toHaveLength(1);
      expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
        newAttendanceBody.attendanceTime,
      );
      expect(tongPlaceAttendance).toHaveLength(1);
      expect(tongPlaceAttendanceInfo).toHaveLength(1);
      expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
        newAttendanceBody.attendanceTime,
      );
    });
    it(`should return success modify affiliated company (최초 출근이 아닐 때)`, async () => {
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

      // 첫 번째 출근
      const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
      attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
      attendanceBody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      attendanceBody.affiliatedCompany = contractor.name;
      attendanceBody.attendanceApproved = false;
      attendanceBody.teamUUID = team.uuid;
      attendanceBody.jobTitleUUID = jobTitle.uuid;
      attendanceBody.tongPlaceUUID = tongPlace.uuid;
      attendanceBody.contractorUUID = contractor.uuid;
      await controller.createTongPlaceAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      await controller.approveTongPlaceAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        new UpdateTongPlaceAttendanceApproveDto({
          targetDay: new Date('2024-01-18T05:13:56.419Z'),
          tongPlaceUUID: tongPlace.uuid,
        }),
        mockContext.switchToHttp().getRequest() as any,
      );

      attendanceBody.attendanceTime = new Date('2024-01-19T05:13:56.419Z');
      await controller.createTongPlaceAttendanceWithLatestAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );

      const newAttendanceBody = new CreateTongPlaceAttendanceBodyDto();
      newAttendanceBody.attendanceTime = new Date('2024-01-19T08:13:56.419Z');
      newAttendanceBody.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      newAttendanceBody.affiliatedCompany = partnerCompany.name;
      newAttendanceBody.attendanceApproved = false;
      newAttendanceBody.teamUUID = team.uuid;
      newAttendanceBody.jobTitleUUID = jobTitle.uuid;
      newAttendanceBody.tongPlaceUUID = tongPlace.uuid;
      newAttendanceBody.partnerCompanyUUID = partnerCompany.uuid;
      const result = await controller.createModifyTongPlaceAttendance(
        tongPlace.uuid,
        newAttendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(newAttendanceBody).forEach(([key, value]) => {
        if (key.includes('UUID') || key === 'isFirstAttendance') return;
        expect(result[key]).toEqual(value);
      });

      const [
        contractorAttendance,
        contractorAttendanceInfo,
        partnerCompanyAttendance,
        partnerCompanyAttendanceInfo,
        tongPlaceAttendance,
        tongPlaceAttendanceInfo,
      ] = await Promise.all([
        contractorAttendancesRepository.find(),
        contractorAttendanceInfosRepository.find(),
        partnerCompanyAttendancesRepository.find(),
        partnerCompanyAttendanceInfosRepository.find(),
        tongPlaceAttendancesRepository.find(),
        tongPlaceAttendanceInfosRepository.find(),
      ]);
      expect(contractorAttendance).toHaveLength(1);
      expect(contractorAttendance[0].attendanceTime).toEqual(
        addDays(attendanceBody.attendanceTime, -1),
      );
      expect(contractorAttendanceInfo[0].lastAttendanceTime).toEqual(
        addDays(attendanceBody.attendanceTime, -1),
      );
      expect(partnerCompanyAttendance).toHaveLength(1);
      expect(partnerCompanyAttendance[0].attendanceTime).toEqual(
        newAttendanceBody.attendanceTime,
      );
      expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
        newAttendanceBody.attendanceTime,
      );
      expect(tongPlaceAttendance).toHaveLength(2);
      expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
        addDays(attendanceBody.attendanceTime, -1),
      );
      expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
        newAttendanceBody.attendanceTime,
      );
      expect(tongPlaceAttendanceInfo[0].affiliatedCompanyType).toEqual(
        newAttendanceBody.affiliatedCompanyType,
      );
      expect(tongPlaceAttendanceInfo[0].affiliatedCompany).toEqual(
        newAttendanceBody.affiliatedCompany,
      );
    });
    it(`BadRequestException already approved attendance`, async () => {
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

      // 첫 번째 출근
      const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
      attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
      attendanceBody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      attendanceBody.affiliatedCompany = contractor.name;
      attendanceBody.attendanceApproved = false;
      attendanceBody.teamUUID = team.uuid;
      attendanceBody.jobTitleUUID = jobTitle.uuid;
      attendanceBody.tongPlaceUUID = tongPlace.uuid;
      attendanceBody.contractorUUID = contractor.uuid;
      await controller.createTongPlaceAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      await controller.approveTongPlaceAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        new UpdateTongPlaceAttendanceApproveDto({
          targetDay: new Date('2024-01-18T05:13:56.419Z'),
          tongPlaceUUID: tongPlace.uuid,
        }),
        mockContext.switchToHttp().getRequest() as any,
      );

      let isError = null;
      try {
        const newAttendanceBody = new CreateTongPlaceAttendanceBodyDto();
        newAttendanceBody.attendanceTime = new Date('2024-01-18T08:13:56.419Z');
        newAttendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        newAttendanceBody.affiliatedCompany = partnerCompany.name;
        newAttendanceBody.attendanceApproved = false;
        newAttendanceBody.teamUUID = team.uuid;
        newAttendanceBody.jobTitleUUID = jobTitle.uuid;
        newAttendanceBody.tongPlaceUUID = tongPlace.uuid;
        newAttendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createModifyTongPlaceAttendance(
          tongPlace.uuid,
          newAttendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} already approved attendance.`,
      );
    });
    it(`should return success modify affiliated company (현장 변경)`, async () => {
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강남';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모모';
      body.contractorBusinessRegisterNumber = '123-56-78943';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      const newTongPlace = await tongPlacesService.createTongPlace(
        tongPlaceParams,
      );

      await tongPlacesRepository.update(
        { uuid: newTongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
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

      // 첫 번째 출근
      const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
      attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
      attendanceBody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      attendanceBody.affiliatedCompany = contractor.name;
      attendanceBody.attendanceApproved = false;
      attendanceBody.teamUUID = team.uuid;
      attendanceBody.jobTitleUUID = jobTitle.uuid;
      attendanceBody.tongPlaceUUID = tongPlace.uuid;
      attendanceBody.contractorUUID = contractor.uuid;
      await controller.createTongPlaceAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );

      const newAttendanceBody = new CreateTongPlaceAttendanceBodyDto();
      newAttendanceBody.attendanceTime = new Date('2024-01-18T08:13:56.419Z');
      newAttendanceBody.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      newAttendanceBody.affiliatedCompany = partnerCompany.name;
      newAttendanceBody.attendanceApproved = false;
      newAttendanceBody.teamUUID = team.uuid;
      newAttendanceBody.jobTitleUUID = jobTitle.uuid;
      newAttendanceBody.tongPlaceUUID = newTongPlace.uuid;
      newAttendanceBody.partnerCompanyUUID = partnerCompany.uuid;
      const result = await controller.createModifyTongPlaceAttendance(
        tongPlace.uuid,
        newAttendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(newAttendanceBody).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(result[key]).toEqual(value);
      });

      const [
        contractorAttendance,
        contractorAttendanceInfo,
        partnerCompanyAttendance,
        partnerCompanyAttendanceInfo,
        tongPlaceAttendance,
        tongPlaceAttendanceInfo,
      ] = await Promise.all([
        contractorAttendancesRepository.find(),
        contractorAttendanceInfosRepository.find(),
        partnerCompanyAttendancesRepository.find(),
        partnerCompanyAttendanceInfosRepository.find(),
        tongPlaceAttendancesRepository.find(),
        tongPlaceAttendanceInfosRepository.find(),
      ]);
      expect(contractorAttendance).toHaveLength(0);
      expect(contractorAttendanceInfo).toHaveLength(0);
      expect(partnerCompanyAttendance).toHaveLength(1);
      expect(partnerCompanyAttendanceInfo).toHaveLength(1);
      expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
        newAttendanceBody.attendanceTime,
      );
      expect(tongPlaceAttendance).toHaveLength(1);
      expect(tongPlaceAttendanceInfo).toHaveLength(1);
      expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
        newAttendanceBody.attendanceTime,
      );
    });
  });
});
