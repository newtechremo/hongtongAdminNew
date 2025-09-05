import { Test, TestingModule } from '@nestjs/testing';
import { TongPlaceAttendancesController } from './tong-place-attendances.controller';
import {
  BadRequestException,
  ConflictException,
  ExecutionContext,
  ForbiddenException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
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
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  CONFLICT_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { ContractorJobTitlesService } from '../contractor-job-titles/contractor-job-titles.service';
import { TongPlaceJobTitlesService } from '../tong-place-job-titles/tong-place-job-titles.service';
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
import { CreateContractorJobTitleDto } from '../contractor-job-titles/dto/create-contractor-job-title.dto';
import { GetContractorJobTitleQueryDto } from '../contractor-job-titles/dto/getContractorJobTitleByKeywordQuery.dto';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { GetPartnerCompanyQueryDto } from '../partner-companies/dto/getPartnerCompanyByKeywordQuery.dto';
import { CreateTongPlaceJobTitleDto } from '../tong-place-job-titles/dto/create-tong-place-job-title.dto';
import { GetTongPlaceJobTitleQueryDto } from '../tong-place-job-titles/dto/getTongPlaceJobTitleByKeywordQuery.dto';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import {
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
  CreateTongPlaceQRAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../teams/entities/team.entity';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { PermissionsService } from '../permissions/permissions.service';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { SignInUserDto } from '../users/dto/sign-in-user.dto';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { generateUUID } from '../../utils/UUIDUtils';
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
import { TongPlaceAttendancesService } from './tong-place-attendances.service';
import { GetAttendanceDefaultQueryDto } from '../attendances/dto/getAttendanceByKeywordQuery.dto';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../attendances/enum/attendance-search-user-type.enum';
import { FindTongPlaceAttendanceWithPageNation } from '../attendances/dto/find-attendance.dto';
import {
  UpdateContractorAttendanceApproveDto,
  UpdatePartnerCompanyAttendanceApproveDto,
  UpdateTongPlaceAttendanceApproveDto,
} from '../attendances/dto/update-attendance-approve.dto';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { UpdateTongPlaceLeaveWorkTimeBodyDto } from '../attendances/dto/update-leave-work-time.dto';
import { ATTENDANCE_NOTE } from '../attendances/enum/attendance-note.enum';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorAttendancesController } from '../contractor-attendances/contractor-attendances.controller';
import { PartnerCompanyAttendancesController } from '../partner-company-attendances/partner-company-attendances.controller';
import { ATTENDANCE_APPROVE_ENUM } from '../attendances/enum/attendance-approve.enum';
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
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { AttendanceAccident } from '../attendance-accidents/entities/attendance-accident.entity';
import { RecoverUserDto } from '../users/dto/recover-user.dto';
import { addDays } from 'date-fns';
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
import { ApprovalLine as ApprovalLineEntity } from '../approval-lines/entities/approval-line.entity';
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
  TBMRiskLevelMode,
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
import { FindApprovalLineDto } from '../approval-lines/dto/find-approval-line.dto';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH,
} from '../../constants/MongoConstraintConstants';
import {
  CreateCircuitAcceptablePointItemDto,
  CreateNoteItemDto,
} from '../documents/dto/create-optional-information.dto';
import { CreateTBMDocumentDto } from '../documents/dto/create-document.dto';
import { DocumentsService } from '../documents/documents.service';
import { CreateApprovalLineDto } from '../approval-lines/dto/create-approval-line.dto';
import { APPROVAL_LINE_CATEGORY } from '../approval-lines/enum/approval-line-category.enum';
import { CreateApprovalItemDto } from '../approval-items/dto/create-approval-item.dto';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import * as moment from 'moment-timezone';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { app } from 'firebase-admin';
import { FcmService } from '../emergency-sirens/fcm.service';
import { SendOccasionalRiskAssessmentDto } from '../documents/dto/send-risk-assessment.dto';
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
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { EmergencySirenSettingsEntity } from '../emergency-sirens/entities/emergency-siren-setting.entity';
import { File } from '../files/entities/file.entity';
import { TIME_ZONE } from '../tong-places/enum/tong-place-time-zone';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TongPlaceAttendancesController', () => {
  let controller: TongPlaceAttendancesController;
  let service: TongPlaceAttendancesService;
  let partnerCompaniesController: PartnerCompaniesController;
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
  let contractorAttendancesController: ContractorAttendancesController;
  let partnerCompanyAttendancesController: PartnerCompanyAttendancesController;
  let tongPlacesService: TongPlacesService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let contractorJobTitlesService: ContractorJobTitlesService;
  let tongPlaceJobTitlesService: TongPlaceJobTitlesService;
  let permissionsService: PermissionsService;
  let documentsService: DocumentsService;
  let fcmService: FcmService;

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

  let subscribePlanRepository: Repository<SubscribePlan>;
  let riskMetaMajorCategoryRepository: Repository<RiskMetaMajorCategory>;
  let riskMetaSubCategoryRepository: Repository<RiskMetaSubCategory>;
  let riskMetaRiskFactorCategoryRepository: Repository<RiskMetaRiskFactorCategory>;
  let riskMetaCounterMeasureCategoryRepository: Repository<RiskMetaCounterMeasureCategory>;

  let approvalLinesRepository: Repository<ApprovalLine>;
  let approvalItemsRepository: Repository<ApprovalItem>;

  let emergencySirenSettingsRepository: Repository<EmergencySirenSettingsEntity>;
  let filesRepository: Repository<File>;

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
    service = module.get<TongPlaceAttendancesService>(
      TongPlaceAttendancesService,
    );
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    contractorAttendancesController =
      module.get<ContractorAttendancesController>(
        ContractorAttendancesController,
      );
    partnerCompanyAttendancesController =
      module.get<PartnerCompanyAttendancesController>(
        PartnerCompanyAttendancesController,
      );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    contractorJobTitlesService = module.get<ContractorJobTitlesService>(
      ContractorJobTitlesService,
    );
    tongPlaceJobTitlesService = module.get<TongPlaceJobTitlesService>(
      TongPlaceJobTitlesService,
    );
    permissionsService = module.get<PermissionsService>(PermissionsService);
    documentsService = module.get<DocumentsService>(DocumentsService);
    fcmService = module.get<FcmService>(FcmService);
    approvalLinesService =
      module.get<ApprovalLinesService>(ApprovalLinesService);
    approvalItemsService =
      module.get<ApprovalItemsService>(ApprovalItemsService);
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

    emergencySirenSettingsRepository = module.get<
      Repository<EmergencySirenSettingsEntity>
    >(EMERGENCY_SIREN_SETTINGS_REPOSITORY);

    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);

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
    // emergency sirens setting
    await emergencySirenSettingsRepository.delete({
      tongPlaceUUID: Not(IsNull()),
    });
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

  describe(`${TongPlaceAttendancesController.name} 시나리오 테스트`, () => {
    let signInUser: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let tongPlace2: TongPlace;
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
      await partnerCompaniesService.createPartnerCompany(partnerCompanyParams);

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
      tongPlaceParams.body.placeClassification =
        TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      tongPlaceParams.body.name = '강남2';
      tongPlace2 = await tongPlacesService.createTongPlace(tongPlaceParams);

      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);
      addParams.tongPlace = tongPlace2;
      await tongPlacesService.addContractorToTongPlace(addParams);

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      await tongPlacesRepository.update(
        { uuid: tongPlace2.uuid },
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
    it(`이전에 출근 승인 기록이 있다면 이후 출근시 isFirstAttendance는 계속 false로`, async () => {
      /**
       * 1. 현장찾아 출근하기로 출근 후 승인
       * 2. 내 현장 출근 후 승인 x
       * 3. QR출근으로 출근 확인
       */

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

      // 첫 번째 출근(최초): 승인o
      const body = new CreateTongPlaceAttendanceBodyDto();
      body.attendanceTime = addDays(new Date(), -10);
      body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      body.affiliatedCompany = contractor.name;
      body.attendanceApproved = false;
      body.teamUUID = team.uuid;
      body.jobTitleUUID = jobTitle.uuid;
      body.tongPlaceUUID = tongPlace.uuid;
      body.contractorUUID = contractor.uuid;
      const firstAttendance = await controller.createTongPlaceAttendance(
        body,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(firstAttendance.attendanceApproved).toBeFalsy();
      expect(firstAttendance.isFirstAttendance).toBeTruthy();

      await controller.approveTongPlaceAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        new UpdateTongPlaceAttendanceApproveDto({
          targetDay: addDays(new Date(), -10),
          tongPlaceUUID: tongPlace.uuid,
        }),
        mockContext.switchToHttp().getRequest() as any,
      );
      // 두 번째 출근: 승인x
      body.attendanceTime = addDays(new Date(), -5);
      const secondAttendance =
        await controller.createTongPlaceAttendanceWithLatestAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(secondAttendance.attendanceApproved).toBeFalsy();
      expect(secondAttendance.isFirstAttendance).toBeFalsy();

      // 세 번째 출근: QR 출근 테스트
      const thirdAttendance = await controller.createTongPlaceAttendanceWithQR(
        new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        }),
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(thirdAttendance.attendanceApproved).toBeTruthy();
      expect(thirdAttendance.isFirstAttendance).toBeFalsy();

      const tongPlaceAttendanceInfo =
        await tongPlaceAttendanceInfosRepository.findOne({
          where: {
            userUUID: signInUser.user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          },
        });
      expect(tongPlaceAttendanceInfo.firstAttendanceTime).not.toEqual(
        tongPlaceAttendanceInfo.lastAttendanceTime,
      );
      expect(tongPlaceAttendanceInfo.isFirstAttendance).toBeFalsy();
    });
  });
  describe(`${TongPlaceAttendancesController.name} createAttendance spec`, () => {
    let signInUser: createTestUserResult;
    let contractor: Contractor;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let tongPlace2: TongPlace;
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
      tongPlaceParams.body.placeClassification =
        TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      tongPlaceParams.body.name = '강남2';
      tongPlace2 = await tongPlacesService.createTongPlace(tongPlaceParams);

      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);
      addParams.tongPlace = tongPlace2;
      await tongPlacesService.addContractorToTongPlace(addParams);

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      await tongPlacesRepository.update(
        { uuid: tongPlace2.uuid },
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
    describe(`affiliatedCompanyType contractor`, () => {
      // permission 없는 첫 출근.
      it(`should return success create tong place attendance not permission`, async () => {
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
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeTruthy();
        const [
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(contractorAttendance[0].attendanceApproved).toBeFalsy();
        expect(contractorAttendance[0].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(1);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'attendanceTime') return;
          expect(tongPlaceAttendanceInfo[0][key]).toEqual(value);
        });
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].tongPlaceUUID).toEqual(
          tongPlace.uuid,
        );
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'affiliatedCompanyType') return;
          expect(contractorAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'attendanceTime' ||
            key === 'affiliatedCompanyType'
          )
            return;
          expect(contractorAttendanceInfo[0][key]).toEqual(value);
        });
        expect(contractorAttendanceInfo[0].firstAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(contractorAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(contractorAttendance[0].contractor).toEqual(
          contractorAttendanceInfo[0].contractorUUID,
        );
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find({
            relations: {
              jobTitle: true,
              team: true,
            },
          }),
          teamPermissionsRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(1);
        expect(partnerCompanyPermission).toHaveLength(0);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(contractorPermission[0].state).toEqual(
          PERMISSION_STATE.REQUESTED,
        );
        expect(tongPlacePermission[0].state).toEqual(
          PERMISSION_STATE.REQUESTED,
        );
        expect(tongPlacePermissionProfile[0].contractorUUID).toEqual(
          contractor.uuid,
        );
        expect(tongPlacePermissionProfile[0].partnerCompanyUUID).toBeNull();
        expect(teamPermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(1);
        expect(contractorAC[0].counting).toEqual(0);
        expect(tongPlaceAC[0].counting).toEqual(0);
      });
      // permission이 allowed 된 후 출근.
      it(`should return success create tong place attendance and update attendance info`, async () => {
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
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

        await contractorAttendancesController.approveContractorAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateContractorAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );

        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const decoded2 = verifyJWT(
          signInUserAfterAttendance.accessToken,
          process.env.JWT_SECRET,
        );
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers,
                decodedToken: decodedToken2,
              };
            },
          }),
        });

        body.attendanceTime = new Date('2024-01-19T05:13:56.419Z');
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext2.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeFalsy();

        const [
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(tongPlaceAttendance[0].attendanceApproved).toBeFalsy();
        expect(contractorAttendance[0].attendanceApproved).toBeFalsy();
        expect(tongPlaceAttendance[1].attendanceApproved).toBeTruthy();
        expect(contractorAttendance[1].attendanceApproved).toBeTruthy();
        expect(tongPlaceAttendance[0].isFirstAttendance).toBeFalsy();
        expect(contractorAttendance[0].isFirstAttendance).toBeFalsy();
        expect(tongPlaceAttendance[1].isFirstAttendance).toBeTruthy();
        expect(contractorAttendance[1].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendance).not.toHaveLength(1);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).not.toHaveLength(1);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'isFirstAttendance') return;
          expect(tongPlaceAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'attendanceTime' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(tongPlaceAttendanceInfo[0][key]).toEqual(value);
        });
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].tongPlaceUUID).toEqual(
          tongPlace.uuid,
        );
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'affiliatedCompanyType' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(contractorAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'affiliatedCompanyType' ||
            key === 'attendanceTime' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(contractorAttendanceInfo[0][key]).toEqual(value);
        });
        expect(contractorAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          body.attendanceTime,
        );
        expect(contractorAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(contractorAttendance[0].contractor).toEqual(
          contractorAttendanceInfo[0].contractorUUID,
        );
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(1);
        expect(partnerCompanyPermission).toHaveLength(0);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(contractorPermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(tongPlacePermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(teamPermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(tongPlacePermissionProfile[0].contractorUUID).toEqual(
          contractor.uuid,
        );
        expect(tongPlacePermissionProfile[0].partnerCompanyUUID).toBeNull();
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(2);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(2);
        expect(contractorAC[0].counting).toEqual(0);
        expect(contractorAC[1].counting).toEqual(1);
        expect(tongPlaceAC[0].counting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(1);
      });
      // permission role 에 따른 param change check, 출근 및 카운팅
      it(`should return success create tong place attendance with changed role params`, async () => {
        const contractorPermissionParams = new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        });
        await permissionsService.contractorPermissionAndPermissionProfile(
          contractorPermissionParams,
          new CreateContractorPermissionProfileDto(contractorPermissionParams),
        );
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUser.accessToken;
        const decoded: any = verifyJWT(
          signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        decoded.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.VIEWER] },
        };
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = contractor.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.contractorUUID = contractor.uuid;
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.contractorRole).toEqual(contractorPermissionParams.role);

        const [
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
        ]);
        expect(tongPlaceAttendance[0].role).toEqual(USER_TYPE.VIEWER);
        expect(tongPlaceAttendanceInfo[0].role).toEqual(USER_TYPE.VIEWER);
        expect(contractorAttendance[0].role).toEqual(USER_TYPE.OWNER);
        expect(contractorAttendanceInfo[0].role).toEqual(USER_TYPE.OWNER);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC[0].counting).toEqual(1);
        expect(contractorAC[0].administratorCounting).toEqual(1);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC[0].counting).toEqual(0);
      });
      // tong place permission update check
      it(`should return success create tong place attendance and update attendance info`, async () => {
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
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

        await contractorAttendancesController.approveContractorAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateContractorAttendanceApproveDto({
            targetDay: new Date('2024-01-18T05:13:56.419Z'),
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );

        await Promise.all([
          tongPlacePermissionProfilesRepository.update(
            {
              userUUID: Equal(signInUser.user.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
            },
            {
              contractorUUID: null,
            },
          ),
        ]);

        const beforeAttendancePermission =
          await tongPlacePermissionProfilesRepository.find();
        expect(beforeAttendancePermission[0].contractorUUID).toBeNull();
        expect(beforeAttendancePermission[0].partnerCompanyUUID).toBeNull();

        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const decoded2 = verifyJWT(
          signInUserAfterAttendance.accessToken,
          process.env.JWT_SECRET,
        );
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers,
                decodedToken: decodedToken2,
              };
            },
          }),
        });

        body.attendanceTime = new Date('2024-01-19T05:13:56.419Z');
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext2.switchToHttp().getRequest() as any,
        );
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.partnerCompanyUUID).toBeNull();
        const afterAttendanceTongPlacePermissionProfile =
          await tongPlacePermissionProfilesRepository.find();
        expect(
          afterAttendanceTongPlacePermissionProfile[0].contractorUUID,
        ).toEqual(contractor.uuid);
        expect(
          afterAttendanceTongPlacePermissionProfile[0].partnerCompanyUUID,
        ).toBeNull();
      });
      // recover user
      it(`should return success create tong place attendance recover user`, async () => {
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
          contractorPermission,
          contractorPermissionProfile,
          partnerCompanyPermission,
          partnerCompanyPermissionProfile,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
          teamPermissionProfile,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          contractorPermissionProfilesRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
          teamPermissionProfilesRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(1);
        expect(contractorPermissionProfile).toHaveLength(1);
        expect(partnerCompanyPermission).toHaveLength(0);
        expect(partnerCompanyPermissionProfile).toHaveLength(0);
        expect(tongPlacePermission).toHaveLength(1);
        expect(tongPlacePermissionProfile).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(teamPermissionProfile).toHaveLength(1);

        await usersController.removeUser(
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          afterRemoveContractorPermission,
          afterRemoveContractorPermissionProfile,
          afterRemovePartnerCompanyPermission,
          afterRemovePartnerCompanyPermissionProfile,
          afterRemoveTongPlacePermission,
          afterRemoveTongPlacePermissionProfile,
          afterRemoveTeamPermission,
          afterRemoveTeamPermissionProfile,
        ] = await Promise.all([
          contractorPermissionsRepository.find({
            withDeleted: true,
          }),
          contractorPermissionProfilesRepository.find({
            withDeleted: true,
          }),
          partnerCompanyPermissionsRepository.find({
            withDeleted: true,
          }),
          partnerCompanyPermissionProfilesRepository.find({
            withDeleted: true,
          }),
          tongPlacePermissionsRepository.find({
            withDeleted: true,
          }),
          tongPlacePermissionProfilesRepository.find({
            withDeleted: true,
          }),
          teamPermissionsRepository.find({
            withDeleted: true,
          }),
          teamPermissionProfilesRepository.find({
            withDeleted: true,
          }),
        ]);
        expect(afterRemoveContractorPermission).toHaveLength(0);
        expect(afterRemoveContractorPermissionProfile).toHaveLength(1);
        expect(afterRemovePartnerCompanyPermission).toHaveLength(0);
        expect(afterRemovePartnerCompanyPermissionProfile).toHaveLength(0);
        expect(afterRemoveTongPlacePermission).toHaveLength(0);
        expect(afterRemoveTongPlacePermissionProfile).toHaveLength(1);
        expect(afterRemoveTeamPermission).toHaveLength(0);
        expect(afterRemoveTeamPermissionProfile).toHaveLength(1);

        const recoverParams = new RecoverUserDto();
        recoverParams.locale = 'ko-KR';
        recoverParams.phone = '01011112222';
        await usersController.recoverUser(recoverParams);
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        signInUser = await usersController.signInUser(signInParams);

        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser.accessToken;
        const decoded2: any = verifyJWT(
          signInUser.accessToken,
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
        body.attendanceTime = addDays(new Date(), 1);
        await controller.createTongPlaceAttendance(
          body,
          mockContext2.switchToHttp().getRequest() as any,
        );

        const [
          afterRecoverContractorPermission,
          afterRecoverContractorPermissionProfile,
          afterRecoverPartnerCompanyPermission,
          afterRecoverPartnerCompanyPermissionProfile,
          afterRecoverTongPlacePermission,
          afterRecoverTongPlacePermissionProfile,
          afterRecoverTeamPermission,
          afterRecoverTeamPermissionProfile,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          contractorPermissionProfilesRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
          teamPermissionProfilesRepository.find(),
        ]);
        expect(afterRecoverContractorPermission).toHaveLength(1);
        expect(afterRecoverContractorPermissionProfile).toHaveLength(1);
        expect(afterRecoverPartnerCompanyPermission).toHaveLength(0);
        expect(afterRecoverPartnerCompanyPermissionProfile).toHaveLength(0);
        expect(afterRecoverTongPlacePermission).toHaveLength(1);
        expect(afterRecoverTongPlacePermissionProfile).toHaveLength(1);
        expect(afterRecoverTeamPermission).toHaveLength(1);
        expect(afterRecoverTeamPermissionProfile).toHaveLength(1);
      });
      // permission length 2
      it(`should return success create tong place attendance permission length 2`, async () => {
        await permissionsService.contractorPermissionAndPermissionProfile(
          new CreateContractorPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            contractorUUID: contractor.uuid,
          }),
          new CreateContractorPermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            contractorUUID: contractor.uuid,
          }),
        );
        await permissionsService.contractorPermissionAndPermissionProfile(
          new CreateContractorPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.VIEWER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            contractorUUID: contractor.uuid,
          }),
          new CreateContractorPermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            contractorUUID: contractor.uuid,
          }),
        );
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.VIEWER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
        body.affiliatedCompany = contractor.name;
        body.attendanceApproved = true;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.contractorUUID = contractor.uuid;
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeTruthy();
        expect(result.isFirstAttendance).toBeTruthy();
        expect(result.role).toEqual(USER_TYPE.VIEWER);
        expect(result.contractorRole).toEqual(USER_TYPE.VIEWER);
        const [
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(contractorAttendance[0].attendanceApproved).toBeTruthy();
        expect(contractorAttendance[0].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(1);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          teamPermission,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          teamPermissionsRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(2);
        expect(partnerCompanyPermission).toHaveLength(0);
        expect(tongPlacePermission).toHaveLength(2);
        expect(teamPermission).toHaveLength(1);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(1);
        expect(contractorAC[0].counting).toEqual(0);
        expect(tongPlaceAC[0].counting).toEqual(0);
      });
      // isAttendanceApprovedForceTrue
      it(`should return success create approved true tong place attendance`, async () => {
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
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeTruthy();
        expect(result.isFirstAttendance).toBeTruthy();
        const [
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(contractorAttendance[0].attendanceApproved).toBeTruthy();
        expect(contractorAttendance[0].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(1);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);

        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(1);
        expect(contractorAC[0].counting).toEqual(1);
        expect(contractorAC[0].commonMemberCounting).toEqual(1);
        expect(tongPlaceAC[0].counting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
      });
      // 이미 출근했을 떄
      it(`throw ConflictException`, async () => {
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
        body.attendanceTime = moment
          .tz(new Date('2024-10-01:00:00:00'), TIME_ZONE['Asia/Seoul'])
          .toDate();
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

        let isError = null;
        try {
          body.attendanceTime = moment
            .tz(new Date('2024-10-01:23:59:59'), TIME_ZONE['Asia/Seoul'])
            .toDate();
          await controller.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
        );
      });
      // 이미 다른현장에 출근했을 떄
      it(`throw ConflictException`, async () => {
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
        body.attendanceTime = moment
          .tz(new Date(), TIME_ZONE['Asia/Seoul'])
          .toDate();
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

        let isError = null;
        try {
          body.attendanceTime = moment
            .tz(new Date(), TIME_ZONE['Asia/Seoul'])
            .toDate();
          body.tongPlaceUUID = tongPlace2.uuid;
          await controller.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
        );
      });
    });
    describe(`affiliatedCompanyType partner company`, () => {
      // permission 없는 첫 출근.
      it(`should return success create tong place attendance not permission`, async () => {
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
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeTruthy();
        const [
          tongPlaceAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
        ]);
        expect(partnerCompanyAttendance[0].attendanceApproved).toBeFalsy();
        expect(partnerCompanyAttendance[0].isFirstAttendance).toBeTruthy();
        // expect(contractorAttendance[0].attendanceApproved).toBeFalsy();
        // expect(contractorAttendance[0].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        // expect(contractorAttendance).toHaveLength(1);
        // expect(contractorAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(0);
        expect(contractorAttendanceInfo).toHaveLength(0);
        expect(partnerCompanyAttendance).toHaveLength(1);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);

        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'attendanceTime') return;
          expect(tongPlaceAttendanceInfo[0][key]).toEqual(value);
        });
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].tongPlaceUUID).toEqual(
          tongPlace.uuid,
        );
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'affiliatedCompanyType') return;
          expect(partnerCompanyAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'attendanceTime' ||
            key === 'affiliatedCompanyType'
          )
            return;
          expect(partnerCompanyAttendanceInfo[0][key]).toEqual(value);
        });
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(partnerCompanyAttendance[0].partnerCompany).toEqual(
          partnerCompanyAttendanceInfo[0].partnerCompanyUUID,
        );
        // Object.entries(body).forEach(([key, value]) => {
        //   if (key.includes('UUID') || key === 'affiliatedCompanyType') return;
        //   if (key === 'affiliatedCompany') {
        //     expect(contractorAttendance[0][key]).toEqual(contractor.name);
        //   } else {
        //     expect(contractorAttendance[0][key]).toEqual(value);
        //   }
        // });
        // Object.entries(body).forEach(([key, value]) => {
        //   if (
        //     key.includes('UUID') ||
        //     key === 'affiliatedCompanyType' ||
        //     key === 'attendanceTime'
        //   )
        //     return;
        //   if (key === 'affiliatedCompany') {
        //     expect(contractorAttendanceInfo[0][key]).toEqual(contractor.name);
        //   } else {
        //     expect(contractorAttendanceInfo[0][key]).toEqual(value);
        //   }
        // });
        // expect(contractorAttendanceInfo[0].firstAttendanceTime).toEqual(
        //   body.attendanceTime,
        // );
        // expect(contractorAttendanceInfo[0].lastAttendanceTime).toEqual(
        //   body.attendanceTime,
        // );

        // expect(contractorAttendance[0].contractor).toEqual(
        //   contractorAttendanceInfo[0].contractorUUID,
        // );
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
        ]);

        // expect(contractorPermission).toHaveLength(1);
        expect(contractorPermission).toHaveLength(0);
        expect(partnerCompanyPermission).toHaveLength(1);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        // expect(contractorPermission[0].state).toEqual(
        //   PERMISSION_STATE.REQUESTED,
        // );
        expect(partnerCompanyPermission[0].state).toEqual(
          PERMISSION_STATE.REQUESTED,
        );
        expect(tongPlacePermission[0].state).toEqual(
          PERMISSION_STATE.REQUESTED,
        );
        // expect(tongPlacePermissionProfile[0].contractorUUID).toEqual(
        //   contractor.uuid,
        // );
        expect(tongPlacePermissionProfile[0].partnerCompanyUUID).toEqual(
          partnerCompany.uuid,
        );
        expect(teamPermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        // expect(contractorAC).toHaveLength(1);
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(1);
        // expect(contractorAC[0].counting).toEqual(0);
        expect(partnerCompanyAC[0].counting).toEqual(0);
        expect(tongPlaceAC[0].counting).toEqual(0);
      });
      // permission이 allowed 된 후 출근.
      it(`should return success create tong place attendance and update attendance info`, async () => {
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        body.affiliatedCompany = partnerCompany.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.contractorUUID = contractor.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        await partnerCompanyAttendancesController.approvePartnerCompanyAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdatePartnerCompanyAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );

        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const decoded2 = verifyJWT(
          signInUserAfterAttendance.accessToken,
          process.env.JWT_SECRET,
        );
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers,
                decodedToken: decodedToken2,
              };
            },
          }),
        });

        body.attendanceTime = new Date('2024-01-19T05:13:56.419Z');
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext2.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeFalsy();

        const [
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(tongPlaceAttendance[0].attendanceApproved).toBeFalsy();
        expect(partnerCompanyAttendance[0].attendanceApproved).toBeFalsy();
        expect(tongPlaceAttendance[1].attendanceApproved).toBeTruthy();
        expect(partnerCompanyAttendance[1].attendanceApproved).toBeTruthy();
        expect(tongPlaceAttendance[0].isFirstAttendance).toBeFalsy();
        expect(partnerCompanyAttendance[0].attendanceApproved).toBeFalsy();
        expect(tongPlaceAttendance[1].attendanceApproved).toBeTruthy();
        expect(partnerCompanyAttendance[1].attendanceApproved).toBeTruthy();
        expect(tongPlaceAttendance).not.toHaveLength(0);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).not.toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'isFirstAttendance') return;
          expect(tongPlaceAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'attendanceTime' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(tongPlaceAttendanceInfo[0][key]).toEqual(value);
        });
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].tongPlaceUUID).toEqual(
          tongPlace.uuid,
        );
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'affiliatedCompanyType' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(partnerCompanyAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'affiliatedCompanyType' ||
            key === 'attendanceTime' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(partnerCompanyAttendanceInfo[0][key]).toEqual(value);
        });
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          body.attendanceTime,
        );
        expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(partnerCompanyAttendance[0].partnerCompany).toEqual(
          partnerCompanyAttendanceInfo[0].partnerCompanyUUID,
        );
        // permission
        const [
          partnerCompanyPermission,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
        ] = await Promise.all([
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
        ]);
        expect(partnerCompanyPermission).toHaveLength(1);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(partnerCompanyPermission[0].state).toEqual(
          PERMISSION_STATE.ALLOWED,
        );
        expect(tongPlacePermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(teamPermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(tongPlacePermissionProfile[0].contractorUUID).toEqual(
          contractor.uuid,
        );
        expect(tongPlacePermissionProfile[0].partnerCompanyUUID).toEqual(
          partnerCompany.uuid,
        );
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(2);
        expect(partnerCompanyAC).toHaveLength(2);
        expect(tongPlaceAC).toHaveLength(2);
        expect(contractorAC[0].counting).toEqual(0);
        expect(contractorAC[1].counting).toEqual(1);
        expect(contractorAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
        expect(partnerCompanyAC[0].counting).toEqual(0);
        expect(partnerCompanyAC[1].counting).toEqual(1);
        expect(partnerCompanyAC[1].firstAttendanceCommonMemberCounting).toEqual(
          1,
        );
        expect(tongPlaceAC[0].counting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
      // contractor가 없는 첫 출근.
      it(`should return success create tong place attendance not contractorUUID`, async () => {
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
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeTruthy();
        const [
          tongPlaceAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
        ]);
        expect(partnerCompanyAttendance[0].attendanceApproved).toBeFalsy();
        expect(partnerCompanyAttendance[0].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(0);
        expect(contractorAttendanceInfo).toHaveLength(0);
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'attendanceTime') return;
          expect(tongPlaceAttendanceInfo[0][key]).toEqual(value);
        });
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].tongPlaceUUID).toEqual(
          tongPlace.uuid,
        );
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'affiliatedCompanyType') return;
          expect(partnerCompanyAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'attendanceTime' ||
            key === 'affiliatedCompanyType'
          )
            return;
          expect(partnerCompanyAttendanceInfo[0][key]).toEqual(value);
        });
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(partnerCompanyAttendance[0].partnerCompany).toEqual(
          partnerCompanyAttendanceInfo[0].partnerCompanyUUID,
        );
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermissions,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(0);
        expect(partnerCompanyPermission).toHaveLength(1);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermissions).toHaveLength(1);
        expect(partnerCompanyPermission[0].state).toEqual(
          PERMISSION_STATE.REQUESTED,
        );
        expect(tongPlacePermission[0].state).toEqual(
          PERMISSION_STATE.REQUESTED,
        );
        expect(tongPlacePermissionProfile[0].contractorUUID).toBeNull();
        expect(tongPlacePermissionProfile[0].partnerCompanyUUID).toEqual(
          partnerCompany.uuid,
        );
        expect(teamPermissions[0].state).toEqual(PERMISSION_STATE.REQUESTED);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(1);
        expect(partnerCompanyAC[0].counting).toEqual(0);
        expect(tongPlaceAC[0].counting).toEqual(0);
      });
      // contractor가 없고 permission이 allowed 된 후 출근.
      it(`should return success create tong place attendance and update attendance info not contractorUUID`, async () => {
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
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

        await partnerCompanyAttendancesController.approvePartnerCompanyAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdatePartnerCompanyAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );

        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const decoded2 = verifyJWT(
          signInUserAfterAttendance.accessToken,
          process.env.JWT_SECRET,
        );
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers,
                decodedToken: decodedToken2,
              };
            },
          }),
        });

        body.attendanceTime = new Date('2024-01-19T05:13:56.419Z');
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext2.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeFalsy();

        const [
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
        ]);
        expect(tongPlaceAttendance[0].attendanceApproved).toBeFalsy();
        expect(partnerCompanyAttendance[0].attendanceApproved).toBeFalsy();
        expect(tongPlaceAttendance[1].attendanceApproved).toBeTruthy();
        expect(partnerCompanyAttendance[1].attendanceApproved).toBeTruthy();
        expect(tongPlaceAttendance[0].isFirstAttendance).toBeFalsy();
        expect(partnerCompanyAttendance[0].isFirstAttendance).toBeFalsy();
        expect(tongPlaceAttendance[1].isFirstAttendance).toBeTruthy();
        expect(partnerCompanyAttendance[1].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendance).not.toHaveLength(1);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(0);
        expect(contractorAttendanceInfo).toHaveLength(0);
        expect(partnerCompanyAttendance).not.toHaveLength(1);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'isFirstAttendance') return;
          expect(tongPlaceAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'attendanceTime' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(tongPlaceAttendanceInfo[0][key]).toEqual(value);
        });
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendance[0].tongPlace).toEqual(tongPlace.uuid);
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'affiliatedCompanyType' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(partnerCompanyAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'affiliatedCompanyType' ||
            key === 'attendanceTime' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(partnerCompanyAttendanceInfo[0][key]).toEqual(value);
        });
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          body.attendanceTime,
        );
        expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].tongPlaceUUID).toEqual(
          tongPlace.uuid,
        );
        expect(partnerCompanyAttendance[0].partnerCompany).toEqual(
          partnerCompanyAttendanceInfo[0].partnerCompanyUUID,
        );
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(0);
        expect(partnerCompanyPermission).toHaveLength(1);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(partnerCompanyPermission[0].state).toEqual(
          PERMISSION_STATE.ALLOWED,
        );
        expect(tongPlacePermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(teamPermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(tongPlacePermissionProfile[0].contractorUUID).toBeNull();
        expect(tongPlacePermissionProfile[0].partnerCompanyUUID).toEqual(
          partnerCompany.uuid,
        );
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(2);
        expect(tongPlaceAC).toHaveLength(2);
        expect(partnerCompanyAC[0].counting).toEqual(0);
        expect(partnerCompanyAC[1].counting).toEqual(1);
        expect(partnerCompanyAC[1].firstAttendanceCommonMemberCounting).toEqual(
          1,
        );
        expect(tongPlaceAC[0].counting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
      // permission role에 따른 param change check, 출근 및 카운팅
      it(`should return success create tong place attendance with changed role params`, async () => {
        const contractorPermissionParams = new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser.user.uuid,
          contractorUUID: contractor.uuid,
        });
        await permissionsService.contractorPermissionAndPermissionProfile(
          contractorPermissionParams,
          new CreateContractorPermissionProfileDto(contractorPermissionParams),
        );
        const partnerCompanyPermissionParams =
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.VIEWER,
            userUUID: signInUser.user.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          partnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            partnerCompanyPermissionParams,
          ),
        );
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.COMMON_MEMBER,
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUser.accessToken;
        const decoded: any = verifyJWT(
          signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        decoded.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
          PartnerCompany: { [partnerCompany.uuid]: [USER_TYPE.VIEWER] },
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.COMMON_MEMBER] },
        };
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        body.affiliatedCompany = partnerCompany.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.contractorUUID = contractor.uuid;
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.contractorRole).toEqual(contractorPermissionParams.role);
        expect(result.partnerCompanyRole).toEqual(
          partnerCompanyPermissionParams.role,
        );
        expect(result.role).toEqual(tongPlacePermissionParams.role);

        const [
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
        ]);
        expect(tongPlaceAttendance[0].role).toEqual(USER_TYPE.COMMON_MEMBER);
        expect(tongPlaceAttendanceInfo[0].role).toEqual(
          USER_TYPE.COMMON_MEMBER,
        );
        expect(partnerCompanyAttendance[0].role).toEqual(USER_TYPE.VIEWER);
        expect(partnerCompanyAttendanceInfo[0].role).toEqual(USER_TYPE.VIEWER);
        expect(contractorAttendance[0].role).toEqual(USER_TYPE.OWNER);
        expect(contractorAttendanceInfo[0].role).toEqual(USER_TYPE.OWNER);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC[0].counting).toEqual(1);
        expect(contractorAC[0].administratorCounting).toEqual(1);
        expect(partnerCompanyAC[0].counting).toEqual(0);
        expect(tongPlaceAC[0].counting).toEqual(1);
      });
      // tong place permission profile update check
      it(`should update tong place permission contractorUUID, partnerCompanyUUID`, async () => {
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        body.affiliatedCompany = '(주)모리';
        body.attendanceApproved = true;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.contractorUUID = contractor.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        await partnerCompanyAttendancesController.approvePartnerCompanyAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdatePartnerCompanyAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );

        await Promise.all([
          tongPlacePermissionProfilesRepository.update(
            {
              userUUID: Equal(signInUser.user.uuid),
              tongPlaceUUID: Equal(tongPlace.uuid),
            },
            { contractorUUID: null, partnerCompanyUUID: null },
          ),
        ]);

        const beforeAttendancePermission =
          await tongPlacePermissionProfilesRepository.find();
        expect(beforeAttendancePermission[0].contractorUUID).toBeNull();
        expect(beforeAttendancePermission[0].partnerCompanyUUID).toBeNull();

        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const decoded2 = verifyJWT(
          signInUserAfterAttendance.accessToken,
          process.env.JWT_SECRET,
        );
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers,
                decodedToken: decodedToken2,
              };
            },
          }),
        });

        body.attendanceTime = new Date('2024-01-19T05:13:56.419Z');
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext2.switchToHttp().getRequest() as any,
        );
        expect(result.contractorUUID).toEqual(contractor.uuid);
        expect(result.partnerCompanyUUID).toEqual(partnerCompany.uuid);

        const afterAttendanceTongPlacePermissionProfile =
          await tongPlacePermissionProfilesRepository.find();
        expect(
          afterAttendanceTongPlacePermissionProfile[0].contractorUUID,
        ).toEqual(contractor.uuid);
        expect(
          afterAttendanceTongPlacePermissionProfile[0].partnerCompanyUUID,
        ).toEqual(partnerCompany.uuid);
      });
      // recover user
      it(`should return success create tong place attendance recover user`, async () => {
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        body.affiliatedCompany = '(주)모리';
        body.attendanceApproved = true;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          partnerCompanyPermission,
          partnerCompanyPermissionProfile,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
          teamPermissionProfile,
        ] = await Promise.all([
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
          teamPermissionProfilesRepository.find(),
        ]);
        expect(partnerCompanyPermission).toHaveLength(1);
        expect(partnerCompanyPermissionProfile).toHaveLength(1);
        expect(tongPlacePermission).toHaveLength(1);
        expect(tongPlacePermissionProfile).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(teamPermissionProfile).toHaveLength(1);

        await usersController.removeUser(
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          afterRemovePartnerCompanyPermission,
          afterRemovePartnerCompanyPermissionProfile,
          afterRemoveTongPlacePermission,
          afterRemoveTongPlacePermissionProfile,
          afterRemoveTeamPermission,
          afterRemoveTeamPermissionProfile,
        ] = await Promise.all([
          partnerCompanyPermissionsRepository.find({
            withDeleted: true,
          }),
          partnerCompanyPermissionProfilesRepository.find({
            withDeleted: true,
          }),
          tongPlacePermissionsRepository.find({
            withDeleted: true,
          }),
          tongPlacePermissionProfilesRepository.find({
            withDeleted: true,
          }),
          teamPermissionsRepository.find({
            withDeleted: true,
          }),
          teamPermissionProfilesRepository.find({
            withDeleted: true,
          }),
        ]);
        expect(afterRemovePartnerCompanyPermission).toHaveLength(0);
        expect(afterRemovePartnerCompanyPermissionProfile).toHaveLength(1);
        expect(afterRemoveTongPlacePermission).toHaveLength(0);
        expect(afterRemoveTongPlacePermissionProfile).toHaveLength(1);
        expect(afterRemoveTeamPermission).toHaveLength(0);
        expect(afterRemoveTeamPermissionProfile).toHaveLength(1);

        const recoverParams = new RecoverUserDto();
        recoverParams.locale = 'ko-KR';
        recoverParams.phone = '01011112222';
        await usersController.recoverUser(recoverParams);
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        signInUser = await usersController.signInUser(signInParams);

        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser.accessToken;
        const decoded2: any = verifyJWT(
          signInUser.accessToken,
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
        body.attendanceTime = addDays(new Date(), 1);
        await controller.createTongPlaceAttendance(
          body,
          mockContext2.switchToHttp().getRequest() as any,
        );

        const [
          afterRecoverPartnerCompanyPermission,
          afterRecoverPartnerCompanyPermissionProfile,
          afterRecoverTongPlacePermission,
          afterRecoverTongPlacePermissionProfile,
          afterRecoverTeamPermission,
          afterRecoverTeamPermissionProfile,
        ] = await Promise.all([
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
          teamPermissionProfilesRepository.find(),
        ]);
        expect(afterRecoverPartnerCompanyPermission).toHaveLength(1);
        expect(afterRecoverPartnerCompanyPermissionProfile).toHaveLength(1);
        expect(afterRecoverTongPlacePermission).toHaveLength(1);
        expect(afterRecoverTongPlacePermissionProfile).toHaveLength(1);
        expect(afterRecoverTeamPermission).toHaveLength(1);
        expect(afterRecoverTeamPermissionProfile).toHaveLength(1);
      });
      it(`should update permission`, async () => {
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
        body.affiliatedCompany = '(주)모리';
        body.attendanceApproved = true;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        body.contractorUUID = contractor.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          partnerCompanyPermission,
          partnerCompanyPermissionProfile,
          tongPlacePermission,
          tongPlacePermissionProfile,
        ] = await Promise.all([
          partnerCompanyPermissionsRepository.find({
            relations: {
              jobTitle: true,
            },
          }),
          partnerCompanyPermissionProfilesRepository.find({
            relations: {
              jobTitle: true,
            },
          }),
          tongPlacePermissionsRepository.find({
            relations: {
              jobTitle: true,
            },
          }),
          tongPlacePermissionProfilesRepository.find({
            relations: {
              jobTitle: true,
            },
          }),
        ]);

        expect(partnerCompanyPermission[0].jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(partnerCompanyPermissionProfile[0].jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(tongPlacePermission[0].jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(tongPlacePermissionProfile[0].jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );

        const jobTitleParams = new CreateJobTitleDto();
        jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
        jobTitleParams.position = '팀원';
        const newJobTitle = await jobTitlesService.createJobTitle(
          jobTitleParams,
        );
        body.attendanceTime = addDays(new Date(), 1);
        body.jobTitleUUID = newJobTitle.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          upsertPartnerCompanyPermission,
          upsertPartnerCompanyPermissionProfile,
          upsertTongPlacePermission,
          upsertTongPlacePermissionProfile,
        ] = await Promise.all([
          partnerCompanyPermissionsRepository.find({
            relations: {
              jobTitle: true,
            },
          }),
          partnerCompanyPermissionProfilesRepository.find({
            relations: {
              jobTitle: true,
            },
          }),
          tongPlacePermissionsRepository.find({
            relations: {
              jobTitle: true,
            },
          }),
          tongPlacePermissionProfilesRepository.find({
            relations: {
              jobTitle: true,
            },
          }),
        ]);

        expect(upsertPartnerCompanyPermission[0].jobTitle.uuid).toEqual(
          newJobTitle.uuid,
        );
        expect(upsertPartnerCompanyPermissionProfile[0].jobTitle.uuid).toEqual(
          newJobTitle.uuid,
        );
        expect(upsertTongPlacePermission[0].jobTitle.uuid).toEqual(
          newJobTitle.uuid,
        );
        expect(upsertTongPlacePermissionProfile[0].jobTitle.uuid).toEqual(
          newJobTitle.uuid,
        );
      });
      // permission length 2
      it(`should return success create tong place attendance permission length 2`, async () => {
        await permissionsService.contractorPermissionAndPermissionProfile(
          new CreateContractorPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            contractorUUID: contractor.uuid,
          }),
          new CreateContractorPermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            contractorUUID: contractor.uuid,
          }),
        );
        await permissionsService.contractorPermissionAndPermissionProfile(
          new CreateContractorPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.VIEWER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            contractorUUID: contractor.uuid,
          }),
          new CreateContractorPermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            contractorUUID: contractor.uuid,
          }),
        );
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          new CreatePartnerCompanyPermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
        );
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.VIEWER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          new CreatePartnerCompanyPermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
        );
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.VIEWER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        body.affiliatedCompany = contractor.name;
        body.attendanceApproved = true;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.contractorUUID = contractor.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeTruthy();
        expect(result.isFirstAttendance).toBeTruthy();
        expect(result.role).toEqual(USER_TYPE.VIEWER);
        expect(result.contractorRole).toEqual(USER_TYPE.VIEWER);
        expect(result.partnerCompanyRole).toEqual(USER_TYPE.VIEWER);
        const [
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(contractorAttendance[0].attendanceApproved).toBeTruthy();
        expect(contractorAttendance[0].isFirstAttendance).toBeTruthy();
        expect(partnerCompanyAttendance[0].attendanceApproved).toBeTruthy();
        expect(partnerCompanyAttendance[0].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(1);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).toHaveLength(1);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          teamPermission,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          teamPermissionsRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(2);
        expect(partnerCompanyPermission).toHaveLength(2);
        expect(tongPlacePermission).toHaveLength(2);
        expect(teamPermission).toHaveLength(1);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(1);
        expect(contractorAC[0].counting).toEqual(0);
        expect(partnerCompanyAC[0].counting).toEqual(0);
        expect(tongPlaceAC[0].counting).toEqual(0);
      });
      // isAttendanceApprovedForceTrue
      it(`should return success create approved true tong place attendance`, async () => {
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
        body.contractorUUID = contractor.uuid;
        body.isAttendanceApprovedForceTrue = true;
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeTruthy();
        expect(result.isFirstAttendance).toBeTruthy();
        const [
          tongPlaceAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
        ]);
        expect(partnerCompanyAttendance[0].attendanceApproved).toBeTruthy();
        expect(partnerCompanyAttendance[0].isFirstAttendance).toBeTruthy();
        expect(contractorAttendance[0].attendanceApproved).toBeTruthy();
        expect(contractorAttendance[0].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(1);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).toHaveLength(1);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);

        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find(),
            partnerCompanyAttendanceCountsRepository.find(),
            tongPlaceAttendanceCountsRepository.find(),
          ],
        );
        expect(contractorAC).toHaveLength(1);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(1);
        expect(contractorAC[0].counting).toEqual(1);
        expect(contractorAC[0].commonMemberCounting).toEqual(1);
        expect(partnerCompanyAC[0].counting).toEqual(1);
        expect(partnerCompanyAC[0].commonMemberCounting).toEqual(1);
        expect(tongPlaceAC[0].counting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
      });
      // 이미 출근했을 떄
      it(`throw ConflictException`, async () => {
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
        body.contractorUUID = contractor.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          await controller.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
        );
      });
      // 이미 다른현장에 출근했을 떄
      it(`throw ConflictException`, async () => {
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
        body.contractorUUID = contractor.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          body.tongPlaceUUID = tongPlace2.uuid;
          await controller.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
        );
      });
    });
    describe(`affiliatedCompanyType tong place`, () => {
      // permission 없는 첫 출근.
      it(`should return success create tong place attendance`, async () => {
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
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        body.affiliatedCompany = tongPlace.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeTruthy();
        const [
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(0);
        expect(contractorAttendanceInfo).toHaveLength(0);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'attendanceTime') return;
          expect(tongPlaceAttendanceInfo[0][key]).toEqual(value);
        });
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].tongPlaceUUID).toEqual(
          tongPlace.uuid,
        );
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(0);
        expect(partnerCompanyPermission).toHaveLength(0);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(tongPlacePermission[0].state).toEqual(
          PERMISSION_STATE.REQUESTED,
        );
        expect(tongPlacePermissionProfile[0].contractorUUID).toBeNull();
        expect(tongPlacePermissionProfile[0].partnerCompanyUUID).toBeNull();
        expect(teamPermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(1);
      });
      // permission이 allowed 된 후 출근.
      it(`should return success create tong place attendance and update attendance info`, async () => {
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        body.affiliatedCompany = tongPlace.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        await controller.approveTongPlaceAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateTongPlaceAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );

        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const decoded2 = verifyJWT(
          signInUserAfterAttendance.accessToken,
          process.env.JWT_SECRET,
        );
        const decodedToken2: TAuthGuardDataTypes = {};
        decodedToken2.user = decoded2;
        const mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers,
                decodedToken: decodedToken2,
              };
            },
          }),
        });

        body.attendanceTime = new Date('2024-01-19T05:13:56.419Z');
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext2.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeFalsy();

        const [
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              createdAt: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(tongPlaceAttendance[0].attendanceApproved).toBeFalsy();
        expect(tongPlaceAttendance[1].attendanceApproved).toBeTruthy();
        expect(tongPlaceAttendance[0].isFirstAttendance).toBeFalsy();
        expect(tongPlaceAttendance[1].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendance).not.toHaveLength(1);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);
        expect(contractorAttendance).toHaveLength(0);
        expect(contractorAttendanceInfo).toHaveLength(0);

        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'isFirstAttendance') return;
          expect(tongPlaceAttendance[0][key]).toEqual(value);
        });
        Object.entries(body).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'attendanceTime' ||
            key === 'isFirstAttendance'
          )
            return;
          expect(tongPlaceAttendanceInfo[0][key]).toEqual(value);
        });
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          body.attendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].tongPlaceUUID).toEqual(
          tongPlace.uuid,
        );
        expect(tongPlaceAttendance[0].tongPlace).toEqual(
          tongPlaceAttendanceInfo[0].tongPlaceUUID,
        );
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(0);
        expect(partnerCompanyPermission).toHaveLength(0);
        expect(tongPlacePermission).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(tongPlacePermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(teamPermission[0].state).toEqual(PERMISSION_STATE.ALLOWED);
        expect(tongPlacePermissionProfile[0].contractorUUID).toBeNull();
        expect(tongPlacePermissionProfile[0].partnerCompanyUUID).toBeNull();
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(2);
        expect(tongPlaceAC[0].counting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
      // permission role에 따른 param change check, 출근 및 카운팅
      it(`should return success create tong place attendance with changed role params`, async () => {
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUser.accessToken;
        const decoded: any = verifyJWT(
          signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        decoded.permission = {
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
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
        body.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        body.attendanceApproved = true;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [tongPlaceAttendance, tongPlaceAttendanceInfo] =
          await Promise.all([
            tongPlaceAttendancesRepository.find({
              order: {
                createdAt: 'DESC',
              },
            }),
            tongPlaceAttendanceInfosRepository.find(),
          ]);
        expect(tongPlaceAttendance[0].role).toEqual(USER_TYPE.OWNER);
        expect(tongPlaceAttendanceInfo[0].role).toEqual(USER_TYPE.OWNER);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(1);
        expect(tongPlaceAC[0].counting).toEqual(1);
        expect(tongPlaceAC[0].administratorCounting).toEqual(1);
      });
      // recover user
      it(`should return success create tong place attendance recover user`, async () => {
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
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        body.affiliatedCompany = tongPlace.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          contractorPermission,
          contractorPermissionProfile,
          partnerCompanyPermission,
          partnerCompanyPermissionProfile,
          tongPlacePermission,
          tongPlacePermissionProfile,
          teamPermission,
          teamPermissionProfile,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          contractorPermissionProfilesRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
          teamPermissionProfilesRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(0);
        expect(contractorPermissionProfile).toHaveLength(0);
        expect(partnerCompanyPermission).toHaveLength(0);
        expect(partnerCompanyPermissionProfile).toHaveLength(0);
        expect(tongPlacePermission).toHaveLength(1);
        expect(tongPlacePermissionProfile).toHaveLength(1);
        expect(teamPermission).toHaveLength(1);
        expect(teamPermissionProfile).toHaveLength(1);

        await usersController.removeUser(
          mockContext.switchToHttp().getRequest() as any,
        );

        const [
          afterRemoveContractorPermission,
          afterRemoveContractorPermissionProfile,
          afterRemovePartnerCompanyPermission,
          afterRemovePartnerCompanyPermissionProfile,
          afterRemoveTongPlacePermission,
          afterRemoveTongPlacePermissionProfile,
          afterRemoveTeamPermission,
          afterRemoveTeamPermissionProfile,
        ] = await Promise.all([
          contractorPermissionsRepository.find({
            withDeleted: true,
          }),
          contractorPermissionProfilesRepository.find({
            withDeleted: true,
          }),
          partnerCompanyPermissionsRepository.find({
            withDeleted: true,
          }),
          partnerCompanyPermissionProfilesRepository.find({
            withDeleted: true,
          }),
          tongPlacePermissionsRepository.find({
            withDeleted: true,
          }),
          tongPlacePermissionProfilesRepository.find({
            withDeleted: true,
          }),
          teamPermissionsRepository.find({
            withDeleted: true,
          }),
          teamPermissionProfilesRepository.find({
            withDeleted: true,
          }),
        ]);
        expect(afterRemoveContractorPermission).toHaveLength(0);
        expect(afterRemoveContractorPermissionProfile).toHaveLength(0);
        expect(afterRemovePartnerCompanyPermission).toHaveLength(0);
        expect(afterRemovePartnerCompanyPermissionProfile).toHaveLength(0);
        expect(afterRemoveTongPlacePermission).toHaveLength(0);
        expect(afterRemoveTongPlacePermissionProfile).toHaveLength(1);
        expect(afterRemoveTeamPermission).toHaveLength(0);
        expect(afterRemoveTeamPermissionProfile).toHaveLength(1);

        const recoverParams = new RecoverUserDto();
        recoverParams.locale = 'ko-KR';
        recoverParams.phone = '01011112222';
        await usersController.recoverUser(recoverParams);
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        signInUser = await usersController.signInUser(signInParams);

        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser.accessToken;
        const decoded2: any = verifyJWT(
          signInUser.accessToken,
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
        body.attendanceTime = addDays(new Date(), 1);
        await controller.createTongPlaceAttendance(
          body,
          mockContext2.switchToHttp().getRequest() as any,
        );

        const [
          afterRecoverContractorPermission,
          afterRecoverContractorPermissionProfile,
          afterRecoverPartnerCompanyPermission,
          afterRecoverPartnerCompanyPermissionProfile,
          afterRecoverTongPlacePermission,
          afterRecoverTongPlacePermissionProfile,
          afterRecoverTeamPermission,
          afterRecoverTeamPermissionProfile,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          contractorPermissionProfilesRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
          teamPermissionsRepository.find(),
          teamPermissionProfilesRepository.find(),
        ]);
        expect(afterRecoverContractorPermission).toHaveLength(0);
        expect(afterRecoverContractorPermissionProfile).toHaveLength(0);
        expect(afterRecoverPartnerCompanyPermission).toHaveLength(0);
        expect(afterRecoverPartnerCompanyPermissionProfile).toHaveLength(0);
        expect(afterRecoverTongPlacePermission).toHaveLength(1);
        expect(afterRecoverTongPlacePermissionProfile).toHaveLength(1);
        expect(afterRecoverTeamPermission).toHaveLength(1);
        expect(afterRecoverTeamPermissionProfile).toHaveLength(1);
      });
      // permission length 2
      it(`should return success create tong place attendance permission length 2`, async () => {
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.VIEWER,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.ALLOWED,
            userUUID: signInUser.user.uuid,
            jobTitleUUID: jobTitle.uuid,
            teamUUID: team.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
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

        const body = new CreateTongPlaceAttendanceBodyDto();
        body.attendanceTime = new Date();
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        body.affiliatedCompany = contractor.name;
        body.attendanceApproved = true;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.contractorUUID = contractor.uuid;
        body.partnerCompanyUUID = partnerCompany.uuid;
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeTruthy();
        expect(result.isFirstAttendance).toBeTruthy();
        expect(result.role).toEqual(USER_TYPE.VIEWER);
        const [
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(0);
        expect(contractorAttendanceInfo).toHaveLength(0);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);
        // permission
        const [
          contractorPermission,
          partnerCompanyPermission,
          tongPlacePermission,
          teamPermission,
        ] = await Promise.all([
          contractorPermissionsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          tongPlacePermissionsRepository.find(),
          teamPermissionsRepository.find(),
        ]);
        expect(contractorPermission).toHaveLength(0);
        expect(partnerCompanyPermission).toHaveLength(0);
        expect(tongPlacePermission).toHaveLength(2);
        expect(teamPermission).toHaveLength(1);
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(1);
        expect(tongPlaceAC[0].counting).toEqual(0);
      });
      // isAttendanceApprovedForceTrue
      it(`should return success create approved true tong place attendance`, async () => {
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
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        body.affiliatedCompany = tongPlace.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        body.isAttendanceApprovedForceTrue = true;
        const result = await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.attendanceApproved).toBeTruthy();
        expect(result.isFirstAttendance).toBeTruthy();
        const [
          tongPlaceAttendanceInfo,
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
        ] = await Promise.all([
          tongPlaceAttendanceInfosRepository.find(),
          contractorAttendancesRepository.find(),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find(),
          partnerCompanyAttendanceInfosRepository.find(),
        ]);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance).toHaveLength(0);
        expect(contractorAttendanceInfo).toHaveLength(0);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);

        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(1);
        expect(tongPlaceAC[0].counting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
      });
      // 이미 출근했을 떄
      it(`throw ConflictException`, async () => {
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
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        body.affiliatedCompany = tongPlace.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          await controller.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
        );
      });
      // 이미 다른현장에 출근했을 떄
      it(`throw ConflictException`, async () => {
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
        body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        body.affiliatedCompany = tongPlace.name;
        body.attendanceApproved = false;
        body.teamUUID = team.uuid;
        body.jobTitleUUID = jobTitle.uuid;
        body.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendance(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          body.tongPlaceUUID = tongPlace2.uuid;
          await controller.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
        );
      });
    });
  });
  describe(`${TongPlaceAttendancesController.name} createTongPlaceAttendanceWithLatestAttendance spec`, () => {
    let signInUser: createTestUserResult;
    let contractor: Contractor & any;
    let tongPlace: TongPlace & any;
    let tongPlace2: TongPlace;
    let partnerCompany: PartnerCompany;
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

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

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
      tongPlaceParams.body.name = '강남2';
      tongPlace2 = await tongPlacesService.createTongPlace(tongPlaceParams);

      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);
      addParams.tongPlace = tongPlace2;
      await tongPlacesService.addContractorToTongPlace(addParams);

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      await tongPlacesRepository.update(
        { uuid: tongPlace2.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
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

      const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
      attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
      attendanceBody.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      attendanceBody.affiliatedCompany = partnerCompany.name;
      attendanceBody.attendanceApproved = false;
      attendanceBody.teamUUID = team.uuid;
      attendanceBody.jobTitleUUID = jobTitle.uuid;
      attendanceBody.tongPlaceUUID = tongPlace.uuid;
      attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
      await controller.createTongPlaceAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );

      await partnerCompanyAttendancesController.approvePartnerCompanyAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        new UpdatePartnerCompanyAttendanceApproveDto({
          targetDay: new Date(`2024-01-18T05:13:56.419Z`),
          tongPlaceUUID: tongPlace.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        }),
        mockContext.switchToHttp().getRequest() as any,
      );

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
    // describe(`affiliatedCompanyType contractor`, () => {
    //   it(`should return success create tong place attendance`, async () => {
    //     const signInParams = new SignInUserDto();
    //     signInParams.phone = '01011112222';
    //     signInParams.password = '123456';
    //     const signInUserAfterAttendance = await usersController.signInUser(
    //       signInParams,
    //     );
    //     const headers = new AuthorizationHeaderDTO();
    //     headers.authorization = signInUserAfterAttendance.accessToken;
    //     const decoded: any = verifyJWT(
    //       signInUserAfterAttendance.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     const decodedToken: TAuthGuardDataTypes = {};
    //     decodedToken.user = decoded;
    //     const mockContext = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers,
    //             decodedToken,
    //           };
    //         },
    //       }),
    //     });
    //     const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
    //     attendanceBody.attendanceTime = new Date('2024-02-18T05:13:56.419Z');
    //     attendanceBody.affiliatedCompanyType =
    //       ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
    //     attendanceBody.affiliatedCompany = contractor.name;
    //     attendanceBody.attendanceApproved = false;
    //     attendanceBody.teamUUID = team.uuid;
    //     attendanceBody.jobTitleUUID = jobTitle.uuid;
    //     attendanceBody.tongPlaceUUID = tongPlace.uuid;
    //     attendanceBody.contractorUUID = contractor.uuid;
    //     const result =
    //       await controller.createTongPlaceAttendanceWithLatestAttendance(
    //         attendanceBody,
    //         mockContext.switchToHttp().getRequest() as any,
    //       );
    //     expect(result.attendanceApproved).toBeFalsy();
    //     expect(result.isFirstAttendance).toBeFalsy();
    //     Object.entries(attendanceBody).forEach(([key, value]) => {
    //       if (key.includes('UUID') || key === 'isFirstAttendance') return;
    //       expect(result[key]).toEqual(value);
    //     });
    //     const [
    //       contractorAttendance,
    //       contractorAttendanceInfo,
    //       partnerCompanyAttendance,
    //       partnerCompanyAttendanceInfo,
    //       tongPlaceAttendance,
    //       tongPlaceAttendanceInfo,
    //     ] = await Promise.all([
    //       contractorAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       contractorAttendanceInfosRepository.find(),
    //       partnerCompanyAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       partnerCompanyAttendanceInfosRepository.find(),
    //       tongPlaceAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       tongPlaceAttendanceInfosRepository.find(),
    //     ]);
    //     // contractor
    //     expect(contractorAttendance).toHaveLength(2);
    //     expect(contractorAttendanceInfo).toHaveLength(1);
    //     expect(contractorAttendance[0].attendanceApproved).toBeFalsy();
    //     expect(contractorAttendance[1].attendanceApproved).toBeTruthy();
    //     expect(contractorAttendance[0].isFirstAttendance).toBeFalsy();
    //     expect(contractorAttendance[1].isFirstAttendance).toBeTruthy();
    //     expect(contractorAttendanceInfo[0].firstAttendanceTime).toEqual(
    //       new Date('2024-01-18T05:13:56.419Z'),
    //     );
    //     expect(contractorAttendanceInfo[0].lastAttendanceTime).toEqual(
    //       new Date('2024-02-18T05:13:56.419Z'),
    //     );
    //     // partner company
    //     expect(partnerCompanyAttendance).toHaveLength(1);
    //     expect(partnerCompanyAttendanceInfo).toHaveLength(1);
    //     expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
    //       new Date('2024-01-18T05:13:56.419Z'),
    //     );
    //     // tong place
    //     expect(tongPlaceAttendance).toHaveLength(2);
    //     expect(tongPlaceAttendanceInfo).toHaveLength(1);
    //     expect(tongPlaceAttendance[0].attendanceApproved).toBeFalsy();
    //     expect(tongPlaceAttendance[1].attendanceApproved).toBeTruthy();
    //     expect(tongPlaceAttendance[0].isFirstAttendance).toBeFalsy();
    //     expect(tongPlaceAttendance[1].isFirstAttendance).toBeTruthy();
    //     expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
    //       new Date('2024-01-18T05:13:56.419Z'),
    //     );
    //     expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
    //       new Date('2024-02-18T05:13:56.419Z'),
    //     );
    //     // count
    //     const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
    //       [
    //         contractorAttendanceCountsRepository.find({
    //           order: {
    //             targetDay: 'DESC',
    //           },
    //         }),
    //         partnerCompanyAttendanceCountsRepository.find({
    //           order: {
    //             targetDay: 'DESC',
    //           },
    //         }),
    //         tongPlaceAttendanceCountsRepository.find({
    //           order: {
    //             targetDay: 'DESC',
    //           },
    //         }),
    //       ],
    //     );
    //     expect(contractorAC).toHaveLength(2);
    //     expect(partnerCompanyAC).toHaveLength(1);
    //     expect(tongPlaceAC).toHaveLength(2);
    //     expect(contractorAC[0].counting).toEqual(0);
    //     expect(contractorAC[1].counting).toEqual(1);
    //     expect(contractorAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
    //     expect(tongPlaceAC[0].counting).toEqual(0);
    //     expect(tongPlaceAC[1].counting).toEqual(1);
    //     expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
    //   });
    //   tong place permission profile update check, 출근 및 카운팅
    //   it(`should update tong place permission contractorUUID`, async () => {
    //     await tongPlacePermissionProfilesRepository.update(
    //       {
    //         userUUID: Equal(signInUser.user.uuid),
    //         tongPlaceUUID: Equal(tongPlace.uuid),
    //       },
    //       {
    //         contractorUUID: null,
    //         partnerCompanyUUID: null,
    //       },
    //     );
    //     await tongPlacePermissionsRepository.update(
    //       {
    //         user: Equal(signInUser.user.uuid),
    //         tongPlace: Equal(tongPlace.uuid),
    //       },
    //       { role: USER_TYPE.MANAGER },
    //     );
    //     const beforeAttendancePermission =
    //       await tongPlacePermissionProfilesRepository.find();
    //     expect(beforeAttendancePermission[0].contractorUUID).toBeNull();
    //     expect(beforeAttendancePermission[0].partnerCompanyUUID).toBeNull();
    //
    //     const signInParams = new SignInUserDto();
    //     signInParams.phone = '01011112222';
    //     signInParams.password = '123456';
    //     const signInUserAfterAttendance = await usersController.signInUser(
    //       signInParams,
    //     );
    //     const headers = new AuthorizationHeaderDTO();
    //     headers.authorization = signInUserAfterAttendance.accessToken;
    //     const decoded: any = verifyJWT(
    //       signInUserAfterAttendance.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     const decodedToken: TAuthGuardDataTypes = {};
    //     decodedToken.user = decoded;
    //     const mockContext = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers,
    //             decodedToken,
    //           };
    //         },
    //       }),
    //     });
    //     const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
    //     attendanceBody.attendanceTime = new Date('2024-02-18T05:13:56.419Z');
    //     attendanceBody.affiliatedCompanyType =
    //       ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
    //     attendanceBody.affiliatedCompany = contractor.name;
    //     attendanceBody.attendanceApproved = false;
    //     attendanceBody.teamUUID = team.uuid;
    //     attendanceBody.jobTitleUUID = jobTitle.uuid;
    //     attendanceBody.tongPlaceUUID = tongPlace.uuid;
    //     attendanceBody.contractorUUID = contractor.uuid;
    //     const result =
    //       await controller.createTongPlaceAttendanceWithLatestAttendance(
    //         attendanceBody,
    //         mockContext.switchToHttp().getRequest() as any,
    //       );
    //     Object.entries(attendanceBody).forEach(([key, value]) => {
    //       if (
    //         key.includes('UUID') ||
    //         key === 'isFirstAttendance' ||
    //         key === 'attendanceApproved'
    //       )
    //         return;
    //       expect(result[key]).toEqual(value);
    //     });
    //     const afterAttendanceTongPlacePermissionProfile =
    //       await tongPlacePermissionProfilesRepository.find();
    //     expect(
    //       afterAttendanceTongPlacePermissionProfile[0].contractorUUID,
    //     ).toEqual(contractor.uuid);
    //     expect(
    //       afterAttendanceTongPlacePermissionProfile[0].partnerCompanyUUID,
    //     ).toBeNull();
    //
    //     const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
    //       [
    //         contractorAttendanceCountsRepository.find({
    //           order: {
    //             targetDay: 'DESC',
    //           },
    //         }),
    //         partnerCompanyAttendanceCountsRepository.find({
    //           order: {
    //             targetDay: 'DESC',
    //           },
    //         }),
    //         tongPlaceAttendanceCountsRepository.find({
    //           order: {
    //             targetDay: 'DESC',
    //           },
    //         }),
    //       ],
    //     );
    //     contractorAC.forEach((item, idx) => {
    //       if (idx === 0) {
    //         expect(item.counting).toEqual(1);
    //         expect(item.commonMemberCounting).toEqual(1); // 시공사 COMMON_MEMBER출근
    //       } else {
    //         expect(item.counting).toEqual(1);
    //         expect(item.commonMemberCounting).toEqual(1); // 시공사 COMMON_MEMBER출근
    //       }
    //     });
    //     partnerCompanyAC.forEach((item, idx) => {
    //       if (idx === 0) {
    //         expect(item.counting).toEqual(1);
    //         expect(item.commonMemberCounting).toEqual(1); // 협력사 COMMON_MEMBER출근
    //       }
    //     });
    //     tongPlaceAC.forEach((item, idx) => {
    //       if (idx === 0) {
    //         expect(item.counting).toEqual(1);
    //         expect(item.administratorCounting).toEqual(1); // 현장 관리자 출근
    //       } else {
    //         expect(item.counting).toEqual(1);
    //         expect(item.commonMemberCounting).toEqual(1); // 현장 COMMON_MEMBER출근
    //       }
    //     });
    //   });
    //   이미 출근했을 떄
    //   it(`throw ConflictException`, async () => {
    //     const signInParams = new SignInUserDto();
    //     signInParams.phone = '01011112222';
    //     signInParams.password = '123456';
    //     const signInUserAfterAttendance = await usersController.signInUser(
    //       signInParams,
    //     );
    //     const headers = new AuthorizationHeaderDTO();
    //     headers.authorization = signInUserAfterAttendance.accessToken;
    //     const decoded: any = verifyJWT(
    //       signInUserAfterAttendance.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     const decodedToken: TAuthGuardDataTypes = {};
    //     decodedToken.user = decoded;
    //     const mockContext = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers,
    //             decodedToken,
    //           };
    //         },
    //       }),
    //     });
    //     const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
    //     attendanceBody.attendanceTime = moment
    //       .tz(new Date('2024-10-01:00:00:00'), TIME_ZONE['Asia/Seoul'])
    //       .toDate();
    //     attendanceBody.affiliatedCompanyType =
    //       ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
    //     attendanceBody.affiliatedCompany = contractor.name;
    //     attendanceBody.attendanceApproved = false;
    //     attendanceBody.teamUUID = team.uuid;
    //     attendanceBody.jobTitleUUID = jobTitle.uuid;
    //     attendanceBody.tongPlaceUUID = tongPlace.uuid;
    //     attendanceBody.contractorUUID = contractor.uuid;
    //     await controller.createTongPlaceAttendanceWithLatestAttendance(
    //       attendanceBody,
    //       mockContext.switchToHttp().getRequest() as any,
    //     );
    //
    //     let isError = null;
    //     try {
    //       attendanceBody.attendanceTime = moment
    //         .tz(new Date('2024-10-01:23:59:59'), TIME_ZONE['Asia/Seoul'])
    //         .toDate();
    //       await controller.createTongPlaceAttendanceWithLatestAttendance(
    //         attendanceBody,
    //         mockContext.switchToHttp().getRequest() as any,
    //       );
    //     } catch (e) {
    //       isError = e;
    //     }
    //     expect(isError).not.toBeNull();
    //     expect(isError).toBeInstanceOf(ConflictException);
    //     expect(isError.message).toEqual(
    //       `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
    //     );
    //   });
    //   // 이미 다른현장에 출근했을 떄
    //   it(`throw ConflictException`, async () => {
    //     const signInParams = new SignInUserDto();
    //     signInParams.phone = '01011112222';
    //     signInParams.password = '123456';
    //     const signInUserAfterAttendance = await usersController.signInUser(
    //       signInParams,
    //     );
    //     const headers = new AuthorizationHeaderDTO();
    //     headers.authorization = signInUserAfterAttendance.accessToken;
    //     const decoded: any = verifyJWT(
    //       signInUserAfterAttendance.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     const decodedToken: TAuthGuardDataTypes = {};
    //     decodedToken.user = decoded;
    //     const mockContext = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers,
    //             decodedToken,
    //           };
    //         },
    //       }),
    //     });
    //     const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
    //     attendanceBody.attendanceTime = moment
    //       .tz(new Date('2024-10-01:00:00:00'), TIME_ZONE['Asia/Seoul'])
    //       .toDate();
    //     attendanceBody.affiliatedCompanyType =
    //       ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
    //     attendanceBody.affiliatedCompany = contractor.name;
    //     attendanceBody.attendanceApproved = false;
    //     attendanceBody.teamUUID = team.uuid;
    //     attendanceBody.jobTitleUUID = jobTitle.uuid;
    //     attendanceBody.tongPlaceUUID = tongPlace.uuid;
    //     attendanceBody.contractorUUID = contractor.uuid;
    //     await controller.createTongPlaceAttendanceWithLatestAttendance(
    //       attendanceBody,
    //       mockContext.switchToHttp().getRequest() as any,
    //     );
    //
    //     let isError = null;
    //     try {
    //       attendanceBody.attendanceTime = moment
    //         .tz(new Date('2024-10-01:23:59:59'), TIME_ZONE['Asia/Seoul'])
    //         .toDate();
    //       attendanceBody.tongPlaceUUID = tongPlace2.uuid;
    //       await controller.createTongPlaceAttendanceWithLatestAttendance(
    //         attendanceBody,
    //         mockContext.switchToHttp().getRequest() as any,
    //       );
    //     } catch (e) {
    //       isError = e;
    //     }
    //     expect(isError).not.toBeNull();
    //     expect(isError).toBeInstanceOf(ConflictException);
    //     expect(isError.message).toEqual(
    //       `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
    //     );
    //   });
    //   it(`attendance info update test when unapproved attendance in middle`, async () => {
    //     const signInParams = new SignInUserDto();
    //     signInParams.phone = '01011112222';
    //     signInParams.password = '123456';
    //     const signInUserAfterAttendance = await usersController.signInUser(
    //       signInParams,
    //     );
    //     const headers = new AuthorizationHeaderDTO();
    //     headers.authorization = signInUserAfterAttendance.accessToken;
    //     const decoded: any = verifyJWT(
    //       signInUserAfterAttendance.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     const decodedToken: TAuthGuardDataTypes = {};
    //     decodedToken.user = decoded;
    //     const mockContext = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers,
    //             decodedToken,
    //           };
    //         },
    //       }),
    //     });
    //     const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
    //     attendanceBody.attendanceTime = new Date('2024-02-18T05:13:56.419Z');
    //     attendanceBody.affiliatedCompanyType =
    //       ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
    //     attendanceBody.affiliatedCompany = contractor.name;
    //     attendanceBody.attendanceApproved = false;
    //     attendanceBody.teamUUID = team.uuid;
    //     attendanceBody.jobTitleUUID = jobTitle.uuid;
    //     attendanceBody.tongPlaceUUID = tongPlace.uuid;
    //     attendanceBody.contractorUUID = contractor.uuid;
    //     await controller.createTongPlaceAttendanceWithLatestAttendance(
    //       attendanceBody,
    //       mockContext.switchToHttp().getRequest() as any,
    //     );
    //
    //     attendanceBody.attendanceTime = new Date('2024-02-19T05:13:56.419Z');
    //     const result =
    //       await controller.createTongPlaceAttendanceWithLatestAttendance(
    //         attendanceBody,
    //         mockContext.switchToHttp().getRequest() as any,
    //       );
    //
    //     const [
    //       contractorAttendance,
    //       contractorAttendanceInfo,
    //       partnerCompanyAttendance,
    //       partnerCompanyAttendanceInfo,
    //       tongPlaceAttendance,
    //       tongPlaceAttendanceInfo,
    //     ] = await Promise.all([
    //       contractorAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       contractorAttendanceInfosRepository.find(),
    //       partnerCompanyAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       partnerCompanyAttendanceInfosRepository.find(),
    //       tongPlaceAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       tongPlaceAttendanceInfosRepository.find(),
    //     ]);
    //
    //     expect(contractorAttendance).toHaveLength(3);
    //     expect(contractorAttendanceInfo[0].firstAttendanceTime).toEqual(
    //       new Date('2024-01-18T05:13:56.419Z'),
    //     );
    //     expect(contractorAttendanceInfo[0].lastAttendanceTime).toEqual(
    //       new Date('2024-02-19T05:13:56.419Z'),
    //     );
    //     expect(tongPlaceAttendance).toHaveLength(3);
    //     expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
    //       new Date('2024-01-18T05:13:56.419Z'),
    //     );
    //     expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
    //       new Date('2024-02-19T05:13:56.419Z'),
    //     );
    //   });
    // });
    describe(`affiliatedCompanyType partner company`, () => {
      it(`should return success create tong place attendance`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUserAfterAttendance.accessToken;
        const decoded: any = verifyJWT(
          signInUserAfterAttendance.accessToken,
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-02-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        // attendanceBody.contractorUUID = contractor.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        const result =
          await controller.createTongPlaceAttendanceWithLatestAttendance(
            attendanceBody,
            mockContext.switchToHttp().getRequest() as any,
          );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeFalsy();
        Object.entries(attendanceBody).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'isFirstAttendance') return;
          expect(result[key]).toEqual(value);
        });
        const [
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
        ]);
        // partner company
        expect(partnerCompanyAttendance).toHaveLength(2);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance[0].attendanceApproved).toBeFalsy();
        expect(partnerCompanyAttendance[1].attendanceApproved).toBeTruthy();
        expect(partnerCompanyAttendance[0].isFirstAttendance).toBeFalsy();
        expect(partnerCompanyAttendance[1].isFirstAttendance).toBeTruthy();
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).toEqual(
          new Date('2024-01-18T05:13:56.419Z'),
        );
        expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
          new Date('2024-02-18T05:13:56.419Z'),
        );
        // tong place
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendance[0].attendanceApproved).toBeFalsy();
        expect(tongPlaceAttendance[1].attendanceApproved).toBeTruthy();
        expect(tongPlaceAttendance[0].isFirstAttendance).toBeFalsy();
        expect(tongPlaceAttendance[1].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
          new Date('2024-01-18T05:13:56.419Z'),
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          new Date('2024-02-18T05:13:56.419Z'),
        );
        // count
        const [partnerCompanyAC, tongPlaceAC] = await Promise.all([
          partnerCompanyAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
        ]);
        expect(partnerCompanyAC).toHaveLength(2);
        expect(tongPlaceAC).toHaveLength(2);
        expect(partnerCompanyAC[0].counting).toEqual(0);
        expect(partnerCompanyAC[1].counting).toEqual(1);
        expect(partnerCompanyAC[1].firstAttendanceCommonMemberCounting).toEqual(
          1,
        );
        expect(tongPlaceAC[0].counting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
      it(`should return success create tong place attendance not contractorUUID`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUserAfterAttendance.accessToken;
        const decoded: any = verifyJWT(
          signInUserAfterAttendance.accessToken,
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-02-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        const result =
          await controller.createTongPlaceAttendanceWithLatestAttendance(
            attendanceBody,
            mockContext.switchToHttp().getRequest() as any,
          );
        Object.entries(attendanceBody).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'isFirstAttendance') return;
          expect(result[key]).toEqual(value);
        });
        const [
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
        ]);
        // partner company
        expect(partnerCompanyAttendance).toHaveLength(2);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance[0].attendanceApproved).toBeFalsy();
        expect(partnerCompanyAttendance[1].attendanceApproved).toBeTruthy();
        expect(partnerCompanyAttendance[0].isFirstAttendance).toBeFalsy();
        expect(partnerCompanyAttendance[1].isFirstAttendance).toBeTruthy();
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).toEqual(
          new Date('2024-01-18T05:13:56.419Z'),
        );
        expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
          new Date('2024-02-18T05:13:56.419Z'),
        );
        // tong place
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendance[0].attendanceApproved).toBeFalsy();
        expect(tongPlaceAttendance[1].attendanceApproved).toBeTruthy();
        expect(tongPlaceAttendance[0].isFirstAttendance).toBeFalsy();
        expect(tongPlaceAttendance[1].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
          new Date('2024-01-18T05:13:56.419Z'),
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          new Date('2024-02-18T05:13:56.419Z'),
        );
        // count
        const [partnerCompanyAC, tongPlaceAC] = await Promise.all([
          partnerCompanyAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
        ]);
        expect(partnerCompanyAC).toHaveLength(2);
        expect(tongPlaceAC).toHaveLength(2);
        expect(partnerCompanyAC[0].counting).toEqual(0);
        expect(partnerCompanyAC[1].counting).toEqual(1);
        expect(partnerCompanyAC[1].firstAttendanceCommonMemberCounting).toEqual(
          1,
        );
        expect(tongPlaceAC[0].counting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
      // tong place permission profile update check, 출근 및 카운팅
      it(`should update tong place permission contractorUUID, partnerCompanyUUID`, async () => {
        await tongPlacePermissionProfilesRepository.update(
          {
            userUUID: Equal(signInUser.user.uuid),
            tongPlaceUUID: Equal(tongPlace.uuid),
          },
          {
            contractorUUID: null,
            partnerCompanyUUID: null,
          },
        );
        await tongPlacePermissionsRepository.update(
          {
            user: Equal(signInUser.user.uuid),
            tongPlace: Equal(tongPlace.uuid),
          },
          { role: USER_TYPE.MANAGER },
        );
        const beforeAttendancePermission =
          await tongPlacePermissionProfilesRepository.find();
        expect(beforeAttendancePermission[0].contractorUUID).toBeNull();
        expect(beforeAttendancePermission[0].partnerCompanyUUID).toBeNull();

        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUserAfterAttendance.accessToken;
        const decoded: any = verifyJWT(
          signInUserAfterAttendance.accessToken,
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-02-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        // attendanceBody.contractorUUID = contractor.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        const result =
          await controller.createTongPlaceAttendanceWithLatestAttendance(
            attendanceBody,
            mockContext.switchToHttp().getRequest() as any,
          );
        Object.entries(attendanceBody).forEach(([key, value]) => {
          if (
            key.includes('UUID') ||
            key === 'isFirstAttendance' ||
            key === 'attendanceApproved'
          )
            return;
          expect(result[key]).toEqual(value);
        });

        const [partnerCompanyAC, tongPlaceAC] = await Promise.all([
          partnerCompanyAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
        ]);
        partnerCompanyAC.forEach((item, idx) => {
          if (idx === 0) {
            expect(item.counting).toEqual(1);
            expect(item.commonMemberCounting).toEqual(1); // 협력사 COMMON_MEMBER출근
          } else {
            expect(item.counting).toEqual(1);
            expect(item.commonMemberCounting).toEqual(1); // 협력사 COMMON_MEMBER출근
          }
        });
        tongPlaceAC.forEach((item, idx) => {
          if (idx === 0) {
            expect(item.counting).toEqual(1);
            expect(item.administratorCounting).toEqual(1); // 현장 관리자 출근
          } else {
            expect(item.counting).toEqual(1);
            expect(item.commonMemberCounting).toEqual(1); // 현장 COMMON_MEMBER출근
          }
        });
      });
      // 이미 출근했을 떄
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUserAfterAttendance.accessToken;
        const decoded: any = verifyJWT(
          signInUserAfterAttendance.accessToken,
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-02-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        // attendanceBody.contractorUUID = contractor.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createTongPlaceAttendanceWithLatestAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          await controller.createTongPlaceAttendanceWithLatestAttendance(
            attendanceBody,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
        );
      });
      // 이미 다른현장에 출근했을 떄
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUserAfterAttendance.accessToken;
        const decoded: any = verifyJWT(
          signInUserAfterAttendance.accessToken,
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date();
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        // attendanceBody.contractorUUID = contractor.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createTongPlaceAttendanceWithLatestAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          attendanceBody.tongPlaceUUID = tongPlace2.uuid;
          await controller.createTongPlaceAttendanceWithLatestAttendance(
            attendanceBody,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
        );
      });
    });
    describe(`affiliatedCompanyType tong place`, () => {
      let testApprovalLineEntity: ApprovalLineEntity;
      beforeEach(async () => {
        const now = new Date();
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
          userUUID: signInUser.user.uuid,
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
        const createNoteDtoList = Array.from(
          { length: CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH },
          (_, v) => {
            const createNoteItemDto = new CreateNoteItemDto();
            createNoteItemDto.authorUUID = signInUser.user.uuid;
            createNoteItemDto.text = `${v} 순회점검 사항`;
            return createNoteItemDto;
          },
        );
        const createAChaAccidentDtoList = Array.from(
          { length: A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH },
          (_, v) => {
            const createAcceptablePointDto =
              new CreateCircuitAcceptablePointItemDto();
            createAcceptablePointDto.authorUUID = signInUser.user.uuid;
            createAcceptablePointDto.text = `${v} 순회점검 사항`;
            return createAcceptablePointDto;
          },
        );
        const paramsDto = new CreateTBMDocumentDto();
        paramsDto.riskLevelMode = TBMRiskLevelMode.Default;
        paramsDto.authorName = signInUser.user.profile.name;
        paramsDto.contractor = contractor;
        paramsDto.tongPlace = tongPlace;
        paramsDto.approvalLine = testApprovalLineEntity;
        paramsDto.taskDescription = '작업 내용';
        paramsDto.riskFactor = '위험요인';
        paramsDto.safetyMeasure = '안전 대책';
        paramsDto.workingDay = now;
        paramsDto.aChaAccidents = createAChaAccidentDtoList;
        paramsDto.notes = createNoteDtoList;
        paramsDto.tbmImages = ['https://example.com/images/1'];
        await documentsService.createTBMDocument(paramsDto, tongPlace);
      });
      it(`should return success create tong place attendance`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const signInUserAfterAttendance = await usersController.signInUser(
          signInParams,
        );
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = signInUserAfterAttendance.accessToken;
        const decoded: any = verifyJWT(
          signInUserAfterAttendance.accessToken,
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-02-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        const result =
          await controller.createTongPlaceAttendanceWithLatestAttendance(
            attendanceBody,
            mockContext.switchToHttp().getRequest() as any,
          );
        expect(result.attendanceApproved).toBeFalsy();
        expect(result.isFirstAttendance).toBeFalsy();
        Object.entries(attendanceBody).forEach(([key, value]) => {
          if (key.includes('UUID') || key === 'isFirstAttendance') return;
          expect(result[key]).toEqual(value);
        });
        const [
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
        ]);
        // partner company
        expect(partnerCompanyAttendance).toHaveLength(1);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendanceInfo[0].lastAttendanceTime).toEqual(
          new Date('2024-01-18T05:13:56.419Z'),
        );
        // tong place
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendance[0].attendanceApproved).toBeFalsy();
        expect(tongPlaceAttendance[1].attendanceApproved).toBeTruthy();
        expect(tongPlaceAttendance[0].isFirstAttendance).toBeFalsy();
        expect(tongPlaceAttendance[1].isFirstAttendance).toBeTruthy();
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).toEqual(
          new Date('2024-01-18T05:13:56.419Z'),
        );
        expect(tongPlaceAttendanceInfo[0].lastAttendanceTime).toEqual(
          new Date('2024-02-18T05:13:56.419Z'),
        );
        // count
        const [partnerCompanyAC, tongPlaceAC] = await Promise.all([
          partnerCompanyAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlaceAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
        ]);
        expect(partnerCompanyAC).toHaveLength(1);
        expect(tongPlaceAC).toHaveLength(2);
        expect(tongPlaceAC[0].counting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
    });
  });
  describe(`${TongPlaceAttendancesController.name} createTongPlaceAttendanceWithQR spec`, () => {
    let signInUser: createTestUserResult;
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let tongPlace2: TongPlace;
    let partnerCompany: PartnerCompany;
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
      tongPlace2 = await tongPlacesService.createTongPlace(tongPlaceParams);

      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);
      addParams.tongPlace = tongPlace2;
      await tongPlacesService.addContractorToTongPlace(addParams);

      await tongPlacesRepository.update(
        { uuid: tongPlace.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );
      await tongPlacesRepository.update(
        { uuid: tongPlace2.uuid },
        {
          allowState: PERMISSION_STATE.ALLOWED,
          state: TongPlaceStateEnum.IN_OPERATION,
          initializationState: INITIALIZATION_STATE.ALL_INITIALIZED,
        },
      );

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = signInUser.user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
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
    describe(`Error`, () => {
      it(`should return BadRequestException not latestAttendance`, async () => {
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        let isError = null;
        try {
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} QR attendance not support first attendance.`,
        );
      });
      it(`should return ForbiddenException `, async () => {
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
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

        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        let isError = null;
        try {
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ForbiddenException);
        expect(isError.message).toEqual(
          `${FORBIDDEN_RESPONSE_MESSAGE} need attendance approve at least once.`,
        );
      });
    });
    describe(`latestAttendance affiliatedCompanyType: CONTRACTOR`, () => {
      beforeEach(async () => {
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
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
        await contractorAttendancesController.approveContractorAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateContractorAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
            contractorUUID: contractor.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success create tong place attendance`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result).toBeDefined();
        // attendance
        const [
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
        ]);
        expect(contractorAttendance).toHaveLength(2);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance[0].contractor).toEqual(
          contractorAttendance[1].contractor,
        );
        expect(contractorAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          contractorAttendanceInfo[0].lastAttendanceTime,
        );
        expect(contractorAttendanceInfo[0].isFirstAttendance).toBeFalsy();
        expect(tongPlaceAttendance[0].tongPlace).toEqual(
          tongPlaceAttendance[1].tongPlace,
        );
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          tongPlaceAttendanceInfo[0].lastAttendanceTime,
        );
        expect(tongPlaceAttendanceInfo[0].isFirstAttendance).toBeFalsy();
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(2);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(2);
        expect(contractorAC[0].counting).toEqual(1);
        expect(contractorAC[0].commonMemberCounting).toEqual(1);
        expect(contractorAC[1].counting).toEqual(1);
        expect(contractorAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
        expect(tongPlaceAC[0].counting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
      // 이미 출근했을 때
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
        );
      });
      // 이미 다른현장에 출근했을 때
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          body.tongPlaceUUID = tongPlace2.uuid;
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
        );
      });
    });
    describe(`latestAttendance affiliatedCompanyType: PARTNER_COMPANY with contractorUUID`, () => {
      beforeEach(async () => {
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.contractorUUID = contractor.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        await partnerCompanyAttendancesController.approvePartnerCompanyAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdatePartnerCompanyAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success create tong place attendance`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result).toBeDefined();
        // attendance
        const [
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
        ]);
        expect(contractorAttendance).toHaveLength(2);
        expect(contractorAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance).toHaveLength(2);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(contractorAttendance[0].contractor).toEqual(
          contractorAttendance[1].contractor,
        );
        expect(contractorAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          contractorAttendanceInfo[0].lastAttendanceTime,
        );
        expect(partnerCompanyAttendance[0].partnerCompany).toEqual(
          partnerCompanyAttendance[1].partnerCompany,
        );
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          partnerCompanyAttendanceInfo[0].lastAttendanceTime,
        );
        expect(tongPlaceAttendance[0].tongPlace).toEqual(
          tongPlaceAttendance[1].tongPlace,
        );
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          tongPlaceAttendanceInfo[0].lastAttendanceTime,
        );
        expect(contractorAttendance[0].affiliatedCompany).not.toEqual(
          partnerCompanyAttendance[0].affiliatedCompany,
        );
        expect(contractorAttendance[1].affiliatedCompany).not.toEqual(
          partnerCompanyAttendance[1].affiliatedCompany,
        );
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(2);
        expect(partnerCompanyAC).toHaveLength(2);
        expect(tongPlaceAC).toHaveLength(2);
        expect(contractorAC[0].counting).toEqual(1);
        expect(contractorAC[0].commonMemberCounting).toEqual(1);
        expect(contractorAC[1].counting).toEqual(1);
        expect(contractorAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
        expect(partnerCompanyAC[0].counting).toEqual(1);
        expect(partnerCompanyAC[0].commonMemberCounting).toEqual(1);
        expect(partnerCompanyAC[1].counting).toEqual(1);
        expect(partnerCompanyAC[1].firstAttendanceCommonMemberCounting).toEqual(
          1,
        );
        expect(tongPlaceAC[0].counting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
      // 이미 출근했을 떄
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
        );
      });
      // 이미 다른현장에 출근했을 떄
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          body.tongPlaceUUID = tongPlace2.uuid;
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
        );
      });
    });
    describe(`latestAttendance affiliatedCompanyType: PARTNER_COMPANY without contractorUUID`, () => {
      beforeEach(async () => {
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        await partnerCompanyAttendancesController.approvePartnerCompanyAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdatePartnerCompanyAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success create tong place attendance`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result).toBeDefined();
        // attendance
        const [
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
        ]);
        expect(contractorAttendance).toHaveLength(0);
        expect(contractorAttendanceInfo).toHaveLength(0);
        expect(partnerCompanyAttendance).toHaveLength(2);
        expect(partnerCompanyAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(partnerCompanyAttendance[0].partnerCompany).toEqual(
          partnerCompanyAttendance[1].partnerCompany,
        );
        expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          partnerCompanyAttendanceInfo[0].lastAttendanceTime,
        );
        expect(tongPlaceAttendance[0].tongPlace).toEqual(
          tongPlaceAttendance[1].tongPlace,
        );
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          tongPlaceAttendanceInfo[0].lastAttendanceTime,
        );
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(2);
        expect(tongPlaceAC).toHaveLength(2);
        expect(partnerCompanyAC[0].counting).toEqual(1);
        expect(partnerCompanyAC[0].commonMemberCounting).toEqual(1);
        expect(partnerCompanyAC[1].counting).toEqual(1);
        expect(partnerCompanyAC[1].firstAttendanceCommonMemberCounting).toEqual(
          1,
        );
        expect(tongPlaceAC[0].counting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
      // 이미 출근했을 떄
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
        );
      });
      // 이미 다른현장에 출근했을 떄
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          body.tongPlaceUUID = tongPlace2.uuid;
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
        );
      });
    });
    describe(`latestAttendance affiliatedCompanyType: TONG_PLACE`, () => {
      beforeEach(async () => {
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        attendanceBody.affiliatedCompany = tongPlace.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        await controller.approveTongPlaceAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateTongPlaceAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success create tong place attendance`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result).toBeDefined();
        // attendance
        const [
          contractorAttendance,
          contractorAttendanceInfo,
          partnerCompanyAttendance,
          partnerCompanyAttendanceInfo,
          tongPlaceAttendance,
          tongPlaceAttendanceInfo,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
        ]);
        expect(contractorAttendance).toHaveLength(0);
        expect(contractorAttendanceInfo).toHaveLength(0);
        expect(partnerCompanyAttendance).toHaveLength(0);
        expect(partnerCompanyAttendanceInfo).toHaveLength(0);
        expect(tongPlaceAttendance).toHaveLength(2);
        expect(tongPlaceAttendanceInfo).toHaveLength(1);
        expect(tongPlaceAttendance[0].tongPlace).toEqual(
          tongPlaceAttendance[1].tongPlace,
        );
        expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
          tongPlaceAttendanceInfo[0].lastAttendanceTime,
        );
        // count
        const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
          [
            contractorAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            partnerCompanyAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
            tongPlaceAttendanceCountsRepository.find({
              order: {
                targetDay: 'DESC',
              },
            }),
          ],
        );
        expect(contractorAC).toHaveLength(0);
        expect(partnerCompanyAC).toHaveLength(0);
        expect(tongPlaceAC).toHaveLength(2);
        expect(tongPlaceAC[0].counting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
        expect(tongPlaceAC[1].counting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
      });
      // 이미 출근했을 떄
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance.`,
        );
      });
      // 이미 다른현장에 출근했을 떄
      it(`throw ConflictException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await controller.createTongPlaceAttendanceWithQR(
          body,
          mockContext.switchToHttp().getRequest() as any,
        );

        let isError = null;
        try {
          body.tongPlaceUUID = tongPlace2.uuid;
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} attendance. another tong place attendance exist.`,
        );
      });
    });
    // viewer의 경우 처음에는 attendanceApproved: false로 생성되었는데, true로 생성되면서 승인할 필요가 없어졌으므로 해당 테스트 주석처리
    // describe(`VIEWER not count`, () => {
    //   beforeEach(async () => {
    //     const contractorPermissionParams = new CreateContractorPermissionDto({
    //       state: PERMISSION_STATE.ALLOWED,
    //       role: USER_TYPE.VIEWER,
    //       userUUID: signInUser.user.uuid,
    //       contractorUUID: contractor.uuid,
    //     });
    //     await permissionsService.contractorPermissionAndPermissionProfile(
    //       contractorPermissionParams,
    //     );
    //     const partnerCompanyPermissionParams =
    //       new CreatePartnerCompanyPermissionDto({
    //         state: PERMISSION_STATE.ALLOWED,
    //         role: USER_TYPE.VIEWER,
    //         userUUID: signInUser.user.uuid,
    //         partnerCompanyUUID: partnerCompany.uuid,
    //       });
    //     await permissionsService.partnerCompanyPermissionAndPermissionProfile(
    //       partnerCompanyPermissionParams,
    //     );
    //     const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
    //       state: PERMISSION_STATE.ALLOWED,
    //       role: USER_TYPE.VIEWER,
    //       userUUID: signInUser.user.uuid,
    //       tongPlaceUUID: tongPlace.uuid,
    //     });
    //     await permissionsService.tongPlacePermissionAndPermissionProfile(
    //       tongPlacePermissionParams,
    //     );

    //     const headers = new AuthorizationHeaderDTO();
    //     headers.authorization = signInUser.accessToken;
    //     const decoded: any = verifyJWT(
    //       signInUser.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     const decodedToken: TAuthGuardDataTypes = {};
    //     decodedToken.user = decoded;
    //     const mockContext = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers,
    //             decodedToken,
    //           };
    //         },
    //       }),
    //     });
    //     const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
    //     attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
    //     attendanceBody.affiliatedCompanyType =
    //       ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
    //     attendanceBody.affiliatedCompany = partnerCompany.name;
    //     attendanceBody.attendanceApproved = false;
    //     attendanceBody.teamUUID = team.uuid;
    //     attendanceBody.jobTitleUUID = jobTitle.uuid;
    //     attendanceBody.tongPlaceUUID = tongPlace.uuid;
    //     attendanceBody.contractorUUID = contractor.uuid;
    //     attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
    //     await controller.createTongPlaceAttendance(
    //       attendanceBody,
    //       mockContext.switchToHttp().getRequest() as any,
    //     );
    //     await partnerCompanyAttendancesController.approvePartnerCompanyAttendance(
    //       ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
    //       new UpdatePartnerCompanyAttendanceApproveDto({
    //         targetDay: new Date(`2024-01-18T05:13:56.419Z`),
    //         tongPlaceUUID: tongPlace.uuid,
    //         partnerCompanyUUID: partnerCompany.uuid,
    //       }),
    //       mockContext.switchToHttp().getRequest() as any,
    //     );
    //   });
    //   it(`should return success create tong place attendance`, async () => {
    //     const signInParams = new SignInUserDto();
    //     signInParams.phone = '01011112222';
    //     signInParams.password = '123456';
    //     const reSignInUser = await usersController.signInUser(signInParams);
    //     const headers = new AuthorizationHeaderDTO();
    //     headers.authorization = reSignInUser.accessToken;
    //     const decoded: any = verifyJWT(
    //       reSignInUser.accessToken,
    //       process.env.JWT_SECRET,
    //     );
    //     const decodedToken: TAuthGuardDataTypes = {};
    //     decodedToken.user = decoded;
    //     const mockContext = createMock<ExecutionContext>({
    //       switchToHttp: () => ({
    //         getRequest: () => {
    //           return {
    //             headers,
    //             decodedToken,
    //           };
    //         },
    //       }),
    //     });
    //     const body = new CreateTongPlaceQRAttendanceDto({
    //       userUUID: signInUser.user.uuid,
    //       tongPlaceUUID: tongPlace.uuid,
    //     });
    //     const result = await controller.createTongPlaceAttendanceWithQR(
    //       body,
    //       mockContext.switchToHttp().getRequest() as any,
    //     );
    //     expect(result).toBeDefined();
    //     // attendance
    //     const [
    //       contractorAttendance,
    //       contractorAttendanceInfo,
    //       partnerCompanyAttendance,
    //       partnerCompanyAttendanceInfo,
    //       tongPlaceAttendance,
    //       tongPlaceAttendanceInfo,
    //     ] = await Promise.all([
    //       contractorAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       contractorAttendanceInfosRepository.find(),
    //       partnerCompanyAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       partnerCompanyAttendanceInfosRepository.find(),
    //       tongPlaceAttendancesRepository.find({
    //         order: {
    //           attendanceTime: 'DESC',
    //         },
    //       }),
    //       tongPlaceAttendanceInfosRepository.find(),
    //     ]);
    //     expect(contractorAttendance).toHaveLength(2);
    //     expect(contractorAttendanceInfo).toHaveLength(1);
    //     expect(partnerCompanyAttendance).toHaveLength(2);
    //     expect(partnerCompanyAttendanceInfo).toHaveLength(1);
    //     expect(tongPlaceAttendance).toHaveLength(2);
    //     expect(tongPlaceAttendanceInfo).toHaveLength(1);
    //     expect(contractorAttendance[0].contractor).toEqual(
    //       contractorAttendance[1].contractor,
    //     );
    //     expect(contractorAttendanceInfo[0].firstAttendanceTime).not.toEqual(
    //       contractorAttendanceInfo[0].lastAttendanceTime,
    //     );
    //     expect(partnerCompanyAttendance[0].partnerCompany).toEqual(
    //       partnerCompanyAttendance[1].partnerCompany,
    //     );
    //     expect(partnerCompanyAttendanceInfo[0].firstAttendanceTime).not.toEqual(
    //       partnerCompanyAttendanceInfo[0].lastAttendanceTime,
    //     );
    //     expect(tongPlaceAttendance[0].tongPlace).toEqual(
    //       tongPlaceAttendance[1].tongPlace,
    //     );
    //     expect(tongPlaceAttendanceInfo[0].firstAttendanceTime).not.toEqual(
    //       tongPlaceAttendanceInfo[0].lastAttendanceTime,
    //     );
    //     expect(contractorAttendance[0].affiliatedCompany).not.toEqual(
    //       partnerCompanyAttendance[0].affiliatedCompany,
    //     );
    //     expect(contractorAttendance[1].affiliatedCompany).not.toEqual(
    //       partnerCompanyAttendance[1].affiliatedCompany,
    //     );
    //     // count
    //     const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all(
    //       [
    //         contractorAttendanceCountsRepository.find({
    //           order: {
    //             targetDay: 'DESC',
    //           },
    //         }),
    //         partnerCompanyAttendanceCountsRepository.find({
    //           order: {
    //             targetDay: 'DESC',
    //           },
    //         }),
    //         tongPlaceAttendanceCountsRepository.find({
    //           order: {
    //             targetDay: 'DESC',
    //           },
    //         }),
    //       ],
    //     );
    //     expect(contractorAC).toHaveLength(2);
    //     expect(partnerCompanyAC).toHaveLength(2);
    //     expect(tongPlaceAC).toHaveLength(2);
    //     expect(contractorAC[0].counting).toEqual(0);
    //     expect(contractorAC[1].counting).toEqual(0);
    //     expect(partnerCompanyAC[0].counting).toEqual(0);
    //     expect(partnerCompanyAC[1].counting).toEqual(0);
    //     expect(tongPlaceAC[0].counting).toEqual(0);
    //     expect(tongPlaceAC[1].counting).toEqual(0);
    //   });
    // });
    describe(`recover user not use QR attendance immediately`, () => {
      beforeEach(async () => {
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
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date('2024-01-18T05:13:56.419Z');
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        attendanceBody.affiliatedCompany = tongPlace.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = team.uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        await controller.approveTongPlaceAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateTongPlaceAttendanceApproveDto({
            targetDay: new Date(`2024-01-18T05:13:56.419Z`),
            tongPlaceUUID: tongPlace.uuid,
          }),
          mockContext.switchToHttp().getRequest() as any,
        );

        // 회원탈퇴 후 복구
        await usersController.removeUser(
          mockContext.switchToHttp().getRequest() as any,
        );
        const recoverUserParams = new RecoverUserDto();
        recoverUserParams.locale = 'ko-KR';
        recoverUserParams.phone = signInUser.user.phone;
        await usersController.recoverUser(recoverUserParams);
      });
      it(`throw BadRequestException`, async () => {
        const signInParams = new SignInUserDto();
        signInParams.phone = '01011112222';
        signInParams.password = '123456';
        const reSignInUser = await usersController.signInUser(signInParams);
        const headers = new AuthorizationHeaderDTO();
        headers.authorization = reSignInUser.accessToken;
        const decoded: any = verifyJWT(
          reSignInUser.accessToken,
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
        const body = new CreateTongPlaceQRAttendanceDto({
          userUUID: signInUser.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });

        let isError = null;
        try {
          await controller.createTongPlaceAttendanceWithQR(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} QR attendance not support first attendance.`,
        );
      });
    });
  });
  describe(`${TongPlaceAttendancesController.name} findOneTongPlaceWithContractor spec`, () => {
    const dataSize = 10;
    let signInUser: createTestUserResult;
    let contractor: Contractor;
    let tongPlaceList: TongPlace[];
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '1234567890';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, () => {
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
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return tongPlacesService.createTongPlace(params);
        }),
      );
      const addContractorParams = new AddContractorToTongPlaceDto();
      addContractorParams.contractor = contractor;
      addContractorParams.tongPlace = tongPlaceList[3];
      await tongPlacesService.addContractorToTongPlace(addContractorParams);
    });
    it(`should return success find tong place with contractor`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlaceList[3].uuid;
      const result = await controller.findOneTongPlaceWithContractor(params);
      expect(result.tongPlace).toBeDefined();
      expect(result.tongPlace).toBeInstanceOf(TongPlace);
      expect(result.contractor).toBeDefined();
      expect(result.contractor).toBeInstanceOf(Contractor);
    });
    it(`should return find tong place contractor is null`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlaceList[5].uuid;
      const result = await controller.findOneTongPlaceWithContractor(params);
      expect(result.tongPlace).toBeDefined();
      expect(result.contractor).toBeDefined();
      expect(result.contractor).toBeNull();
    });
    it(`should return NotFoundException tong place`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = generateUUID();

      let isError = null;
      try {
        await controller.findOneTongPlaceWithContractor(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(
        `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
      );
    });
  });
  describe(`${TongPlaceAttendancesController.name} getContractorWithTongPlaceUUID spec`, () => {
    let contractor: Contractor;
    let tongPlace: TongPlace;
    let tongPlaceNotAddContractor: TongPlace;
    let user: createTestUserResult;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBodyParams = new CreateContractorBodyDto();
      contractorBodyParams.name = '(주)리모';
      contractorBodyParams.businessRegisterNumber = '123456789';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBodyParams;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const tongPlaceBodyParams = new CreateTongPlaceBodyDto();
      tongPlaceBodyParams.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBodyParams.name = '강서23 마포 상암';
      tongPlaceBodyParams.placeImg = 'image.png';
      tongPlaceBodyParams.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBodyParams.contractorName = '(주)리모';
      tongPlaceBodyParams.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBodyParams.constructionStartDate = new Date('2023-12-13');
      tongPlaceBodyParams.constructionEndDate = new Date('2024-10-01');
      tongPlaceBodyParams.address = '서울특별시 강남구';
      tongPlaceBodyParams.addressDetail = '테헤란로77길';
      tongPlaceBodyParams.tongPlaceNumber = '070-2481-7821';
      tongPlaceBodyParams.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBodyParams.constructionAmount = 15;
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = tongPlaceBodyParams;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const tongPlaceBodyParams2 = new CreateTongPlaceBodyDto();
      tongPlaceBodyParams2.industryClassification =
        TONG_PLACE_INDUSTRY.INDUSTRY;
      tongPlaceBodyParams2.name = '강서23 마포 상암';
      tongPlaceBodyParams2.placeImg = 'image.png';
      tongPlaceBodyParams2.placeClassification =
        TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      tongPlaceBodyParams2.contractorName = '(주)리모';
      tongPlaceBodyParams2.contractorBusinessRegisterNumber = '123-56-78944';
      tongPlaceBodyParams2.constructionStartDate = new Date('2023-12-13');
      tongPlaceBodyParams2.constructionEndDate = new Date('2024-10-01');
      tongPlaceBodyParams2.address = '서울특별시 강남구';
      tongPlaceBodyParams2.addressDetail = '테헤란로77길';
      tongPlaceBodyParams2.tongPlaceNumber = '070-2481-7821';
      tongPlaceBodyParams2.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      tongPlaceBodyParams2.constructionAmount = 15;
      const tongPlaceParams2 = new CreateTongPlaceDto();
      tongPlaceParams2.body = tongPlaceBodyParams2;
      tongPlaceParams2.ownerUUID = user.uuid;
      tongPlaceNotAddContractor = await tongPlacesService.createTongPlace(
        tongPlaceParams2,
      );

      const addParams = new AddContractorToTongPlaceDto();
      addParams.contractor = contractor;
      addParams.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParams);
    });
    it(`should return success find contractor with tong place uuid`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;

      const result = await controller.getContractorWithTongPlaceUUID(params);
      expect(result).toBeInstanceOf(Contractor);
      expect(result.name).toEqual('(주)리모');
      expect(result.businessRegisterNumber).toEqual('123456789');
    });
    it(`should return NotFoundException`, async () => {
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlaceNotAddContractor.uuid;

      let isError = null;
      try {
        await controller.getContractorWithTongPlaceUUID(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(
        `${NOT_FOUND_RESPONSE_MESSAGE} contractor.`,
      );
    });
  });
  describe(`${TongPlaceAttendancesController.name} getContractorJobTitle spec`, () => {
    const dataSize = 25;
    let user: createTestUserResult;
    let contractor: Contractor;
    let jobTitleList: JobTitle[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateContractorBodyDto();
      body.name = '(주)리모';
      body.businessRegisterNumber = '123-456-789';
      const createContractorParams = new CreateContractorDto();
      createContractorParams.body = body;
      createContractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(
        createContractorParams,
      );

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const jobTitleParams = new CreateJobTitleDto();
          jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
          jobTitleParams.position = `과장${v}`;
          return jobTitlesService.createJobTitle(jobTitleParams);
        }),
      );

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const contractorJobTitleParams = new CreateContractorJobTitleDto();
          contractorJobTitleParams.jobTitleUUID = jobTitleList[v].uuid;
          contractorJobTitleParams.contractorUUID = contractor.uuid;
          return contractorJobTitlesService.createContractorJobTitle(
            contractorJobTitleParams,
          );
        }),
      );
    });
    it(`should return success get contractor job title`, async () => {
      const query = new GetContractorJobTitleQueryDto();
      query.contractorUUID = contractor.uuid;
      query.page = 1;
      query.count = 20;

      const result = await controller.getContractorJobTitle(query);
      expect(result.jobTitle).toHaveLength(query.count);
      const findJobs = await Promise.all(
        result.jobTitle.map((item: JobTitle) => {
          return Promise.all([
            jobTitlesRepository.findOne({
              where: {
                position: item.position,
              },
            }),
            contractorJobTitlesRepository.findOne({
              where: {
                jobTitle: {
                  position: item.position,
                },
              },
            }),
          ]);
        }),
      );
      findJobs.forEach(([originalJobTitle, contractorJobTitle], index) => {
        expect(result.jobTitle[index].uuid).toEqual(originalJobTitle.uuid);
        expect(result.jobTitle[index].uuid).not.toEqual(
          contractorJobTitle.uuid,
        );
        expect(result.jobTitle[index].position).toMatch(/과/);
      });
    });
  });
  describe(`${TongPlaceAttendancesController.name} getPartnerCompanyWithTongPlaceUUIDWithContractorUUID spce`, () => {
    const dataSize = 10;
    let signInUser: createTestUserResult;
    let tongPlace: TongPlace;
    let partnerCompanyList: PartnerCompany[] & any[];
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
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
      partnerCompanyList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreatePartnerCompanyBodyDto();
          body.name = `(주)모리${v}`;
          body.businessRegisterNumber = `0123456789${v}`;
          body.tongPlaceUUID = tongPlace.uuid;
          const files = {};
          return partnerCompaniesController.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      const defaultTeam = await teamsRepository.save({
        name: 'ddd',
        default: true,
      });
      const partnerCompanyTeam = await partnerCompanyTeamsRepository.save({
        team: defaultTeam,
        partnerCompany: partnerCompanyList[0],
      });
      partnerCompanyList[0].partnerCompanyTeamList = [partnerCompanyTeam];
      await partnerCompanyList[0].save();
    });
    it(`should return success get partner company`, async () => {
      const query = new GetPartnerCompanyQueryDto();
      query.count = 100;
      query.page = 1;
      query.tongPlaceUUID = tongPlace.uuid;
      const result =
        await controller.getPartnerCompanyWithTongPlaceUUIDWithContractorUUID(
          query,
        );
      expect(result.partnerCompany.length).toEqual(dataSize);
      result.partnerCompany.forEach((partnerCompany: any) => {
        expect(partnerCompany.partnerCompanyTeamList).toBeInstanceOf(Array);
        if (partnerCompany.partnerCompanyTeamList.length) {
          expect(partnerCompany.partnerCompanyTeamList[0].team).toBeDefined();
        }
      });
    });
  });
  describe(`${TongPlaceAttendancesController.name} getTongPlaceJobTitle spec`, () => {
    const dataSize = 25;
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitleList: JobTitle[];
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = `강서23 마포 상암`;
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = `(주)리모`;
      body.contractorBusinessRegisterNumber = `1234567890`;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const jobTitleParams = new CreateJobTitleDto();
          jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
          jobTitleParams.position = `과장${v}`;
          return jobTitlesService.createJobTitle(jobTitleParams);
        }),
      );

      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const tongPlaceJobTitleParams = new CreateTongPlaceJobTitleDto();
          tongPlaceJobTitleParams.tongPlaceUUID = tongPlace.uuid;
          tongPlaceJobTitleParams.jobTitleUUID = jobTitleList[v].uuid;
          return tongPlaceJobTitlesService.createTongPlaceJobTitle(
            tongPlaceJobTitleParams,
          );
        }),
      );
    });
    it(`should return success get tong place job title`, async () => {
      const query = new GetTongPlaceJobTitleQueryDto();
      query.tongPlaceUUID = tongPlace.uuid;
      query.page = 1;
      query.count = 20;

      const result = await controller.getTongPlaceJobTitle(query);
      expect(result.jobTitle).toHaveLength(query.count);
      const findJobs = await Promise.all(
        result.jobTitle.map((item: JobTitle) => {
          return Promise.all([
            jobTitlesRepository.findOne({
              where: {
                position: item.position,
              },
            }),
            tongPlaceJobTitlesRepository.findOne({
              where: {
                jobTitle: {
                  position: item.position,
                },
              },
            }),
          ]);
        }),
      );
      findJobs.forEach(([originalJobTitle, tongPlaceJobTitle], index) => {
        expect(result.jobTitle[index].uuid).toEqual(originalJobTitle.uuid);
        expect(result.jobTitle[index].uuid).not.toEqual(tongPlaceJobTitle.uuid);
        expect(result.jobTitle[index].position).toMatch(/과/);
      });
    });
  });
  describe(`${TongPlaceAttendancesController.name} updateLeaveWorkTime spec`, () => {
    const dataSize = 5;
    let signInUser: createTestUserResult;
    let signInUser2: createTestUserResult;
    let provider: createTestUserResult;
    let contractor: Contractor;
    let partnerCompany: PartnerCompany;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let teamList: Team[];
    let tongPlaceAttendance1: TongPlaceAttendance;
    let tongPlaceAttendance2: TongPlaceAttendance;
    beforeEach(async () => {
      // user1은 COMMON_MEMBER, user2는 OWNER
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      signInUser2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01022224444',
      );
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01099887777',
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
      partnerCompanyBody.businessRegisterNumber = '1235678999';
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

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

      teamList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const teamBody = new CreateTeamBodyDto();
          teamBody.name = `안전팀${v}`;
          const teamParams = new CreateTeamDto();
          teamParams.body = teamBody;
          teamParams.ownerUUID = signInUser.user.uuid;
          return teamsService.createTeam(teamParams);
        }),
      );

      const contractorPermissionParams = new CreateContractorPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: signInUser2.user.uuid,
        contractorUUID: contractor.uuid,
      });
      await permissionsService.contractorPermissionAndPermissionProfile(
        contractorPermissionParams,
        new CreateContractorPermissionProfileDto(contractorPermissionParams),
      );
      const partnerCompanyPermissionParams =
        new CreatePartnerCompanyPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser2.user.uuid,
          partnerCompanyUUID: partnerCompany.uuid,
        });
      await permissionsService.partnerCompanyPermissionAndPermissionProfile(
        partnerCompanyPermissionParams,
        new CreatePartnerCompanyPermissionProfileDto(
          partnerCompanyPermissionParams,
        ),
      );
      const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: signInUser2.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        tongPlacePermissionParams,
        new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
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
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = signInUser2.accessToken;
      const decoded2: any = verifyJWT(
        signInUser2.accessToken,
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
      const providerHeaders = new AuthorizationHeaderDTO();
      providerHeaders.authorization = provider.accessToken;
      const providerDecoded: any = verifyJWT(
        provider.accessToken,
        process.env.JWT_SECRET,
      );
      const providerDecodedToken: TAuthGuardDataTypes = {};
      providerDecodedToken.user = providerDecoded;
      const providerMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: providerHeaders,
              decodedToken: providerDecodedToken,
            };
          },
        }),
      });
      const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
      attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
      attendanceBody.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      attendanceBody.affiliatedCompany = partnerCompany.name;
      attendanceBody.attendanceApproved = true; // true로 해도 permission이 없기 때문에 false로 만들어진다.
      attendanceBody.teamUUID = teamList[3].uuid;
      attendanceBody.jobTitleUUID = jobTitle.uuid;
      attendanceBody.tongPlaceUUID = tongPlace.uuid;
      attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
      attendanceBody.contractorUUID = contractor.uuid;
      tongPlaceAttendance1 = await controller.createTongPlaceAttendance(
        attendanceBody,
        mockContext.switchToHttp().getRequest() as any,
      );
      attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
      attendanceBody.attendanceApproved = false;
      attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
      tongPlaceAttendance2 = await controller.createTongPlaceAttendance(
        attendanceBody,
        mockContext2.switchToHttp().getRequest() as any,
      );

      // 출근 승인해주기
      const updateAttendanceBody = new UpdateTongPlaceAttendanceApproveDto();
      updateAttendanceBody.targetDay = new Date('2024-02-21');
      updateAttendanceBody.tongPlaceUUID = tongPlace.uuid;
      await controller.approveTongPlaceAttendance(
        ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
        updateAttendanceBody,
        providerMockContext.switchToHttp().getRequest() as any,
      );
    });
    it(`should return success update leave work time`, async () => {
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

      const body = new UpdateTongPlaceLeaveWorkTimeBodyDto();
      body.leaveWorkTime = new Date(`2024-02-21T12:17:44.031Z`);
      body.note = ATTENDANCE_NOTE.USER_OUT;
      body.tongPlaceUUID = tongPlace.uuid;
      body.tongPlaceAttendanceUUID = tongPlaceAttendance1.uuid;
      const result = await controller.updateLeaveWorkTime(
        body,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.leaveWorkTime).toBeDefined();
      expect(result.note).toEqual(body.note);

      const [
        tongPlaceAttendance,
        partnerCompanyAttendance,
        contractorAttendance,
      ] = await Promise.all([
        tongPlaceAttendancesRepository.find(),
        partnerCompanyAttendancesRepository.find(),
        contractorAttendancesRepository.find(),
      ]);
      tongPlaceAttendance.forEach((item) => {
        if (item.user === signInUser.user.uuid) {
          expect(item.leaveWorkTime).toBeDefined();
          expect(item.note).toEqual(body.note);
        } else {
          expect(item.leaveWorkTime).toBeNull();
          expect(item.note).toBeNull();
        }
      });
      partnerCompanyAttendance.forEach((item) => {
        if (item.user === signInUser.user.uuid) {
          expect(item.leaveWorkTime).toBeDefined();
          expect(item.note).toEqual(body.note);
        } else {
          expect(item.leaveWorkTime).toBeNull();
          expect(item.note).toBeNull();
        }
      });
      contractorAttendance.forEach((item) => {
        if (item.user === signInUser.user.uuid) {
          expect(item.leaveWorkTime).toBeDefined();
          expect(item.note).toEqual(body.note);
        } else {
          expect(item.leaveWorkTime).toBeNull();
          expect(item.note).toBeNull();
        }
      });
      const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all([
        contractorAttendanceCountsRepository.find(),
        partnerCompanyAttendanceCountsRepository.find(),
        tongPlaceAttendanceCountsRepository.find(),
      ]);
      expect(contractorAC[0].leaveWorkCounting).toEqual(1);
      expect(contractorAC[0].leaveWorkCommonMemberCounting).toEqual(1);
      expect(partnerCompanyAC[0].leaveWorkCounting).toEqual(1);
      expect(partnerCompanyAC[0].leaveWorkCommonMemberCounting).toEqual(1);
      expect(tongPlaceAC[0].leaveWorkCounting).toEqual(1);
      expect(tongPlaceAC[0].leaveWorkCommonMemberCounting).toEqual(1);
    });
    it(`should return success update leave work time and make attendance accident`, async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser2.accessToken;
      const decoded: any = verifyJWT(
        signInUser2.accessToken,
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

      const body = new UpdateTongPlaceLeaveWorkTimeBodyDto();
      body.leaveWorkTime = new Date(`2024-02-21T12:17:44.031Z`);
      body.note = ATTENDANCE_NOTE.ACCIDENT_OUT;
      body.tongPlaceUUID = tongPlace.uuid;
      body.tongPlaceAttendanceUUID = tongPlaceAttendance2.uuid;
      body.attendanceAccident = {
        accidentOccurTime: new Date(`2024-02-21T15:17:44.031Z`),
        accidentReason: '장비 추락',
      };
      const result = await controller.updateLeaveWorkTime(
        body,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.leaveWorkTime).toBeDefined();
      expect(result.note).toEqual(body.note);

      const [
        tongPlaceAttendance,
        partnerCompanyAttendance,
        contractorAttendance,
      ] = await Promise.all([
        tongPlaceAttendancesRepository.find(),
        partnerCompanyAttendancesRepository.find(),
        contractorAttendancesRepository.find(),
      ]);
      tongPlaceAttendance.forEach((item) => {
        if (item.user === signInUser2.user.uuid) {
          expect(item.leaveWorkTime).toBeDefined();
          expect(item.note).toEqual(body.note);
        } else {
          expect(item.leaveWorkTime).toBeNull();
          expect(item.note).toBeNull();
        }
      });
      partnerCompanyAttendance.forEach((item) => {
        if (item.user === signInUser2.user.uuid) {
          expect(item.leaveWorkTime).toBeDefined();
          expect(item.note).toEqual(body.note);
        } else {
          expect(item.leaveWorkTime).toBeNull();
          expect(item.note).toBeNull();
        }
      });
      contractorAttendance.forEach((item) => {
        if (item.user === signInUser2.user.uuid) {
          expect(item.leaveWorkTime).toBeDefined();
          expect(item.note).toEqual(body.note);
        } else {
          expect(item.leaveWorkTime).toBeNull();
          expect(item.note).toBeNull();
        }
      });
      const attendanceAccident = await attendanceAccidentsRepository.find({
        relations: {
          tongPlaceAttendance: true,
        },
      });
      expect(attendanceAccident[0].tongPlaceAttendance.uuid).toEqual(
        tongPlaceAttendance2.uuid,
      );

      const [contractorAC, partnerCompanyAC, tongPlaceAC] = await Promise.all([
        contractorAttendanceCountsRepository.find(),
        partnerCompanyAttendanceCountsRepository.find(),
        tongPlaceAttendanceCountsRepository.find(),
      ]);
      expect(contractorAC[0].leaveWorkCounting).toEqual(1);
      expect(contractorAC[0].leaveWorkAdministratorCounting).toEqual(1);
      expect(contractorAC[0].leaveWorkAdministratorAccidentCounting).toEqual(1);
      expect(partnerCompanyAC[0].leaveWorkCounting).toEqual(1);
      expect(partnerCompanyAC[0].leaveWorkAdministratorCounting).toEqual(1);
      expect(
        partnerCompanyAC[0].leaveWorkAdministratorAccidentCounting,
      ).toEqual(1);
      expect(tongPlaceAC[0].leaveWorkCounting).toEqual(1);
      expect(tongPlaceAC[0].leaveWorkAdministratorCounting).toEqual(1);
      expect(tongPlaceAC[0].leaveWorkAdministratorAccidentCounting).toEqual(1);
    });
  });
  describe(`${TongPlaceAttendancesController.name} searchTongPlaceAttendance spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let user2: createTestUserResult;
    let user3: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let teamList: Team[];
    beforeEach(async () => {
      // COMMON MEMBER
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      // OWNER
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01099998888',
      );
      // MANAGER
      user3 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01055558888',
      );
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve(true);
      });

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
      tongPlaceParams.ownerUUID = user.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);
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

      teamList = await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const teamBody = new CreateTeamBodyDto();
          teamBody.name = `안전팀${v}`;
          const teamParams = new CreateTeamDto();
          teamParams.body = teamBody;
          teamParams.ownerUUID = user.user.uuid;
          return teamsService.createTeam(teamParams);
        }),
      );

      let tongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: user2.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        tongPlacePermissionParams,
        new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
      );
      tongPlacePermissionParams = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.MANAGER,
        userUUID: user3.user.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      await permissionsService.tongPlacePermissionAndPermissionProfile(
        tongPlacePermissionParams,
        new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
      );

      await Promise.all(
        Array.from({ length: 1 }, () => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
          body.affiliatedCompany = tongPlace.name;
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.role = USER_TYPE.COMMON_MEMBER;
          body.teamUUID = teamList[1].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = user.accessToken;
          const decoded: any = verifyJWT(
            user.accessToken,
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
          return controller.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      await Promise.all(
        Array.from({ length: 1 }, () => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
          body.affiliatedCompany = tongPlace.name;
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.role = USER_TYPE.OWNER;
          body.teamUUID = teamList[1].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = user2.accessToken;
          const decoded: any = verifyJWT(
            user2.accessToken,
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
          return controller.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      await Promise.all(
        Array.from({ length: 1 }, () => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
          body.affiliatedCompany = tongPlace.name;
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.role = USER_TYPE.MANAGER;
          body.teamUUID = teamList[1].uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const headers = new AuthorizationHeaderDTO();
          headers.authorization = user3.accessToken;
          const decoded: any = verifyJWT(
            user3.accessToken,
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
          return controller.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it(`should return success search tong place attendance COMMON_MEMBER`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.targetDay = new Date('2024-02-21');
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.COMMON_MEMBER;
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.searchTongPlaceAttendance(params, query);
      expect(result.count).toEqual(1);
      result.tongPlaceAttendance.forEach((item: any) => {
        expect(item.role).toEqual(USER_TYPE.COMMON_MEMBER);
        expect(item.userUUID).toBeDefined();
        expect(item.team).toBeDefined();
        expect(item.jobTitle).toBeDefined();
        expect(item.profile).toBeDefined();
        expect(item.userUUID).toEqual(user.user.uuid);
      });
    });
    it(`should return success search tong place attendance ADMINISTRATOR`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.count = 100;
      query.page = 1;
      query.targetDay = new Date('2024-02-21');
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.searchTongPlaceAttendance(params, query);
      expect(result.count).toEqual(2);
      result.tongPlaceAttendance.forEach((item: any) => {
        expect(item.role).not.toEqual(USER_TYPE.COMMON_MEMBER);
        expect(item.userUUID).toBeDefined();
        expect(item.team).toBeDefined();
        expect(item.jobTitle).toBeDefined();
        expect(item.profile).toBeDefined();
      });
    });
    it(`should return success search tong place attendance with team filter`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.count = 100;
      query.page = 1;
      query.targetDay = new Date('2024-02-21');
      query.teamUUID = [teamList[1].uuid];
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.searchTongPlaceAttendance(params, query);
      expect(result.count).toEqual(2);
      result.tongPlaceAttendance.forEach((item: any) => {
        expect(item.role).not.toEqual(USER_TYPE.COMMON_MEMBER);
        expect(item.userUUID).toBeDefined();
        expect(item.team).toBeDefined();
        expect(item.jobTitle).toBeDefined();
        expect(item.profile).toBeDefined();
      });
    });
    it(`should return count 0 when not found attendance`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.count = 100;
      query.page = 1;
      query.targetDay = new Date('2025-02-21');
      query.teamUUID = [teamList[1].uuid];
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;
      const result = await controller.searchTongPlaceAttendance(params, query);
      expect(result.tongPlaceAttendance).toHaveLength(0);
      expect(result.count).toEqual(0);
    });
    it(`should return BadRequestException query exist contractorUUID`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.count = 100;
      query.page = 1;
      query.targetDay = new Date('2025-02-21');
      query.teamUUID = [teamList[1].uuid];
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
      query.contractorUUID = 'contractorUUID';
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;

      let isError = null;
      try {
        await controller.searchTongPlaceAttendance(params, query);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID or partnerCompanyUUID is not needed.`,
      );
    });
    it(`should return BadRequestException query exist partnerCompanyUUID`, async () => {
      const query = new GetAttendanceDefaultQueryDto();
      query.count = 100;
      query.page = 1;
      query.targetDay = new Date('2025-02-21');
      query.teamUUID = [teamList[1].uuid];
      query.searchUserType = SEARCH_ATTENDANCE_USER_TYPE.ADMINISTRATOR;
      query.partnerCompanyUUID = 'partnerCompanyUUID';
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlace.uuid;

      let isError = null;
      try {
        await controller.searchTongPlaceAttendance(params, query);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID or partnerCompanyUUID is not needed.`,
      );
    });
  });
  describe(`${TongPlaceAttendancesController.name} approveTongPlaceAttendance purpose FIRST_ATTENDANCE`, () => {
    describe(`exist other attendance`, () => {
      const dataSize = 5;
      let signInUser: createTestUserResult;
      let signInUser2: createTestUserResult;
      let provider: createTestUserResult;
      let contractor: Contractor;
      let partnerCompany: PartnerCompany;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let teamList: Team[];
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
        );
        signInUser2 = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01022224444',
        );
        provider = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01099887777',
        );
        jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
          return Promise.resolve(true);
        });
        const userList = [signInUser.user, signInUser2.user, provider.user];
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
          new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: { _id: '507f1f77bcf86cd799439011' } as any,
        });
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
        )) as FCMMulticastMessage<OccasionalRiskAssessmentDocumentDocument>;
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

        const contractorBody = new CreateContractorBodyDto();
        contractorBody.name = '(주)리모';
        contractorBody.businessRegisterNumber = '123-56-78944';
        const contractorParams = new CreateContractorDto();
        contractorParams.body = contractorBody;
        contractorParams.ownerUUID = signInUser.user.uuid;
        contractor = await contractorsService.createContractor(
          contractorParams,
        );

        const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody.name = '(주)모리';
        partnerCompanyBody.businessRegisterNumber = '1235678999';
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
        const params = new CreateTongPlaceDto();
        params.body = body;
        params.ownerUUID = signInUser.user.uuid;
        tongPlace = await tongPlacesService.createTongPlace(params);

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

        teamList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const teamBody = new CreateTeamBodyDto();
            teamBody.name = `안전팀${v}`;
            const teamParams = new CreateTeamDto();
            teamParams.body = teamBody;
            teamParams.ownerUUID = signInUser.user.uuid;
            return teamsService.createTeam(teamParams);
          }),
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
        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser2.accessToken;
        const decoded2: any = verifyJWT(
          signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        decoded2.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.OWNER] },
          PartnerCompany: { [partnerCompany.uuid]: [USER_TYPE.OWNER] },
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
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
        const contractorPermissionParams = new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser2.user.uuid,
          contractorUUID: contractor.uuid,
        });
        await permissionsService.contractorPermissionAndPermissionProfile(
          contractorPermissionParams,
          new CreateContractorPermissionProfileDto(contractorPermissionParams),
        );
        const partnerCompanyPermissionParams =
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.OWNER,
            userUUID: signInUser2.user.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          });
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          partnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            partnerCompanyPermissionParams,
          ),
        );
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser2.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );

        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = teamList[3].uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        attendanceBody.contractorUUID = contractor.uuid;
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext2.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success approve attendance`, async () => {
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
        const param = ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE;
        const body = new UpdateTongPlaceAttendanceApproveDto();
        body.targetDay = new Date('2024-02-21');
        body.tongPlaceUUID = tongPlace.uuid;
        const result = await controller.approveTongPlaceAttendance(
          param,
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );
        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(tongPlaceAC[0].counting).toEqual(2);
        expect(tongPlaceAC[0].firstAttendanceAdministratorCounting).toEqual(1);
        expect(tongPlaceAC[0].firstAttendanceCommonMemberCounting).toEqual(1);
        expect(tongPlaceAC[0].administratorCounting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        const [
          partnerCompanyAttendances,
          partnerCompanyAttendanceInfos,
          partnerCompanyAC,
          partnerCompanyPermissions,
          partnerCompanyPermissionProfiles,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          partnerCompanyAttendanceCountsRepository.find(),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
        ]);

        partnerCompanyAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        partnerCompanyAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        partnerCompanyAC.forEach((item) => {
          expect(item.counting).toEqual(2);
          expect(item.firstAttendanceAdministratorCounting).toEqual(1);
          expect(item.firstAttendanceCommonMemberCounting).toEqual(1);
          expect(item.administratorCounting).toEqual(1);
          expect(item.commonMemberCounting).toEqual(1);
        });
        partnerCompanyPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        partnerCompanyPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        const [
          contractorAttendances,
          contractorAttendanceInfos,
          contractorAC,
          contractorPermissions,
          contractorPermissionProfiles,
        ] = await Promise.all([
          contractorAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          contractorAttendanceInfosRepository.find(),
          contractorAttendanceCountsRepository.find(),
          contractorPermissionsRepository.find(),
          contractorPermissionProfilesRepository.find(),
        ]);
        contractorAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        contractorAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        contractorAC.forEach((item) => {
          expect(item.counting).toEqual(2);
          expect(item.firstAttendanceAdministratorCounting).toEqual(1);
          expect(item.firstAttendanceCommonMemberCounting).toEqual(1);
          expect(item.administratorCounting).toEqual(1);
          expect(item.commonMemberCounting).toEqual(1);
        });
        contractorPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        contractorPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
    });
    describe(`not exist other attendance`, () => {
      const dataSize = 5;
      let signInUser: createTestUserResult;
      let signInUser2: createTestUserResult;
      let provider: createTestUserResult;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let teamList: Team[];
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
        );
        signInUser2 = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01022224444',
        );
        provider = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01099887777',
        );
        const userList = [signInUser.user, signInUser2.user, provider.user];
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
          new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: { _id: '507f1f77bcf86cd799439011' } as any,
        });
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
        )) as FCMMulticastMessage<OccasionalRiskAssessmentDocumentDocument>;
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
        const params = new CreateTongPlaceDto();
        params.body = body;
        params.ownerUUID = signInUser.user.uuid;
        tongPlace = await tongPlacesService.createTongPlace(params);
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

        teamList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const teamBody = new CreateTeamBodyDto();
            teamBody.name = `안전팀${v}`;
            const teamParams = new CreateTeamDto();
            teamParams.body = teamBody;
            teamParams.ownerUUID = signInUser.user.uuid;
            return teamsService.createTeam(teamParams);
          }),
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

        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser2.accessToken;
        const decoded2: any = verifyJWT(
          signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        decoded2.permission = {
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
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
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.OWNER,
          userUUID: signInUser2.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );

        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        attendanceBody.affiliatedCompany = tongPlace.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.role = USER_TYPE.COMMON_MEMBER;
        attendanceBody.teamUUID = teamList[3].uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext2.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success approve attendance`, async () => {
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
        const param = ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE;
        const body = new UpdateTongPlaceAttendanceApproveDto();
        body.targetDay = new Date('2024-02-21');
        body.tongPlaceUUID = tongPlace.uuid;
        const result = await controller.approveTongPlaceAttendance(
          param,
          body,
          mockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );
        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find(),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(tongPlaceAC[0].counting).toEqual(2);
        expect(tongPlaceAC[0].firstAttendanceAdministratorCounting).toEqual(1);
        expect(tongPlaceAC[0].firstAttendanceCommonMemberCounting).toEqual(1);
        expect(tongPlaceAC[0].administratorCounting).toEqual(1);
        expect(tongPlaceAC[0].commonMemberCounting).toEqual(1);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
    });
  });
  describe(`${TongPlaceAttendancesController.name} approveTongPlaceAttendance purpose PERMISSION_EXIST_ATTENDANCE`, () => {
    describe(`exist other attendance`, () => {
      const dataSize = 5;
      let signInUser: createTestUserResult;
      let signInUser2: createTestUserResult;
      let provider: createTestUserResult;
      let contractor: Contractor;
      let partnerCompany: PartnerCompany;
      let partnerCompany2: PartnerCompany;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let teamList: Team[];
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01011111111',
        );
        signInUser2 = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01022222222',
        );
        provider = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
        );
        jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
          return Promise.resolve(true);
        });
        const userList = [signInUser.user, signInUser2.user, provider.user];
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
          new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: { _id: '507f1f77bcf86cd799439011' } as any,
        });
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
        )) as FCMMulticastMessage<OccasionalRiskAssessmentDocumentDocument>;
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

        const contractorBody = new CreateContractorBodyDto();
        contractorBody.name = '(주)리모';
        contractorBody.businessRegisterNumber = '123-56-78944';
        const contractorParams = new CreateContractorDto();
        contractorParams.body = contractorBody;
        contractorParams.ownerUUID = signInUser.user.uuid;
        contractor = await contractorsService.createContractor(
          contractorParams,
        );

        const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody.name = '(주)모리';
        partnerCompanyBody.businessRegisterNumber = '1235678999';
        const partnerCompanyParams = new CreatePartnerCompanyDto();
        partnerCompanyParams.body = partnerCompanyBody;
        partnerCompanyParams.ownerUUID = signInUser.user.uuid;
        partnerCompany = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams,
        );
        const partnerCompanyBody2 = new CreatePartnerCompanyBodyDto();
        partnerCompanyBody2.name = '(주)모리리';
        partnerCompanyBody2.businessRegisterNumber = '1235678990';
        const partnerCompanyParams2 = new CreatePartnerCompanyDto();
        partnerCompanyParams2.body = partnerCompanyBody2;
        partnerCompanyParams2.ownerUUID = signInUser2.user.uuid;
        partnerCompany2 = await partnerCompaniesService.createPartnerCompany(
          partnerCompanyParams2,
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
        const params = new CreateTongPlaceDto();
        params.body = body;
        params.ownerUUID = signInUser.user.uuid;
        tongPlace = await tongPlacesService.createTongPlace(params);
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

        teamList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const teamBody = new CreateTeamBodyDto();
            teamBody.name = `안전팀${v}`;
            const teamParams = new CreateTeamDto();
            teamParams.body = teamBody;
            teamParams.ownerUUID = signInUser.user.uuid;
            return teamsService.createTeam(teamParams);
          }),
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
        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser2.accessToken;
        const decoded2: any = verifyJWT(
          signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        decoded2.permission = {
          Contractor: { [contractor.uuid]: [USER_TYPE.MANAGER] },
          PartnerCompany: { [partnerCompany2.uuid]: [USER_TYPE.MANAGER] },
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.MANAGER] },
        };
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
        const contractorPermissionParams = new CreateContractorPermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser2.user.uuid,
          contractorUUID: contractor.uuid,
        });
        await permissionsService.contractorPermissionAndPermissionProfile(
          contractorPermissionParams,
          new CreateContractorPermissionProfileDto(contractorPermissionParams),
        );
        const partnerCompanyPermissionParams =
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.MANAGER,
            userUUID: signInUser2.user.uuid,
            partnerCompanyUUID: partnerCompany2.uuid,
          });
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          partnerCompanyPermissionParams,
          new CreatePartnerCompanyPermissionProfileDto(
            partnerCompanyPermissionParams,
          ),
        );
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser2.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );
        // 최초 출근 생성
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        attendanceBody.affiliatedCompany = partnerCompany.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = teamList[3].uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        // attendanceBody.contractorUUID = contractor.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        attendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
        attendanceBody.affiliatedCompany = partnerCompany2.name;
        attendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext2.switchToHttp().getRequest() as any,
        );
        // 최초 출근 모두 승인
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        await controller.approveTongPlaceAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateTongPlaceAttendanceApproveDto({
            targetDay: new Date(`2024-02-21T02:17:44.031Z`),
            tongPlaceUUID: tongPlace.uuid,
          }),
          providerMockContext.switchToHttp().getRequest() as any,
        );

        // 내 현장 출근으로 signInUser의 attendanceApproved: false, isFirstAttendance:false 출근 생성
        const signInParams1 = new SignInUserDto();
        signInParams1.phone = '01011111111';
        signInParams1.password = '123456';
        const signInParams2 = new SignInUserDto();
        signInParams2.phone = '01022222222';
        signInParams2.password = '123456';
        const _signInUser = await usersController.signInUser(signInParams1);
        const _signInUser2 = await usersController.signInUser(signInParams2);
        const _headers = new AuthorizationHeaderDTO();
        _headers.authorization = _signInUser.accessToken;
        const _decoded: any = verifyJWT(
          _signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        const _decodedToken: TAuthGuardDataTypes = {};
        _decodedToken.user = _decoded;
        const _mockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: _headers,
                decodedToken: _decodedToken,
              };
            },
          }),
        });
        const _headers2 = new AuthorizationHeaderDTO();
        _headers2.authorization = _signInUser2.accessToken;
        const _decoded2: any = verifyJWT(
          _signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        const _decodedToken2: TAuthGuardDataTypes = {};
        _decodedToken2.user = _decoded2;
        const _mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: _headers2,
                decodedToken: _decodedToken2,
              };
            },
          }),
        });
        const approveAttendanceBody = new CreateTongPlaceAttendanceBodyDto();
        approveAttendanceBody.attendanceTime = new Date(
          `2024-03-21T01:17:44.031Z`,
        );
        approveAttendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
        approveAttendanceBody.affiliatedCompany = partnerCompany.name;
        approveAttendanceBody.attendanceApproved = false;
        approveAttendanceBody.teamUUID = teamList[3].uuid;
        approveAttendanceBody.jobTitleUUID = jobTitle.uuid;
        // approveAttendanceBody.contractorUUID = contractor.uuid;
        approveAttendanceBody.tongPlaceUUID = tongPlace.uuid;
        approveAttendanceBody.partnerCompanyUUID = partnerCompany.uuid;
        await controller.createTongPlaceAttendanceWithLatestAttendance(
          approveAttendanceBody,
          _mockContext.switchToHttp().getRequest() as any,
        );
        approveAttendanceBody.attendanceTime = new Date(
          `2024-03-21T02:17:44.031Z`,
        );
        approveAttendanceBody.affiliatedCompany = partnerCompany2.name;
        approveAttendanceBody.partnerCompanyUUID = partnerCompany2.uuid;
        await controller.createTongPlaceAttendanceWithLatestAttendance(
          approveAttendanceBody,
          _mockContext2.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success approve attendance`, async () => {
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        const param = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body = new UpdateTongPlaceAttendanceApproveDto();
        body.targetDay = new Date('2024-03-21');
        body.tongPlaceUUID = tongPlace.uuid;
        const result = await controller.approveTongPlaceAttendance(
          param,
          body,
          providerMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );

        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
          if (
            item.attendanceDateUTC ===
            moment(new Date('2024-02-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeTruthy();
          } else if (
            item.attendanceDateUTC ===
            moment(new Date('2024-03-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeFalsy();
          }
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });

        expect(tongPlaceAC[0].counting).toEqual(2);
        expect(tongPlaceAC[1].counting).toEqual(2);
        expect(tongPlaceAC[1].firstAttendanceAdministratorCounting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });

        const [
          partnerCompanyAttendances,
          partnerCompanyAttendanceInfos,
          partnerCompanyAC,
          partnerCompanyPermissions,
          partnerCompanyPermissionProfiles,
        ] = await Promise.all([
          partnerCompanyAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          partnerCompanyAttendanceInfosRepository.find(),
          partnerCompanyAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          partnerCompanyPermissionsRepository.find(),
          partnerCompanyPermissionProfilesRepository.find(),
        ]);
        partnerCompanyAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
          if (
            item.attendanceDateUTC ===
            moment(new Date('2024-02-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeTruthy();
          } else if (
            item.attendanceDateUTC ===
            moment(new Date('2024-03-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeFalsy();
          }
        });
        partnerCompanyAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        const partnerCompany1AC = partnerCompanyAC.filter(
          (item) => item.partnerCompany === partnerCompany.uuid,
        );
        const partnerCompany2AC = partnerCompanyAC.filter(
          (item) => item.partnerCompany === partnerCompany2.uuid,
        );
        expect(partnerCompany1AC[0].counting).toEqual(1);
        expect(partnerCompany1AC[1].counting).toEqual(1);
        expect(
          partnerCompany1AC[1].firstAttendanceCommonMemberCounting,
        ).toEqual(1);
        expect(partnerCompany2AC[0].counting).toEqual(1);
        expect(partnerCompany2AC[1].counting).toEqual(1);
        expect(
          partnerCompany2AC[1].firstAttendanceAdministratorCounting,
        ).toEqual(1);
        partnerCompanyPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        partnerCompanyPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });

        const [contractorPermissions, contractorPermissionProfiles] =
          await Promise.all([
            contractorPermissionsRepository.find(),
            contractorPermissionProfilesRepository.find(),
          ]);

        contractorPermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        contractorPermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
      it(`should throw NotFountException`, async () => {
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        const param = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body = new UpdateTongPlaceAttendanceApproveDto();
        body.targetDay = new Date('2024-04-21');
        body.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await controller.approveTongPlaceAttendance(
            param,
            body,
            providerMockContext.switchToHttp().getRequest() as any,
          );
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} update attendance.`,
        );
      });
      it(`if contractor, partner company attendance already approved`, async () => {
        await contractorAttendancesRepository.update(
          { contractor: contractor.uuid },
          { attendanceApproved: true },
        );
        await partnerCompanyAttendancesRepository.update(
          { partnerCompany: partnerCompany.uuid },
          { attendanceApproved: true },
        );
        await partnerCompanyAttendancesRepository.update(
          { partnerCompany: partnerCompany2.uuid },
          { attendanceApproved: true },
        );
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        const param = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body = new UpdateTongPlaceAttendanceApproveDto();
        body.targetDay = new Date('2024-03-21');
        body.tongPlaceUUID = tongPlace.uuid;
        const result = await controller.approveTongPlaceAttendance(
          param,
          body,
          providerMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );
      });
    });
    describe(`not exist other attendance`, () => {
      const dataSize = 5;
      let signInUser: createTestUserResult;
      let signInUser2: createTestUserResult;
      let provider: createTestUserResult;
      let tongPlace: TongPlace;
      let jobTitle: JobTitle;
      let teamList: Team[];
      beforeEach(async () => {
        signInUser = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01011111111',
        );
        signInUser2 = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
          '01022222222',
        );
        provider = await createTestUser(
          usersController,
          multerService,
          redisService,
          true,
        );
        const userList = [signInUser.user, signInUser2.user, provider.user];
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
          new CreateFCMMessageDto<OccasionalRiskAssessmentDocumentDocument>();
        const dataPayloadDto = new SendOccasionalRiskAssessmentDto({
          resourceType: 'OccasionalRiskAssessmentDocument',
          data: { _id: '507f1f77bcf86cd799439011' } as any,
        });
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
        )) as FCMMulticastMessage<OccasionalRiskAssessmentDocumentDocument>;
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
        const params = new CreateTongPlaceDto();
        params.body = body;
        params.ownerUUID = signInUser.user.uuid;
        tongPlace = await tongPlacesService.createTongPlace(params);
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

        teamList = await Promise.all(
          Array.from({ length: dataSize }, (_, v) => {
            const teamBody = new CreateTeamBodyDto();
            teamBody.name = `안전팀${v}`;
            const teamParams = new CreateTeamDto();
            teamParams.body = teamBody;
            teamParams.ownerUUID = signInUser.user.uuid;
            return teamsService.createTeam(teamParams);
          }),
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
        const headers2 = new AuthorizationHeaderDTO();
        headers2.authorization = signInUser2.accessToken;
        const decoded2: any = verifyJWT(
          signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        decoded2.permission = {
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.MANAGER] },
        };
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
        const tongPlacePermissionParams = new CreateTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.MANAGER,
          userUUID: signInUser2.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          tongPlacePermissionParams,
          new CreateTongPlacePermissionProfileDto(tongPlacePermissionParams),
        );
        // 최초 출근 생성
        const attendanceBody = new CreateTongPlaceAttendanceBodyDto();
        attendanceBody.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
        attendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        attendanceBody.affiliatedCompany = tongPlace.name;
        attendanceBody.attendanceApproved = false;
        attendanceBody.teamUUID = teamList[3].uuid;
        attendanceBody.jobTitleUUID = jobTitle.uuid;
        attendanceBody.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext.switchToHttp().getRequest() as any,
        );
        attendanceBody.attendanceTime = new Date(`2024-02-21T02:17:44.031Z`);
        await controller.createTongPlaceAttendance(
          attendanceBody,
          mockContext2.switchToHttp().getRequest() as any,
        );
        // 최초 출근 모두 승인
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        await controller.approveTongPlaceAttendance(
          ATTENDANCE_APPROVE_ENUM.FIRST_ATTENDANCE,
          new UpdateTongPlaceAttendanceApproveDto({
            targetDay: new Date(`2024-02-21T02:17:44.031Z`),
            tongPlaceUUID: tongPlace.uuid,
          }),
          providerMockContext.switchToHttp().getRequest() as any,
        );

        // 내 현장 출근으로 signInUser의 attendanceApproved: false, isFirstAttendance:false 출근 생성
        const signInParams1 = new SignInUserDto();
        signInParams1.phone = '01011111111';
        signInParams1.password = '123456';
        const signInParams2 = new SignInUserDto();
        signInParams2.phone = '01022222222';
        signInParams2.password = '123456';
        const _signInUser = await usersController.signInUser(signInParams1);
        const _signInUser2 = await usersController.signInUser(signInParams2);
        const _headers = new AuthorizationHeaderDTO();
        _headers.authorization = _signInUser.accessToken;
        const _decoded: any = verifyJWT(
          _signInUser.accessToken,
          process.env.JWT_SECRET,
        );
        const _decodedToken: TAuthGuardDataTypes = {};
        _decodedToken.user = _decoded;
        const _mockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: _headers,
                decodedToken: _decodedToken,
              };
            },
          }),
        });
        const _headers2 = new AuthorizationHeaderDTO();
        _headers2.authorization = _signInUser2.accessToken;
        const _decoded2: any = verifyJWT(
          _signInUser2.accessToken,
          process.env.JWT_SECRET,
        );
        const _decodedToken2: TAuthGuardDataTypes = {};
        _decodedToken2.user = _decoded2;
        const _mockContext2 = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: _headers2,
                decodedToken: _decodedToken2,
              };
            },
          }),
        });
        const approveAttendanceBody = new CreateTongPlaceAttendanceBodyDto();
        approveAttendanceBody.attendanceTime = new Date(
          `2024-03-21T01:17:44.031Z`,
        );
        approveAttendanceBody.affiliatedCompanyType =
          ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
        approveAttendanceBody.affiliatedCompany = tongPlace.name;
        approveAttendanceBody.attendanceApproved = false;
        approveAttendanceBody.teamUUID = teamList[3].uuid;
        approveAttendanceBody.jobTitleUUID = jobTitle.uuid;
        approveAttendanceBody.tongPlaceUUID = tongPlace.uuid;
        await controller.createTongPlaceAttendanceWithLatestAttendance(
          approveAttendanceBody,
          _mockContext.switchToHttp().getRequest() as any,
        );
        approveAttendanceBody.attendanceTime = new Date(
          `2024-03-21T02:17:44.031Z`,
        );
        await controller.createTongPlaceAttendanceWithLatestAttendance(
          approveAttendanceBody,
          _mockContext2.switchToHttp().getRequest() as any,
        );
      });
      it(`should return success approve attendance`, async () => {
        const providerHeaders = new AuthorizationHeaderDTO();
        providerHeaders.authorization = provider.accessToken;
        const providerDecoded: any = verifyJWT(
          provider.accessToken,
          process.env.JWT_SECRET,
        );
        providerDecoded.permission = {
          TongPlace: { [tongPlace.uuid]: [USER_TYPE.OWNER] },
        };
        const providerDecodedToken: TAuthGuardDataTypes = {};
        providerDecodedToken.user = providerDecoded;
        const providerMockContext = createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: providerHeaders,
                decodedToken: providerDecodedToken,
              };
            },
          }),
        });
        const param = ATTENDANCE_APPROVE_ENUM.PERMISSION_EXIST_ATTENDANCE;
        const body = new UpdateContractorAttendanceApproveDto();
        body.targetDay = new Date('2024-03-21');
        body.tongPlaceUUID = tongPlace.uuid;
        const result = await controller.approveTongPlaceAttendance(
          param,
          body,
          providerMockContext.switchToHttp().getRequest() as any,
        );
        expect(result.message).toBeDefined();
        expect(result.message).toEqual(
          `first attendance list approval completed`,
        );

        const [
          tongPlaceAttendances,
          tongPlaceAttendanceInfos,
          tongPlaceAC,
          tongPlacePermissions,
          tongPlacePermissionProfiles,
        ] = await Promise.all([
          tongPlaceAttendancesRepository.find({
            order: {
              attendanceTime: 'DESC',
            },
          }),
          tongPlaceAttendanceInfosRepository.find(),
          tongPlaceAttendanceCountsRepository.find({
            order: {
              targetDay: 'DESC',
            },
          }),
          tongPlacePermissionsRepository.find(),
          tongPlacePermissionProfilesRepository.find(),
        ]);
        tongPlaceAttendances.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
          if (
            item.attendanceDateUTC ===
            moment(new Date('2024-02-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeTruthy();
          } else if (
            item.attendanceDateUTC ===
            moment(new Date('2024-03-21')).startOf('day').toDate()
          ) {
            expect(item.isFirstAttendance).toBeFalsy();
          }
        });
        tongPlaceAttendanceInfos.forEach((item) => {
          expect(item.attendanceApproved).toBeTruthy();
        });
        expect(tongPlaceAC[0].counting).toEqual(2);
        expect(tongPlaceAC[0].firstAttendanceAdministratorCounting).toEqual(0);
        expect(tongPlaceAC[0].firstAttendanceCommonMemberCounting).toEqual(0);
        expect(tongPlaceAC[1].counting).toEqual(2);
        expect(tongPlaceAC[1].firstAttendanceAdministratorCounting).toEqual(1);
        expect(tongPlaceAC[1].firstAttendanceCommonMemberCounting).toEqual(1);
        tongPlacePermissions.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
        tongPlacePermissionProfiles.forEach((item) => {
          expect(item.state).toEqual(PERMISSION_STATE.ALLOWED);
        });
      });
    });
  });
  describe(`${TongPlaceAttendancesController.name} findUserTongPlaceAttendance spec`, () => {
    const dataSize = 10;
    let user: createTestUserResult;
    let tongPlace: TongPlace;
    let jobTitle: JobTitle;
    let team: Team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      jest.spyOn(attendanceProcessor, 'process').mockImplementation(() => {
        return Promise.resolve(true);
      });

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
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
      await Promise.all(
        Array.from({ length: dataSize }, (_, v) => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-03-2${v}T01:17:44.031Z`);
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
          body.attendanceApproved = true;
          body.role = USER_TYPE.COMMON_MEMBER;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.tongPlaceUUID = tongPlace.uuid;
          const params = new CreateTongPlaceAttendanceDto();
          params.body = body;
          params.userUUID = user.uuid;
          return service.createTongPlaceAttendance(params);
        }),
      );
    });
    it(`should return success find tong place attendance and count`, async () => {
      const query = new FindTongPlaceAttendanceWithPageNation();
      query.count = 5;
      query.page = 1;
      query.tongPlaceUUID = tongPlace.uuid;
      query.userUUID = user.uuid;
      const result = await controller.findUserTongPlaceAttendance(query);
      expect(result.tongPlaceAttendance).toHaveLength(query.count);
      expect(result.count).toEqual(dataSize);
    });
  });
});
