import { Test, TestingModule } from '@nestjs/testing';
import { EmergencySirensService } from './emergency-sirens.service';
import { emergencySirensProviders } from '../../group-providers/emergency-sirens.providers';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { EmergencySirensModule } from './emergency-sirens.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { HttpService } from '@nestjs/axios';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { documentsProviders } from '../../group-providers/documents.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { DataSource, Equal, In, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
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
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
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
import mongoose, { FilterQuery, Model, Types } from 'mongoose';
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
import { DocumentsController } from '../documents/documents.controller';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { app } from 'firebase-admin';
import { FcmService } from './fcm.service';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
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
import {
  CheckHolidayDto,
  CreateEmergencySirenDto,
  CreateEmergencySirenSettingByContractorRoleDto,
} from './dto/create-emergency-siren.dto';
import {
  EmergencySettingsMode,
  EmergencySettingsModeNumber,
} from './enum/emergency-settings.enum';
import * as moment from 'moment-timezone';
import { EmergencySirenSettingsEntity } from './entities/emergency-siren-setting.entity';
import { PointBaseDto } from './dto/remo-coordinate-base.dto';
import { UpdateEmergencySirenSettingDto } from './dto/update-emergency-siren.dto';
import { FilesService } from '../files/files.service';
import { File } from '../files/entities/file.entity';
import { CreateFileDto } from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import {
  FindEmergencySirenSettingDto,
  FindOneEmergencySirenDto,
} from './dto/find-emergency-siren.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { NationalHolidaysService } from '../national-holidays/national-holidays.service';
import { NationalHoliday } from '../national-holidays/entities/national-holiday.entity';
import { NationalHolidaysController } from '../national-holidays/national-holidays.controller';
import { nationalHolidaysProvider } from '../national-holidays/national-holidays.provider';
import { NationalHolidaysModule } from '../national-holidays/national-holidays.module';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../job-titles/job-titles.service';
import {
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import {
  EmergencySirenDocument,
  EmergencySirenSchema,
} from './schemas/emergency-siren.schema';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { AwsModule } from '../../aws/aws.module';
import { AccidentState, AccidentStateName } from './enum/emergency-siren.enum';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { genNumberStringTwoPad } from '../../utils/StringUtil';
import {
  generateAffiliatedCompanyWithPermissionProfile,
  generateJobTitleStringWithPermissionProfile,
} from '../documents/utils/generate-job-title-string';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendancesController } from '../contractor-attendances/contractor-attendances.controller';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
import { UpdateContractorAttendanceApproveDto } from '../attendances/dto/update-attendance-approve.dto';
import { ContractorPermissionProfilesService } from '../contractor-permission-profiles/contractor-permission-profiles.service';
import { PartnerCompanyPermissionProfilesService } from '../partner-company-permission-profiles/partner-company-permission-profiles.service';
import { CreatePartnerCompanyBodyDto } from '../partner-companies/dto/create-partner-company.dto';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import {
  contractorEvacueeCountResultItemType,
  partnerCompanyEvacueeCountResultItemType,
} from './interface/emergency-siren-service-method-return-type';
import { EscapeTargetCursorFilterQueryGenerator } from './filter-query-generators/escape-target-cursor-filter-query-generator';
import { EscapeTargetDocument } from './schemas/escape-target.schema';
import { GetEscapeTargetUsersSpecificOrgDto } from './dto/target-user.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  CursorDirectionEnum,
  MongoCursorWithUpdatedAtDto,
} from '../../base/pageNation';
import { NationalHolidayListDto } from '../national-holidays/dto/get-national-holiday.dto';
import { plainToInstance } from 'class-transformer';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('EmergencySirensService', () => {
  let service: EmergencySirensService;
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

    service = module.get<EmergencySirensService>(EmergencySirensService);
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
  describe(`${EscapeTargetCursorFilterQueryGenerator.name} spec`, () => {
    const cursorFilterQueryGenerator =
      new EscapeTargetCursorFilterQueryGenerator();
    it('should return isEscape condition to FilterQuery and return it', () => {
      const baseQuery: FilterQuery<EscapeTargetDocument> = {};
      const isSetEscapeFilterQuery =
        cursorFilterQueryGenerator.setIsEscapeToFilterQuery(
          baseQuery,
          new GetEscapeTargetUsersSpecificOrgDto({
            emergencySirenId: new Types.ObjectId(),
            tongPlaceUUID: generateUUID(),
            isEscape: true,
          }),
        );
      expect(isSetEscapeFilterQuery).toBeDefined();
      expect(isSetEscapeFilterQuery.isEscape).toEqual(true);
      const isNotSetEscapeFilterQuery =
        cursorFilterQueryGenerator.setIsEscapeToFilterQuery(
          baseQuery,
          new GetEscapeTargetUsersSpecificOrgDto({
            emergencySirenId: new Types.ObjectId(),
            tongPlaceUUID: generateUUID(),
          }),
        );
      expect(isNotSetEscapeFilterQuery).toBeDefined();
      expect(isNotSetEscapeFilterQuery.isEscape).not.toBeDefined();
    });
    it('should return orgUUID condition to FilterQuery and return it', () => {
      const baseQuery: FilterQuery<EscapeTargetDocument> = {};
      const params = new GetEscapeTargetUsersSpecificOrgDto({
        emergencySirenId: new Types.ObjectId(),
        tongPlaceUUID: generateUUID(),
        partnerCompanyUUID: generateUUID(),
        isEscape: true,
      });
      const isPartnerCompanyUUIDSetEscapeFilterQuery =
        cursorFilterQueryGenerator.setOrgUUIDToFilterQuery(baseQuery, params);
      expect(isPartnerCompanyUUIDSetEscapeFilterQuery).toBeDefined();
      expect(
        isPartnerCompanyUUIDSetEscapeFilterQuery.partnerCompanyUUID,
      ).toBeDefined();
      expect(
        isPartnerCompanyUUIDSetEscapeFilterQuery.partnerCompanyUUID,
      ).toEqual(params.partnerCompanyUUID);
      params.contractorUUID = generateUUID();
      const isContractorUUIDSetEscapeFilterQuery =
        cursorFilterQueryGenerator.setOrgUUIDToFilterQuery(baseQuery, params);
      expect(isContractorUUIDSetEscapeFilterQuery).toBeDefined();
      expect(isContractorUUIDSetEscapeFilterQuery.contractorUUID).toBeDefined();
      expect(isContractorUUIDSetEscapeFilterQuery.contractorUUID).toEqual(
        params.contractorUUID,
      );
      expect(
        isContractorUUIDSetEscapeFilterQuery.partnerCompanyUUID,
      ).not.toBeDefined();
      const isNotSetEscapeFilterQuery =
        cursorFilterQueryGenerator.setOrgUUIDToFilterQuery(
          baseQuery,
          new GetEscapeTargetUsersSpecificOrgDto({
            emergencySirenId: new Types.ObjectId(),
            tongPlaceUUID: generateUUID(),
          }),
        );
      expect(isNotSetEscapeFilterQuery).toBeDefined();
      expect(isNotSetEscapeFilterQuery.isEscape).not.toBeDefined();
      expect(isNotSetEscapeFilterQuery.partnerCompanyUUID).not.toBeDefined();
      expect(isNotSetEscapeFilterQuery.contractorUUID).not.toBeDefined();
    });
    it('should return cursor condition to FilterQuery and return it', () => {
      const baseQuery: FilterQuery<EscapeTargetDocument> = {};
      const params = new GetEscapeTargetUsersSpecificOrgDto({
        emergencySirenId: new Types.ObjectId(),
        tongPlaceUUID: generateUUID(),
        partnerCompanyUUID: generateUUID(),
        isEscape: true,
      });
      const isNotSetCursorEscapeFilterQuery =
        cursorFilterQueryGenerator.setCursorToFilterQuery(
          baseQuery,
          params.cursor,
        );
      expect(isNotSetCursorEscapeFilterQuery).toBeDefined();
      expect(isNotSetCursorEscapeFilterQuery._id).not.toBeDefined();
      expect(isNotSetCursorEscapeFilterQuery.updatedAt).not.toBeDefined();
      params.cursor = new MongoCursorWithUpdatedAtDto({
        _id: new Types.ObjectId(),
        updatedAt: new Date(),
        direction: CursorDirectionEnum.after,
      });
      const isSetAfterCursorEscapeFilterQuery =
        cursorFilterQueryGenerator.setCursorToFilterQuery(
          baseQuery,
          params.cursor,
        );
      expect(isSetAfterCursorEscapeFilterQuery).toBeDefined();
      expect(isSetAfterCursorEscapeFilterQuery._id).toBeDefined();
      expect(isSetAfterCursorEscapeFilterQuery._id.$lt).toEqual(
        params.cursor._id,
      );
      expect(isSetAfterCursorEscapeFilterQuery.updatedAt).toBeDefined();
      expect(isSetAfterCursorEscapeFilterQuery.updatedAt.$lte).toEqual(
        params.cursor.updatedAt,
      );
      params.cursor.direction = CursorDirectionEnum.before;
      const isSetBeforeCursorEscapeFilterQuery =
        cursorFilterQueryGenerator.setCursorToFilterQuery(
          baseQuery,
          params.cursor,
        );
      expect(isSetBeforeCursorEscapeFilterQuery).toBeDefined();
      expect(isSetBeforeCursorEscapeFilterQuery._id).toBeDefined();
      expect(isSetBeforeCursorEscapeFilterQuery._id.$gt).toEqual(
        params.cursor._id,
      );
      expect(isSetBeforeCursorEscapeFilterQuery.updatedAt).toBeDefined();
      expect(isSetBeforeCursorEscapeFilterQuery.updatedAt.$gte).toEqual(
        params.cursor.updatedAt,
      );

      delete params.cursor.direction;
      const notSetDirectionButBeforeCursorEscapeFilterQuery =
        cursorFilterQueryGenerator.setCursorToFilterQuery(
          baseQuery,
          params.cursor,
        );
      expect(notSetDirectionButBeforeCursorEscapeFilterQuery).toBeDefined();
      expect(notSetDirectionButBeforeCursorEscapeFilterQuery._id).toBeDefined();
      expect(notSetDirectionButBeforeCursorEscapeFilterQuery._id.$gt).toEqual(
        params.cursor._id,
      );
      expect(
        notSetDirectionButBeforeCursorEscapeFilterQuery.updatedAt,
      ).toBeDefined();
      expect(
        notSetDirectionButBeforeCursorEscapeFilterQuery.updatedAt.$gte,
      ).toEqual(params.cursor.updatedAt);
    });
  });
  describe(`${EmergencySirensService.name} isAllDayMode, isWeekDaysOnlyMode, checkInitiateMode, checkHoliday, isValidInitiateDateParameters spec`, () => {
    it('isAllDayMode should return true when checkMode is NONE or ALL_DAYS)', () => {
      let isAllDayMode = service.isAllDayMode(EmergencySettingsMode.ALL_DAYS);
      expect(isAllDayMode).toEqual(true);
      isAllDayMode = service.isAllDayMode(EmergencySettingsMode.NONE);
      expect(isAllDayMode).toEqual(true);
    });
    it('isWeekDaysOnlyMode should return true when checkMode is only WEEK_DAYS_ONLY', () => {
      let isWeekDaysOnly = service.isWeekDaysOnlyMode(
        EmergencySettingsMode.WEEK_DAYS_ONLY,
      );
      expect(isWeekDaysOnly).toBeTruthy();
      isWeekDaysOnly = service.isWeekDaysOnlyMode(
        EmergencySettingsMode.ALL_DAYS,
      );
      expect(isWeekDaysOnly).toBeFalsy();
      isWeekDaysOnly = service.isWeekDaysOnlyMode(EmergencySettingsMode.NONE);
      expect(isWeekDaysOnly).toBeFalsy();
    });
    it('checkInitiateMode should return InitiateMode option Object', () => {
      let initiateModeOptions = service.checkInitiateMode(
        EmergencySettingsMode.NONE,
      );
      expect(initiateModeOptions).toBeDefined();
      expect(initiateModeOptions.isWeekDaysOnly).toBeFalsy();
      expect(initiateModeOptions.isAllDay).toBeTruthy();
      initiateModeOptions = service.checkInitiateMode(
        EmergencySettingsMode.ALL_DAYS,
      );
      expect(initiateModeOptions).toBeDefined();
      expect(initiateModeOptions.isWeekDaysOnly).toBeFalsy();
      expect(initiateModeOptions.isAllDay).toBeTruthy();
      initiateModeOptions = service.checkInitiateMode(
        EmergencySettingsMode.WEEK_DAYS_ONLY,
      );
      expect(initiateModeOptions).toBeDefined();
      expect(initiateModeOptions.isWeekDaysOnly).toBeTruthy();
      expect(initiateModeOptions.isAllDay).toBeFalsy();
      initiateModeOptions = service.checkInitiateMode(
        undefined as unknown as EmergencySettingsMode,
      );
      expect(initiateModeOptions).toBeDefined();
      expect(initiateModeOptions.isWeekDaysOnly).toBeFalsy();
      expect(initiateModeOptions.isAllDay).toBeFalsy();
    });
    it('checkHoliday should return params. when not holyDay.', async () => {
      const params = new CheckHolidayDto();
      const currentDate = new Date();
      const currentDay = moment
        .tz(currentDate, 'utc')
        .startOf('week')
        .add(3, 'day')
        .toDate();
      const nextDay = moment.tz(currentDay, 'utc').add(1, 'day').toDate();
      params.tongPlaceDayMoment = currentDay;
      params.tongPlaceHoliday = new NationalHolidayListDto();
      params.tongPlaceHoliday.nationalHolliDays = [
        plainToInstance(NationalHoliday, {
          uuid: generateUUID(),
          name: '테스트 공휴일1',
          nationalName: '테스트 나라',
          nationalCode: 'ko-KR',
          holyDayUTC0: nextDay,
          holyDayLocalUTC0: nextDay,
          timeZoneLocale: nextDay,
          createdAt: currentDate,
          updatedAt: currentDate,
        }),
      ];
      const checkHolidayParam = await service.checkHoliday(params);
      expect(checkHolidayParam).toEqual(params);
    });
    it('checkHoliday should return params. when not holyDay.', async () => {
      const params = new CheckHolidayDto();
      const currentDate = new Date();
      const currentDay = moment
        .tz(currentDate, 'utc')
        .startOf('week')
        .add(3, 'day')
        .toDate();
      const nextDay = currentDay;
      params.tongPlaceDayMoment = currentDay;
      params.tongPlaceHoliday = new NationalHolidayListDto();
      params.tongPlaceHoliday.nationalHolliDays = [
        plainToInstance(NationalHoliday, {
          uuid: generateUUID(),
          name: '테스트 공휴일1',
          nationalName: '테스트 나라',
          nationalCode: 'ko-KR',
          holyDayUTC0: nextDay,
          holyDayLocalUTC0: nextDay,
          timeZoneLocale: nextDay,
          createdAt: currentDate,
          updatedAt: currentDate,
        }),
      ];
      let isError = null;
      try {
        await service.checkHoliday(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} cannot create Emergency Siren due to national holiday issue`,
      );
      isError = null;
      params.tongPlaceDayMoment = moment
        .tz(currentDate, 'utc')
        .startOf('week')
        .toDate();
      try {
        await service.checkHoliday(params);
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
    it('isValidInitiateDateParameters should return boolean. when is valid return true, in valid return false', async () => {
      const currentDate = moment
        .tz(new Date(), 'utc')
        .startOf('week')
        .add(1, 'day')
        .toDate();
      const currentDay = moment
        .tz(currentDate, 'utc')
        .startOf('week')
        .add(3, 'day')
        .toDate();
      const nextDay = currentDay;
      let isValid = service.isValidInitiateDateParameters(currentDate, nextDay);
      expect(isValid).toBeTruthy();
      const beforeFromCurrent = moment
        .tz(currentDate, 'utc')
        .startOf('week')
        .subtract(3, 'day')
        .toDate();
      isValid = service.isValidInitiateDateParameters(
        currentDate,
        beforeFromCurrent,
      );
      expect(isValid).toBeFalsy();
    });
  });
  describe(`${EmergencySirensService.name} createSetting / create Emergency Siren / create EscapeTarget / getNameMergedXXXAggregateData spec`, () => {
    const mockUsersSize = 40;
    let provider;
    let user;
    let partnerCompanyOwner;
    let mockUsers;
    let tongPlace;
    let tongPlace2;
    let partnerCompany;
    let contractor;
    let decoded2;
    let jobTitle: JobTitle;
    let team: Team;
    let tongPlaceAttendanceList;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerContractorPermissionProfile: ContractorPermissionProfile;

    let mockUserTongPlaceAttendances;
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
      partnerCompanyOwner = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01044445522',
      );
      mockUsers = await Promise.all(
        Array.from({ length: mockUsersSize }, (k, v) =>
          createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `010111111${genNumberStringTwoPad(k, v)}`,
          ),
        ),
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
      const partnerCompanyOwnerHeaders = new AuthorizationHeaderDTO();
      partnerCompanyOwnerHeaders.authorization =
        partnerCompanyOwner.accessToken;
      const partnerCompanyOwnerDecodedToken: TAuthGuardDataTypes = {};
      partnerCompanyOwnerDecodedToken.user = verifyJWT(
        partnerCompanyOwner.accessToken,
        process.env.JWT_SECRET,
      );
      const createPartnerCompanyBodyDto = new CreatePartnerCompanyBodyDto();
      createPartnerCompanyBodyDto.name = '(주)모리';
      createPartnerCompanyBodyDto.businessRegisterNumber = '123-456-789';
      createPartnerCompanyBodyDto.tongPlaceUUID = tongPlace.uuid;
      partnerCompany = await partnerCompaniesController.createPartnerCompany(
        createPartnerCompanyBodyDto,
        files,
        createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: partnerCompanyOwnerHeaders,
                decodedToken: partnerCompanyOwnerDecodedToken,
              };
            },
          }),
        })
          .switchToHttp()
          .getRequest() as any,
      );
      userTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: user.user.uuid },
        });
      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
        });
      providerContractorPermissionProfile =
        await contractorPermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
          relations: {
            contractor: true,
          },
        });
      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = provider.user.uuid;
      team = await teamsService.createTeam(teamParams);
      // const mockUsersAttendanceTasks = mockUsers.map((mockUser: any) => {
      //   const bodyDto = new CreateTongPlaceAttendanceBodyDto({
      //     affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
      //     affiliatedCompany: contractor.name,
      //     attendanceTime: new Date(),
      //     attendanceApproved: false,
      //     isFirstAttendance: true,
      //     teamUUID: team.uuid,
      //     jobTitleUUID: jobTitle.uuid,
      //     tongPlaceUUID: tongPlace.uuid,
      //     contractorUUID: contractor.uuid,
      //   });
      //   const headers = new AuthorizationHeaderDTO();
      //   headers.authorization = mockUser.accessToken;
      //   const decodedData = verifyJWT(
      //     mockUser.accessToken,
      //     process.env.JWT_SECRET,
      //   );
      //   const decodedToken: TAuthGuardDataTypes = {};
      //   decodedToken.user = decodedData;
      //   return tongPlaceAttendancesController.createTongPlaceAttendance(
      //     bodyDto,
      //     createMock<ExecutionContext>({
      //       switchToHttp: () => ({
      //         getRequest: () => {
      //           return {
      //             headers,
      //             decodedToken,
      //           };
      //         },
      //       }),
      //     })
      //       .switchToHttp()
      //       .getRequest() as any,
      //   );
      // });
      mockUserTongPlaceAttendances = [];
      for (const mockUser of mockUsers) {
        const bodyDto = new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          affiliatedCompany: contractor.name,
          attendanceTime: new Date(),
          attendanceApproved: false,
          isFirstAttendance: true,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
        });
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = mockUser.accessToken;
        const decodedData = verifyJWT(
          mockUser.accessToken,
          process.env.JWT_SECRET,
        );
        const attendance =
          await tongPlaceAttendancesController.createTongPlaceAttendance(
            bodyDto,
            createMock<ExecutionContext>({
              switchToHttp: () => ({
                getRequest: () => {
                  return {
                    headers,
                    decodedToken: {
                      user: decodedData,
                    },
                  };
                },
              }),
            })
              .switchToHttp()
              .getRequest() as any,
          );
        mockUserTongPlaceAttendances.push(attendance);
      }
      const updateContractorAttendanceApproveDto =
        new UpdateContractorAttendanceApproveDto({
          targetDay: new Date(),
          tongPlaceUUID: tongPlace.uuid,
          contractorUUID: contractor.uuid,
        });
      await contractorAttendanceController.approveContractorAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        updateContractorAttendanceApproveDto,
        mockContext.switchToHttp().getRequest() as any,
      );
      mockUserTongPlaceAttendances = await tongPlaceAttendancesRepository.find({
        where: {
          uuid: In(
            mockUserTongPlaceAttendances.map(
              (item: TongPlaceAttendance) => item.uuid,
            ),
          ),
        },
        relations: {
          user: {
            profile: true,
          },
          jobTitle: true,
          tongPlace: true,
        },
      });
    });
    it('should return successfully created Emergency Siren', async () => {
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
      tongPlaceAttendanceList =
        await tongPlaceAttendancesService.createTongPlaceAttendance(params);

      const initiatedAtLocalTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const initiateTimebyUTC = moment
        .tz(new Date(), 'UTC')
        .startOf('day')
        .toDate();

      const createParams = new CreateEmergencySirenDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;
      createParams.tongPlaceName = tongPlace.name;
      createParams.initiatorName = providerContractorPermissionProfile.name;
      createParams.initiatorPhone = providerContractorPermissionProfile.phone;
      createParams.initiatorJobTitle =
        generateJobTitleStringWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      createParams.initiatorAffiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      createParams.initiatorUUID = provider.user.uuid;
      createParams.initiatorPermissionProfileUUID =
        providerContractorPermissionProfile.uuid;
      createParams.initiatorPermissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createParams.accidentStateName = AccidentStateName.Activating;
      createParams.accidentState = AccidentState.Activating;
      createParams.initiatedAtLocal = initiatedAtLocalTime;
      createParams.initiatedAtUTC = initiateTimebyUTC;
      createParams.accidentLocationDescription = '위치 설명 텍스트';
      createParams.initiateMode = EmergencySettingsMode.ALL_DAYS;
      createParams.initiateModeNumber = EmergencySettingsModeNumber.ALL_DAYS;

      const result = await service.createEmergencySiren(createParams);
      expect(result).toBeDefined();
      //
      const test = await service.findOneEmergencySirenDocumentByTongPlaceUUID(
        new FindOneEmergencySirenDto({
          tongPlaceUUID: createParams.tongPlaceUUID,
        }),
      );
      expect(test).toBeDefined();
    });

    it('should return successfully created emergency setting', async () => {
      const createImagesParams = [];
      const createFileDto = new CreateFileDto({
        name: 'file.filename',
        type: FILE_ENUM.TONG_PLACE_FILE,
        url: 'fileURL',
        userUUID: provider.uuid,
      });
      createImagesParams.push(createFileDto);
      const createdFiles = await Promise.all(
        createImagesParams.map((fileParam) =>
          filesService.createFile(fileParam),
        ),
      );
      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new CreateEmergencySirenSettingByContractorRoleDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        emergencyShelter: '대피장소이름',
        emergencyShelterCoordinates: new PointBaseDto({
          longitude: 180,
          latitude: 90,
        }),
        possibleInitiateStartedAt,
        possibleInitiateEndedAt,
        initiateMode: EmergencySettingsMode.WEEK_DAYS_ONLY,
        initiateModeNumber: EmergencySettingsModeNumber.WEEK_DAYS_ONLY,
      });
      params.images = createdFiles;
      const emergencySetting = await service.createSetting(params);
      const settings = await service.findAllSettings();
      expect(emergencySetting).toBeDefined();
      expect(emergencySetting.contractorUUID).toEqual(params.contractorUUID);
      expect(emergencySetting.tongPlaceUUID).toEqual(params.tongPlaceUUID);
      expect(emergencySetting.emergencyShelter).toEqual(
        params.emergencyShelter,
      );
      expect(emergencySetting.emergencyShelterCoordinates).toEqual(
        params.emergencyShelterCoordinates,
      );
      expect(emergencySetting.possibleInitiateEndedAt).toEqual(
        params.possibleInitiateEndedAt,
      );
      expect(emergencySetting.initiateMode).toEqual(params.initiateMode);
      expect(emergencySetting.initiateModeNumber).toEqual(
        params.initiateModeNumber,
      );
      expect(emergencySetting.images).toBeInstanceOf(Array);
      expect(emergencySetting.images.length).toEqual(createdFiles.length);
      expect(settings.list.length).not.toEqual(0);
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
      expect(fileAddedSetting.images.length).toEqual(createdFiles.length);
    });
    it('should return successfully created escape target users', async () => {
      const initiatedAtLocalTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const initiateTimebyUTC = moment
        .tz(new Date(), 'UTC')
        .startOf('day')
        .toDate();

      const createParams = new CreateEmergencySirenDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;
      createParams.tongPlaceName = tongPlace.name;
      createParams.initiatorName = providerContractorPermissionProfile.name;
      createParams.initiatorPhone = providerContractorPermissionProfile.phone;
      createParams.initiatorJobTitle =
        generateJobTitleStringWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      createParams.initiatorAffiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      createParams.initiatorUUID = provider.user.uuid;
      createParams.initiatorPermissionProfileUUID =
        providerContractorPermissionProfile.uuid;
      createParams.initiatorPermissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createParams.accidentStateName = AccidentStateName.Activating;
      createParams.accidentState = AccidentState.Activating;
      createParams.initiatedAtLocal = initiatedAtLocalTime;
      createParams.initiatedAtUTC = initiateTimebyUTC;
      createParams.accidentLocationDescription = '위치 설명 텍스트';
      createParams.initiateMode = EmergencySettingsMode.ALL_DAYS;
      createParams.initiateModeNumber = EmergencySettingsModeNumber.ALL_DAYS;

      const emergencySiren = await service.createEmergencySiren(createParams);
      const result = await service.createEscapeTargetByTongPlaceAttendances(
        tongPlace.uuid,
        mockUserTongPlaceAttendances,
        emergencySiren,
        contractorPermissionProfilesService,
        partnerCompanyPermissionProfilesService,
      );
      expect(result).toBeDefined();
    });
    it('isSirenActivationTime return available data', async () => {
      const createImagesParams = [];
      const createFileDto = new CreateFileDto({
        name: 'file.filename',
        type: FILE_ENUM.TONG_PLACE_FILE,
        url: 'fileURL',
        userUUID: provider.uuid,
      });
      createImagesParams.push(createFileDto);
      const createdFiles = await Promise.all(
        createImagesParams.map((fileParam) =>
          filesService.createFile(fileParam),
        ),
      );
      let current = new Date();
      let possibleInitiateStartedAt = moment
        .tz(current, tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      let possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      let params = new CreateEmergencySirenSettingByContractorRoleDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        emergencyShelter: '대피장소이름',
        emergencyShelterCoordinates: new PointBaseDto({
          longitude: 180,
          latitude: 90,
        }),
        possibleInitiateStartedAt,
        possibleInitiateEndedAt,
        initiateMode: EmergencySettingsMode.WEEK_DAYS_ONLY,
        initiateModeNumber: EmergencySettingsModeNumber.WEEK_DAYS_ONLY,
      });
      params.images = createdFiles;
      let emergencySetting = await service.createSetting(params);
      let isSirenActivationTime = service.isSirenActivationTime(
        current,
        tongPlace,
        emergencySetting,
      );
      expect(isSirenActivationTime).toBeDefined();
      expect(isSirenActivationTime.currentTimeString).toBeDefined();
      expect(
        isSirenActivationTime.possibleInitiateStartedAtString,
      ).toBeDefined();
      expect(isSirenActivationTime.possibleInitiateEndedAtString).toBeDefined();
      expect(isSirenActivationTime.isBetween).toBeTruthy();
      await emergencySirenSettingsRepository.delete({
        tongPlaceUUID: emergencySetting.tongPlaceUUID,
      });
      const currentMoment = moment('12:00:00', 'HH:mm:ss.SSS');
      current = currentMoment.toDate();
      possibleInitiateStartedAt = currentMoment.add(1, 'hours').toDate();
      possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      params = new CreateEmergencySirenSettingByContractorRoleDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        emergencyShelter: '대피장소이름',
        emergencyShelterCoordinates: new PointBaseDto({
          longitude: 180,
          latitude: 90,
        }),
        possibleInitiateStartedAt,
        possibleInitiateEndedAt,
        initiateMode: EmergencySettingsMode.WEEK_DAYS_ONLY,
        initiateModeNumber: EmergencySettingsModeNumber.WEEK_DAYS_ONLY,
      });
      params.images = createdFiles;
      emergencySetting = await service.createSetting(params);
      isSirenActivationTime = service.isSirenActivationTime(
        current,
        tongPlace,
        emergencySetting,
      );
      expect(isSirenActivationTime).toBeDefined();
      expect(isSirenActivationTime.currentTimeString).toBeDefined();
      expect(
        isSirenActivationTime.possibleInitiateStartedAtString,
      ).toBeDefined();
      expect(isSirenActivationTime.possibleInitiateEndedAtString).toBeDefined();
      expect(isSirenActivationTime.isBetween).toBeFalsy();
    });
    it('should return successfully merged XXXEvacueeCountResultItemType array', async () => {
      const contractorAggregateData: Array<contractorEvacueeCountResultItemType> =
        [
          {
            evacueeCount: 0,
            totalTargetCount: 1,
            NonEvacueeCount: 1,
            contractorUUID: contractor.uuid,
          },
        ];
      const partnerCompanyAggregateData: Array<partnerCompanyEvacueeCountResultItemType> =
        [
          {
            evacueeCount: 0,
            totalTargetCount: 1,
            NonEvacueeCount: 1,
            partnerCompanyUUID: partnerCompany.uuid,
          },
        ];
      let result: any = service.getNameMergedContractorAggregateData(
        contractor,
        contractorAggregateData,
      );
      expect(result).toBeInstanceOf(Array);
      expect(result.length).toEqual(1);
      expect(result[0].contractorUUID).toEqual(contractor.uuid);
      expect(result[0].name).toBeDefined();
      expect(result[0].name).toEqual(contractor.name);
      expect(result[0].evacueeCount).toEqual(
        contractorAggregateData[0].evacueeCount,
      );
      expect(result[0].totalTargetCount).toEqual(
        contractorAggregateData[0].totalTargetCount,
      );
      expect(result[0].NonEvacueeCount).toEqual(
        contractorAggregateData[0].NonEvacueeCount,
      );
      const tongPlaceRelatedPartnerCompanies = await joinsRepository.find({
        where: { partnerCompany: Equal(partnerCompany.uuid) },
        relations: {
          tongPlace: true,
          partnerCompany: true,
        },
      });
      result = service.getNameMergedPartnerCompanyAggregateData(
        tongPlaceRelatedPartnerCompanies.map(
          (trp) => trp.partnerCompany as PartnerCompany,
        ),
        partnerCompanyAggregateData,
      );
      expect(result).toBeInstanceOf(Array);
      expect(result.length).toEqual(1);
      expect(result[0].partnerCompanyUUID).toEqual(partnerCompany.uuid);
      expect(result[0].name).toBeDefined();
      expect(result[0].name).toEqual(partnerCompany.name);
      expect(result[0].evacueeCount).toEqual(
        partnerCompanyAggregateData[0].evacueeCount,
      );
      expect(result[0].totalTargetCount).toEqual(
        partnerCompanyAggregateData[0].totalTargetCount,
      );
      expect(result[0].NonEvacueeCount).toEqual(
        partnerCompanyAggregateData[0].NonEvacueeCount,
      );
    });
  });
  describe(`${EmergencySirensService.name} updateSettings spec`, () => {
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
      const params = new CreateEmergencySirenSettingByContractorRoleDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        emergencyShelter: '대피장소이름',
        emergencyShelterCoordinates: new PointBaseDto({
          longitude: 180,
          latitude: 90,
        }),
        possibleInitiateStartedAt,
        possibleInitiateEndedAt,
        initiateMode: EmergencySettingsMode.WEEK_DAYS_ONLY,
        initiateModeNumber: EmergencySettingsModeNumber.WEEK_DAYS_ONLY,
      });
      testEmergencySirenSettingsEntity = await service.createSetting(params);
    });
    it('should return successfully update emergency setting', async () => {
      jest.spyOn(multerService, 'deletePublicFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      const createImagesParams = [];
      const createFileDto = new CreateFileDto({
        name: 'file.filename',
        type: FILE_ENUM.TONG_PLACE_FILE,
        url: 'fileURL',
        userUUID: provider.uuid,
      });
      createImagesParams.push(createFileDto);
      const createdFiles = await Promise.all(
        createImagesParams.map((fileParam) =>
          filesService.createFile(fileParam),
        ),
      );
      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .add(1, 'day')
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new UpdateEmergencySirenSettingDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        emergencyShelter: '대피장소이름수정',
        emergencyShelterCoordinates: new PointBaseDto({
          longitude: 100,
          latitude: 45,
        }),
        possibleInitiateStartedAt,
        possibleInitiateEndedAt,
        initiateMode: EmergencySettingsMode.NONE,
        initiateModeNumber: EmergencySettingsModeNumber.NONE,
      });
      params.images = createdFiles;
      let emergencySetting = await service.updateSettings(params, filesService);
      expect(emergencySetting).toBeDefined();
      expect(emergencySetting.contractorUUID).toEqual(params.contractorUUID);
      expect(emergencySetting.tongPlaceUUID).toEqual(params.tongPlaceUUID);
      expect(emergencySetting.emergencyShelter).toEqual(
        params.emergencyShelter,
      );
      expect(emergencySetting.emergencyShelterCoordinates).toEqual(
        params.emergencyShelterCoordinates,
      );
      expect(emergencySetting.possibleInitiateEndedAt).toEqual(
        params.possibleInitiateEndedAt,
      );
      expect(emergencySetting.initiateMode).toEqual(params.initiateMode);
      expect(emergencySetting.initiateModeNumber).toEqual(
        params.initiateModeNumber,
      );
      expect(emergencySetting.images).toBeInstanceOf(Array);
      expect(emergencySetting.images.length).toEqual(createdFiles.length);
      const newFileParams = [];
      newFileParams.push(
        new CreateFileDto({
          name: 'file.filename 추가된것',
          type: FILE_ENUM.TONG_PLACE_FILE,
          url: 'fileURL 추가된것',
          userUUID: provider.uuid,
        }),
      );
      params.images = await Promise.all(
        newFileParams.map((fileParam: CreateFileDto) =>
          filesService.createFile(fileParam),
        ),
      );
      params.removeImages = [...emergencySetting.images];
      emergencySetting = await service.updateSettings(params, filesService);
      expect(emergencySetting.images).toBeInstanceOf(Array);
      expect(emergencySetting.images.length).toEqual(createdFiles.length);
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
      expect(fileAddedSetting.images.length).toEqual(createdFiles.length);
    });
  });
  describe(`${EmergencySirensService.name} findOneSetting spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let contractor;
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
      const params = new CreateEmergencySirenSettingByContractorRoleDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        emergencyShelter: '대피장소이름',
        emergencyShelterCoordinates: new PointBaseDto({
          longitude: 180,
          latitude: 90,
        }),
        possibleInitiateStartedAt,
        possibleInitiateEndedAt,
        initiateMode: EmergencySettingsMode.WEEK_DAYS_ONLY,
        initiateModeNumber: EmergencySettingsModeNumber.WEEK_DAYS_ONLY,
      });
      await service.createSetting(params);
    });
    describe(`not queryRunner`, () => {
      it('should return successfully update emergency setting', async () => {
        const params = new FindEmergencySirenSettingDto({
          tongPlaceUUID: tongPlace.uuid,
        });
        let result = await service.findOneSetting(params);
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.tongPlaceUUID).toEqual(params.tongPlaceUUID);

        params.contractorUUID = contractor.uuid;
        result = await service.findOneSetting(params);
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.tongPlaceUUID).toEqual(params.tongPlaceUUID);
      });
    });
    describe(`queryRunner`, () => {
      it('should return successfully update emergency setting', async () => {
        const params = new FindEmergencySirenSettingDto({
          tongPlaceUUID: tongPlace.uuid,
        });
        let result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findOneSetting(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.tongPlaceUUID).toEqual(params.tongPlaceUUID);

        params.contractorUUID = contractor.uuid;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.findOneSetting(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.tongPlaceUUID).toEqual(params.tongPlaceUUID);
      });
    });
  });
});
