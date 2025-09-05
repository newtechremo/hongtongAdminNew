import { plainToInstance } from 'class-transformer';
import { Test, TestingModule } from '@nestjs/testing';
import { TongPlacesController } from './tong-places.controller';
import { TongPlacesService } from './tong-places.service';
import {
  BadRequestException,
  ExecutionContext,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlacesModule } from './tong-places.module';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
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
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlace } from './entities/tong-place.entity';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from './dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from './enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from './enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from './enum/tong-place-type.enum';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { verifyJWT } from '../../utils/JWTUtil';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { GetTongPlaceQueryDto } from './dto/getTongPlaceByKeywordQuery.dto';
import {
  FindResourcePermissionsQueryDto,
  FindTongPlaceDto,
  SearchResourcePermissionsWithKeywordQueryDto,
} from './dto/find-tong-place.dto';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { Contractor } from '../contractors/entities/contractor.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { ContractorsService } from '../contractors/contractors.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { TIME_ZONE } from './enum/tong-place-time-zone';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import {
  createTestUser,
  createTestUserResult,
  isErrorNull,
} from '../../utils/TestUtil';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { PaymentsModule } from '../payments/payments.module';
import {
  RequestBillingAuthResponseEnum,
  RequestBillingKeyParamsDto,
  RequestBillingKeyQueryDto,
} from '../payments/dto/request-billing-key.dto';
import { PaymentsService } from '../payments/payments.service';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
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

import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { SubscribePlansService } from '../subscribe-plans/subscribe-plans.service';
import { CreateSubscribePlanDto } from '../subscribe-plans/dto/create-subscribe-plan.dto';
import { SubscriptionDuration } from '../subscribe-plans/enums/subscribe-plan.enum';
import { GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse } from '../../toss-client/responses/get-toss-billing-key-with-customer-or-auth-key-success.response';
import { TossCardInBillingDto } from '../payments/dto/toss-card.dto';
import { TossCardCodeEnum } from '../payments/enum/toss-card-code.enum';
import {
  TossPaymentCardOwnerTypeEnum,
  TossPaymentCardTypeEnum,
} from '../payments/enum/toss-card-type.enum';
import { ModifyTongPlaceBodyDto } from './dto/modify-tong-place.dto';
import { addDays } from 'date-fns';

import { createTongPlaceParamCheck } from './utils/create-tong-place-param-check';
import {
  BusinessRegisterNumberDuplicateCheckDto,
  TongPlaceNumberDuplicateCheckDto,
} from './dto/duplicate-check.dto';
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import { OrderSubscribePlanParamsDto } from './dto/order-subscribe-plan.dto';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { AttendancesService } from '../attendances/attendances.service';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import {
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { Team } from '../teams/entities/team.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { AddContractorToTongPlaceDto } from './dto/add-contractor-to-tong-place.dto';
import { teamsProviders } from '../../group-providers/teams.providers';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import * as Path from 'path';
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
import { TongPlaceDocument, TongPlaceSchema } from './schemas/tongPlace.schema';
import { GetContractorQueryDto } from '../contractors/dto/getContractorByKeywordQuery.dto';
import { riskCategoriesProviders } from '../../group-providers/risk-categories.providers';
import { documentsProviders } from '../../group-providers/documents.providers';
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from '../documents/schemas/risk-assessment-document.schema';
import {
  RiskCategoryItemDocument,
  RiskCategoryItemSchema,
} from '../risk-categories/schemas/risk-category-item.schema';
import {
  RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
  RiskCategoriesDefaultTemplatesProviderFactoryResultType,
} from '../risk-categories/risk-categories-default-templates.provider';
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from '../risk-categories/entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from '../risk-categories/entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from '../risk-categories/entities/risk-meta-counter-measure-category.entity';
import { ContractorRiskMajorCategory } from '../risk-categories/entities/contractor-risk-major-category.entity';
import { ContractorRiskSubCategory } from '../risk-categories/entities/contractor-risk-sub-category.entity';
import { ContractorRiskRiskFactorCategory } from '../risk-categories/entities/contractor-risk-risk-factor-category.entity';
import { ContractorRiskCounterMeasureCategory } from '../risk-categories/entities/contractor-risk-counter-measure-category.entity';
import * as ExcelJS from 'exceljs';
import { PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME } from '../../constants/PreparedTemplateFileConstants';
import { map } from 'lodash';
import { JobTitleDefaultTemplatesProviderReturnType } from '../job-titles/job-title-default-templates.provider';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import { referralCodesProviders } from '../../group-providers/referral-codes.providers';
import { ReferralCodesService } from '../referral-codes/referral-codes.service';
import { ReferralCodesRegisterContractorService } from '../referral-codes/referral-codes-register-contractor.service';
import { ReferralCodesRegisterTongPlaceService } from '../referral-codes/referral-codes-register-tong-place.service';
import { ReferralCodeEntity } from '../referral-codes/entities/referral-code.entity';
import { ReferralCodeRegisterContractor } from '../referral-codes/entities/referral-code-register-contractor.entity';
import { ReferralCodeRegisterTongPlace } from '../referral-codes/entities/referral-code-register-tong-place.entity';
import { IssueCodeDto } from '../referral-codes/dto/issue-code.dto';
import { REFERRAL_CODE_EXPIRED_OFFSET_ENUM } from '../referral-codes/enum/referral-code-expired';
import { DiscardCodeDto } from '../referral-codes/dto/discard-code.dto';
import App = app.App;

describe('TongPlacesController', () => {
  let controller: TongPlacesController;
  let service: TongPlacesService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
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
  let usersController: UsersController;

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
  let referralCodesService: ReferralCodesService;
  let referralCodesRegisterContractorService: ReferralCodesRegisterContractorService;
  let referralCodesRegisterTongPlaceService: ReferralCodesRegisterTongPlaceService;

  let riskCategoryDefaultTemplates: RiskCategoriesDefaultTemplatesProviderFactoryResultType;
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
  beforeEach(async () => {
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
        RemoLoggerModule.register(new Logger(TongPlacesModule.name)),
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
    controller = module.get<TongPlacesController>(TongPlacesController);
    service = module.get<TongPlacesService>(TongPlacesService);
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

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${TongPlacesController.name} createTongPlace spec`, () => {
    let signInUser: createTestUserResult;
    let signInUser2: createTestUserResult;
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
    });
    describe(`createTongPlaceParamCheck`, () => {
      it(`INITIAL_CONTRACTOR`, async () => {
        const body = new CreateTongPlaceBodyDto();
        body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
        body.name = '강서23 마포 상암';
        body.placeImg = 'image.png';
        body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
        // body.contractorName = '(주)리모';
        // body.contractorBusinessRegisterNumber = '123-56-78944';
        body.constructionStartDate = new Date('2023-12-13');
        body.constructionEndDate = new Date('2024-10-01');
        body.address = '서울특별시 강남구';
        body.addressDetail = '테헤란로77길';
        body.tongPlaceNumber = '070-2481-7821';
        body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
        body.constructionAmount = 15;
        let isError = null;
        try {
          await createTongPlaceParamCheck(body);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.placeClassification} need contractor name and business register number.`,
        );

        body.contractorName = '(주)리모';
        try {
          await createTongPlaceParamCheck(body);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.placeClassification} need contractor name and business register number.`,
        );

        body.contractorBusinessRegisterNumber = '123-56-78944';
        try {
          await createTongPlaceParamCheck(body);
          isError = null;
        } catch (e) {
          isError = e;
        }
        expect(isError).toBeNull();
      });
      it(`EXISTING_CONTRACTOR`, async () => {
        const body = new CreateTongPlaceBodyDto();
        body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
        body.name = '강서23 마포 상암';
        body.placeImg = 'image.png';
        body.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
        // body.contractorName = '(주)리모';
        // body.contractorBusinessRegisterNumber = '123-56-78944';
        body.constructionStartDate = new Date('2023-12-13');
        body.constructionEndDate = new Date('2024-10-01');
        body.address = '서울특별시 강남구';
        body.addressDetail = '테헤란로77길';
        body.tongPlaceNumber = '070-2481-7821';
        body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
        body.constructionAmount = 15;
        let isError = null;
        try {
          await createTongPlaceParamCheck(body);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.placeClassification} need contractor name and business register number.`,
        );

        body.contractorName = '(주)리모';
        try {
          await createTongPlaceParamCheck(body);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.placeClassification} need contractor name and business register number.`,
        );

        body.contractorBusinessRegisterNumber = '123-56-78944';
        try {
          await createTongPlaceParamCheck(body);
          isError = null;
        } catch (e) {
          isError = e;
        }
        expect(isError).toBeNull();
      });
    });
    it(`should return success create tong place (최초 시공사)`, async () => {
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
      const ownerUUID = signInUser.user.uuid;

      const result = await controller.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      // const defaultTongPlaceJobTitle = await tongPlaceJobTitlesRepository.find({
      //   where: { tongPlace: Equal(result.uuid) },
      // });
      // expect(defaultTongPlaceJobTitle.length).toEqual(1);
      Object.entries(body).forEach(([key, value]) => {
        if (
          (key.includes('contractor') && key.includes('Number')) ||
          key === 'placeImg' ||
          key === 'businessRegisterNumber' ||
          key === 'businessRegisterNumberImg' ||
          key === 'constructionStartDate' ||
          key === 'constructionEndDate'
        )
          return;
        expect(result[key]).toEqual(value);
      });
      expect(result.placeImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumberImg).toBeDefined();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      const contractor = await contractorsRepository.findOne({
        where: {
          owner: {
            uuid: ownerUUID,
          },
        },
        relations: {
          owner: true,
        },
      });
      expect(contractor.timeZoneLocale).toEqual(TIME_ZONE['Asia/Seoul']);
      expect(contractor.name).toEqual(body.contractorName);
      expect(contractor.businessRegisterNumber).toEqual(
        body.contractorBusinessRegisterNumber,
      );
      expect(contractor.owner.uuid).toEqual(ownerUUID);

      const owner = await usersRepository.findOne({
        where: {
          uuid: ownerUUID,
        },
        relations: {
          profile: true,
        },
      });

      const [
        contractorPermission,
        contractorPermissionProfile,
        tongPlacePermission,
        tongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(contractorPermission).toHaveLength(1);
      expect(tongPlacePermission).toHaveLength(1);

      // contractor permission, profile expect
      expect(contractorPermission[0].user).toEqual(ownerUUID);
      expect(contractorPermission[0].contractor).toEqual(contractor.uuid);
      expect(contractorPermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(contractorPermission[0].role).toEqual(USER_TYPE.OWNER);
      expect(contractorPermissionProfile[0].userUUID).toEqual(ownerUUID);
      expect(contractorPermissionProfile[0].contractorUUID).toEqual(
        contractor.uuid,
      );
      Object.entries(contractorPermission[0]).forEach(([key, value]) => {
        if (key === 'state')
          expect(contractorPermissionProfile[0][key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(contractorPermissionProfile[0][key]).toEqual(value);
      });
      // tongPlace permission, profile expect
      expect(tongPlacePermission[0].user).toEqual(ownerUUID);
      expect(tongPlacePermission[0].tongPlace).toEqual(result.uuid);
      expect(tongPlacePermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(tongPlacePermission[0].role).toEqual(USER_TYPE.OWNER);
      expect(tongPlacePermissionProfile[0].userUUID).toEqual(ownerUUID);
      expect(tongPlacePermissionProfile[0].tongPlaceUUID).toEqual(result.uuid);
      Object.entries(tongPlacePermission[0]).forEach(([key, value]) => {
        if (key === 'state')
          expect(tongPlacePermissionProfile[0][key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(tongPlacePermissionProfile[0][key]).toEqual(value);
      });
    });
    it(`should return success create tong place (최초 시공사 이고 추천 코드 입력된 경우)`, async () => {
      const admin = await createTestUser(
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
      const referralCode = await referralCodesService.issueCode(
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
      const ownerUUID = signInUser.user.uuid;

      const result = await controller.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      // const defaultTongPlaceJobTitle = await tongPlaceJobTitlesRepository.find({
      //   where: { tongPlace: Equal(result.uuid) },
      // });
      // expect(defaultTongPlaceJobTitle.length).toEqual(1);
      Object.entries(body).forEach(([key, value]) => {
        if (
          (key.includes('contractor') && key.includes('Number')) ||
          key === 'placeImg' ||
          key === 'businessRegisterNumber' ||
          key === 'businessRegisterNumberImg' ||
          key === 'constructionStartDate' ||
          key === 'constructionEndDate' ||
          key === 'referralCode'
        )
          return;
        expect(result[key]).toEqual(value);
      });
      expect(result.placeImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumberImg).toBeDefined();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      const contractor = await contractorsRepository.findOne({
        where: {
          owner: {
            uuid: ownerUUID,
          },
        },
        relations: {
          owner: true,
        },
      });
      expect(contractor.timeZoneLocale).toEqual(TIME_ZONE['Asia/Seoul']);
      expect(contractor.name).toEqual(body.contractorName);
      expect(contractor.businessRegisterNumber).toEqual(
        body.contractorBusinessRegisterNumber,
      );
      expect(contractor.owner.uuid).toEqual(ownerUUID);

      const [
        existExpectRegisterTongPlaceCode,
        existExpectRegisterContractorCode,
      ] = await Promise.all([
        referralCodesRegisterTongPlaceService.getRegisteredReferralCodeByOrganizationUUID(
          result.uuid,
        ),
        referralCodesRegisterContractorService.getRegisteredReferralCodeByOrganizationUUID(
          contractor.uuid,
        ),
      ]);
      expect(existExpectRegisterTongPlaceCode).not.toBeNull();
      expect(existExpectRegisterTongPlaceCode.referralCodeUUID).toEqual(
        referralCode.uuid,
      );
      expect(existExpectRegisterContractorCode).not.toBeNull();
      expect(existExpectRegisterContractorCode.referralCodeUUID).toEqual(
        referralCode.uuid,
      );

      const owner = await usersRepository.findOne({
        where: {
          uuid: ownerUUID,
        },
        relations: {
          profile: true,
        },
      });

      const [
        contractorPermission,
        contractorPermissionProfile,
        tongPlacePermission,
        tongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(contractorPermission).toHaveLength(1);
      expect(tongPlacePermission).toHaveLength(1);

      // contractor permission, profile expect
      expect(contractorPermission[0].user).toEqual(ownerUUID);
      expect(contractorPermission[0].contractor).toEqual(contractor.uuid);
      expect(contractorPermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(contractorPermission[0].role).toEqual(USER_TYPE.OWNER);
      expect(contractorPermissionProfile[0].userUUID).toEqual(ownerUUID);
      expect(contractorPermissionProfile[0].contractorUUID).toEqual(
        contractor.uuid,
      );
      Object.entries(contractorPermission[0]).forEach(([key, value]) => {
        if (key === 'state')
          expect(contractorPermissionProfile[0][key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(contractorPermissionProfile[0][key]).toEqual(value);
      });
      // tongPlace permission, profile expect
      expect(tongPlacePermission[0].user).toEqual(ownerUUID);
      expect(tongPlacePermission[0].tongPlace).toEqual(result.uuid);
      expect(tongPlacePermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(tongPlacePermission[0].role).toEqual(USER_TYPE.OWNER);
      expect(tongPlacePermissionProfile[0].userUUID).toEqual(ownerUUID);
      expect(tongPlacePermissionProfile[0].tongPlaceUUID).toEqual(result.uuid);
      Object.entries(tongPlacePermission[0]).forEach(([key, value]) => {
        if (key === 'state')
          expect(tongPlacePermissionProfile[0][key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(tongPlacePermissionProfile[0][key]).toEqual(value);
      });
    });
    it(`should return success create tong place (기존 시공사, contractor permission 없을 때)`, async () => {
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

      const firstTongPlace = await controller.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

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
      const body2 = new CreateTongPlaceBodyDto();
      body2.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body2.name = '성북 12';
      body2.placeImg = 'image2.png';
      body2.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body2.contractorName = '(주)리모';
      body2.contractorBusinessRegisterNumber = '123-56-78944';
      body2.constructionStartDate = new Date('2023-12-13');
      body2.constructionEndDate = new Date('2024-10-01');
      body2.address = '서울특별시 성북구';
      body2.addressDetail = '동소문로';
      body2.tongPlaceNumber = '02-2481-7821';
      body2.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body2.constructionAmount = 15;
      const files2 = {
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

      const result = await controller.createTongPlace(
        body2,
        files2,
        mockContext2.switchToHttp().getRequest() as any,
      );
      const firstOwnerUUID = signInUser.user.uuid;
      const secondOwnerUUID = signInUser2.user.uuid;

      Object.entries(body2).forEach(([key, value]) => {
        if (
          (key.includes('contractor') && key.includes('Number')) ||
          key === 'placeImg' ||
          key === 'businessRegisterNumberImg' ||
          key === 'constructionStartDate' ||
          key === 'constructionEndDate'
        )
          return;
        expect(result[key]).toEqual(value);
      });
      expect(result.placeImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumber).toEqual(
        body.contractorBusinessRegisterNumber,
      );
      expect(result.businessRegisterNumberImg).not.toBeNull();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      const contractor = await contractorsRepository.find({
        relations: {
          owner: true,
        },
      });
      expect(contractor).toHaveLength(1);
      expect(contractor[0].name).toEqual(body.contractorName);
      expect(contractor[0].businessRegisterNumber).toEqual(
        body.contractorBusinessRegisterNumber,
      );
      expect(contractor[0].owner.uuid).not.toEqual(secondOwnerUUID);
      expect(contractor[0].owner.uuid).toEqual(firstOwnerUUID);

      const owner = await usersRepository.findOne({
        where: {
          uuid: secondOwnerUUID,
        },
        relations: {
          profile: true,
        },
      });

      const [
        allContractorPermission,
        allContractorPermissionProfile,
        allTongPlacePermission,
        allTongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(allContractorPermission).toHaveLength(2);
      expect(allContractorPermissionProfile).toHaveLength(2);
      /**
       * contractor owner의 tongPlace1 OWNER, tongPlace2 CO_OWNER -> 2개
       * 기존 시공사로 만든 유저의 tongPlace2 OWNER -> 1개
       * 합해서 3개
       */
      expect(allTongPlacePermission).toHaveLength(3);
      expect(allTongPlacePermissionProfile).toHaveLength(3);
      allContractorPermission.forEach((item) => {
        if (item.user === firstOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (item.user === secondOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        }
      });
      allTongPlacePermission.forEach((item) => {
        if (
          item.user === firstOwnerUUID &&
          item.tongPlace === firstTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === firstOwnerUUID &&
          item.tongPlace === result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === secondOwnerUUID &&
          item.tongPlace === result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        }
      });

      // 두 번째 tongPlace에 대한 detail check
      const [
        contractorPermission,
        contractorPermissionProfile,
        tongPlacePermission,
        tongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        contractorPermissionProfilesRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        tongPlacePermissionsRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
        tongPlacePermissionProfilesRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
      ]);

      // contractor permission, profile expect
      expect(contractorPermission.user).toEqual(secondOwnerUUID);
      expect(contractorPermission.contractor).toEqual(contractor[0].uuid);
      expect(contractorPermission.state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(contractorPermission.role).toEqual(USER_TYPE.CO_OWNER);
      expect(contractorPermissionProfile.userUUID).toEqual(secondOwnerUUID);
      expect(contractorPermissionProfile.contractorUUID).toEqual(
        contractor[0].uuid,
      );
      Object.entries(contractorPermission).forEach(([key, value]) => {
        if (key === 'state')
          expect(contractorPermissionProfile[key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(contractorPermissionProfile[key]).toEqual(value);
      });
      // tongPlace permission, profile expect
      expect(tongPlacePermission.user).toEqual(secondOwnerUUID);
      expect(tongPlacePermission.tongPlace).toEqual(result.uuid);
      expect(tongPlacePermission.state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(tongPlacePermission.role).toEqual(USER_TYPE.OWNER);
      expect(tongPlacePermissionProfile.userUUID).toEqual(secondOwnerUUID);
      expect(tongPlacePermissionProfile.tongPlaceUUID).toEqual(result.uuid);
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'state')
          expect(tongPlacePermissionProfile[key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(tongPlacePermissionProfile[key]).toEqual(value);
      });

      // 시공사 오너의 tongPlacePermission
      const [
        contractorOwnerTongPlacePermission,
        contractorOwnerTongPlacePermissionProfile,
      ] = await Promise.all([
        tongPlacePermissionsRepository.findOne({
          where: {
            user: Equal(firstOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
        tongPlacePermissionProfilesRepository.findOne({
          where: {
            user: Equal(firstOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
      ]);
      expect(contractorOwnerTongPlacePermission.user).toEqual(firstOwnerUUID);
      expect(contractorOwnerTongPlacePermission.tongPlace).toEqual(result.uuid);
      expect(contractorOwnerTongPlacePermission.state).toEqual(
        PERMISSION_STATE.REQUESTED,
      );
      expect(contractorOwnerTongPlacePermission.role).toEqual(
        USER_TYPE.CO_OWNER,
      );
      expect(contractorOwnerTongPlacePermissionProfile.userUUID).toEqual(
        firstOwnerUUID,
      );
      expect(contractorOwnerTongPlacePermissionProfile.tongPlaceUUID).toEqual(
        result.uuid,
      );
      Object.entries(contractorOwnerTongPlacePermission).forEach(
        ([key, value]) => {
          if (key === 'state')
            expect(contractorOwnerTongPlacePermissionProfile[key]).toEqual(
              value,
            );
          else return;
        },
      );
    });
    it(`should return success create tong place (기존 시공사, contractor permission 있고 기존 시공사에 등록된 추천 코드가 있는 경우 기존 시공사 추천코드로 등록 됨.)`, async () => {
      const admin = await createTestUser(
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
      const referralCode = await referralCodesService.issueCode(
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
      /**
       * user1: 최초 시공사로 생성
       * user2: 기존 시공사로 tongPlace2 + tongPlace3생성
       */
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
      const firstTongPlace = await controller.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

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
      const body2 = new CreateTongPlaceBodyDto();
      body2.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body2.name = '성북 12';
      body2.placeImg = 'image2.png';
      body2.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body2.contractorName = '(주)리모';
      body2.contractorBusinessRegisterNumber = '123-56-78944';
      body2.constructionStartDate = new Date('2023-12-13');
      body2.constructionEndDate = new Date('2024-10-01');
      body2.address = '서울특별시 성북구';
      body2.addressDetail = '동소문로';
      body2.tongPlaceNumber = '02-2481-7821';
      body2.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body2.constructionAmount = 15;
      body2.referralCode = referralCode.code;
      const files2 = {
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
      const secondTongPlace = await controller.createTongPlace(
        body2,
        files2,
        mockContext2.switchToHttp().getRequest() as any,
      );

      const body3 = new CreateTongPlaceBodyDto();
      body3.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
      body3.name = '강북 45';
      body3.placeImg = 'image3.png';
      body3.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body3.contractorName = '(주)리모';
      body3.contractorBusinessRegisterNumber = '123-56-78944';
      body3.constructionStartDate = new Date('2023-12-27');
      body3.constructionEndDate = new Date('2024-10-27');
      body3.address = '서울특별시 강북';
      body3.addressDetail = 'ㅇㅇ로';
      body3.tongPlaceNumber = '02-2481-7821';
      body3.constructionType = TONG_PLACE_TYPE.ETC;
      body3.constructionAmount = 13;
      const files3 = {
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
      const firstOwnerUUID = signInUser.user.uuid;
      const secondOwnerUUID = signInUser2.user.uuid;

      const result = await controller.createTongPlace(
        body3,
        files3,
        mockContext2.switchToHttp().getRequest() as any,
      );
      Object.entries(body3).forEach(([key, value]) => {
        if (
          (key.includes('contractor') && key.includes('Number')) ||
          key === 'placeImg' ||
          key === 'businessRegisterNumberImg' ||
          key === 'constructionStartDate' ||
          key === 'constructionEndDate'
        )
          return;
        expect(result[key]).toEqual(value);
      });
      expect(result.placeImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumberImg).toBeDefined();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      const contractor = await contractorsRepository.find({
        relations: {
          owner: true,
        },
      });
      expect(contractor).toHaveLength(1);
      expect(contractor[0].name).toEqual(body.contractorName);
      expect(contractor[0].businessRegisterNumber).toEqual(
        body.contractorBusinessRegisterNumber,
      );
      expect(contractor[0].owner.uuid).not.toEqual(secondOwnerUUID);
      expect(contractor[0].owner.uuid).toEqual(firstOwnerUUID);
      const [
        existExpectRegisterFirstTongPlaceCode,
        existExpectRegisterSecondTongPlaceCode,
        existExpectRegisterContractorCode,
      ] = await Promise.all([
        referralCodesRegisterTongPlaceService.getRegisteredReferralCodeByOrganizationUUID(
          firstTongPlace.uuid,
        ),
        referralCodesRegisterTongPlaceService.getRegisteredReferralCodeByOrganizationUUID(
          secondTongPlace.uuid,
        ),
        referralCodesRegisterContractorService.getRegisteredReferralCodeByOrganizationUUID(
          contractor[0].uuid,
        ),
      ]);
      expect(existExpectRegisterFirstTongPlaceCode).not.toBeNull();
      expect(existExpectRegisterFirstTongPlaceCode.referralCodeUUID).toEqual(
        referralCode.uuid,
      );
      expect(existExpectRegisterFirstTongPlaceCode.tongPlaceUUID).toEqual(
        firstTongPlace.uuid,
      );
      expect(existExpectRegisterSecondTongPlaceCode).not.toBeNull();
      expect(existExpectRegisterSecondTongPlaceCode.referralCodeUUID).toEqual(
        referralCode.uuid,
      );
      expect(existExpectRegisterSecondTongPlaceCode.tongPlaceUUID).toEqual(
        secondTongPlace.uuid,
      );
      expect(existExpectRegisterContractorCode).not.toBeNull();
      expect(existExpectRegisterContractorCode.referralCodeUUID).toEqual(
        referralCode.uuid,
      );
      expect(existExpectRegisterContractorCode.contractorUUID).toEqual(
        contractor[0].uuid,
      );

      const owner = await usersRepository.findOne({
        where: {
          uuid: secondOwnerUUID,
        },
        relations: {
          profile: true,
        },
      });

      /**
       * contractor permission: user1의 OWNER, user2의 CO_OWNER 2개
       * tong place permission (5개)
       * user1: tong1의 OWNER, tong2의 CO_OWNER, tong3의 CO_OWNER
       * user2: tong2의 OWNER, tong3의 OWNER
       */
      const [
        allContractorPermission,
        allContractorPermissionProfile,
        allTongPlacePermission,
        allTongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(allContractorPermission).toHaveLength(2);
      expect(allContractorPermissionProfile).toHaveLength(2);
      expect(allTongPlacePermission).toHaveLength(5);
      expect(allTongPlacePermissionProfile).toHaveLength(5);
      allContractorPermission.forEach((item) => {
        if (item.user === firstOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (item.user === secondOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        }
      });
      allTongPlacePermission.forEach((item) => {
        if (
          item.user === firstOwnerUUID &&
          item.tongPlace === firstTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === firstOwnerUUID &&
          item.tongPlace === secondTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === firstOwnerUUID &&
          item.tongPlace === result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === secondOwnerUUID &&
          item.tongPlace === secondTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === secondOwnerUUID &&
          item.tongPlace == result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        }
      });

      const [
        contractorPermission,
        contractorPermissionProfile,
        tongPlacePermission,
        tongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        contractorPermissionProfilesRepository.find({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        tongPlacePermissionsRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
        tongPlacePermissionProfilesRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
      ]);

      // contractor permission, profile expect
      expect(contractorPermission).toHaveLength(1);
      expect(contractorPermissionProfile).toHaveLength(1);
      expect(contractorPermission[0].user).toEqual(secondOwnerUUID);
      expect(contractorPermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(contractorPermission[0].role).toEqual(USER_TYPE.CO_OWNER);
      expect(contractorPermission[0].contractor).toEqual(contractor[0].uuid);
      expect(contractorPermissionProfile[0].userUUID).toEqual(secondOwnerUUID);
      expect(contractorPermissionProfile[0].contractorUUID).toEqual(
        contractor[0].uuid,
      );
      Object.entries(contractorPermission[0]).forEach(([key, value]) => {
        if (key === 'state')
          expect(contractorPermissionProfile[0][key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(contractorPermissionProfile[0][key]).toEqual(value);
      });
      // tongPlace permission, profile expect
      expect(tongPlacePermission.user).toEqual(secondOwnerUUID);
      expect(tongPlacePermission.tongPlace).toEqual(result.uuid);
      expect(tongPlacePermission.state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(tongPlacePermission.role).toEqual(USER_TYPE.OWNER);
      expect(tongPlacePermissionProfile.userUUID).toEqual(secondOwnerUUID);
      expect(tongPlacePermissionProfile.tongPlaceUUID).toEqual(result.uuid);
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'state')
          expect(tongPlacePermissionProfile[key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(tongPlacePermissionProfile[key]).toEqual(value);
      });
    });
    it(`should return success create tong place 
    (기존 시공사, contractor permission 있고 기존 시공사에 등록된 추천 코드가 있는데 유효하지않은(폐기 되었거나 만료된) 추천코드 인 경우  추천코드로 등록 안됨.)`, async () => {
      const admin = await createTestUser(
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
      const referralCode = await referralCodesService.issueCode(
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
      /**
       * user1: 최초 시공사로 생성
       * user2: 기존 시공사로 tongPlace2 + tongPlace3생성
       */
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
      const firstTongPlace = await controller.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = signInUser2.accessToken;
      const decoded2: any = verifyJWT(
        signInUser2.accessToken,
        process.env.JWT_SECRET,
      );
      const decodedToken2: TAuthGuardDataTypes = {};
      decodedToken2.user = decoded2;
      await referralCodesService.discardSalesManagerCodeByAdmin(
        new DiscardCodeDto({ referralCodeUUID: referralCode.uuid }),
      );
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
      const body2 = new CreateTongPlaceBodyDto();
      body2.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body2.name = '성북 12';
      body2.placeImg = 'image2.png';
      body2.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body2.contractorName = '(주)리모';
      body2.contractorBusinessRegisterNumber = '123-56-78944';
      body2.constructionStartDate = new Date('2023-12-13');
      body2.constructionEndDate = new Date('2024-10-01');
      body2.address = '서울특별시 성북구';
      body2.addressDetail = '동소문로';
      body2.tongPlaceNumber = '02-2481-7821';
      body2.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body2.constructionAmount = 15;
      body2.referralCode = referralCode.code;
      const files2 = {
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
      const secondTongPlace = await controller.createTongPlace(
        body2,
        files2,
        mockContext2.switchToHttp().getRequest() as any,
      );

      const body3 = new CreateTongPlaceBodyDto();
      body3.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
      body3.name = '강북 45';
      body3.placeImg = 'image3.png';
      body3.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body3.contractorName = '(주)리모';
      body3.contractorBusinessRegisterNumber = '123-56-78944';
      body3.constructionStartDate = new Date('2023-12-27');
      body3.constructionEndDate = new Date('2024-10-27');
      body3.address = '서울특별시 강북';
      body3.addressDetail = 'ㅇㅇ로';
      body3.tongPlaceNumber = '02-2481-7821';
      body3.constructionType = TONG_PLACE_TYPE.ETC;
      body3.constructionAmount = 13;
      const files3 = {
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
      const firstOwnerUUID = signInUser.user.uuid;
      const secondOwnerUUID = signInUser2.user.uuid;

      const result = await controller.createTongPlace(
        body3,
        files3,
        mockContext2.switchToHttp().getRequest() as any,
      );
      Object.entries(body3).forEach(([key, value]) => {
        if (
          (key.includes('contractor') && key.includes('Number')) ||
          key === 'placeImg' ||
          key === 'businessRegisterNumberImg' ||
          key === 'constructionStartDate' ||
          key === 'constructionEndDate'
        )
          return;
        expect(result[key]).toEqual(value);
      });
      expect(result.placeImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumberImg).toBeDefined();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      const contractor = await contractorsRepository.find({
        relations: {
          owner: true,
        },
      });
      expect(contractor).toHaveLength(1);
      expect(contractor[0].name).toEqual(body.contractorName);
      expect(contractor[0].businessRegisterNumber).toEqual(
        body.contractorBusinessRegisterNumber,
      );
      expect(contractor[0].owner.uuid).not.toEqual(secondOwnerUUID);
      expect(contractor[0].owner.uuid).toEqual(firstOwnerUUID);
      const [
        existExpectRegisterFirstTongPlaceCode,
        notExistExpectRegisterSecondTongPlaceCode,
        existExpectRegisterContractorCode,
      ] = await Promise.all([
        referralCodesRegisterTongPlaceService.getRegisteredReferralCodeByOrganizationUUID(
          firstTongPlace.uuid,
        ),
        referralCodesRegisterTongPlaceService.getRegisteredReferralCodeByOrganizationUUID(
          secondTongPlace.uuid,
        ),
        referralCodesRegisterContractorService.getRegisteredReferralCodeByOrganizationUUID(
          contractor[0].uuid,
        ),
      ]);
      expect(existExpectRegisterFirstTongPlaceCode).not.toBeNull();
      expect(existExpectRegisterFirstTongPlaceCode.referralCodeUUID).toEqual(
        referralCode.uuid,
      );
      expect(existExpectRegisterFirstTongPlaceCode.tongPlaceUUID).toEqual(
        firstTongPlace.uuid,
      );
      expect(notExistExpectRegisterSecondTongPlaceCode).toBeNull();
      expect(existExpectRegisterContractorCode).not.toBeNull();
      expect(existExpectRegisterContractorCode.referralCodeUUID).toEqual(
        referralCode.uuid,
      );
      expect(existExpectRegisterContractorCode.contractorUUID).toEqual(
        contractor[0].uuid,
      );

      const owner = await usersRepository.findOne({
        where: {
          uuid: secondOwnerUUID,
        },
        relations: {
          profile: true,
        },
      });

      /**
       * contractor permission: user1의 OWNER, user2의 CO_OWNER 2개
       * tong place permission (5개)
       * user1: tong1의 OWNER, tong2의 CO_OWNER, tong3의 CO_OWNER
       * user2: tong2의 OWNER, tong3의 OWNER
       */
      const [
        allContractorPermission,
        allContractorPermissionProfile,
        allTongPlacePermission,
        allTongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(allContractorPermission).toHaveLength(2);
      expect(allContractorPermissionProfile).toHaveLength(2);
      expect(allTongPlacePermission).toHaveLength(5);
      expect(allTongPlacePermissionProfile).toHaveLength(5);
      allContractorPermission.forEach((item) => {
        if (item.user === firstOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (item.user === secondOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        }
      });
      allTongPlacePermission.forEach((item) => {
        if (
          item.user === firstOwnerUUID &&
          item.tongPlace === firstTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === firstOwnerUUID &&
          item.tongPlace === secondTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === firstOwnerUUID &&
          item.tongPlace === result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === secondOwnerUUID &&
          item.tongPlace === secondTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === secondOwnerUUID &&
          item.tongPlace == result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        }
      });

      const [
        contractorPermission,
        contractorPermissionProfile,
        tongPlacePermission,
        tongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        contractorPermissionProfilesRepository.find({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        tongPlacePermissionsRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
        tongPlacePermissionProfilesRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
      ]);

      // contractor permission, profile expect
      expect(contractorPermission).toHaveLength(1);
      expect(contractorPermissionProfile).toHaveLength(1);
      expect(contractorPermission[0].user).toEqual(secondOwnerUUID);
      expect(contractorPermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(contractorPermission[0].role).toEqual(USER_TYPE.CO_OWNER);
      expect(contractorPermission[0].contractor).toEqual(contractor[0].uuid);
      expect(contractorPermissionProfile[0].userUUID).toEqual(secondOwnerUUID);
      expect(contractorPermissionProfile[0].contractorUUID).toEqual(
        contractor[0].uuid,
      );
      Object.entries(contractorPermission[0]).forEach(([key, value]) => {
        if (key === 'state')
          expect(contractorPermissionProfile[0][key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(contractorPermissionProfile[0][key]).toEqual(value);
      });
      // tongPlace permission, profile expect
      expect(tongPlacePermission.user).toEqual(secondOwnerUUID);
      expect(tongPlacePermission.tongPlace).toEqual(result.uuid);
      expect(tongPlacePermission.state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(tongPlacePermission.role).toEqual(USER_TYPE.OWNER);
      expect(tongPlacePermissionProfile.userUUID).toEqual(secondOwnerUUID);
      expect(tongPlacePermissionProfile.tongPlaceUUID).toEqual(result.uuid);
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'state')
          expect(tongPlacePermissionProfile[key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(tongPlacePermissionProfile[key]).toEqual(value);
      });
    });
    it(`should return success create tong place (기존 시공사, contractor permission 있고 기존 시공사에 등록된 추천 코드가 없는 경우 추천코드는 등록 안됨.)`, async () => {
      const admin = await createTestUser(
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
      const referralCode = await referralCodesService.issueCode(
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
      /**
       * user1: 최초 시공사로 생성
       * user2: 기존 시공사로 tongPlace2 + tongPlace3생성
       */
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
      const firstTongPlace = await controller.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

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
      const body2 = new CreateTongPlaceBodyDto();
      body2.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body2.name = '성북 12';
      body2.placeImg = 'image2.png';
      body2.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body2.contractorName = '(주)리모';
      body2.contractorBusinessRegisterNumber = '123-56-78944';
      body2.constructionStartDate = new Date('2023-12-13');
      body2.constructionEndDate = new Date('2024-10-01');
      body2.address = '서울특별시 성북구';
      body2.addressDetail = '동소문로';
      body2.tongPlaceNumber = '02-2481-7821';
      body2.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body2.constructionAmount = 15;
      body2.referralCode = referralCode.code;
      const files2 = {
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
      const secondTongPlace = await controller.createTongPlace(
        body2,
        files2,
        mockContext2.switchToHttp().getRequest() as any,
      );

      const body3 = new CreateTongPlaceBodyDto();
      body3.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
      body3.name = '강북 45';
      body3.placeImg = 'image3.png';
      body3.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body3.contractorName = '(주)리모';
      body3.contractorBusinessRegisterNumber = '123-56-78944';
      body3.constructionStartDate = new Date('2023-12-27');
      body3.constructionEndDate = new Date('2024-10-27');
      body3.address = '서울특별시 강북';
      body3.addressDetail = 'ㅇㅇ로';
      body3.tongPlaceNumber = '02-2481-7821';
      body3.constructionType = TONG_PLACE_TYPE.ETC;
      body3.constructionAmount = 13;
      const files3 = {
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
      const firstOwnerUUID = signInUser.user.uuid;
      const secondOwnerUUID = signInUser2.user.uuid;

      const result = await controller.createTongPlace(
        body3,
        files3,
        mockContext2.switchToHttp().getRequest() as any,
      );
      Object.entries(body3).forEach(([key, value]) => {
        if (
          (key.includes('contractor') && key.includes('Number')) ||
          key === 'placeImg' ||
          key === 'businessRegisterNumberImg' ||
          key === 'constructionStartDate' ||
          key === 'constructionEndDate'
        )
          return;
        expect(result[key]).toEqual(value);
      });
      expect(result.placeImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumberImg).toBeDefined();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      const contractor = await contractorsRepository.find({
        relations: {
          owner: true,
        },
      });
      expect(contractor).toHaveLength(1);
      expect(contractor[0].name).toEqual(body.contractorName);
      expect(contractor[0].businessRegisterNumber).toEqual(
        body.contractorBusinessRegisterNumber,
      );
      expect(contractor[0].owner.uuid).not.toEqual(secondOwnerUUID);
      expect(contractor[0].owner.uuid).toEqual(firstOwnerUUID);
      const [
        existExpectRegisterFirstTongPlaceCode,
        existExpectRegisterSecondTongPlaceCode,
        existExpectRegisterContractorCode,
      ] = await Promise.all([
        referralCodesRegisterTongPlaceService.getRegisteredReferralCodeByOrganizationUUID(
          firstTongPlace.uuid,
        ),
        referralCodesRegisterTongPlaceService.getRegisteredReferralCodeByOrganizationUUID(
          secondTongPlace.uuid,
        ),
        referralCodesRegisterContractorService.getRegisteredReferralCodeByOrganizationUUID(
          contractor[0].uuid,
        ),
      ]);
      expect(existExpectRegisterFirstTongPlaceCode).toBeNull();
      expect(existExpectRegisterSecondTongPlaceCode).toBeNull();
      expect(existExpectRegisterContractorCode).toBeNull();

      const owner = await usersRepository.findOne({
        where: {
          uuid: secondOwnerUUID,
        },
        relations: {
          profile: true,
        },
      });

      /**
       * contractor permission: user1의 OWNER, user2의 CO_OWNER 2개
       * tong place permission (5개)
       * user1: tong1의 OWNER, tong2의 CO_OWNER, tong3의 CO_OWNER
       * user2: tong2의 OWNER, tong3의 OWNER
       */
      const [
        allContractorPermission,
        allContractorPermissionProfile,
        allTongPlacePermission,
        allTongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(allContractorPermission).toHaveLength(2);
      expect(allContractorPermissionProfile).toHaveLength(2);
      expect(allTongPlacePermission).toHaveLength(5);
      expect(allTongPlacePermissionProfile).toHaveLength(5);
      allContractorPermission.forEach((item) => {
        if (item.user === firstOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (item.user === secondOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        }
      });
      allTongPlacePermission.forEach((item) => {
        if (
          item.user === firstOwnerUUID &&
          item.tongPlace === firstTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === firstOwnerUUID &&
          item.tongPlace === secondTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === firstOwnerUUID &&
          item.tongPlace === result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === secondOwnerUUID &&
          item.tongPlace === secondTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === secondOwnerUUID &&
          item.tongPlace == result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        }
      });

      const [
        contractorPermission,
        contractorPermissionProfile,
        tongPlacePermission,
        tongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        contractorPermissionProfilesRepository.find({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        tongPlacePermissionsRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
        tongPlacePermissionProfilesRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
      ]);

      // contractor permission, profile expect
      expect(contractorPermission).toHaveLength(1);
      expect(contractorPermissionProfile).toHaveLength(1);
      expect(contractorPermission[0].user).toEqual(secondOwnerUUID);
      expect(contractorPermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(contractorPermission[0].role).toEqual(USER_TYPE.CO_OWNER);
      expect(contractorPermission[0].contractor).toEqual(contractor[0].uuid);
      expect(contractorPermissionProfile[0].userUUID).toEqual(secondOwnerUUID);
      expect(contractorPermissionProfile[0].contractorUUID).toEqual(
        contractor[0].uuid,
      );
      Object.entries(contractorPermission[0]).forEach(([key, value]) => {
        if (key === 'state')
          expect(contractorPermissionProfile[0][key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(contractorPermissionProfile[0][key]).toEqual(value);
      });
      // tongPlace permission, profile expect
      expect(tongPlacePermission.user).toEqual(secondOwnerUUID);
      expect(tongPlacePermission.tongPlace).toEqual(result.uuid);
      expect(tongPlacePermission.state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(tongPlacePermission.role).toEqual(USER_TYPE.OWNER);
      expect(tongPlacePermissionProfile.userUUID).toEqual(secondOwnerUUID);
      expect(tongPlacePermissionProfile.tongPlaceUUID).toEqual(result.uuid);
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'state')
          expect(tongPlacePermissionProfile[key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(tongPlacePermissionProfile[key]).toEqual(value);
      });
    });
    it(`should return success create tong place (기존 시공사, contractor permission 있을 때)`, async () => {
      /**
       * user1: 최초 시공사로 생성
       * user2: 기존 시공사로 tongPlace2 + tongPlace3생성
       */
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
      const firstTongPlace = await controller.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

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
      const body2 = new CreateTongPlaceBodyDto();
      body2.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body2.name = '성북 12';
      body2.placeImg = 'image2.png';
      body2.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body2.contractorName = '(주)리모';
      body2.contractorBusinessRegisterNumber = '123-56-78944';
      body2.constructionStartDate = new Date('2023-12-13');
      body2.constructionEndDate = new Date('2024-10-01');
      body2.address = '서울특별시 성북구';
      body2.addressDetail = '동소문로';
      body2.tongPlaceNumber = '02-2481-7821';
      body2.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body2.constructionAmount = 15;
      const files2 = {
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
      const secondTongPlace = await controller.createTongPlace(
        body2,
        files2,
        mockContext2.switchToHttp().getRequest() as any,
      );
      const body3 = new CreateTongPlaceBodyDto();
      body3.industryClassification = TONG_PLACE_INDUSTRY.CONSTRUCTION;
      body3.name = '강북 45';
      body3.placeImg = 'image3.png';
      body3.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body3.contractorName = '(주)리모';
      body3.contractorBusinessRegisterNumber = '123-56-78944';
      body3.constructionStartDate = new Date('2023-12-27');
      body3.constructionEndDate = new Date('2024-10-27');
      body3.address = '서울특별시 강북';
      body3.addressDetail = 'ㅇㅇ로';
      body3.tongPlaceNumber = '02-2481-7821';
      body3.constructionType = TONG_PLACE_TYPE.ETC;
      body3.constructionAmount = 13;
      const files3 = {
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
      const firstOwnerUUID = signInUser.user.uuid;
      const secondOwnerUUID = signInUser2.user.uuid;

      const result = await controller.createTongPlace(
        body3,
        files3,
        mockContext2.switchToHttp().getRequest() as any,
      );
      Object.entries(body3).forEach(([key, value]) => {
        if (
          (key.includes('contractor') && key.includes('Number')) ||
          key === 'placeImg' ||
          key === 'businessRegisterNumberImg' ||
          key === 'constructionStartDate' ||
          key === 'constructionEndDate'
        )
          return;
        expect(result[key]).toEqual(value);
      });
      expect(result.placeImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumberImg).toBeDefined();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      const contractor = await contractorsRepository.find({
        relations: {
          owner: true,
        },
      });
      expect(contractor).toHaveLength(1);
      expect(contractor[0].name).toEqual(body.contractorName);
      expect(contractor[0].businessRegisterNumber).toEqual(
        body.contractorBusinessRegisterNumber,
      );
      expect(contractor[0].owner.uuid).not.toEqual(secondOwnerUUID);
      expect(contractor[0].owner.uuid).toEqual(firstOwnerUUID);

      const owner = await usersRepository.findOne({
        where: {
          uuid: secondOwnerUUID,
        },
        relations: {
          profile: true,
        },
      });

      /**
       * contractor permission: user1의 OWNER, user2의 CO_OWNER 2개
       * tong place permission (5개)
       * user1: tong1의 OWNER, tong2의 CO_OWNER, tong3의 CO_OWNER
       * user2: tong2의 OWNER, tong3의 OWNER
       */
      const [
        allContractorPermission,
        allContractorPermissionProfile,
        allTongPlacePermission,
        allTongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(allContractorPermission).toHaveLength(2);
      expect(allContractorPermissionProfile).toHaveLength(2);
      expect(allTongPlacePermission).toHaveLength(5);
      expect(allTongPlacePermissionProfile).toHaveLength(5);
      allContractorPermission.forEach((item) => {
        if (item.user === firstOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (item.user === secondOwnerUUID) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        }
      });
      allTongPlacePermission.forEach((item) => {
        if (
          item.user === firstOwnerUUID &&
          item.tongPlace === firstTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === firstOwnerUUID &&
          item.tongPlace === secondTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === firstOwnerUUID &&
          item.tongPlace === result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.CO_OWNER);
        } else if (
          item.user === secondOwnerUUID &&
          item.tongPlace === secondTongPlace.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        } else if (
          item.user === secondOwnerUUID &&
          item.tongPlace == result.uuid
        ) {
          expect(item.role).toEqual(USER_TYPE.OWNER);
        }
      });

      const [
        contractorPermission,
        contractorPermissionProfile,
        tongPlacePermission,
        tongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        contractorPermissionProfilesRepository.find({
          where: {
            user: Equal(secondOwnerUUID),
            contractor: Equal(contractor[0].uuid),
          },
        }),
        tongPlacePermissionsRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
        tongPlacePermissionProfilesRepository.findOne({
          where: {
            user: Equal(secondOwnerUUID),
            tongPlace: Equal(result.uuid),
          },
        }),
      ]);

      // contractor permission, profile expect
      expect(contractorPermission).toHaveLength(1);
      expect(contractorPermissionProfile).toHaveLength(1);
      expect(contractorPermission[0].user).toEqual(secondOwnerUUID);
      expect(contractorPermission[0].state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(contractorPermission[0].role).toEqual(USER_TYPE.CO_OWNER);
      expect(contractorPermission[0].contractor).toEqual(contractor[0].uuid);
      expect(contractorPermissionProfile[0].userUUID).toEqual(secondOwnerUUID);
      expect(contractorPermissionProfile[0].contractorUUID).toEqual(
        contractor[0].uuid,
      );
      Object.entries(contractorPermission[0]).forEach(([key, value]) => {
        if (key === 'state')
          expect(contractorPermissionProfile[0][key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(contractorPermissionProfile[0][key]).toEqual(value);
      });
      // tongPlace permission, profile expect
      expect(tongPlacePermission.user).toEqual(secondOwnerUUID);
      expect(tongPlacePermission.tongPlace).toEqual(result.uuid);
      expect(tongPlacePermission.state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(tongPlacePermission.role).toEqual(USER_TYPE.OWNER);
      expect(tongPlacePermissionProfile.userUUID).toEqual(secondOwnerUUID);
      expect(tongPlacePermissionProfile.tongPlaceUUID).toEqual(result.uuid);
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'state')
          expect(tongPlacePermissionProfile[key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(tongPlacePermissionProfile[key]).toEqual(value);
      });
    });
    it(`should return success create tong place (기존 시공사, contractor permission 이 OWNER일 때)`, async () => {
      /**
       * user1: 최초 시공사로 생성 + 기존 시공사로 생성
       */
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
      const firstTongPlace = await controller.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );

      const body2 = new CreateTongPlaceBodyDto();
      body2.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body2.name = '성북 12';
      body2.placeImg = 'image2.png';
      body2.placeClassification = TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR;
      body2.contractorName = '(주)리모';
      body2.contractorBusinessRegisterNumber = '123-56-78944';
      body2.constructionStartDate = new Date('2023-12-13');
      body2.constructionEndDate = new Date('2024-10-01');
      body2.address = '서울특별시 성북구';
      body2.addressDetail = '동소문로';
      body2.tongPlaceNumber = '02-2481-7821';
      body2.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body2.constructionAmount = 15;
      const files2 = {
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
      const result = await controller.createTongPlace(
        body2,
        files2,
        mockContext.switchToHttp().getRequest() as any,
      );
      const firstOwnerUUID = signInUser.user.uuid;

      Object.entries(body2).forEach(([key, value]) => {
        if (
          (key.includes('contractor') && key.includes('Number')) ||
          key === 'placeImg' ||
          key === 'businessRegisterNumberImg' ||
          key === 'constructionStartDate' ||
          key === 'constructionEndDate'
        )
          return;
        expect(result[key]).toEqual(value);
      });
      expect(result.placeImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumberImg).toBeDefined();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      const contractor = await contractorsRepository.find({
        relations: {
          owner: true,
        },
      });
      expect(contractor).toHaveLength(1);
      expect(contractor[0].name).toEqual(body.contractorName);
      expect(contractor[0].businessRegisterNumber).toEqual(
        body.contractorBusinessRegisterNumber,
      );
      expect(contractor[0].owner.uuid).toEqual(firstOwnerUUID);

      /**
       * contractor permission (1개) : user1의 OWNER 1개
       * tong place permission (2개)
       * user1: tong1의 OWNER, tong2의 OWNER
       */
      const [
        allContractorPermission,
        allContractorPermissionProfile,
        allTongPlacePermission,
        allTongPlacePermissionProfile,
      ] = await Promise.all([
        contractorPermissionsRepository.find(),
        contractorPermissionProfilesRepository.find(),
        tongPlacePermissionsRepository.find(),
        tongPlacePermissionProfilesRepository.find(),
      ]);
      expect(allContractorPermission).toHaveLength(1);
      expect(allContractorPermissionProfile).toHaveLength(1);
      expect(allTongPlacePermission).toHaveLength(2);
      expect(allTongPlacePermissionProfile).toHaveLength(2);
      expect(allContractorPermission[0].role).toEqual(USER_TYPE.OWNER);
      allTongPlacePermission.forEach((item) =>
        expect(item.role).toEqual(USER_TYPE.OWNER),
      );
    });
    it(`should return success create tong place (시공사 없음)`, async () => {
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
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-8888';
      body.constructionType = TONG_PLACE_TYPE.ARCHITECTURE;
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
      const ownerUUID = signInUser.user.uuid;

      const result = await controller.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (
          (key.includes('contractor') && key.includes('Number')) ||
          key === 'placeImg' ||
          key === 'businessRegisterNumberImg' ||
          key === 'constructionStartDate' ||
          key === 'constructionEndDate'
        )
          return;
        expect(result[key]).toEqual(value);
      });
      expect(result.placeImg).toMatch(/cloudfront/);
      expect(result.businessRegisterNumberImg).toBeDefined();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
      const owner = await usersRepository.findOne({
        where: {
          uuid: ownerUUID,
        },
        relations: {
          profile: true,
        },
      });

      const [tongPlacePermission, tongPlacePermissionProfile] =
        await Promise.all([
          tongPlacePermissionsRepository.findOne({
            where: {
              user: Equal(ownerUUID),
              tongPlace: Equal(result.uuid),
            },
          }),
          tongPlacePermissionProfilesRepository.findOne({
            where: {
              user: Equal(ownerUUID),
              tongPlace: Equal(result.uuid),
            },
          }),
        ]);

      // tongPlace permission, profile expect
      expect(tongPlacePermission.user).toEqual(ownerUUID);
      expect(tongPlacePermission.tongPlace).toEqual(result.uuid);
      expect(tongPlacePermission.state).toEqual(PERMISSION_STATE.REQUESTED);
      expect(tongPlacePermission.role).toEqual(USER_TYPE.OWNER);
      expect(tongPlacePermissionProfile.userUUID).toEqual(ownerUUID);
      expect(tongPlacePermissionProfile.tongPlaceUUID).toEqual(result.uuid);
      Object.entries(tongPlacePermission).forEach(([key, value]) => {
        if (key === 'state')
          expect(tongPlacePermissionProfile[key]).toEqual(value);
        else return;
      });
      Object.entries(owner.profile).forEach(([key, value]) => {
        if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
        expect(tongPlacePermissionProfile[key]).toEqual(value);
      });
    });
  });
  describe(`${TongPlacesController.name} getExistingContractor spec`, () => {
    const dataSize = 10;
    let userList: Array<createTestUserResult>;
    let contractorList: Array<Contractor>;
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111222${v}`,
          );
        }),
      );
      contractorList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const contractorBodyParams = new CreateContractorBodyDto();
          contractorBodyParams.name = `(주)리모${v}`;
          contractorBodyParams.businessRegisterNumber = `12345678${v}`;
          const contractorParams = new CreateContractorDto();
          contractorParams.body = contractorBodyParams;
          contractorParams.ownerUUID = userList[v].uuid;
          return contractorsService.createContractor(contractorParams);
        }),
      );
    });
    it(`should return success get contractor`, async () => {
      const query = new GetContractorQueryDto();
      query.page = 1;
      query.count = 20;
      query.allowState = PERMISSION_STATE.REQUESTED;
      let result = await controller.getExistingContractor(query);
      expect(result.count).toEqual(dataSize);

      query.keyword = '8';
      result = await controller.getExistingContractor(query);
      expect(result.count).toEqual(1);
    });
  });
  describe(`${TongPlacesController.name} businessNumberDuplicateCheck spec`, () => {
    let user: createTestUserResult;
    let contractor;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '1234567890';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);
    });
    it(`should return already use message`, async () => {
      const params = new BusinessRegisterNumberDuplicateCheckDto();
      params.businessRegisterNumber = '1234567890';
      const result = await controller.businessNumberDuplicateCheck(params);
      expect(result.message).toEqual('already used business register number.');
    });
    it(`should return null`, async () => {
      const params = new BusinessRegisterNumberDuplicateCheckDto();
      params.businessRegisterNumber = '1234567899';
      const result = await controller.businessNumberDuplicateCheck(params);
      expect(result.message).toBeNull();
    });
  });
  describe(`${TongPlacesController.name} tongPlaceNumberDuplicateCheck spec`, () => {
    let user: createTestUserResult;
    let tongPlace;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '1235678944';
      body.businessRegisterNumber = '1234567890';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '07024817821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;

      tongPlace = await service.createTongPlace(params);
    });
    it(`should return already use message`, async () => {
      const params = new TongPlaceNumberDuplicateCheckDto();
      params.tongPlaceNumber = '07024817821';
      const result = await controller.tongPlaceNumberDuplicateCheck(params);
      expect(result.message).toEqual('already used tong place number.');
    });
    it(`should return null`, async () => {
      const params = new TongPlaceNumberDuplicateCheckDto();
      params.tongPlaceNumber = '07024817822';
      const result = await controller.tongPlaceNumberDuplicateCheck(params);
      expect(result.message).toBeNull();
    });
  });
  describe(`${TongPlacesController.name} searchTongPlaceWithContractor spec`, () => {
    const dataSize = 10;
    let signInUser: createTestUserResult;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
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
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    it(`should return all tong places`, async () => {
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

      const query = new GetTongPlaceQueryDto();
      query.count = 100;
      query.page = 1;
      const result = await controller.searchTongPlaceWithContractor(
        query,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.tongPlace).toHaveLength(dataSize);
      expect(result.count).toEqual(dataSize);
      result.tongPlace.forEach((item) => {
        Object.entries(item).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
          expect(item.contractor).toBeDefined();
        });
      });
    });
    it(`should return keywordFilter tong places`, async () => {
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

      const query = new GetTongPlaceQueryDto();
      query.count = 100;
      query.page = 1;
      query.keyword = '88'; // 테헤란로 88길에서 88 검색
      const result = await controller.searchTongPlaceWithContractor(
        query,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.tongPlace).toHaveLength(1);
      expect(result.count).toEqual(1);
      expect(result.tongPlace[0].tongPlace.addressDetail).toMatch(/88/);
      Object.entries(result.tongPlace[0]).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
    });
  });
  describe(`${TongPlacesController.name} findTongPlace spec`, () => {
    const dataSize = 10;
    let signInUser: createTestUserResult;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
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
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    it(`should return success find tong place`, async () => {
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

      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlaceList[3].uuid;
      const result = await controller.findTongPlace(
        params,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.uuid).toEqual(tongPlaceList[3].uuid);
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
    });
    it(`should return NotFoundException`, async () => {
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

      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = generateUUID();
      let isError = null;
      try {
        await controller.findTongPlace(
          params,
          mockContext.switchToHttp().getRequest() as any,
        );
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
  describe(`${TongPlacesController.name} findTongPlaceWithPaymentMethod spec`, () => {
    const dataSize = 10;
    let signInUser: createTestUserResult;
    let tongPlaceList;
    let testSubscribePlan;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      const createSubscribePlanDto = new CreateSubscribePlanDto();
      createSubscribePlanDto.name = '테스트 결제 플랜';
      createSubscribePlanDto.description = '테스트 결제 플랜 설명';
      createSubscribePlanDto.duration = SubscriptionDuration.Annual;
      createSubscribePlanDto.price = 10000;
      testSubscribePlan = await subscribePlansService.createSubscribePlan(
        createSubscribePlanDto,
      );
      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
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
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    it(`should return success find tong place`, async () => {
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
      const successResponse =
        new GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse();
      successResponse.billingKey = 'testBillingKey123';
      successResponse.mid = 'testMerchantId';
      successResponse.customerKey = tongPlaceList[3].uuid;
      successResponse.method = '카드';
      successResponse.authenticatedAt = new Date().toISOString();
      successResponse.card = new TossCardInBillingDto();
      successResponse.card.number = '0666011100001111';
      successResponse.card.installmentPlanMonths = 0;
      successResponse.card.issuerCode = TossCardCodeEnum.W1;
      successResponse.card.cardType = TossPaymentCardTypeEnum.신용;
      successResponse.card.ownerType = TossPaymentCardOwnerTypeEnum.개인;
      successResponse.card.acquirerCode = TossCardCodeEnum.W1;
      jest
        .spyOn(paymentsService, 'requestBillingKey')
        .mockImplementation(() => {
          return Promise.resolve(successResponse);
        });
      const testBillingKeyQuery = new RequestBillingKeyQueryDto();
      const testBillingKeyParams = new RequestBillingKeyParamsDto();
      testBillingKeyQuery.customerKey = tongPlaceList[3].uuid;
      testBillingKeyQuery.authKey = 'testAuth';
      testBillingKeyParams.responseStatus =
        RequestBillingAuthResponseEnum.success;
      await controller.addPaymentMethod(
        testBillingKeyQuery,
        testBillingKeyParams,
      );
      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = tongPlaceList[3].uuid;
      const result = await controller.findTongPlaceWithPaymentMethod(
        params,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.tongPlace.uuid).toEqual(tongPlaceList[3].uuid);
      expect(result.paymentMethod).not.toBeNull();
      expect(result.paymentMethod.uuid).toBeDefined();
      expect(result.paymentMethod.method).toBeDefined();
      expect(result.paymentMethod.method.mid).toEqual(successResponse.mid);
      expect(result.paymentMethod.method.customerKey).toEqual(
        successResponse.customerKey,
      );
      expect(result.paymentMethod.method.method).toEqual(
        successResponse.method,
      );
      expect(result.paymentMethod.method.authenticatedAt).toEqual(
        successResponse.authenticatedAt,
      );
      expect(result.paymentMethod.method.card).toBeDefined();
      expect(result.paymentMethod.method.card.number).toEqual(
        successResponse.card.number,
      );
      expect(result.paymentMethod.method.card.installmentPlanMonths).toEqual(
        successResponse.card.installmentPlanMonths,
      );
      expect(result.paymentMethod.method.card.issuerCode).toEqual(
        successResponse.card.issuerCode,
      );
      expect(result.paymentMethod.method.card.cardType).toEqual(
        successResponse.card.cardType,
      );
      expect(result.paymentMethod.method.card.ownerType).toEqual(
        successResponse.card.ownerType,
      );
      expect(result.paymentMethod.method.card.acquirerCode).toEqual(
        successResponse.card.acquirerCode,
      );
      expect(result.tongPlace.uuid).toEqual(tongPlaceList[3].uuid);
      expect(result.paymentMethod.billingKey).not.toBeDefined();
      Object.entries(result).forEach(([key, value]) => {
        expect(key).not.toMatch(/__/);
      });
    });
    it(`should return NotFoundException`, async () => {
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

      const params = new FindTongPlaceDto();
      params.tongPlaceUUID = generateUUID();
      let isError = null;
      try {
        await controller.findTongPlace(
          params,
          mockContext.switchToHttp().getRequest() as any,
        );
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
  describe(`${TongPlacesController.name} addPaymentMethod spec`, () => {
    const dataSize = 10;
    let signInUser: createTestUserResult;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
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
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    it(`should return throw NotFoundException(Billing payment authentication information that does not exist.)`, async () => {
      const query = new RequestBillingKeyQueryDto();
      const params = new RequestBillingKeyParamsDto();
      query.customerKey = tongPlaceList[0].uuid;
      query.authKey = 'testAuth';
      params.responseStatus = RequestBillingAuthResponseEnum.success;
      let isError = null;
      try {
        await controller.addPaymentMethod(query, params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(
        'Billing payment authentication information that does not exist.',
      );
    });
    it(`should return success register paymentMethod`, async () => {
      const successResponse =
        new GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse();
      successResponse.billingKey = 'testBillingKey123';
      successResponse.mid = 'testMerchantId';
      successResponse.customerKey = tongPlaceList[0].uuid;
      successResponse.method = '카드';
      successResponse.authenticatedAt = new Date().toISOString();
      successResponse.card = new TossCardInBillingDto();
      successResponse.card.number = '0666011100001111';
      successResponse.card.installmentPlanMonths = 0;
      successResponse.card.issuerCode = TossCardCodeEnum.W1;
      successResponse.card.cardType = TossPaymentCardTypeEnum.신용;
      successResponse.card.ownerType = TossPaymentCardOwnerTypeEnum.개인;
      successResponse.card.acquirerCode = TossCardCodeEnum.W1;
      jest
        .spyOn(paymentsService, 'requestBillingKey')
        .mockImplementation(() => {
          return Promise.resolve(successResponse);
        });
      const query = new RequestBillingKeyQueryDto();
      const params = new RequestBillingKeyParamsDto();
      query.customerKey = tongPlaceList[0].uuid;
      query.authKey = 'testAuth';
      params.responseStatus = RequestBillingAuthResponseEnum.success;
      const result = await controller.addPaymentMethod(query, params);
      expect(result).toBeDefined();
      expect(result.statusCode).toEqual(301);
      expect(result.url).toBeDefined();
    });
  });
  describe(`${TongPlacesController.name} accessibleTongPlaceWithContractorAndAttendanceInfo spec`, () => {
    const dataSize = 5;
    let signInUser: createTestUserResult;
    let signInUser2: createTestUserResult;
    let tongPlaceList;
    let contractor;
    let team;
    let jobTitle;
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
        '01099998888',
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
      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서${v} 마포 상암`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
          body.affiliatedCompany = '(주)리모소속';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const files = {};
          return controller.createTongPlace(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return tongPlacePermissionsRepository.update(
            {
              user: Equal(signInUser.user.uuid),
              tongPlace: Equal(tongPlaceList[v].uuid),
            },
            { state: PERMISSION_STATE.ALLOWED },
          );
        }),
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);
      delete contractor.requestBusinessRegisterNumberImg;
      await Promise.all(
        Array.from({ length: 3 }, (k, v) => {
          const addContractorParams = new AddContractorToTongPlaceDto();
          addContractorParams.contractor = contractor as Contractor;
          addContractorParams.tongPlace = plainToInstance(
            TongPlace,
            tongPlaceList[v],
          );
          return service.addContractorToTongPlace(addContractorParams);
        }),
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

      const tongPlaceAttendanceBodyParams =
        new CreateTongPlaceAttendanceBodyDto({
          attendanceTime: new Date(),
          affiliatedCompany: contractor.name,
          attendanceApproved: false,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          tongPlaceUUID: tongPlaceList[3].uuid,
          contractorUUID: contractor.uuid,
        });
      const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
      tongPlaceAttendanceParams.body = tongPlaceAttendanceBodyParams;
      tongPlaceAttendanceParams.userUUID = signInUser.user.uuid;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
            tongPlaceAttendanceParams,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
    });
    it(`should return success accessible tong place list`, async () => {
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
      const result =
        await controller.accessibleTongPlaceWithContractorAndAttendanceInfo(
          mockContext.switchToHttp().getRequest() as any,
        );
      result.forEach(
        (item: {
          tongPlace: TongPlace;
          contractor: Contractor;
          attendanceInfo: TongPlaceAttendanceInfo;
          latestAttendance: TongPlaceAttendance;
        }) => {
          expect(item.tongPlace).toBeDefined();
          expect(item.contractor).toBeDefined();
          expect(item.attendanceInfo).toBeDefined();
          expect(item.latestAttendance).toBeDefined();
          if (
            item.tongPlace.uuid === tongPlaceList[3].uuid ||
            item.tongPlace.uuid === tongPlaceList[4].uuid
          ) {
            expect(item.contractor).toBeNull();
          } else {
            expect(item.contractor).toEqual(contractor);
          }
          if (item.tongPlace.uuid === tongPlaceList[3].uuid) {
            expect(item.attendanceInfo).not.toBeNull();
          } else {
            expect(item.attendanceInfo).toBeNull();
          }
        },
      );
    });
    it(`should return null find permission tong place list`, async () => {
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
      const result =
        await controller.accessibleTongPlaceWithContractorAndAttendanceInfo(
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result).toHaveLength(0);
    });
  });
  describe(`${TongPlacesController.name} accessibleAndNotAccessibleTongPlaceWithContractorAndAttendanceInfo spec`, () => {
    const dataSize = 5;
    let signInUser: createTestUserResult;
    let signInUser2: createTestUserResult;
    let tongPlaceList;
    let contractor;
    let team;
    let jobTitle;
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
        '01099998888',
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
      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreateTongPlaceBodyDto();
          body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
          body.name = `강서${v} 마포 상암`;
          body.placeImg = 'image.png';
          body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
          body.affiliatedCompany = '(주)리모소속';
          body.constructionStartDate = new Date('2023-12-13');
          body.constructionEndDate = new Date('2024-10-01');
          body.address = '서울특별시 강남구';
          body.addressDetail = '테헤란로77길';
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const files = {};
          return controller.createTongPlace(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return tongPlacePermissionsRepository.update(
            {
              user: Equal(signInUser.user.uuid),
              tongPlace: Equal(tongPlaceList[v].uuid),
            },
            { state: PERMISSION_STATE.ALLOWED },
          );
        }),
      );
      await tongPlacePermissionsRepository.update(
        {
          user: Equal(signInUser.user.uuid),
          tongPlace: Equal(tongPlaceList[3].uuid),
        },
        { state: PERMISSION_STATE.DISALLOWED },
      );
      const createTongPlacePermissionDto = new CreateTongPlacePermissionDto({
        state: PERMISSION_STATE.ALLOWED,
        role: USER_TYPE.VIEWER,
        userUUID: signInUser.user.uuid,
        tongPlaceUUID: tongPlaceList[0].uuid,
      });
      await tongPlacePermissionsService.createTongPlacePermission(
        createTongPlacePermissionDto,
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = signInUser.user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);
      delete contractor.requestBusinessRegisterNumberImg;
      await Promise.all(
        Array.from({ length: 3 }, (k, v) => {
          const addContractorParams = new AddContractorToTongPlaceDto();
          addContractorParams.contractor = contractor as Contractor;
          addContractorParams.tongPlace = plainToInstance(
            TongPlace,
            tongPlaceList[v],
          );
          return service.addContractorToTongPlace(addContractorParams);
        }),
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

      const tongPlaceAttendanceBodyParams =
        new CreateTongPlaceAttendanceBodyDto({
          attendanceTime: new Date(),
          affiliatedCompany: contractor.name,
          attendanceApproved: false,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.CONTRACTOR,
          tongPlaceUUID: tongPlaceList[3].uuid,
          contractorUUID: contractor.uuid,
        });
      const tongPlaceAttendanceParams = new CreateTongPlaceAttendanceDto();
      tongPlaceAttendanceParams.body = tongPlaceAttendanceBodyParams;
      tongPlaceAttendanceParams.userUUID = signInUser.user.uuid;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
            tongPlaceAttendanceParams,
            queryRunner,
          );
        },
        getSerializedErrorHandler(logger),
      );
    });
    it(`should return success accessible tong place list`, async () => {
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
      const result =
        await controller.accessibleAndNotAccessibleTongPlaceWithContractorAndAttendanceInfo(
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result.accessibleWithInfos).toHaveLength(dataSize);
      expect(result.tongPlacePermissions).toHaveLength(dataSize);
      result.accessibleWithInfos.forEach(
        (item: {
          tongPlace: TongPlace;
          contractor: Contractor;
          attendanceInfo: TongPlaceAttendanceInfo;
          latestAttendance: TongPlaceAttendance;
        }) => {
          expect(item.tongPlace).toBeDefined();
          expect(item.contractor).toBeDefined();
          expect(item.attendanceInfo).toBeDefined();
          expect(item.latestAttendance).toBeDefined();
          if (
            item.tongPlace.uuid === tongPlaceList[3].uuid ||
            item.tongPlace.uuid === tongPlaceList[4].uuid
          ) {
            expect(item.contractor).toBeNull();
          } else {
            expect(item.contractor).toEqual(contractor);
          }
          if (item.tongPlace.uuid === tongPlaceList[3].uuid) {
            expect(item.attendanceInfo).not.toBeNull();
          } else {
            expect(item.attendanceInfo).toBeNull();
          }
        },
      );
      result.tongPlacePermissions.forEach((item) => {
        expect(item.role).toEqual(USER_TYPE.OWNER);
      });
    });
    it(`should return success accessible tong place list with viewer`, async () => {
      // viewer 권한이 있는 tongPlace의 owner권한을 common member로 바꿔서 view가 나오는지 테스트
      await tongPlacePermissionsRepository.update(
        {
          user: Equal(signInUser.user.uuid),
          tongPlace: Equal(tongPlaceList[0].uuid),
          role: USER_TYPE.OWNER,
        },
        { role: USER_TYPE.COMMON_MEMBER },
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
      const result =
        await controller.accessibleAndNotAccessibleTongPlaceWithContractorAndAttendanceInfo(
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result.accessibleWithInfos).toHaveLength(dataSize);
      expect(result.tongPlacePermissions).toHaveLength(dataSize);
      result.accessibleWithInfos.forEach(
        (item: {
          tongPlace: TongPlace;
          contractor: Contractor;
          attendanceInfo: TongPlaceAttendanceInfo;
          latestAttendance: TongPlaceAttendance;
        }) => {
          expect(item.tongPlace).toBeDefined();
          expect(item.contractor).toBeDefined();
          expect(item.attendanceInfo).toBeDefined();
          expect(item.latestAttendance).toBeDefined();
          if (
            item.tongPlace.uuid === tongPlaceList[3].uuid ||
            item.tongPlace.uuid === tongPlaceList[4].uuid
          ) {
            expect(item.contractor).toBeNull();
          } else {
            expect(item.contractor).toEqual(contractor);
          }
          if (item.tongPlace.uuid === tongPlaceList[3].uuid) {
            expect(item.attendanceInfo).not.toBeNull();
          } else {
            expect(item.attendanceInfo).toBeNull();
          }
        },
      );
      const roles = result.tongPlacePermissions.map((item) => item.role);
      expect(roles.includes(USER_TYPE.VIEWER)).toBeTruthy();
    });
    it(`should return null find permission tong place list`, async () => {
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
      const result =
        await controller.accessibleAndNotAccessibleTongPlaceWithContractorAndAttendanceInfo(
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(result.accessibleWithInfos).toHaveLength(0);
      expect(result.tongPlacePermissions).toHaveLength(0);
    });
  });
  describe(`${TongPlacesController.name} modifyDefaultTongPlaceInformation spec`, () => {
    const dataSize = 10;
    let signInUser: createTestUserResult;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      jest
        .spyOn(tongPlaceStateProcessor, 'processTongPlaceStateQueue')
        .mockImplementation(() => {
          return Promise.resolve({
            message: 'tongPlaceStateProcessor success mocking.',
          });
        });
      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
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
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    it('should return modify tongPlace info(without other owner infos)', async () => {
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
      const findTongPlaceParamDto = new FindTongPlaceDto();
      findTongPlaceParamDto.tongPlaceUUID = tongPlaceList[0].uuid;
      const modifyTongPlaceBodyDto = new ModifyTongPlaceBodyDto();
      const oneDayAgoDate = addDays(new Date(), -1);
      const oneDayAfterDate = addDays(new Date(), 1);
      modifyTongPlaceBodyDto.name = '수정하기 현장이름';
      let result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.tongPlace).toBeDefined();
      expect(result.payment).toBeNull();
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
      modifyTongPlaceBodyDto.addressDetail = '수정하기 현장상세주소';
      result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
      modifyTongPlaceBodyDto.businessRegisterNumber = '1002323222';
      result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
      modifyTongPlaceBodyDto.constructionAmount = 1500000000;
      result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
      modifyTongPlaceBodyDto.constructionStartDate = oneDayAgoDate;
      result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
      modifyTongPlaceBodyDto.constructionEndDate = oneDayAfterDate;
      result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
      modifyTongPlaceBodyDto.contractorDunsNumber = '12389120409';
      result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
      modifyTongPlaceBodyDto.contractorName = '수정하기 시공사 이름';
      result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
      modifyTongPlaceBodyDto.tongPlaceNumber = '123123123';
      result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
      modifyTongPlaceBodyDto.useSystemLeave = false;
      result = await controller.modifyDefaultTongPlaceInformation(
        findTongPlaceParamDto,
        modifyTongPlaceBodyDto,
        { placeImg: undefined },
        mockContext.switchToHttp().getRequest() as any,
      );
      Object.entries(modifyTongPlaceBodyDto).forEach(([key, value]) => {
        expect(result.tongPlace[key]).toEqual(value);
      });
    });
  });
  describe(`${TongPlacesController.name} findTongPlaceOwnerAndCoOwner spec`, () => {
    const dataSize = 10;
    let ownerSignIn: createTestUserResult;
    let coOwner: createTestUserResult;
    let manager: createTestUserResult;
    let tongPlaceList;
    beforeEach(async () => {
      const testUserCreateResult = await Promise.all([
        createTestUser(usersController, multerService, redisService, true),
        createTestUser(
          usersController,
          multerService,
          redisService,
          false,
          '01012345678',
          '123456',
        ),
        createTestUser(
          usersController,
          multerService,
          redisService,
          false,
          '01059991239',
          '123456',
        ),
      ]);
      ownerSignIn = testUserCreateResult[0];
      coOwner = testUserCreateResult[1];
      manager = testUserCreateResult[2];
      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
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
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = ownerSignIn.user.uuid;
          return service.createTongPlace(params);
        }),
      );
      await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace) => {
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.OWNER;
          permissionParams.userUUID = ownerSignIn.user.uuid;
          permissionParams.providerUUID = ownerSignIn.user.uuid;
          permissionParams.tongPlaceUUID = tongPlace.uuid;
          return tongPlacePermissionsService.createTongPlacePermission(
            permissionParams,
          );
        }),
      );
      await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace) => {
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.CO_OWNER;
          permissionParams.userUUID = coOwner.uuid;
          permissionParams.providerUUID = ownerSignIn.user.uuid;
          permissionParams.tongPlaceUUID = tongPlace.uuid;
          return tongPlacePermissionsService.createTongPlacePermission(
            permissionParams,
          );
        }),
      );
      await Promise.all(
        tongPlaceList.map((tongPlace: TongPlace) => {
          const permissionParams = new CreateTongPlacePermissionDto();
          permissionParams.role = USER_TYPE.MANAGER;
          permissionParams.userUUID = manager.uuid;
          permissionParams.providerUUID = ownerSignIn.user.uuid;
          permissionParams.tongPlaceUUID = tongPlace.uuid;
          return tongPlacePermissionsService.createTongPlacePermission(
            permissionParams,
          );
        }),
      );
    });
    it("should return TongPlace's owner & CoOwner permission list", async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = ownerSignIn.accessToken;
      const decoded: any = verifyJWT(
        ownerSignIn.accessToken,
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
      const findTongPlaceParamDto = new FindTongPlaceDto();
      findTongPlaceParamDto.tongPlaceUUID = tongPlaceList[0].uuid;
      const findTongPlaceQueryDto = new FindResourcePermissionsQueryDto();
      findTongPlaceQueryDto.withCount = true;
      const result = await controller.findTongPlaceOwnerAndCoOwnerAndManager(
        findTongPlaceParamDto,
        findTongPlaceQueryDto,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.tongPlacePermissions.length).toEqual(3);
      expect(result.totalCount).toEqual(3);
    });
  });
  describe(`${TongPlacesController.name} orderSubscribePlan spec`, () => {
    const dataSize = 10;
    let signInUser: createTestUserResult;
    let tongPlaceList;
    let testSubscribePlan;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      const createSubscribePlanDto = new CreateSubscribePlanDto();
      createSubscribePlanDto.name = '테스트 결제 플랜';
      createSubscribePlanDto.description = '테스트 결제 플랜 설명';
      createSubscribePlanDto.duration = SubscriptionDuration.Annual;
      createSubscribePlanDto.price = 10000;
      testSubscribePlan = await subscribePlansService.createSubscribePlan(
        createSubscribePlanDto,
      );
      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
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
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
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
      const successResponse =
        new GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse();
      successResponse.billingKey = 'testBillingKey123';
      successResponse.mid = 'testMerchantId';
      successResponse.customerKey = tongPlaceList[0].uuid;
      successResponse.method = '카드';
      successResponse.authenticatedAt = new Date().toISOString();
      successResponse.card = new TossCardInBillingDto();
      successResponse.card.number = '0666011100001111';
      successResponse.card.installmentPlanMonths = 0;
      successResponse.card.issuerCode = TossCardCodeEnum.W1;
      successResponse.card.cardType = TossPaymentCardTypeEnum.신용;
      successResponse.card.ownerType = TossPaymentCardOwnerTypeEnum.개인;
      successResponse.card.acquirerCode = TossCardCodeEnum.W1;
      jest
        .spyOn(paymentsService, 'requestBillingKey')
        .mockImplementation(() => {
          return Promise.resolve(successResponse);
        });
      const testBillingKeyQuery = new RequestBillingKeyQueryDto();
      const testBillingKeyParams = new RequestBillingKeyParamsDto();
      testBillingKeyQuery.customerKey = tongPlaceList[0].uuid;
      testBillingKeyQuery.authKey = 'testAuth';
      testBillingKeyParams.responseStatus =
        RequestBillingAuthResponseEnum.success;
      await controller.addPaymentMethod(
        testBillingKeyQuery,
        testBillingKeyParams,
      );
    });
    it(`should return created payment.`, async () => {
      const params = new OrderSubscribePlanParamsDto();
      params.tongPlaceUUID = tongPlaceList[0].uuid;
      params.subscribePlanUUID = testSubscribePlan.uuid;
      const result = await controller.orderSubscribePlan(params);
      expect(result).toBeDefined();
    });
  });
  describe.skip(`${TongPlacesController.name} searchParticipatedUsers spec`, () => {
    const dataSize = 10;
    let signInUser: createTestUserResult;
    let tongPlaceList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );

      tongPlaceList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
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
          body.addressDetail = `테헤란로${v}${v}길`;
          body.tongPlaceNumber = '070-2481-7821';
          body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
          body.constructionAmount = 15;
          const params = new CreateTongPlaceDto();
          params.body = body;
          params.ownerUUID = signInUser.user.uuid;
          return service.createTongPlace(params);
        }),
      );
    });
    it('should return found list 0(테스트 데이터 생성안해놨음.)', async () => {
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
      const findTongPlaceDto = new FindTongPlaceDto();
      findTongPlaceDto.tongPlaceUUID = tongPlaceList[0].uuid;
      const searchResourcePermissionsWithKeywordQueryDto =
        new SearchResourcePermissionsWithKeywordQueryDto();
      searchResourcePermissionsWithKeywordQueryDto.withCount = true;
      searchResourcePermissionsWithKeywordQueryDto.keyword = '';
      const permissions = await controller.searchParticipatedUsers(
        findTongPlaceDto,
        searchResourcePermissionsWithKeywordQueryDto,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(permissions).toBeDefined();
    });
  });
});
