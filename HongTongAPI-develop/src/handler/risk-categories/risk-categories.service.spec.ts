import { RiskCategoriesService } from './risk-categories.service';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { delay, Queue } from 'bullmq';
import { UsersController } from '../users/users.controller';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { PaymentsService } from '../payments/payments.service';
import { SubscribePlansService } from '../subscribe-plans/subscribe-plans.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { AttendancesService } from '../attendances/attendances.service';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorsService } from '../contractors/contractors.service';
import { TeamsService } from '../teams/teams.service';
import { JobTitlesService } from '../job-titles/job-titles.service';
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
import { RiskMetaMajorCategory } from './entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from './entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from './entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from './entities/risk-meta-counter-measure-category.entity';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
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
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { TongPlacesModule } from '../tong-places/tong-places.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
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
  DEFAULT_RISK_META_CATEGORY_TEMPLATES,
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
  TONG_PLACE_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_MAJOR_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_RISK_FACTOR_CATEGORY_REPOSITORY,
  TONG_PLACE_RISK_SUB_CATEGORY_REPOSITORY,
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
import { ContractorRiskMajorCategory } from './entities/contractor-risk-major-category.entity';
import { ContractorRiskSubCategory } from './entities/contractor-risk-sub-category.entity';
import { ContractorRiskRiskFactorCategory } from './entities/contractor-risk-risk-factor-category.entity';
import { ContractorRiskCounterMeasureCategory } from './entities/contractor-risk-counter-measure-category.entity';
import * as ExcelJS from 'exceljs';
import * as Path from 'path';
import { join } from 'path';
import { PREPARE_RISK_CATEGORY_TEMPLATE_XLSX_V1_TEST_FILE_NAME } from '../../constants/PreparedTemplateFileConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { map } from 'lodash';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import {
  RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
  RiskCategoriesDefaultTemplatesProviderFactoryResultType,
} from './risk-categories-default-templates.provider';
import mongoose, { Model } from 'mongoose';
import { MongodbModule } from '../../mongo-database/mongodb.module';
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
} from './schemas/risk-category-item.schema';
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
  CreateDefaultContractorRiskCategoryParamsDto,
  CreateDefaultTongPlaceRiskCategoryParamsDto,
} from './dto/create-risk-category.dto';
import { documentsProviders } from '../../group-providers/documents.providers';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import {
  DeleteContractorRiskMajorCategoryDto,
  DeleteTongPlaceRiskMajorCategoryDto,
} from '../documents/dto/delete-risk-category.dto';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { TongPlaceRiskMajorCategory } from './entities/tong-place-risk-major-category.entity';
import { TongPlaceRiskSubCategory } from './entities/tong-place-risk-sub-category.entity';
import { TongPlaceRiskRiskFactorCategory } from './entities/tong-place-risk-risk-factor-category.entity';
import { TongPlaceRiskCounterMeasureCategory } from './entities/tong-place-risk-counter-measure-category.entity';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe(`${RiskCategoriesService.name} spec`, () => {
  let controller: TongPlacesController;
  let service: TongPlacesService;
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

  let riskCategoriesService: RiskCategoriesService;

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
  let jobTitlesRepository: Repository<JobTitle>;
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

  let tongPlaceRiskMajorCategoryRepository: Repository<TongPlaceRiskMajorCategory>;
  let tongPlaceRiskSubCategoryRepository: Repository<TongPlaceRiskSubCategory>;
  let tongPlaceRiskRiskFactorCategoryRepository: Repository<TongPlaceRiskRiskFactorCategory>;
  let tongPlaceRiskCounterMeasureCategoryRepository: Repository<TongPlaceRiskCounterMeasureCategory>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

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
      ],
      imports: [
        DatabaseModule,
        MongodbModule.forRootAsync(
          [join(process.cwd(), '**', '*.schema{.ts}')],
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

    riskCategoriesService = module.get<RiskCategoriesService>(
      RiskCategoriesService,
    );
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

    riskCategoryDefaultTemplates =
      module.get<RiskCategoriesDefaultTemplatesProviderFactoryResultType>(
        DEFAULT_RISK_META_CATEGORY_TEMPLATES,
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

    tongPlaceRiskMajorCategoryRepository = module.get<
      Repository<TongPlaceRiskMajorCategory>
    >(TONG_PLACE_RISK_MAJOR_CATEGORY_REPOSITORY);
    tongPlaceRiskSubCategoryRepository = module.get<
      Repository<TongPlaceRiskSubCategory>
    >(TONG_PLACE_RISK_SUB_CATEGORY_REPOSITORY);
    tongPlaceRiskRiskFactorCategoryRepository = module.get<
      Repository<TongPlaceRiskRiskFactorCategory>
    >(TONG_PLACE_RISK_RISK_FACTOR_CATEGORY_REPOSITORY);
    tongPlaceRiskCounterMeasureCategoryRepository = module.get<
      Repository<TongPlaceRiskCounterMeasureCategory>
    >(TONG_PLACE_RISK_COUNTER_MEASURE_CATEGORY_REPOSITORY);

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
    ]);
    await delay(300);
    await Promise.all([
      paymentProcessor.worker.close(),
      attendanceProcessor.worker.close(),
      tongPlaceStateProcessor.worker.close(),
      userRemoveProcessor.worker.close(),
      initializationProcessor.worker.close(),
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

    await tongPlaceRiskMajorCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlaceRiskSubCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlaceRiskRiskFactorCategoryRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlaceRiskCounterMeasureCategoryRepository.delete({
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
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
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

    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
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
  describe('Default Template findManyOptions', () => {
    let provider;
    let defaultMetaMajorCategories;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    beforeEach(async () => {
      const HEADER_ROW_NUMBER = 1;
      const workbook = new ExcelJS.Workbook();
      const path = Path.resolve(
        __dirname,
        './templates/',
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
            const subCategoryValue = row.values[2];
            const riskFactorCategoryValue = row.values[3];
            const counterMeasureValue = row.values[4];
            categoryMap[majorCategoryValue] = {};
          });
          sheet.eachRow(function (row, rowNumber) {
            if (HEADER_ROW_NUMBER >= rowNumber) return;
            const majorCategoryValue = row.values[1];
            const subCategoryValue = row.values[2];
            const riskFactorCategoryValue = row.values[3];
            const counterMeasureValue = row.values[4];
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
      defaultMetaMajorCategories = await riskMetaMajorCategoryRepository.find(
        RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
      );
      jest
        .spyOn(riskCategoryDefaultTemplates, 'get')
        .mockImplementation(() => defaultMetaMajorCategories);
      // defaultMetaMajorCategories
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
      tongPlace = await controller.createTongPlace(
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
      await controller.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      // 다른 유저의 기존 시공사로 현장 생성
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = user.accessToken;
      const decoded2: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      tongPlace2 = await controller.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
    });
    it('should find default templates', async () => {
      const defaultMetaMajorCategories =
        await riskMetaMajorCategoryRepository.find(
          RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
        );
      expect(defaultMetaMajorCategories).toBeDefined();
      defaultMetaMajorCategories.forEach((riskMetaMajorCategory) => {
        expect(riskMetaMajorCategory.id).toBeDefined();
        expect(riskMetaMajorCategory.uuid).toBeDefined();
        expect(riskMetaMajorCategory.text).not.toBeNull();
        expect(riskMetaMajorCategory.subCategories).toBeDefined();
        expect(riskMetaMajorCategory.subCategories).not.toBeNull();
        riskMetaMajorCategory.subCategories.forEach((riskMetaSubCategory) => {
          expect(riskMetaSubCategory.id).toBeDefined();
          expect(riskMetaSubCategory.uuid).toBeDefined();
          expect(riskMetaSubCategory.text).not.toBeNull();
          expect(riskMetaSubCategory.majorCategory).not.toBeDefined();
          expect(riskMetaSubCategory.majorCategoryUUID).not.toBeDefined();
          expect(riskMetaSubCategory.riskFactors).toBeDefined();
          expect(riskMetaSubCategory.riskFactors).not.toBeNull();
          riskMetaSubCategory.riskFactors.forEach((riskMetaRiskFactor) => {
            expect(riskMetaRiskFactor.id).toBeDefined();
            expect(riskMetaRiskFactor.uuid).toBeDefined();
            expect(riskMetaRiskFactor.text).not.toBeNull();
            expect(riskMetaRiskFactor.subCategory).not.toBeDefined();
            expect(riskMetaRiskFactor.subCategoryUUID).not.toBeDefined();
            expect(riskMetaRiskFactor.counterMeasures).toBeDefined();
            expect(riskMetaRiskFactor.counterMeasures).not.toBeNull();
            riskMetaRiskFactor.counterMeasures.forEach(
              (riskMetaCounterMeasure) => {
                expect(riskMetaCounterMeasure.id).toBeDefined();
                expect(riskMetaCounterMeasure.uuid).toBeDefined();
                expect(riskMetaCounterMeasure.text).not.toBeNull();
                expect(riskMetaCounterMeasure.riskFactor).not.toBeDefined();
                expect(
                  riskMetaCounterMeasure.riskFactorCategoryUUID,
                ).not.toBeDefined();
              },
            );
          });
        });
      });
    });
    it('should create default template for contractor', async () => {
      const createDefaultContractorRiskCategoryParamsDto =
        new CreateDefaultContractorRiskCategoryParamsDto();

      createDefaultContractorRiskCategoryParamsDto.contractorUUID =
        contractor.uuid;
      createDefaultContractorRiskCategoryParamsDto.default = true;
      const result = await riskCategoriesService.saveDefaultAllRiskCategories(
        createDefaultContractorRiskCategoryParamsDto,
      );
      const created = await contractorRiskMajorCategoryRepository.find({
        where: {
          contractorUUID: contractor.uuid,
        },
        relations: {
          subCategories: {
            riskFactors: {
              counterMeasures: true,
            },
          },
        },
      });
      expect(result).toBeDefined();
      expect(created[0]).toBeDefined();
      expect(created[0].subCategories).toBeDefined();
    });
  });
  describe('deleteContractorRiskMajorCategory', () => {
    let provider;
    let defaultMetaMajorCategories;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let contractorRiskMajorCategories;
    beforeEach(async () => {
      const HEADER_ROW_NUMBER = 1;
      const workbook = new ExcelJS.Workbook();
      const path = Path.resolve(
        __dirname,
        './templates/',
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
            const subCategoryValue = row.values[2];
            const riskFactorCategoryValue = row.values[3];
            const counterMeasureValue = row.values[4];
            categoryMap[majorCategoryValue] = {};
          });
          sheet.eachRow(function (row, rowNumber) {
            if (HEADER_ROW_NUMBER >= rowNumber) return;
            const majorCategoryValue = row.values[1];
            const subCategoryValue = row.values[2];
            const riskFactorCategoryValue = row.values[3];
            const counterMeasureValue = row.values[4];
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
      defaultMetaMajorCategories = await riskMetaMajorCategoryRepository.find(
        RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
      );
      jest
        .spyOn(riskCategoryDefaultTemplates, 'get')
        .mockImplementation(() => defaultMetaMajorCategories);
      // defaultMetaMajorCategories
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
      tongPlace = await controller.createTongPlace(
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
      await controller.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      // 다른 유저의 기존 시공사로 현장 생성
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = user.accessToken;
      const decoded2: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      tongPlace2 = await controller.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
      const createDefaultContractorRiskCategoryParamsDto =
        new CreateDefaultContractorRiskCategoryParamsDto();

      createDefaultContractorRiskCategoryParamsDto.contractorUUID =
        contractor.uuid;
      createDefaultContractorRiskCategoryParamsDto.default = true;
      contractorRiskMajorCategories =
        await riskCategoriesService.saveDefaultAllRiskCategories(
          createDefaultContractorRiskCategoryParamsDto,
        );
    });
    it('should return removed majorCategory(With Nested categories)', async () => {
      await Promise.all([
        contractorRiskMajorCategoryRepository.update(
          { uuid: Not(IsNull()) },
          { default: false },
        ),
        contractorRiskSubCategoryRepository.update(
          { uuid: Not(IsNull()) },
          { default: false },
        ),
        contractorRiskRiskFactorCategoryRepository.update(
          { uuid: Not(IsNull()) },
          { default: false },
        ),
        contractorRiskCounterMeasureCategoryRepository.update(
          { uuid: Not(IsNull()) },
          { default: false },
        ),
      ]);
      const relationRiskMajorCategory =
        await contractorRiskMajorCategoryRepository.findOne({
          where: {
            uuid: contractorRiskMajorCategories[0].uuid,
            contractorUUID: contractorRiskMajorCategories[0].contractorUUID,
          },
          relations: {
            subCategories: {
              riskFactors: {
                counterMeasures: true,
              },
            },
          },
        });
      const params = new DeleteContractorRiskMajorCategoryDto({
        contractorUUID: relationRiskMajorCategory.contractorUUID,
        majorCategoryUUID: relationRiskMajorCategory.uuid,
      });
      const deleteResult =
        await riskCategoriesService.deleteContractorRiskMajorCategory(params);
      expect(deleteResult).toBeDefined();
      expect(deleteResult.majorCategory).toBeDefined();
      expect(deleteResult.majorCategory.uuid).toEqual(
        relationRiskMajorCategory.uuid,
      );
      expect(deleteResult.majorCategory.deletedAt).not.toBeNull();
      const result = await contractorRiskSubCategoryRepository.find({
        where: { majorCategoryUUID: deleteResult.majorCategory.uuid },
        relations: {
          riskFactors: {
            counterMeasures: true,
          },
        },
        withDeleted: true,
      });
      expect(result.length).toEqual(1);
      result.forEach((subCategory) => {
        expect(subCategory.deletedAt).toBeInstanceOf(Date);
        subCategory.riskFactors.forEach((riskFactor) => {
          expect(riskFactor.deletedAt).toBeInstanceOf(Date);
          riskFactor.counterMeasures.forEach((counterMeasure) => {
            expect(counterMeasure.deletedAt).toBeInstanceOf(Date);
          });
        });
      });
    });
    it(`should throw BadRequestException(${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid. Default Item Can't remove)`, async () => {
      const relationRiskMajorCategory =
        await contractorRiskMajorCategoryRepository.findOne({
          where: {
            uuid: contractorRiskMajorCategories[0].uuid,
            contractorUUID: contractorRiskMajorCategories[0].contractorUUID,
          },
          relations: {
            subCategories: {
              riskFactors: {
                counterMeasures: true,
              },
            },
          },
        });
      const params = new DeleteContractorRiskMajorCategoryDto({
        contractorUUID: relationRiskMajorCategory.contractorUUID,
        majorCategoryUUID: relationRiskMajorCategory.uuid,
      });
      let isError = null;
      try {
        await riskCategoriesService.deleteContractorRiskMajorCategory(params);
      } catch (e) {
        console.log(e);
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid. Default Item Can't remove`,
      );
    });
  });
  describe('deleteTongPlaceRiskMajorCategory', () => {
    let provider;
    let defaultMetaMajorCategories;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let tongPlaceRiskMajorCategories;
    beforeEach(async () => {
      const HEADER_ROW_NUMBER = 1;
      const workbook = new ExcelJS.Workbook();
      const path = Path.resolve(
        __dirname,
        './templates/',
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
            const subCategoryValue = row.values[2];
            const riskFactorCategoryValue = row.values[3];
            const counterMeasureValue = row.values[4];
            categoryMap[majorCategoryValue] = {};
          });
          sheet.eachRow(function (row, rowNumber) {
            if (HEADER_ROW_NUMBER >= rowNumber) return;
            const majorCategoryValue = row.values[1];
            const subCategoryValue = row.values[2];
            const riskFactorCategoryValue = row.values[3];
            const counterMeasureValue = row.values[4];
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
      console.time(DEFAULT_RISK_META_CATEGORY_TEMPLATES);
      defaultMetaMajorCategories = await riskMetaMajorCategoryRepository.find(
        RISK_META_CATEGORIES_DEFAULT_TEMPLATE_FIND_MANY_OPTIONS,
      );
      jest
        .spyOn(riskCategoryDefaultTemplates, 'get')
        .mockImplementation(() => defaultMetaMajorCategories);
      console.timeEnd(DEFAULT_RISK_META_CATEGORY_TEMPLATES);
      // defaultMetaMajorCategories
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
      tongPlace = await controller.createTongPlace(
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
      await controller.changeTongPlaceAllowState(
        updateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );

      // 다른 유저의 기존 시공사로 현장 생성
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = user.accessToken;
      const decoded2: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      tongPlace2 = await controller.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
      const createDefaultTongPlaceRiskCategoryParamsDto =
        new CreateDefaultTongPlaceRiskCategoryParamsDto();

      createDefaultTongPlaceRiskCategoryParamsDto.tongPlaceUUID =
        tongPlace.uuid;
      createDefaultTongPlaceRiskCategoryParamsDto.default = true;
      tongPlaceRiskMajorCategories =
        await riskCategoriesService.saveDefaultAllRiskCategories(
          createDefaultTongPlaceRiskCategoryParamsDto,
        );
    });
    it('should return removed majorCategory(With Nested categories)', async () => {
      await Promise.all([
        tongPlaceRiskMajorCategoryRepository.update(
          { uuid: Not(IsNull()) },
          { default: false },
        ),
        tongPlaceRiskSubCategoryRepository.update(
          { uuid: Not(IsNull()) },
          { default: false },
        ),
        tongPlaceRiskRiskFactorCategoryRepository.update(
          { uuid: Not(IsNull()) },
          { default: false },
        ),
        tongPlaceRiskCounterMeasureCategoryRepository.update(
          { uuid: Not(IsNull()) },
          { default: false },
        ),
      ]);
      const relationRiskMajorCategory =
        await tongPlaceRiskMajorCategoryRepository.findOne({
          where: {
            uuid: tongPlaceRiskMajorCategories[0].uuid,
            tongPlaceUUID: tongPlaceRiskMajorCategories[0].tongPlaceUUID,
          },
          relations: {
            subCategories: {
              riskFactors: {
                counterMeasures: true,
              },
            },
          },
        });
      const params = new DeleteTongPlaceRiskMajorCategoryDto({
        tongPlaceUUID: relationRiskMajorCategory.tongPlaceUUID,
        majorCategoryUUID: relationRiskMajorCategory.uuid,
      });
      const deleteResult =
        await riskCategoriesService.deleteTongPlaceRiskMajorCategory(params);
      expect(deleteResult).toBeDefined();
      expect(deleteResult.majorCategory).toBeDefined();
      expect(deleteResult.majorCategory.uuid).toEqual(
        relationRiskMajorCategory.uuid,
      );
      expect(deleteResult.majorCategory.deletedAt).not.toBeNull();
      const result = await tongPlaceRiskSubCategoryRepository.find({
        where: { majorCategoryUUID: deleteResult.majorCategory.uuid },
        relations: {
          riskFactors: {
            counterMeasures: true,
          },
        },
        withDeleted: true,
      });
      expect(result.length).toEqual(1);
      result.forEach((subCategory) => {
        expect(subCategory.deletedAt).toBeInstanceOf(Date);
        subCategory.riskFactors.forEach((riskFactor) => {
          expect(riskFactor.deletedAt).toBeInstanceOf(Date);
          riskFactor.counterMeasures.forEach((counterMeasure) => {
            expect(counterMeasure.deletedAt).toBeInstanceOf(Date);
          });
        });
      });
    });
    it(`should throw BadRequestException(${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid. Default Item Can't remove)`, async () => {
      const relationRiskMajorCategory =
        await tongPlaceRiskMajorCategoryRepository.findOne({
          where: {
            uuid: tongPlaceRiskMajorCategories[0].uuid,
            tongPlaceUUID: tongPlaceRiskMajorCategories[0].contractorUUID,
          },
          relations: {
            subCategories: {
              riskFactors: {
                counterMeasures: true,
              },
            },
          },
        });
      const params = new DeleteTongPlaceRiskMajorCategoryDto({
        tongPlaceUUID: relationRiskMajorCategory.tongPlaceUUID,
        majorCategoryUUID: relationRiskMajorCategory.uuid,
      });
      let isError = null;
      try {
        await riskCategoriesService.deleteTongPlaceRiskMajorCategory(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} invalid major category uuid. Default Item Can't remove`,
      );
    });
  });
});
