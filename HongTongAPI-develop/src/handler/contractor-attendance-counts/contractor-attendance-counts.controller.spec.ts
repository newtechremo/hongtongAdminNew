import { Test, TestingModule } from '@nestjs/testing';
import { ContractorAttendanceCountsController } from './contractor-attendance-counts.controller';
import { ContractorAttendanceCountsService } from './contractor-attendance-counts.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { ExecutionContext, Logger } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ContractorAttendanceCountsModule } from './contractor-attendance-counts.module';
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
  EMPLOYEE_FEED_BACK_REPOSITORY,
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
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import mongoose, { Model } from 'mongoose';
import Redis from 'ioredis';
import * as ExcelJS from 'exceljs';
import * as Path from 'path';
import { join } from 'path';
import { map } from 'lodash';

import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { ContractorsService } from '../contractors/contractors.service';
import { UsersController } from '../users/users.controller';
import { Contractor } from '../contractors/entities/contractor.entity';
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
import { ContractorAttendanceCount } from './entities/contractor-attendance-count.entity';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { createTestUser } from '../../utils/TestUtil';
import { CreateContractorAttendanceCountDto } from '../attendance-counts/dto/create-attendance-counts.dto';
import { GetAttendanceCountsWithRangeDto } from '../attendance-counts/dto/get-attendance-counts-with-date.dto';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  DateRangeKeywordEnum,
  FindContractorDto,
  FindCountWithContractorDto,
  SetDateRangeWithKeywordDto,
} from '../contractors/dto/find-contractor.dto';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacesService } from '../tong-places/tong-places.service';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { FcmService } from '../emergency-sirens/fcm.service';
import { emergencySirensProviders } from '../../group-providers/emergency-sirens.providers';
import { NationalHolidaysModule } from '../national-holidays/national-holidays.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TeamsService } from '../teams/teams.service';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { AddContractorToTongPlaceDto } from '../tong-places/dto/add-contractor-to-tong-place.dto';
import { CreatePartnerCompanyJoinToTongPlaceDto } from '../partner-company-join-to-tong-place/dto/create-partner-company-join-to-tong-place.dto';
import { PartnerCompanyJoinToTongPlacesService } from '../partner-company-join-to-tong-place/partner-company-join-to-tong-place.service';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../settings/QuotaManager';
import { TongPlaceStateEnum } from '../tong-places/enum/tong-place-state.enum';
import { PermissionsService } from '../permissions/permissions.service';
import {
  CreateContractorPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import {
  CreateContractorPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { createMock } from '@golevelup/ts-jest';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import {
  ApprovalItem,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
import {
  ConstructionFrequencyTypeItemDocument,
  ConstructionFrequencyTypeItemSchema,
} from '../documents/schemas/construction-frequency-type-item.schema';
import {
  FirstConstructionRiskLevelTypeItemDocument,
  FirstConstructionRiskLevelTypeItemSchema,
} from '../documents/schemas/first-construction-risk-level-type-item.schema';
import {
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
  RiskLevelMode,
} from '../documents/schemas/first-risk-assessment-document.schema';
import {
  RiskAssessmentCheckUserDocument,
  RiskAssessmentCheckUserSchema,
} from '../documents/schemas/risk-assessment-check-user.schema';
import {
  RiskAssessmentConfirmedListDocument,
  RiskAssessmentConfirmedListSchema,
} from '../documents/schemas/risk-assessment-confirmed-list.schema';
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from '../documents/schemas/risk-assessment-document.schema';
import {
  RiskAssessmentUnConfirmedListDocument,
  RiskAssessmentUnConfirmedListSchema,
} from '../documents/schemas/risk-assessment-unconfirmed-list.schema';
import { RiskMetaCounterMeasureCategory } from '../risk-categories/entities/risk-meta-counter-measure-category.entity';
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { RiskMetaRiskFactorCategory } from '../risk-categories/entities/risk-meta-risk-factor-category.entity';
import { RiskMetaSubCategory } from '../risk-categories/entities/risk-meta-sub-category.entity';
import {
  RiskCategoryItemDocument,
  RiskCategoryItemSchema,
} from '../risk-categories/schemas/risk-category-item.schema';
import { ApprovalLinesController } from '../approval-lines/approval-lines.controller';
import { DocumentsContractorsController } from '../documents/documents-contractors.controller';
import { DocumentsPartnerCompaniesController } from '../documents/documents-partner-companies.controller';
import { DocumentsTongPlacesController } from '../documents/documents-tong-places.controller';
import { documentsProviders } from '../../group-providers/documents.providers';
import { PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME } from '../../constants/PreparedTemplateFileConstants';
import { RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS } from '../risk-categories/risk-categories-default-templates.provider';
import { CreateApprovalLineWithApprovalItemsDto } from '../approval-lines/dto/create-approval-line.dto';
import { APPROVAL_LINE_CATEGORY } from '../approval-lines/enum/approval-line-category.enum';
import {
  CreateContractorDocumentParamsDto,
  CreateContractorFirstRiskAssessmentDocumentBodyDto,
  CreateRiskAssessmentConstructionTypeItemDto,
} from '../documents/dto/create-document.dto';
import { DOCUMENT_API_PATH_ENUM } from '../documents/enum/document-type.enum';
import { plainToInstance } from 'class-transformer';
import { CreateRiskAssessmentConfirmListDto } from '../documents/dto/create-risk-assessment-confirm-list.dto';
import { CheckDocumentsService } from '../documents/check-documents.service';
import { EmployeeFeedback } from '../employee-feedback/entities/employee-feedback.entity';
import { EmployeeFeedbackService } from '../employee-feedback/employee-feedback.service';
import { employeeFeedbackProviders } from '../../group-providers/employee-feedback-providers';
import { EmergencySirenSettingsEntity } from '../emergency-sirens/entities/emergency-siren-setting.entity';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ContractorAttendanceCountsController', () => {
  let controller: ContractorAttendanceCountsController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let documentsContractorsController: DocumentsContractorsController;
  let documentsPartnerCompaniesController: DocumentsPartnerCompaniesController;
  let documentsTongPlacesController: DocumentsTongPlacesController;
  let approvalLinesController: ApprovalLinesController;

  let service: ContractorAttendanceCountsService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let usersController: UsersController;
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let tongPlacesService: TongPlacesService;
  let fcmService: FcmService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;
  let tongPlaceAttendancesService: TongPlaceAttendancesService;
  let partnerCompaniesService: PartnerCompaniesService;
  let partnerCompanyJoinToTongPlacesService: PartnerCompanyJoinToTongPlacesService;
  let permissionsService: PermissionsService;
  let checkDocumentsService: CheckDocumentsService;
  let employeeFeedbackService: EmployeeFeedbackService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let jobTitlesRepository: Repository<JobTitle>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceCountsRepository: Repository<ContractorAttendanceCount>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;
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

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let riskMetaMajorCategoryRepository: Repository<RiskMetaMajorCategory>;
  let riskMetaSubCategoryRepository: Repository<RiskMetaSubCategory>;
  let riskMetaRiskFactorCategoryRepository: Repository<RiskMetaRiskFactorCategory>;
  let riskMetaCounterMeasureCategoryRepository: Repository<RiskMetaCounterMeasureCategory>;
  let approvalLinesRepository: Repository<ApprovalLine>;
  let approvalItemsRepository: Repository<ApprovalItem>;

  let emergencySirenSettingsRepository: Repository<EmergencySirenSettingsEntity>;
  let employeeFeedBackRepository: Repository<EmployeeFeedback>;

  let riskAssessmentCheckUserModel: Model<RiskAssessmentCheckUserDocument>;
  let riskAssessmentConfirmedListModel: Model<RiskAssessmentConfirmedListDocument>;
  let riskAssessmentUnConfirmedListModel: Model<RiskAssessmentUnConfirmedListDocument>;

  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;
  let riskAssessmentModel: Model<RiskAssessmentDocumentDocument>;
  let firstRiskAssessmentModel: Model<FirstRiskAssessmentDocumentDocument>;
  let firstConstructionRiskLevelTypeItemModel: Model<FirstConstructionRiskLevelTypeItemDocument>;
  let constructionFrequencyTypeItemModel: Model<ConstructionFrequencyTypeItemDocument>;
  let riskCategoryItemModel: Model<RiskCategoryItemDocument>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        ContractorAttendanceCountsController,
        UsersController,
        TongPlaceAttendancesController,
        DocumentsContractorsController,
        DocumentsPartnerCompaniesController,
        DocumentsTongPlacesController,
        ApprovalLinesController,
      ],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...contractorsProviders,
        ...partnerCompaniesProviders,
        ...contractorAttendanceCountsProviders,
        ...tongPlacesProviders,
        ...tongPlaceAttendancesProviders,
        ...emergencySirensProviders,
        ...jobTitlesProviders,
        ...teamsProviders,
        ...partnerCompanyJoinToTongPlacesProviders,
        ...documentsProviders,
        ...employeeFeedbackProviders,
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
        RemoLoggerModule.register(
          new Logger(ContractorAttendanceCountsModule.name),
        ),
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
    controller = module.get<ContractorAttendanceCountsController>(
      ContractorAttendanceCountsController,
    );
    service = module.get<ContractorAttendanceCountsService>(
      ContractorAttendanceCountsService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);

    usersController = module.get<UsersController>(UsersController);
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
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
    approvalLinesController = module.get<ApprovalLinesController>(
      ApprovalLinesController,
    );

    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    fcmService = module.get<FcmService>(FcmService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);
    tongPlaceAttendancesService = module.get<TongPlaceAttendancesService>(
      TongPlaceAttendancesService,
    );
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    partnerCompanyJoinToTongPlacesService =
      module.get<PartnerCompanyJoinToTongPlacesService>(
        PartnerCompanyJoinToTongPlacesService,
      );
    permissionsService = module.get<PermissionsService>(PermissionsService);
    checkDocumentsService = module.get<CheckDocumentsService>(
      CheckDocumentsService,
    );
    employeeFeedbackService = module.get<EmployeeFeedbackService>(
      EmployeeFeedbackService,
    );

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
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
    );
    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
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
    employeeFeedBackRepository = module.get<Repository<EmployeeFeedback>>(
      EMPLOYEE_FEED_BACK_REPOSITORY,
    );

    riskAssessmentCheckUserModel = module.get<
      Model<RiskAssessmentCheckUserDocument>
    >(RiskAssessmentCheckUserSchema.getModelInjectName());
    riskAssessmentConfirmedListModel = module.get<
      Model<RiskAssessmentConfirmedListDocument>
    >(RiskAssessmentConfirmedListSchema.getModelInjectName());
    riskAssessmentUnConfirmedListModel = module.get<
      Model<RiskAssessmentUnConfirmedListDocument>
    >(RiskAssessmentUnConfirmedListSchema.getModelInjectName());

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
    await Promise.all([
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      riskCategoryItemModel.deleteMany({
        _id: { $ne: null },
      }),
      firstConstructionRiskLevelTypeItemModel.deleteMany({
        _id: { $ne: null },
      }),
      constructionFrequencyTypeItemModel.deleteMany({ _id: { $ne: null } }),
      firstRiskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentCheckUserModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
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
    await employeeFeedBackRepository.delete({ uuid: Not(IsNull()) });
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
    // job title & join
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

  describe(`${ContractorAttendanceCountsController.name} getContractorAttendanceCountsWithRange spec`, () => {
    const dataSize = 10;
    let user;
    let contractor;
    let tongPlace;
    let contractorAttendanceList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = `(주)리모`;
      contractorBody.businessRegisterNumber = `1234567890`;
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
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
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateContractorAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T15:28:51.568Z`,
          );
          params.contractorUUID = contractor.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createContractorAttendanceCount(params);
        }),
      );
    });
    it(`should return success get contractor attendance count with range`, async () => {
      const params = new FindContractorDto();
      params.contractorUUID = contractor.uuid;
      const tongPlaceParams = new FindTongPlaceDto();
      tongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      const query = new GetAttendanceCountsWithRangeDto();
      query.startDate = new Date('2024-02-01');
      query.endDate = new Date('2024-02-28');
      const result = await controller.getContractorAttendanceCountsWithRange(
        params,
        tongPlaceParams,
        query,
      );
      expect(result.contractorAttendanceCount).toBeDefined();
      expect(result.count).not.toEqual(0);
    });
    it(`should return count 0`, async () => {
      const params = new FindContractorDto();
      params.contractorUUID = contractor.uuid;
      const tongPlaceParams = new FindTongPlaceDto();
      tongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      const query = new GetAttendanceCountsWithRangeDto();
      query.startDate = new Date('2024-01-01');
      query.endDate = new Date('2024-01-28');
      const result = await controller.getContractorAttendanceCountsWithRange(
        params,
        tongPlaceParams,
        query,
      );
      expect(result.count).toEqual(0);
    });
  });

  // 신규테스트
  describe.only(`${ContractorAttendanceCountsController.name} AllTongPlacesDetailWithContractor spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    const dataSize = 10;
    let user;
    let user2;
    let user3;
    let contractor;
    let tongPlace;
    let partnerCompany;
    let contractorAttendanceList;
    let jobTitle;
    let team;

    let document;
    let riskAssessmentConfirmAndUnConfirmListList;
    beforeEach(async () => {
      user = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      //협력사 user
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01080107261',
      );
      //시공사 user
      user3 = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01055558888',
      );

      //시공사 생성
      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = `(주)리모`;
      contractorBody.businessRegisterNumber = `1234567890`;
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user3.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      //현장 생성
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2025-12-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
      tongPlace.allowState = PERMISSION_STATE.ALLOWED;
      tongPlace.state = TongPlaceStateEnum.IN_OPERATION;
      tongPlace.initializationState = INITIALIZATION_STATE.ALL_INITIALIZED;

      // //tongPlace mongoDB check
      // const testuuid = tongPlace.uuid;

      // const allTongPlaces = await tongPlaceModel
      //   .findOne({ uuid: testuuid })
      //   .exec();
      // console.log('mongoDB TongPlace 확인: ', allTongPlaces);

      //jobTitle, team 생성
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

      let contractorPermissionParams = new CreateContractorPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.OWNER,
        userUUID: user2.user.uuid,
        contractorUUID: contractor.uuid,
      });
      await permissionsService.contractorPermissionAndPermissionProfile(
        contractorPermissionParams,
        new CreateContractorPermissionProfileDto(contractorPermissionParams),
      );
      contractorPermissionParams = new CreateContractorPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.MANAGER,
        userUUID: user3.user.uuid,
        contractorUUID: contractor.uuid,
      });
      await permissionsService.contractorPermissionAndPermissionProfile(
        contractorPermissionParams,
        new CreateContractorPermissionProfileDto(contractorPermissionParams),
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
      // 현장 - 시공사 연결
      const addParam = new AddContractorToTongPlaceDto();
      addParam.contractor = contractor;
      addParam.tongPlace = tongPlace;
      await tongPlacesService.addContractorToTongPlace(addParam);

      //협력사 생성
      const partnerbody = new CreatePartnerCompanyBodyDto();
      partnerbody.name = '(주)모리';
      partnerbody.businessRegisterNumber = '123-456-789';
      partnerbody.contractorUUID = contractor.uuid;
      const partnerparams = new CreatePartnerCompanyDto();
      partnerparams.body = partnerbody;
      partnerparams.ownerUUID = user2.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerparams,
      );

      //현장 - 협력사 연결
      const addParam2 = new CreatePartnerCompanyJoinToTongPlaceDto();
      addParam2.partnerCompanyUUID = partnerCompany.uuid;
      addParam2.tongPlaceUUID = tongPlace.uuid;
      await partnerCompanyJoinToTongPlacesService.createPartnerCompanyJoinToTongPlace(
        addParam2,
      );

      //controller 함수로 현장 출근 생성
      await Promise.all(
        Array.from({ length: 1 }, () => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
          body.affiliatedCompany = contractor.name;
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.contractorUUID = contractor.uuid;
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
          return tongPlaceAttendancesController.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      await Promise.all(
        Array.from({ length: 1 }, () => {
          const body = new CreateTongPlaceAttendanceBodyDto();
          body.attendanceTime = new Date(`2024-02-21T01:17:44.031Z`);
          body.affiliatedCompany = partnerCompany.name;
          body.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
          body.teamUUID = team.uuid;
          body.jobTitleUUID = jobTitle.uuid;
          body.partnerCompanyUUID = partnerCompany.uuid;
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
          return tongPlaceAttendancesController.createTongPlaceAttendance(
            body,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      // //현장 출근 1명 - 시공사 소속
      // const attendancebody = new CreateTongPlaceAttendanceBodyDto();
      // attendancebody.attendanceTime = new Date('2024-02-09');
      // attendancebody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      // attendancebody.affiliatedCompany = '(주)리모';
      // attendancebody.teamUUID = team.uuid;
      // attendancebody.tongPlaceUUID = tongPlace.uuid;
      // attendancebody.jobTitleUUID = jobTitle.uuid;
      // attendancebody.contractorUUID = contractor.uuid;
      // const attendanceparams = new CreateTongPlaceAttendanceDto();
      // attendanceparams.body = attendancebody;
      // attendanceparams.userUUID = user.uuid;
      // const result = await executeQueryWithTransaction(
      //   dataSource,
      //   async (queryRunner) => {
      //     return await tongPlaceAttendancesService.createTongPlaceAttendance(
      //       attendanceparams,
      //       queryRunner,
      //     );
      //   },
      //   getSerializedErrorHandler(logger),
      // );

      // //현장 출근 1명 - 협력사 소속
      // const attendancebody2 = new CreateTongPlaceAttendanceBodyDto();
      // attendancebody2.attendanceTime = new Date('2024-02-10');
      // attendancebody2.affiliatedCompanyType =
      //   ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      // attendancebody2.affiliatedCompany = '(주)모리';
      // attendancebody2.teamUUID = team.uuid;
      // attendancebody2.tongPlaceUUID = tongPlace.uuid;
      // attendancebody2.jobTitleUUID = jobTitle.uuid;
      // attendancebody2.partnerCompanyUUID = partnerCompany.uuid;
      // const attendanceparams2 = new CreateTongPlaceAttendanceDto();
      // attendanceparams2.body = attendancebody2;
      // attendanceparams2.userUUID = user.uuid;
      // const result2 = await executeQueryWithTransaction(
      //   dataSource,
      //   async (queryRunner) => {
      //     return await tongPlaceAttendancesService.createTongPlaceAttendance(
      //       attendanceparams2,
      //       queryRunner,
      //     );
      //   },
      //   getSerializedErrorHandler(logger),
      // );

      contractorAttendanceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateContractorAttendanceCountDto();
          params.targetDay = new Date(
            `2024-02-${String(v + 1).padStart(2, '0')}T15:28:51.568Z`,
          );
          params.contractorUUID = contractor.uuid;
          params.tongPlaceUUID = tongPlace.uuid;
          return service.createContractorAttendanceCount(params);
        }),
      );

      // 위험성평가 / TBM 문서 생성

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
      const approvalLineParams = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const approvalLineBody = new CreateApprovalLineWithApprovalItemsDto({
        category: APPROVAL_LINE_CATEGORY.TBM,
        name: '세팅1',
        pinState: false,
        contractorUUID: contractor.uuid,
        approvalItems: Array.from({ length: 2 }, (k, v) => {
          return {
            sequenceNo: v,
            approvalItemPosition: `안전팀장${v}`,
            workersRepresentationStatus: false,
            userUUID: user.user.uuid,
          };
        }),
      });
      const approvalLine = await approvalLinesController.createApprovalLine(
        approvalLineParams,
        approvalLineBody,
      );
      const documentParams = new CreateContractorDocumentParamsDto({
        contractorUUID: contractor.uuid,
      });
      const documentBody =
        new CreateContractorFirstRiskAssessmentDocumentBodyDto();
      documentBody.riskMode = RiskLevelMode.RiskLevel;
      documentBody.type = DOCUMENT_API_PATH_ENUM['FIRST-RISK-ASSESSMENT'];
      documentBody.tongPlaceUUID = tongPlace.uuid;
      documentBody.approveLineUUID = approvalLine.uuid;
      documentBody.constructionTypes = defaultMetaMajorCategories.map(
        (majorCategory) => {
          const dto = new CreateRiskAssessmentConstructionTypeItemDto();
          majorCategory.subCategories[0].riskFactors[0].counterMeasures;
          const subCategories: any = [majorCategory.subCategories[0]];
          const counterMeasure =
            subCategories[0].riskFactors[0].counterMeasures[0];
          subCategories[0].riskFactors[0].riskCounterMeasureCategory =
            counterMeasure;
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
      documentBody.startDate = new Date('2024-02-01');
      documentBody.endDate = new Date('2024-02-29');
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user3.accessToken;
      const decoded: any = verifyJWT(user3.accessToken, process.env.JWT_SECRET);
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

      const createDocument =
        await documentsContractorsController.createContractorFirstAssessmentDocument(
          documentParams,
          documentBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      const tongPlaceDocument = await tongPlaceModel.findOne({
        uuid: tongPlace.uuid,
      });
      const firstRiskAssessmentDocument = new firstRiskAssessmentModel({
        tongPlace: tongPlaceDocument,
        authorName: '테스트유저',
        approvalLine: approvalLine,
        riskLevelMode: RiskLevelMode.RiskLevel,
        constructionTypes: documentBody.constructionTypes,
      });
      const testDocument = await firstRiskAssessmentDocument.save();
      document = plainToInstance(
        RiskAssessmentDocument,
        createDocument.firstAssessmentDocument,
      );
      riskAssessmentConfirmAndUnConfirmListList = await Promise.all(
        Array.from({ length: 5 }, (k, v) => {
          const params = new CreateRiskAssessmentConfirmListDto({
            checkWorkingDate: new Date(`2024-02-${v + 1}`),
            document: document._id,
          });
          return checkDocumentsService.createRiskAssessmentConfirmAndUnConfirmList(
            params,
            tongPlace,
          );
        }),
      );
    });

    it(`should return TongPlace Detail`, async () => {
      const params = new FindCountWithContractorDto();
      params.contractorUUID = contractor.uuid;
      const query = new SetDateRangeWithKeywordDto();
      query.startDate = '2024-02-01';
      query.dateRangeKeyword = DateRangeKeywordEnum.MONTHLY;
      const result = await controller.AllTongPlacesDetailWithContractor(
        params,
        query,
      );
      console.log(result);
    });
  });
});
