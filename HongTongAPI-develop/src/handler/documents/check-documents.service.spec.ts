import { createMock } from '@golevelup/ts-jest';
import { ExecutionContext, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import * as ExcelJS from 'exceljs';
import Redis from 'ioredis';
import mongoose, { Model } from 'mongoose';
import * as Path from 'path';
import { join } from 'path';
import { map } from 'lodash';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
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
  PROFILES_REPOSITORY,
  REDIS,
  RISK_META_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  RISK_META_MAJOR_CATEGORY_REPOSITORY,
  RISK_META_RISK_FACTOR_CATEGORY_REPOSITORY,
  RISK_META_SUB_CATEGORY_REPOSITORY,
  TEAMS_REPOSITORY,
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
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { createTestUser } from '../../utils/TestUtil';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  ApprovalItem,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorsService } from '../contractors/contractors.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { CreateContractorPermissionDto } from '../permissions/dto/create-permission.dto';
import { PermissionsService } from '../permissions/permissions.service';
import { Profile } from '../profiles/entities/profile.entity';
import { RiskMetaCounterMeasureCategory } from '../risk-categories/entities/risk-meta-counter-measure-category.entity';
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { RiskMetaRiskFactorCategory } from '../risk-categories/entities/risk-meta-risk-factor-category.entity';
import { RiskMetaSubCategory } from '../risk-categories/entities/risk-meta-sub-category.entity';
import { RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS } from '../risk-categories/risk-categories-default-templates.provider';
import {
  RiskCategoryItemDocument,
  RiskCategoryItemSchema,
} from '../risk-categories/schemas/risk-category-item.schema';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { User } from '../users/entities/user.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UsersController } from '../users/users.controller';
import { CheckDocumentsService } from './check-documents.service';
import { DocumentsModule } from './documents.module';
import { CreateRiskAssessmentCheckUserDto } from './dto/create-risk-assessment-check-user.dto';
import {
  ConstructionFrequencyTypeItemDocument,
  ConstructionFrequencyTypeItemSchema,
} from './schemas/construction-frequency-type-item.schema';
import {
  FirstConstructionRiskLevelTypeItemDocument,
  FirstConstructionRiskLevelTypeItemSchema,
} from './schemas/first-construction-risk-level-type-item.schema';
import {
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
  RiskLevelMode,
} from './schemas/first-risk-assessment-document.schema';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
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
import { DocumentsContractorsController } from './documents-contractors.controller';
import { ApprovalLinesController } from '../approval-lines/approval-lines.controller';
import { CreateApprovalLineWithApprovalItemsDto } from '../approval-lines/dto/create-approval-line.dto';
import { APPROVAL_LINE_CATEGORY } from '../approval-lines/enum/approval-line-category.enum';
import { DocumentsPartnerCompaniesController } from './documents-partner-companies.controller';
import { TeamsService } from '../teams/teams.service';
import { Team } from '../teams/entities/team.entity';
import {
  CreateContractorDocumentParamsDto,
  CreateContractorFirstRiskAssessmentDocumentBodyDto,
  CreateRiskAssessmentConstructionTypeItemDto,
} from './dto/create-document.dto';
import { DOCUMENT_API_PATH_ENUM } from './enum/document-type.enum';
import { CreateRiskAssessmentConfirmListDto } from './dto/create-risk-assessment-confirm-list.dto';
import { plainToInstance } from 'class-transformer';
import { FindRiskAssessmentConfirmListDto } from './dto/find-risk-assessment-confirm-list.dto';
import { generateJobTitleStringWithJobTitle } from './utils/generate-job-title-string';
import { DocumentsTongPlacesController } from './documents-tong-places.controller';
import { ChangeConfirmStateDto } from './dto/change-confirm-state.dto';
import * as moment from 'moment-timezone';
import { generateUUID } from '../../utils/UUIDUtils';
import { CreateContractorPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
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

describe(`CheckDocumentsService`, () => {
  let service: CheckDocumentsService;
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
  let tongPlacesController: TongPlacesController;
  let documentsContractorsController: DocumentsContractorsController;
  let documentsPartnerCompaniesController: DocumentsPartnerCompaniesController;
  let documentsTongPlacesController: DocumentsTongPlacesController;
  let approvalLinesController: ApprovalLinesController;

  let redisService: RedisService;
  let multerService: MulterService;
  let permissionsService: PermissionsService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let jobTitlesRepository: Repository<JobTitle>;
  let teamsRepository: Repository<Team>;

  let riskMetaMajorCategoryRepository: Repository<RiskMetaMajorCategory>;
  let riskMetaSubCategoryRepository: Repository<RiskMetaSubCategory>;
  let riskMetaRiskFactorCategoryRepository: Repository<RiskMetaRiskFactorCategory>;
  let riskMetaCounterMeasureCategoryRepository: Repository<RiskMetaCounterMeasureCategory>;
  let approvalLinesRepository: Repository<ApprovalLine>;
  let approvalItemsRepository: Repository<ApprovalItem>;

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
        DocumentsContractorsController,
        DocumentsPartnerCompaniesController,
        DocumentsTongPlacesController,
        ApprovalLinesController,
        TongPlacesController,
        UsersController,
      ],
      providers: [
        ...documentsProviders,
        ...usersProviders,
        ...tongPlacesProviders,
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
    service = module.get<CheckDocumentsService>(CheckDocumentsService);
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
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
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
    permissionsService = module.get<PermissionsService>(PermissionsService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);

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
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);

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

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permission profile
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
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });

    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });

    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${CheckDocumentsService.name} createRiskAssessmentConfirmAndUnConfirmList spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let signInUser;
    let tongPlace;
    let contractor;
    let document;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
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
        providerMockContext.switchToHttp().getRequest() as any,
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

      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        providerMockContext.switchToHttp().getRequest() as any,
      );

      const approvalLineParams = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const approvalLineBody = new CreateApprovalLineWithApprovalItemsDto({
        category: APPROVAL_LINE_CATEGORY.TBM,
        name: '세팅1',
        pinState: false,
        contractorUUID: generateUUID(),
        approvalItems: Array.from({ length: 2 }, (k, v) => {
          return {
            sequenceNo: v,
            approvalItemPosition: `안전팀장${v}`,
            workersRepresentationStatus: false,
            userUUID: signInUser.user.uuid,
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
      documentBody.startDate = new Date();
      documentBody.endDate = new Date();
      const createDocument =
        await documentsContractorsController.createContractorFirstAssessmentDocument(
          documentParams,
          documentBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      document = plainToInstance(
        RiskAssessmentDocument,
        createDocument.firstAssessmentDocument,
      );
    });
    it(`should return success RiskAssessmentConfirmAndUnConfirmList`, async () => {
      const params = new CreateRiskAssessmentConfirmListDto({
        checkWorkingDate: new Date(),
        document: document._id,
      });
      const result = await service.createRiskAssessmentConfirmAndUnConfirmList(
        params,
        tongPlace,
      );
      expect(result.riskAssessmentConfirmedList).toBeDefined();
      expect(result.riskAssessmentUnConfirmedList).toBeDefined();
      expect(result.riskAssessmentConfirmedList.document).toEqual(document._id);
      expect(result.riskAssessmentUnConfirmedList.document).toEqual(
        document._id,
      );
    });
  });
  describe(`${CheckDocumentsService.name} findRiskAssessmentConfirm / UnConfirmList spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let signInUser;
    let tongPlace;
    let contractor;
    let document;
    let riskAssessmentConfirmAndUnConfirmListList;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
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
        providerMockContext.switchToHttp().getRequest() as any,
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

      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        providerMockContext.switchToHttp().getRequest() as any,
      );

      const approvalLineParams = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const approvalLineBody = new CreateApprovalLineWithApprovalItemsDto({
        category: APPROVAL_LINE_CATEGORY.TBM,
        name: '세팅1',
        pinState: false,
        contractorUUID: generateUUID(),
        approvalItems: Array.from({ length: 2 }, (k, v) => {
          return {
            sequenceNo: v,
            approvalItemPosition: `안전팀장${v}`,
            workersRepresentationStatus: false,
            userUUID: signInUser.user.uuid,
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
      documentBody.startDate = new Date();
      documentBody.endDate = new Date();
      const createDocument =
        await documentsContractorsController.createContractorFirstAssessmentDocument(
          documentParams,
          documentBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      document = plainToInstance(
        RiskAssessmentDocument,
        createDocument.firstAssessmentDocument,
      );

      riskAssessmentConfirmAndUnConfirmListList = await Promise.all(
        Array.from({ length: 5 }, (k, v) => {
          const params = new CreateRiskAssessmentConfirmListDto({
            checkWorkingDate: new Date(`2024-04-${v + 1}`),
            document: document._id,
          });
          return service.createRiskAssessmentConfirmAndUnConfirmList(
            params,
            tongPlace,
          );
        }),
      );
    });
    it(`should return success findRiskAssessmentConfirmedList`, async () => {
      const params = new FindRiskAssessmentConfirmListDto({
        checkWorkingDate: new Date(`2024-04-01`),
        document: document._id,
      });
      let result = await service.findRiskAssessmentConfirmedList(
        params,
        tongPlace,
      );
      expect(result.confirmedUserList).toBeDefined();
      expect((result as any).unConfirmedUserList).not.toBeDefined();

      params.checkWorkingDate = new Date(`2025-04-01`);
      result = await service.findRiskAssessmentConfirmedList(params, tongPlace);
      expect(result).toBeNull();
    });
    it(`should return success findRiskAssessmentUnConfirmedList`, async () => {
      const params = new FindRiskAssessmentConfirmListDto({
        checkWorkingDate: new Date(`2024-04-01`),
        document: document._id,
      });
      let result = await service.findRiskAssessmentUnConfirmedList(
        params,
        tongPlace,
      );
      expect(result.unConfirmedUserList).toBeDefined();
      expect((result as any).confirmedUserList).not.toBeDefined();

      params.checkWorkingDate = new Date(`2025-04-01`);
      result = await service.findRiskAssessmentUnConfirmedList(
        params,
        tongPlace,
      );
      expect(result).toBeNull();
    });
  });
  describe(`${CheckDocumentsService.name} addCheckUserInUnConfirmedList spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let signInUser;
    let tongPlace;
    let contractor;
    let jobTitle;
    let contractorPermission;
    let providerTongPlacePermissionProfile;
    let document;
    let riskAssessmentConfirmAndUnConfirmListList;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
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
        providerMockContext.switchToHttp().getRequest() as any,
      );

      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const contractorPermissionParams = new CreateContractorPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: signInUser.user.uuid,
        contractorUUID: contractor.uuid,
      });
      contractorPermission =
        await permissionsService.contractorPermissionAndPermissionProfile(
          contractorPermissionParams,
          new CreateContractorPermissionProfileDto(contractorPermissionParams),
        );
      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
        });

      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        providerMockContext.switchToHttp().getRequest() as any,
      );

      const approvalLineParams = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const approvalLineBody = new CreateApprovalLineWithApprovalItemsDto({
        category: APPROVAL_LINE_CATEGORY.TBM,
        name: '세팅1',
        pinState: false,
        contractorUUID: generateUUID(),
        approvalItems: Array.from({ length: 2 }, (k, v) => {
          return {
            sequenceNo: v,
            approvalItemPosition: `안전팀장${v}`,
            workersRepresentationStatus: false,
            userUUID: signInUser.user.uuid,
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
      documentBody.startDate = new Date();
      documentBody.endDate = new Date();
      const createDocument =
        await documentsContractorsController.createContractorFirstAssessmentDocument(
          documentParams,
          documentBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      document = plainToInstance(
        RiskAssessmentDocument,
        createDocument.firstAssessmentDocument,
      );

      riskAssessmentConfirmAndUnConfirmListList = await Promise.all(
        Array.from({ length: 5 }, (k, v) => {
          const params = new CreateRiskAssessmentConfirmListDto({
            checkWorkingDate: new Date(`2024-04-${v + 1}`),
            document: document._id,
          });
          return service.createRiskAssessmentConfirmAndUnConfirmList(
            params,
            tongPlace,
          );
        }),
      );
    });
    it(`should return success add check user in unConfirmed list`, async () => {
      const params = new FindRiskAssessmentConfirmListDto({
        checkWorkingDate: new Date(`2024-04-01`),
        document: document._id,
      });
      const userParams = new CreateRiskAssessmentCheckUserDto({
        uuid: signInUser.user.uuid,
        permissionProfileUUID:
          contractorPermission.contractorPermissionProfile.uuid,
        profileType:
          PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile as PermissionProfileAndAttendanceInfoType,
        name: signInUser.user.profile.name,
        affiliatedCompany: contractor.name,
        jobTitle: generateJobTitleStringWithJobTitle(jobTitle),
        signature: 'https://example.com/images/1',
      });

      const result = await service.addCheckUserInUnConfirmedList(
        params,
        userParams,
        tongPlace,
      );
      expect(result.document).toEqual(document._id);
      expect(result.checkWorkingDate).toEqual(
        moment
          .tz(params.checkWorkingDate, 'Asia/Seoul')
          .startOf('day')
          .toDate(),
      );
      expect(result.unConfirmedUserList).not.toHaveLength(0);
      expect(result.count).toEqual(1);
    });
    it(`should return success add check user in unConfirmed list (2 user)`, async () => {
      const params = new FindRiskAssessmentConfirmListDto({
        checkWorkingDate: new Date(`2024-04-01`),
        document: document._id,
      });
      const userParams = new CreateRiskAssessmentCheckUserDto({
        uuid: signInUser.user.uuid,
        permissionProfileUUID:
          contractorPermission.contractorPermissionProfile.uuid,
        profileType:
          PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile as PermissionProfileAndAttendanceInfoType,
        name: signInUser.user.profile.name,
        affiliatedCompany: contractor.name,
        jobTitle: generateJobTitleStringWithJobTitle(jobTitle),
        signature: 'https://example.com/images/1',
      });
      const providerParams = new CreateRiskAssessmentCheckUserDto({
        uuid: provider.user.uuid,
        permissionProfileUUID: providerTongPlacePermissionProfile.uuid,
        profileType:
          PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile as PermissionProfileAndAttendanceInfoType,
        name: provider.user.profile.name,
        affiliatedCompany: tongPlace.name,
        jobTitle: generateJobTitleStringWithJobTitle(jobTitle),
        signature: 'https://example.com/images/1',
      });
      await service.addCheckUserInUnConfirmedList(
        params,
        userParams,
        tongPlace,
      );
      const result = await service.addCheckUserInUnConfirmedList(
        params,
        providerParams,
        tongPlace,
      );
      expect(result.document).toEqual(document._id);
      expect(result.checkWorkingDate).toEqual(
        moment
          .tz(params.checkWorkingDate, 'Asia/Seoul')
          .startOf('day')
          .toDate(),
      );
      expect(result.unConfirmedUserList).toHaveLength(2);
      expect(result.count).toEqual(2);
    });
    it(`should return success add check user in unConfirmed list (2 user)`, async () => {
      const params = new FindRiskAssessmentConfirmListDto({
        checkWorkingDate: new Date(`2024-04-01`),
        document: document._id,
      });
      const userParams = new CreateRiskAssessmentCheckUserDto({
        uuid: signInUser.user.uuid,
        permissionProfileUUID:
          contractorPermission.contractorPermissionProfile.uuid,
        profileType:
          PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile as PermissionProfileAndAttendanceInfoType,
        name: signInUser.user.profile.name,
        affiliatedCompany: contractor.name,
        jobTitle: generateJobTitleStringWithJobTitle(jobTitle),
        signature: 'https://example.com/images/1',
      });
      const providerParams = new CreateRiskAssessmentCheckUserDto({
        uuid: provider.user.uuid,
        permissionProfileUUID: providerTongPlacePermissionProfile.uuid,
        profileType:
          PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile as PermissionProfileAndAttendanceInfoType,
        name: provider.user.profile.name,
        affiliatedCompany: tongPlace.name,
        jobTitle: generateJobTitleStringWithJobTitle(jobTitle),
        signature: 'https://example.com/images/1',
      });
      await service.addCheckUserInUnConfirmedList(
        params,
        userParams,
        tongPlace,
      );
      const result = await service.addCheckUserInUnConfirmedList(
        params,
        providerParams,
        tongPlace,
      );
      expect(result.document).toEqual(document._id);
      expect(result.checkWorkingDate).toEqual(
        moment
          .tz(params.checkWorkingDate, 'Asia/Seoul')
          .startOf('day')
          .toDate(),
      );
      expect(result.unConfirmedUserList).toHaveLength(2);
      expect(result.count).toEqual(2);
      const notModifiedResult = await service.addCheckUserInUnConfirmedList(
        params,
        providerParams,
        tongPlace,
      );
      expect(notModifiedResult.document).toEqual(document._id);
      expect(result.checkWorkingDate).toEqual(
        moment
          .tz(params.checkWorkingDate, 'Asia/Seoul')
          .startOf('day')
          .toDate(),
      );
      expect(notModifiedResult.unConfirmedUserList).toHaveLength(2);
      expect(notModifiedResult.count).toEqual(2);
    });
  });
  describe(`${CheckDocumentsService.name} changeConfirmState spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let signInUser;
    let tongPlace;
    let contractor;
    let jobTitle;
    let contractorPermission;
    let providerTongPlacePermissionProfile;
    let document;
    let riskAssessmentConfirmAndUnConfirmListList;
    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01099998888`,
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
        providerMockContext.switchToHttp().getRequest() as any,
      );

      const findTongPlaceParams = new FindTongPlaceDto();
      findTongPlaceParams.tongPlaceUUID = tongPlace.uuid;
      contractor = await contractorsService.getContractorWithTongPlaceUUID(
        findTongPlaceParams,
      );

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const contractorPermissionParams = new CreateContractorPermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.COMMON_MEMBER,
        userUUID: signInUser.user.uuid,
        contractorUUID: contractor.uuid,
      });
      contractorPermission =
        await permissionsService.contractorPermissionAndPermissionProfile(
          contractorPermissionParams,
          new CreateContractorPermissionProfileDto(contractorPermissionParams),
        );
      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
        });

      const updateAllowStateParams = new ChangeAllowStateBodyDto();
      updateAllowStateParams.allowState = PERMISSION_STATE.ALLOWED;
      updateAllowStateParams.contractorUUID = contractor.uuid;
      updateAllowStateParams.tongPlaceUUID = tongPlace.uuid;

      await tongPlacesController.changeTongPlaceAllowState(
        updateAllowStateParams,
        providerMockContext.switchToHttp().getRequest() as any,
      );

      const approvalLineParams = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const approvalLineBody = new CreateApprovalLineWithApprovalItemsDto({
        category: APPROVAL_LINE_CATEGORY.TBM,
        name: '세팅1',
        pinState: false,
        contractorUUID: generateUUID(),
        approvalItems: Array.from({ length: 2 }, (k, v) => {
          return {
            sequenceNo: v,
            approvalItemPosition: `안전팀장${v}`,
            workersRepresentationStatus: false,
            userUUID: signInUser.user.uuid,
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
      documentBody.startDate = new Date();
      documentBody.endDate = new Date();
      const createDocument =
        await documentsContractorsController.createContractorFirstAssessmentDocument(
          documentParams,
          documentBody,
          mockContext.switchToHttp().getRequest() as any,
        );
      document = plainToInstance(
        RiskAssessmentDocument,
        createDocument.firstAssessmentDocument,
      );

      riskAssessmentConfirmAndUnConfirmListList = await Promise.all(
        Array.from({ length: 5 }, (k, v) => {
          const params = new CreateRiskAssessmentConfirmListDto({
            checkWorkingDate: new Date(`2024-04-${v + 1}`),
            document: document._id,
          });
          return service.createRiskAssessmentConfirmAndUnConfirmList(
            params,
            tongPlace,
          );
        }),
      );
    });
    it(`should return success change confirm state`, async () => {
      const params = new FindRiskAssessmentConfirmListDto({
        checkWorkingDate: new Date(`2024-04-01`),
        document: document._id,
      });
      const userParams = new CreateRiskAssessmentCheckUserDto({
        uuid: signInUser.user.uuid,
        permissionProfileUUID:
          contractorPermission.contractorPermissionProfile.uuid,
        profileType:
          PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile as PermissionProfileAndAttendanceInfoType,
        name: signInUser.user.profile.name,
        affiliatedCompany: contractor.name,
        jobTitle: generateJobTitleStringWithJobTitle(jobTitle),
        signature: 'https://image.com/image/1',
      });
      const providerParams = new CreateRiskAssessmentCheckUserDto({
        uuid: provider.user.uuid,
        permissionProfileUUID: providerTongPlacePermissionProfile.uuid,
        profileType:
          PermissionProfileAndAttendanceInfoTypeEnum.TongPlacePermissionProfile as PermissionProfileAndAttendanceInfoType,
        name: provider.user.profile.name,
        affiliatedCompany: tongPlace.name,
        jobTitle: generateJobTitleStringWithJobTitle(jobTitle),
        signature: 'https://example.com/images/1',
      });
      await service.addCheckUserInUnConfirmedList(
        params,
        userParams,
        tongPlace,
      );
      await service.addCheckUserInUnConfirmedList(
        params,
        providerParams,
        tongPlace,
      );

      const changeParams = new ChangeConfirmStateDto({
        checkWorkingDate: moment
          .tz(new Date(`2024-04-01`), 'Asia/Seoul')
          .startOf('day')
          .toDate(),
        document: document._id,
        userUUID: provider.user.uuid,
      });
      const result = await service.changeConfirmState(changeParams);
      expect(result.riskAssessmentConfirmedList.confirmedUserList).toHaveLength(
        1,
      );
      expect(result.riskAssessmentConfirmedList.count).toEqual(1);
      expect(
        result.riskAssessmentUnConfirmedList.unConfirmedUserList,
      ).toHaveLength(1);
      expect(result.riskAssessmentUnConfirmedList.count).toEqual(1);
    });
  });
});
