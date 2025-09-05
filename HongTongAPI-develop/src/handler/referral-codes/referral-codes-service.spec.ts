import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../users/users.controller';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { DatabaseModule } from '../../database/database.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join, resolve } from 'path';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ConflictException, ExecutionContext, Logger } from '@nestjs/common';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { ProfilesService } from '../profiles/profiles.service';
import { DataSource, Equal, In, IsNull, Not, Repository } from 'typeorm';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  CONTRACTOR_RISK_MAJOR_CATEGORY_REPOSITORY,
  CONTRACTOR_RISK_RISK_FACTOR_CATEGORY_REPOSITORY,
  CONTRACTOR_RISK_SUB_CATEGORY_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  DEFAULT_JOB_TITLE_TEMPLATES,
  DEFAULT_RISK_META_CATEGORY_TEMPLATES,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PAYMENT_METHOD_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  REFERRAL_CODES_REGISTER_CONTRACTOR_REPOSITORY,
  REFERRAL_CODES_REGISTER_TONG_PLACE_REPOSITORY,
  REFERRAL_CODES_REPOSITORY,
  RISK_META_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  RISK_META_MAJOR_CATEGORY_REPOSITORY,
  RISK_META_RISK_FACTOR_CATEGORY_REPOSITORY,
  RISK_META_SUB_CATEGORY_REPOSITORY,
  SUBSCRIBE_PLAN_REPOSITORY,
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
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
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import mongoose, { Model } from 'mongoose';
import { ReferralCodesService } from './referral-codes.service';
import { ReferralCodeEntity } from './entities/referral-code.entity';
import {
  createTestUser,
  createTestUserResult,
  createTestUserSignInResult,
  isErrorNull,
} from '../../utils/TestUtil';
import { genNumberStringFourPad } from '../../utils/StringUtil';
import { IssueCodeDto } from './dto/issue-code.dto';
import { REFERRAL_CODE_EXPIRED_OFFSET_ENUM } from './enum/referral-code-expired';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import * as moment from 'moment-timezone';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import { ReferralCodesRegisterContractorService } from './referral-codes-register-contractor.service';
import { ReferralCodesRegisterTongPlaceService } from './referral-codes-register-tong-place.service';
import { referralCodesProviders } from '../../group-providers/referral-codes.providers';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { riskCategoriesProviders } from '../../group-providers/risk-categories.providers';
import { documentsProviders } from '../../group-providers/documents.providers';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { ReferralCodesModule } from './referral-codes.module';
import {
  RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
  RiskCategoriesDefaultTemplatesProviderFactoryResultType,
} from '../risk-categories/risk-categories-default-templates.provider';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { Team } from '../teams/entities/team.entity';
import { JobTitleDefaultTemplatesProviderReturnType } from '../job-titles/job-title-default-templates.provider';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from '../risk-categories/entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from '../risk-categories/entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from '../risk-categories/entities/risk-meta-counter-measure-category.entity';
import { ContractorRiskMajorCategory } from '../risk-categories/entities/contractor-risk-major-category.entity';
import { ContractorRiskSubCategory } from '../risk-categories/entities/contractor-risk-sub-category.entity';
import { ContractorRiskRiskFactorCategory } from '../risk-categories/entities/contractor-risk-risk-factor-category.entity';
import { ContractorRiskCounterMeasureCategory } from '../risk-categories/entities/contractor-risk-counter-measure-category.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { ReferralCodeRegisterContractor } from './entities/referral-code-register-contractor.entity';
import { ReferralCodeRegisterTongPlace } from './entities/referral-code-register-tong-place.entity';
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
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from '../documents/schemas/risk-assessment-document.schema';
import {
  RiskCategoryItemDocument,
  RiskCategoryItemSchema,
} from '../risk-categories/schemas/risk-category-item.schema';
import { TongPlacesService } from '../tong-places/tong-places.service';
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
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { Queue } from 'bullmq';
import { app } from 'firebase-admin';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { PaymentsService } from '../payments/payments.service';
import { SubscribePlansService } from '../subscribe-plans/subscribe-plans.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { AttendancesService } from '../attendances/attendances.service';
import { ContractorsService } from '../contractors/contractors.service';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import * as ExcelJS from 'exceljs';
import { PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME } from '../../constants/PreparedTemplateFileConstants';
import { map } from 'lodash';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import App = app.App;

describe('ReferralCodesService, ReferralCodesRegisterContractorService, ReferralCodesRegisterTongPlaceService  spec', () => {
  let module: TestingModule;
  let dataSource: DataSource;
  let fcmApp: App;
  let logger: RemoLogger;
  let redis: Redis;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let initializationProcessor: InitializationProcessor;
  let userRemoveProcessor: UserRemoveProcessor;
  let fcmProcessor: FCMProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
  let fcmQueue: Queue;

  let paymentMethodService: PaymentMethodService;
  let paymentsService: PaymentsService;
  let subscribePlansService: SubscribePlansService;
  let tongPlacePermissionsService: TongPlacePermissionsService;
  let attendancesService: AttendancesService;
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let tongPlacesService: TongPlacesService;
  let usersService: UsersService;
  let profilesService: ProfilesService;
  let referralCodesService: ReferralCodesService;
  let referralCodesRegisterContractorService: ReferralCodesRegisterContractorService;
  let referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService;
  let tongPlacesController: TongPlacesController;
  let usersController: UsersController;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let riskCategoryDefaultTemplates: RiskCategoriesDefaultTemplatesProviderFactoryResultType;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let teamsRepository: Repository<Team>;
  let defaultJobTitleTemplates: JobTitleDefaultTemplatesProviderReturnType;
  let paymentMethodRepository: Repository<PaymentMethod>;
  let subscribePlanRepository: Repository<SubscribePlan>;
  let riskMetaMajorCategoryRepository: Repository<RiskMetaMajorCategory>;
  let riskMetaSubCategoryRepository: Repository<RiskMetaSubCategory>;
  let riskMetaRiskFactorCategoryRepository: Repository<RiskMetaRiskFactorCategory>;
  let riskMetaCounterMeasureCategoryRepository: Repository<RiskMetaCounterMeasureCategory>;
  let contractorRiskMajorCategoryRepository: Repository<ContractorRiskMajorCategory>;
  let contractorRiskSubCategoryRepository: Repository<ContractorRiskSubCategory>;
  let contractorRiskRiskFactorCategoryRepository: Repository<ContractorRiskRiskFactorCategory>;
  let contractorRiskCounterMeasureCategoryRepository: Repository<ContractorRiskCounterMeasureCategory>;

  let teamPermissionsRepository: Repository<TeamPermission>;
  let teamPermissionProfilesRepository: Repository<TeamPermissionProfile>;
  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let referralCodeEntityRepository: Repository<ReferralCodeEntity>;
  let referralCodeRegisterContractorRepository: Repository<ReferralCodeRegisterContractor>;
  let referralCodeRegisterTongPlaceRepository: Repository<ReferralCodeRegisterTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  let riskAssessmentModel: Model<RiskAssessmentDocumentDocument>;
  let riskCategoryItemModel: Model<RiskCategoryItemDocument>;
  beforeAll(async () => {
    module = await Test.createTestingModule({
      controllers: [TongPlacesController, UsersController],
      providers: [
        ...usersProviders,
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
        ...referralCodesProviders,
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
        RemoLoggerModule.register(new Logger(ReferralCodesModule.name)),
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
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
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
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    usersController = module.get<UsersController>(UsersController);
    paymentMethodService =
      module.get<PaymentMethodService>(PaymentMethodService);
    paymentsService = module.get<PaymentsService>(PaymentsService);
    subscribePlansService = module.get<SubscribePlansService>(
      SubscribePlansService,
    );
    tongPlacePermissionsService = module.get(TongPlacePermissionsService);
    attendancesService = module.get<AttendancesService>(AttendancesService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    profilesService = module.get<ProfilesService>(ProfilesService);
    referralCodesService =
      module.get<ReferralCodesService>(ReferralCodesService);
    referralCodesRegisterContractorService =
      module.get<ReferralCodesRegisterContractorService>(
        ReferralCodesRegisterContractorService,
      );
    referralCodesRegisterTongPlaceService =
      module.get<ReferralCodesRegisterTongPlaceService>(
        ReferralCodesRegisterTongPlaceService,
      );
    usersService = module.get<UsersService>(UsersService);
    defaultJobTitleTemplates =
      module.get<JobTitleDefaultTemplatesProviderReturnType>(
        DEFAULT_JOB_TITLE_TEMPLATES,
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
    riskCategoryDefaultTemplates =
      module.get<RiskCategoriesDefaultTemplatesProviderFactoryResultType>(
        DEFAULT_RISK_META_CATEGORY_TEMPLATES,
      );
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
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
    contractorRiskMajorCategoryRepository = module.get<
      Repository<ContractorRiskMajorCategory>
    >(CONTRACTOR_RISK_MAJOR_CATEGORY_REPOSITORY);
    contractorRiskSubCategoryRepository = module.get<
      Repository<ContractorRiskSubCategory>
    >(CONTRACTOR_RISK_SUB_CATEGORY_REPOSITORY);
    contractorRiskRiskFactorCategoryRepository = module.get<
      Repository<ContractorRiskRiskFactorCategory>
    >(CONTRACTOR_RISK_RISK_FACTOR_CATEGORY_REPOSITORY);
    contractorRiskCounterMeasureCategoryRepository = module.get<
      Repository<ContractorRiskCounterMeasureCategory>
    >(CONTRACTOR_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY);

    teamPermissionProfilesRepository = module.get<
      Repository<TeamPermissionProfile>
    >(TEAM_PERMISSION_PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
    );
    teamPermissionsRepository = module.get<Repository<TeamPermission>>(
      TEAM_PERMISSIONS_REPOSITORY,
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
    referralCodeEntityRepository = module.get<Repository<ReferralCodeEntity>>(
      REFERRAL_CODES_REPOSITORY,
    );
    referralCodeRegisterContractorRepository = module.get<
      Repository<ReferralCodeRegisterContractor>
    >(REFERRAL_CODES_REGISTER_CONTRACTOR_REPOSITORY);
    referralCodeRegisterTongPlaceRepository = module.get<
      Repository<ReferralCodeRegisterTongPlace>
    >(REFERRAL_CODES_REGISTER_TONG_PLACE_REPOSITORY);

    contractorModel = module.get<Model<ContractorDocument>>(
      ContractorSchema.getModelInjectName(),
    );
    partnerCompanyModel = module.get<Model<PartnerCompanyDocument>>(
      PartnerCompanySchema.getModelInjectName(),
    );
    tongPlaceModel = module.get<Model<TongPlaceDocument>>(
      TongPlaceSchema.getModelInjectName(),
    );
    riskAssessmentModel = module.get<Model<RiskAssessmentDocumentDocument>>(
      RiskAssessmentDocument.getModelInjectName(),
    );
    riskCategoryItemModel = module.get<Model<RiskCategoryItemDocument>>(
      RiskCategoryItemSchema.getModelInjectName(),
    );
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await Promise.all([
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      riskCategoryItemModel.deleteMany({ _id: { $ne: null } }),
    ]);
    await contractorRiskMajorCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorRiskSubCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorRiskRiskFactorCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorRiskCounterMeasureCategoryRepository.delete({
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
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permission profile
    await teamPermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await teamPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
  });
  afterAll(async () => {
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe('ReferralCodesService.issueCode spec', () => {
    let admins: createTestUserSignInResult[];
    const dataSize = 2;
    beforeEach(async () => {
      admins = await Promise.all(
        Array.from({ length: dataSize }, (v, k) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `0108888${genNumberStringFourPad(v, k)}`,
          );
        }),
      );
      const adminUUIDList = admins.map((admin) => admin.user.uuid);
      await usersRepository.update(
        { uuid: In(adminUUIDList) },
        { isAdmin: true },
      );
    });
    it('생성된 추천 코드 반환', async () => {
      const params = new IssueCodeDto({
        code: '언능가자0',
        issuerUUID: admins[0].user.uuid,
        expiredAt: referralCodesService.generateExpiredAt(
          1,
          REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day,
        ),
      });
      const referralCode = await referralCodesService.issueCode(params);
      expect(referralCode).toBeDefined();
      expect(referralCode).not.toBeNull();
      Object.entries(params).forEach(([key, value]) => {
        expect(referralCode[key]).toEqual(value);
      });
    });
    it('중복 코드 에러. ConflictException', async () => {
      let isError = null;
      const params = new IssueCodeDto({
        code: '언능가자0',
        issuerUUID: admins[0].user.uuid,
        expiredAt: referralCodesService.generateExpiredAt(
          1,
          REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day,
        ),
      });
      try {
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await referralCodesService.issueCode(params, queryRunner);
            await referralCodesService.issueCode(params, queryRunner);
          },
          (e) => {
            return e;
          },
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ConflictException);
      isError = null;
      try {
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await referralCodesService.issueCode(params, queryRunner);
          },
          (e) => {
            return e;
          },
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeNull();
    });
    it('중복 코드 에러. ConflictException', async () => {
      let isError = null;
      const params = new IssueCodeDto({
        code: '언능가자0',
        issuerUUID: admins[0].user.uuid,
        expiredAt: referralCodesService.generateExpiredAt(
          1,
          REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day,
        ),
      });
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          await referralCodesService.issueCode(params, queryRunner);
        },
        (e) => {
          return e;
        },
      );
      try {
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await referralCodesService.issueCode(params, queryRunner);
          },
          (e) => {
            return e;
          },
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(ConflictException);
    });
  });
  describe('ReferralCodesService.findUsableCodeByCodeValue spec', () => {
    let admins: createTestUserSignInResult[];
    const dataSize = 2;
    let referralCode: ReferralCodeEntity;
    beforeEach(async () => {
      admins = await Promise.all(
        Array.from({ length: dataSize }, (v, k) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `0108888${genNumberStringFourPad(v, k)}`,
          );
        }),
      );
      const adminUUIDList = admins.map((admin) => admin.user.uuid);
      await usersRepository.update(
        { uuid: In(adminUUIDList) },
        { isAdmin: true },
      );

      const params = new IssueCodeDto({
        code: '언능가자0',
        issuerUUID: admins[0].user.uuid,
        expiredAt: referralCodesService.generateExpiredAt(
          1,
          REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day,
        ),
      });
      referralCode = await referralCodesService.issueCode(params);
    });
    it('유효한 추천 코드 반환', async () => {
      const validReferralCode =
        await referralCodesService.findUsableCodeByCodeValue(referralCode.code);
      expect(validReferralCode).not.toBeNull();
      expect(validReferralCode.uuid).toEqual(referralCode.uuid);
    });
    it('유효한 추천 코드 없을 떄 null 반환', async () => {
      await referralCodeEntityRepository.update(
        { uuid: referralCode.uuid },
        {
          expiredAt: moment
            .tz(referralCode.expiredAt, 'utc')
            .subtract(2, 'day')
            .toDate(),
        },
      );
      let validReferralCode =
        await referralCodesService.findUsableCodeByCodeValue(referralCode.code);
      expect(validReferralCode).toBeNull();
      await referralCodeEntityRepository.update(
        { uuid: referralCode.uuid },
        {
          expiredAt: moment
            .tz(referralCode.expiredAt, 'utc')
            .add(2, 'day')
            .toDate(),
          isDiscarded: true,
        },
      );
      validReferralCode = await referralCodesService.findUsableCodeByCodeValue(
        referralCode.code,
      );
      expect(validReferralCode).toBeNull();
    });
  });
  describe('ReferralCodesService utils method (isUniqueCode, isExpiredCode, generateExpiredAt) spec', () => {
    let admins: createTestUserSignInResult[];
    const dataSize = 2;
    beforeEach(async () => {
      admins = await Promise.all(
        Array.from({ length: dataSize }, (v, k) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `0108888${genNumberStringFourPad(v, k)}`,
          );
        }),
      );
      const adminUUIDList = admins.map((admin) => admin.user.uuid);
      await usersRepository.update(
        { uuid: In(adminUUIDList) },
        { isAdmin: true },
      );
    });
    it('코드 중복 여부 반환', async () => {
      const params = new IssueCodeDto({
        code: '언능가자0',
        issuerUUID: admins[0].user.uuid,
        expiredAt: referralCodesService.generateExpiredAt(
          1,
          REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day,
        ),
      });
      let isUnique = await referralCodesService.isUniqueCode(params.code);
      expect(isUnique).toBeTruthy();
      await referralCodesService.issueCode(params);
      isUnique = await referralCodesService.isUniqueCode(params.code);
      expect(isUnique).toBeFalsy();
    });
    it('코드 만료 여부 반환', async () => {
      const params = new IssueCodeDto({
        code: '언능가자0',
        issuerUUID: admins[0].user.uuid,
        expiredAt: referralCodesService.generateExpiredAt(
          1,
          REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day,
        ),
      });
      const code = await referralCodesService.issueCode(params);
      let isExpired = await referralCodesService.isExpiredCode(params.code);
      expect(isExpired).toBeFalsy();
      await referralCodeEntityRepository.update(
        { uuid: code.uuid },
        { expiredAt: moment.tz(new Date(), 'utc').subtract(1, 'day').toDate() },
      );
      isExpired = await referralCodesService.isExpiredCode(params.code);
      expect(isExpired).toBeTruthy();
    });
    it('offset 과 value 맞게 생성된 시간 반환', () => {
      const validParams = [
        { value: 1, offset: REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day },
        { value: 1, offset: REFERRAL_CODE_EXPIRED_OFFSET_ENUM.week },
        { value: 1, offset: REFERRAL_CODE_EXPIRED_OFFSET_ENUM.month },
        { value: 1, offset: REFERRAL_CODE_EXPIRED_OFFSET_ENUM.year },
      ];

      const nowMoment = moment.tz(new Date(), 'utc');
      const expiredAtList = validParams.map(({ value, offset }) =>
        referralCodesService.generateExpiredAt(value, offset),
      );
      expect(expiredAtList).toBeInstanceOf(Array);
      expect(expiredAtList.length).toEqual(validParams.length);
      expiredAtList.forEach((expiredAt, index) => {
        const diff = moment
          .tz(expiredAt, 'utc')
          .diff(nowMoment, validParams[index].offset, false);
        expect(diff).toEqual(validParams[index].value);
      });
    });
  });
  describe('ReferralCodesRegisterXXXService.registerCode spec ', () => {
    let signInUser: createTestUserResult;
    let signInUser2: createTestUserResult;
    let admin: createTestUserResult;
    let firstTongPlace: Partial<TongPlace>;
    let referralCode: ReferralCodeEntity;
    let jobTitle: JobTitle;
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
        '01088889999',
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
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
          const riskMetaCounterMeasureCategories =
            await queryRunner.manager.save(
              RiskMetaCounterMeasureCategory,
              counterMeasureCreateList,
            );
        },
        getSerializedErrorHandler(logger),
      );
      const defaultMetaMajorCategories =
        await riskMetaMajorCategoryRepository.find(
          RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
        );

      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);
      jest
        .spyOn(riskCategoryDefaultTemplates, 'get')
        .mockImplementation(() => defaultMetaMajorCategories);

      jest
        .spyOn(defaultJobTitleTemplates, 'get')
        .mockImplementation(() => [jobTitle]);

      admin = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        `01088881234`,
      );
      await usersRepository.update(
        { uuid: Equal(admin.user.uuid) },
        { isAdmin: true, adminRole: USER_TYPE.ADMIN },
      );
      referralCode = await referralCodesService.issueCode(
        new IssueCodeDto({
          code: 'testReferralCode1',
          expiredAt: referralCodesService.generateExpiredAt(
            1,
            REFERRAL_CODE_EXPIRED_OFFSET_ENUM.day,
          ),
          issuerUUID: admin.user.uuid,
          ownerUUID: admin.user.uuid,
        }),
      );
      // 최초 시공사 먼저 생성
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
      body.referralCode = referralCode.code;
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
      firstTongPlace = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    it('등록된 코드와 리소스 정보 반환.', async () => {
      const existReferralCode = await referralCodesService.findCodeByCodeValue(
        referralCode.code,
      );
      expect(existReferralCode).toBeDefined();
      expect(existReferralCode).not.toBeNull();
      expect(existReferralCode.uuid).toEqual(referralCode.uuid);
      expect(existReferralCode.code).toEqual(referralCode.code);
    });
  });
});
