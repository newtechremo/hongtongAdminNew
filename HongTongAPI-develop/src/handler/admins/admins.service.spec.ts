import { Test, TestingModule } from '@nestjs/testing';
import { AdminsController } from './admins.controller';
import { AdminsService } from './admins.service';
import { UsersController } from '../users/users.controller';
import { usersProviders } from '../../group-providers/users.providers';
import { DatabaseModule } from '../../database/database.module';
import { AdminsModule } from './admins.module';
import { HttpService } from '@nestjs/axios';
import { join } from 'path';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import {
  AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY,
  CONSENT_LINKS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  CONTRACTOR_ATTENDANCES_REPOSITORY,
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
  TEAM_PERMISSION_PROFILES_REPOSITORY,
  TEAM_PERMISSIONS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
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
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { app } from 'firebase-admin';
import { User } from '../users/entities/user.entity';
import { Queue } from 'bullmq';
import mongoose, { Model } from 'mongoose';
import { delay } from 'rxjs';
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
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { Profile } from '../profiles/entities/profile.entity';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { attendanceCountsProviders } from '../../group-providers/attendance-counts.provider';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { authTemporaryAuthorizationCodesProviders } from '../../group-providers/auth-temporary-authorization-code.providers';
import { contractorAttendanceCountsProviders } from '../../group-providers/contractor-attendance-counts.provider';
import { contractorAttendancesProviders } from '../../group-providers/contractor-attendances.providers';
import { contractorJobTitlesProviders } from '../../group-providers/contractor-job-titles.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { jobTitlesProviders } from '../../group-providers/job-titles.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyAttendanceCountsProviders } from '../../group-providers/partner-company-attendance-counts.providers';
import { partnerCompanyAttendanceInfosProviders } from '../../group-providers/partner-company-attendance-infos.providers';
import { partnerCompanyAttendancesProviders } from '../../group-providers/partner-company-attendances.providers';
import { partnerCompanyJoinToTongPlacesProviders } from '../../group-providers/partner-company-join-to-tong-places.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlaceAttendanceCountsProviders } from '../../group-providers/tong-place-attendance-counts.providers';
import { tongPlaceAttendanceInfosProviders } from '../../group-providers/tong-place-attendance-infos.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { tongPlaceJobTitlesProviders } from '../../group-providers/tong-place-job-titles.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { AuthTemporaryAuthorizationCodeService } from '../auth-temporary-authorization-code/auth-temporary-authorization-code.service';
import { AuthTemporaryAuthorizationCode } from '../auth-temporary-authorization-code/entities/auth-temporary-authorization-code.entity';
import { ConsentLinksService } from '../consent-links/consent-links.service';
import { ConsentLink } from '../consent-links/entities/consent-link.entity';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { ContractorAttendanceInfosController } from '../contractor-attendance-infos/contractor-attendance-infos.controller';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendancesController } from '../contractor-attendances/contractor-attendances.controller';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { ContractorsController } from '../contractors/contractors.controller';
import { ContractorsService } from '../contractors/contractors.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JobTitlesController } from '../job-titles/job-titles.controller';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendanceInfosController } from '../partner-company-attendance-infos/partner-company-attendance-infos.controller';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendancesController } from '../partner-company-attendances/partner-company-attendances.controller';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { PermissionsService } from '../permissions/permissions.service';
import { ProfilesService } from '../profiles/profiles.service';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { TeamPermissionProfile } from '../team-permission-profiles/entities/team-permission-profile.entity';
import { TeamPermission } from '../team-permissions/entities/team-permission.entity';
import { Team } from '../teams/entities/team.entity';
import { TeamsController } from '../teams/teams.controller';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendanceInfosController } from '../tong-place-attendance-infos/tong-place-attendance-infos.controller';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { adminsProviders } from '../../group-providers/admins.providers';
import {
  DAUPeriodDto,
  DAUQueryDto,
  MAUPeriodDto,
  MAUQueryDto,
  YAUPeriodDto,
  YAUQueryDto,
} from './dto/admins.dto';
import { google } from 'googleapis';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { createTestUser } from '../../utils/TestUtil';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { RemoLogger } from '../../logger/RemoLogger';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import * as fs from 'fs';
import * as util from 'util';
import {
  InsertConstructionTypesFromExcelDto,
  InsertConstructionTypesFromExcelToContractorDto,
} from './dto/upsert-construction-types.dto';
import { RiskCategoriesService } from '../risk-categories/risk-categories.service';
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from '../risk-categories/entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from '../risk-categories/entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from '../risk-categories/entities/risk-meta-counter-measure-category.entity';
import { ContractorRiskMajorCategory } from '../risk-categories/entities/contractor-risk-major-category.entity';
import { ContractorRiskSubCategory } from '../risk-categories/entities/contractor-risk-sub-category.entity';
import { ContractorRiskRiskFactorCategory } from '../risk-categories/entities/contractor-risk-risk-factor-category.entity';
import { ContractorRiskCounterMeasureCategory } from '../risk-categories/entities/contractor-risk-counter-measure-category.entity';
import { TongPlaceRiskMajorCategory } from '../risk-categories/entities/tong-place-risk-major-category.entity';
import { TongPlaceRiskSubCategory } from '../risk-categories/entities/tong-place-risk-sub-category.entity';
import { TongPlaceRiskRiskFactorCategory } from '../risk-categories/entities/tong-place-risk-risk-factor-category.entity';
import { TongPlaceRiskCounterMeasureCategory } from '../risk-categories/entities/tong-place-risk-counter-measure-category.entity';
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
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

const readFile = util.promisify(fs.readFile);
jest.mock('googleapis');

describe('AdminsService', () => {
  let controller: AdminsController;
  let service: AdminsService;
  let usersController: UsersController;
  let dataSource: DataSource;
  let module: TestingModule;
  let fcmApp: App;
  let httpService: HttpService;
  let authTemporaryAuthorizationCodeService: AuthTemporaryAuthorizationCodeService;
  let contractorsController: ContractorsController;
  let contractorAttendancesController: ContractorAttendancesController;
  let contractorAttendanceInfosController: ContractorAttendanceInfosController;
  let partnerCompaniesController: PartnerCompaniesController;
  let partnerCompanyAttendancesController: PartnerCompanyAttendancesController;
  let partnerCompanyAttendanceInfosController: PartnerCompanyAttendanceInfosController;
  let tongPlacesController: TongPlacesController;
  let tongPlaceAttendancesController: TongPlaceAttendancesController;
  let tongPlaceAttendanceInfosController: TongPlaceAttendanceInfosController;
  let teamsController: TeamsController;
  let jobTitlesController: JobTitlesController;

  let profilesService: ProfilesService;
  let redisService: RedisService;
  let redis: Redis;
  let multerService: MulterService;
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
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let permissionsService: PermissionsService;
  let consentLinksService: ConsentLinksService;
  let riskCategoriesService: RiskCategoriesService;

  let consentLinksRepository: Repository<ConsentLink>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let authCodesRepository: Repository<AuthTemporaryAuthorizationCode>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceCountsRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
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
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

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

  let logger: RemoLogger;
  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        UsersController,
        AdminsController,
        ContractorsController,
        ContractorAttendancesController,
        ContractorAttendanceInfosController,
        PartnerCompaniesController,
        PartnerCompanyAttendancesController,
        PartnerCompanyAttendanceInfosController,
        TongPlacesController,
        TongPlaceAttendancesController,
        TongPlaceAttendanceInfosController,
        TeamsController,
        JobTitlesController,
      ],
      providers: [
        ...adminsProviders,
        ...usersProviders,
        ...profilesProviders,
        ...authTemporaryAuthorizationCodesProviders,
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
        RemoLoggerModule.register(new Logger(AdminsModule.name)),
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
    service = module.get<AdminsService>(AdminsService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    httpService = module.get<HttpService>(HttpService);
    usersController = module.get<UsersController>(UsersController);
    authTemporaryAuthorizationCodeService =
      module.get<AuthTemporaryAuthorizationCodeService>(
        AuthTemporaryAuthorizationCodeService,
      );
    contractorsController = module.get<ContractorsController>(
      ContractorsController,
    );
    contractorAttendancesController =
      module.get<ContractorAttendancesController>(
        ContractorAttendancesController,
      );
    contractorAttendanceInfosController =
      module.get<ContractorAttendanceInfosController>(
        ContractorAttendanceInfosController,
      );
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    partnerCompanyAttendancesController =
      module.get<PartnerCompanyAttendancesController>(
        PartnerCompanyAttendancesController,
      );
    partnerCompanyAttendanceInfosController =
      module.get<PartnerCompanyAttendanceInfosController>(
        PartnerCompanyAttendanceInfosController,
      );
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    tongPlaceAttendancesController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    tongPlaceAttendanceInfosController =
      module.get<TongPlaceAttendanceInfosController>(
        TongPlaceAttendanceInfosController,
      );
    teamsController = module.get<TeamsController>(TeamsController);
    jobTitlesController = module.get<JobTitlesController>(JobTitlesController);

    profilesService = module.get<ProfilesService>(ProfilesService);
    redisService = module.get<RedisService>(RedisService);
    redis = module.get<Redis>(REDIS);
    multerService = module.get<MulterService>(MulterService);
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
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    consentLinksService = module.get<ConsentLinksService>(ConsentLinksService);
    riskCategoriesService = module.get<RiskCategoriesService>(
      RiskCategoriesService,
    );

    consentLinksRepository = module.get<Repository<ConsentLink>>(
      CONSENT_LINKS_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    authCodesRepository = module.get<
      Repository<AuthTemporaryAuthorizationCode>
    >(AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY);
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
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);

    await authCodesRepository.delete({ uuid: Not(IsNull()) });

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
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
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

  describe('Validate Google API data spec', () => {
    let runReportMock: jest.Mock;

    beforeEach(async () => {
      const analyticsdataMock = {
        properties: {
          runReport: jest.fn(),
        },
      };
      (google.analyticsdata as jest.Mock).mockReturnValue(analyticsdataMock);
      runReportMock = analyticsdataMock.properties.runReport;
    });

    it('validateResponseData spec', async () => {
      const data = {
        rows: [
          {
            dimensionValues: [{ value: '2024-10-01' }],
            metricValues: [{ value: '100' }],
          },
          {
            dimensionValues: [{ value: '2024-10-02' }],
            metricValues: [{ value: '150' }],
          },
        ],
      };
      const result = await service.validateResponseData(data);
      expect(result).toBeDefined();
      expect(result).not.toBeNull();

      const undefined = {};
      const result2 = await service.validateResponseData(undefined);
      expect(result2).toBeDefined();
      expect(result2).not.toBeNull();
    });

    it('validateResponseDate with real DAU data type', async () => {
      const data = {
        dimensionHeaders: [{ name: 'date' }],
        metricHeaders: [{ name: 'activeUsers', type: 'TYPE_INTEGER' }],
        rows: [
          {
            dimensionValues: [{ value: '20240902' }],
            metricValues: [{ value: '400' }],
          },
          {
            dimensionValues: [{ value: '20240901' }],
            metricValues: [{ value: '2100' }],
          },
        ],
        rowCount: 2,
        metadata: { currencyCode: 'USD', timeZone: 'Etc/GMT-9' },
        kind: 'analyticsData#runReport',
      };

      const result = await service.validateResponseData(data);
      expect(result).toBeDefined();
      expect(result).not.toBeNull();
    });

    it('validateResponseDate with real DAU(no user) data type', async () => {
      const data = {
        dimensionHeaders: [{ name: 'date' }],
        metricHeaders: [{ name: 'activeUsers', type: 'TYPE_INTEGER' }],
        metadata: { currencyCode: 'USD', timeZone: 'Etc/GMT-9' },
        kind: 'analyticsData#runReport',
      };

      const result = await service.validateResponseData(data);
      expect(result).toBeDefined();
      expect(result).not.toBeNull();
    });

    it('validateResponseDate with real MAU/YAU data type', async () => {
      const data = {
        metricHeaders: [{ name: 'activeUsers', type: 'TYPE_INTEGER' }],
        rows: [{ metricValues: [{ value: '30000' }] }],
        rowCount: 1,
        metadata: { currencyCode: 'USD', timeZone: 'Etc/GMT-9' },
        kind: 'analyticsData#runReport',
      };

      const result = await service.validateResponseData(data);
      expect(result).toBeDefined();
      expect(result).not.toBeNull();
    });

    it('validateResponseDate with wrong data type', async () => {
      let isError = null;

      const data = {
        rows: 'abcd1234',
      };
      try {
        const result = await service.validateResponseData(data);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeDefined();
      expect(isError).toBeInstanceOf(BadRequestException);
    });

    it('getDAU() with validate spec', async () => {
      const mockResponse = {
        data: {
          metricHeaders: [{ name: 'activeUsers', type: 'TYPE_INTEGER' }],
          rows: [{ metricValues: [{ value: '30000' }] }],
          rowCount: 1,
          metadata: { currencyCode: 'USD', timeZone: 'Etc/GMT-9' },
          kind: 'analyticsData#runReport',
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new DAUQueryDto();
      date.date = '2024-09-20';
      const result = await service.getDAU(date);
      expect(result).toBeDefined();
      expect(result.date).toEqual(date.date);
    });
    it('getDAUPeriod() with validate spec', async () => {
      const mockResponse = {
        data: {
          dimensionHeaders: [{ name: 'date' }],
          metricHeaders: [{ name: 'activeUsers', type: 'TYPE_INTEGER' }],
          rows: [
            {
              dimensionValues: [{ value: '20240902' }],
              metricValues: [{ value: '400' }],
            },
            {
              dimensionValues: [{ value: '20240901' }],
              metricValues: [{ value: '2100' }],
            },
          ],
          rowCount: 2,
          metadata: { currencyCode: 'USD', timeZone: 'Etc/GMT-9' },
          kind: 'analyticsData#runReport',
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new DAUPeriodDto();
      date.startDate = '2024-09-01';
      date.endDate = '2024-09-02';
      const result = await service.getDAUPeriod(date);
      expect(result).toBeDefined();
      expect(result.startDate).toEqual(date.startDate);
      expect(result.endDate).toEqual(date.endDate);
      expect(result.dailyActiveUsers).toBeDefined();
      expect(result.totalActiveUsers).toBeDefined();
      expect(result.totalActiveUsers).toEqual(2500);
    });

    it('getMAU() with validate spec', async () => {
      const mockResponse = {
        data: {
          metricHeaders: [{ name: 'activeUsers', type: 'TYPE_INTEGER' }],
          rows: [{ metricValues: [{ value: '30000' }] }],
          rowCount: 1,
          metadata: { currencyCode: 'USD', timeZone: 'Etc/GMT-9' },
          kind: 'analyticsData#runReport',
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new MAUQueryDto();
      date.year = '2024';
      date.month = '09';
      const result = await service.getMAU(date);
      expect(result).toBeDefined();
      expect(result.monthlyActiveUsers).toBeDefined();
      expect(result.monthlyActiveUsers).toEqual(30000);
    });

    it('getYAU() with validate spec', async () => {
      const mockResponse = {
        data: {
          metricHeaders: [{ name: 'activeUsers', type: 'TYPE_INTEGER' }],
          rows: [{ metricValues: [{ value: '30000' }] }],
          rowCount: 1,
          metadata: { currencyCode: 'USD', timeZone: 'Etc/GMT-9' },
          kind: 'analyticsData#runReport',
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new YAUQueryDto();
      date.year = '2024';
      const result = await service.getYAU(date);
      expect(result).toBeDefined();
      expect(result.yearlyActiveUsers).toBeDefined();
      expect(result.yearlyActiveUsers).toEqual(30000);
    });

    it('validateResponseData() with wrong data type', async () => {
      let isError = null;

      const data = {
        rows: 'abcd1234',
      };
      try {
        const result = await service.validateResponseData(data);
      } catch (e) {
        isError = e;
      }
      expect(isError).toBeDefined();
    });

    it('getDAU() with wrong validate spec', async () => {
      const mockResponse = {
        data: {
          rows: 'abcd1234',
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new DAUPeriodDto();
      date.startDate = '2024-09-01';
      date.endDate = '2024-09-02';

      let isError;
      try {
        const result = await service.getDAUPeriod(date);
      } catch (error) {
        isError = error;
      }
      expect(isError).toBeDefined();
      expect(isError).toBeInstanceOf(BadRequestException);
    });
  });

  describe('Fetch DAU / MAU / YAU', () => {
    let runReportMock: jest.Mock;

    beforeEach(async () => {
      const analyticsdataMock = {
        properties: {
          runReport: jest.fn(),
        },
      };
      (google.analyticsdata as jest.Mock).mockReturnValue(analyticsdataMock);
      runReportMock = analyticsdataMock.properties.runReport;
    });

    it('transform Date spec', async () => {
      const date = new DAUPeriodDto();
      date.startDate = '2024-10-01';
      date.endDate = '2024-10-02';

      const stringDate = '2024-10-01';
      const ISOStringDate = new Date('2024-10-02').toISOString();

      const transformStartDate = await service.transformDate(stringDate);
      const transformEndDate = await service.transformDate(ISOStringDate);

      expect(transformStartDate).toBeDefined();
      expect(transformEndDate).toBeDefined();
      expect(transformStartDate).toEqual(date.startDate);
      expect(transformEndDate).toEqual(date.endDate);
    });

    it('should return DAU', async () => {
      const mockResponse = {
        data: {
          rows: [
            {
              dimensionValues: [{ value: '2024-10-01' }],
              metricValues: [{ value: '100' }],
            },
            {
              dimensionValues: [{ value: '2024-10-02' }],
              metricValues: [{ value: '150' }],
            },
          ],
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new DAUPeriodDto();
      date.startDate = '2024-10-01';
      date.endDate = '2024-10-02';
      const result = await service.getDAUPeriod(date);
      expect(result).toBeDefined();
      expect(result.startDate).toEqual(date.startDate);
      expect(result.endDate).toEqual(date.endDate);
      expect(result.dailyActiveUsers).toBeDefined();
      expect(result.totalActiveUsers).toBeDefined();
      expect(result.totalActiveUsers).toEqual(250);
    });

    it('should return DAU with new Date().to(ISO)String', async () => {
      const mockResponse = {
        data: {
          rows: [
            {
              dimensionValues: [{ value: '2024-10-01' }],
              metricValues: [{ value: '100' }],
            },
            {
              dimensionValues: [{ value: '2024-10-02' }],
              metricValues: [{ value: '150' }],
            },
          ],
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new DAUPeriodDto();
      date.startDate = new Date('2024-10-01').toISOString();
      date.endDate = new Date('2024-10-02').toISOString();
      const result = await service.getDAUPeriod(date);
      expect(result).toBeDefined();
      expect(result.startDate).toEqual('2024-10-01');
      expect(result.endDate).toEqual('2024-10-02');
      expect(result.dailyActiveUsers).toBeDefined();
      expect(result.totalActiveUsers).toBeDefined();
    });

    it('wrong startDate/endDate value', async () => {
      runReportMock.mockRejectedValue({
        response: {
          status: 400,
          data: { message: 'Bad Request' },
        },
        status: 400,
      });

      const date = new DAUPeriodDto();
      date.startDate = '2020-20-20';
      date.endDate = '2020-20-20';
      let isError = null;
      try {
        const result = await service.getDAUPeriod(date);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
    });

    it('wrong start/endDate type', async () => {
      const date = new DAUPeriodDto();
      date.startDate = '123456';
      date.endDate = '123456';
      let isError = null;
      try {
        const result = await service.getDAUPeriod(date);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
    });

    it('should be defined with no user in getDAUPeriod()', async () => {
      const mockResponse = {
        data: {},
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new DAUPeriodDto();
      date.startDate = '2021-08-01';
      date.endDate = '2022-08-01';
      const result = await service.getDAUPeriod(date);
      expect(result).toBeDefined();
      expect(result.startDate).toEqual(date.startDate);
      expect(result.endDate).toEqual(date.endDate);
      expect(result.dailyActiveUsers).toBeDefined();
      expect(result.totalActiveUsers).toEqual(0);
    });

    it('should return MAU', async () => {
      const mockResponse = {
        data: {
          rows: [
            {
              metricValues: [{ value: '300' }],
            },
          ],
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new MAUQueryDto();
      date.year = '2024';
      date.month = '02';
      const result = await service.getMAU(date);
      expect(result).toBeDefined();
      expect(result.monthlyActiveUsers).toBeDefined();
      expect(result.monthlyActiveUsers).toEqual(300);
    });

    it('should return YAU', async () => {
      const mockResponse = {
        data: {
          rows: [
            {
              metricValues: [{ value: '30000' }],
            },
          ],
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new YAUQueryDto();
      date.year = '2024';
      const result = await service.getYAU(date);
      expect(result).toBeDefined();
      expect(result.yearlyActiveUsers).toBeDefined();
      expect(result.yearlyActiveUsers).toEqual(30000);
    });
  });

  describe('getAllUser spec', () => {
    beforeEach(async () => {
      const userList = await Promise.all(
        Array.from({ length: 5 }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111222${v}`,
          );
        }),
      );
    });
    it('user test:: not queryRunner', async () => {
      const result = await service.getAllUsers();
      expect(result).toBeDefined();
      expect(result).toEqual(5);
    });
    it('user test: queryRunner', async () => {
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await service.getAllUsers(queryRunner);
        },
        getSerializedErrorHandler(logger),
      );
      expect(result).toBeDefined();
      expect(result).toEqual(5);
    });
  });

  describe('MAU/YAU in Period / DAU for month / unique User spec', () => {
    let runReportMock: jest.Mock;

    beforeEach(async () => {
      const analyticsdataMock = {
        properties: {
          runReport: jest.fn(),
        },
      };
      (google.analyticsdata as jest.Mock).mockReturnValue(analyticsdataMock);
      runReportMock = analyticsdataMock.properties.runReport;
    });

    it('should return DAU for month', async () => {
      const mockResponse = {
        data: {
          rows: [
            {
              dimensionValues: [{ value: '2024-10-01' }],
              metricValues: [{ value: '100' }],
            },
            {
              dimensionValues: [{ value: '2024-10-02' }],
              metricValues: [{ value: '150' }],
            },
          ],
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new MAUQueryDto();
      date.year = '2024';
      date.month = '10';
      const result = await service.getDAUInMonth(date);
      expect(result).toBeDefined();
      expect(result.dailyActiveUsers).toBeDefined();
      expect(result.totalActiveUsers).toBeDefined();
      expect(result.totalActiveUsers).toEqual(250);
    });

    it('should return MAU in period', async () => {
      const mockResponse = {
        data: {
          rows: [
            {
              metricValues: [{ value: '300' }],
            },
          ],
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new MAUPeriodDto();
      date.startDate = '2024-02-02';
      date.endDate = '2024-07-07';
      const result = await service.getMAUPeriod(date);
      expect(result).toBeDefined();
    });

    it('should return YAU in Period', async () => {
      const mockResponse = {
        data: {
          rows: [
            {
              metricValues: [{ value: '30000' }],
            },
          ],
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new YAUPeriodDto();
      date.startYear = '2022';
      date.endYear = '2024';
      const result = await service.getYAUPeriod(date);
      expect(result).toBeDefined();
    });

    it('should return unique User', async () => {
      const mockResponse = {
        data: {
          rows: [
            {
              metricValues: [{ value: '30000' }],
            },
          ],
        },
      };
      const mockResponse2 = {
        data: {},
      };
      runReportMock
        .mockResolvedValue(mockResponse2)
        .mockResolvedValueOnce(mockResponse);

      const date = new DAUPeriodDto();
      date.startDate = '2024-09-20';
      date.endDate = '2024-10-19';
      const result = await service.getUniqueActiveUserInPeriod(date);
      expect(result).toBeDefined();
    });
  });
  describe('transformConstructionTypeExcelToEntity spec', () => {
    let mockExcelFile: Express.Multer.File;
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    beforeEach(async () => {
      const testExcelPath = join(
        __dirname,
        './templates/admin-construction-type-test.xlsx',
      );
      const file = await readFile(testExcelPath);
      mockExcelFile = {
        buffer: file,
        destination: 's3://example.com/admin-construction-type-test.xlsx',
        encoding: '8bit',
        fieldname: 'excel',
        filename: 'admin-construction-type-test.xlsx',
        mimetype: '',
        originalname: 'admin-construction-type-test.xlsx',
        path: './templates/admin-construction-type-test.xlsx',
        size: 0,
        stream: undefined,
      };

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
      tongPlace2 = await tongPlacesController.createTongPlace(
        body,
        files,
        mockContext2.switchToHttp().getRequest() as any,
      );
    });
    it('작업공종 엑셀양식에서 성공적으로 작업공종 Record 데이터로 변환된 데이터 반환', async () => {
      const paramsDto = new InsertConstructionTypesFromExcelDto({
        excelFile: mockExcelFile,
        sheetName: '필터',
      });
      const mappingData =
        await service.generateRiskMajorCategoryRecordTypeFromExcel(paramsDto);
      expect(mappingData).toBeDefined();
      expect(mappingData['우레탄방수']).toBeDefined();
      expect(mappingData['우레탄방수']['자재반입 및 작업준비']).toBeDefined();
      expect(
        Object.values(mappingData['우레탄방수']['자재반입 및 작업준비']).length,
      ).toEqual(8);
    });
    it('시공사 작업공종 Record 성공적으로 삽입된 것 반환', async () => {
      const paramsDto = new InsertConstructionTypesFromExcelToContractorDto({
        excelFile: mockExcelFile,
        contractorUUID: contractor.uuid,
        sheetName: 'Sheet1',
      });
      const result = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          const majorCategories =
            await service.insertConstructionTypesFromExcel(
              paramsDto,
              riskCategoriesService,
              queryRunner,
            );
          return { majorCategories };
        },
        (e) => {
          throw e;
        },
      );
      expect(result).toBeDefined();
      expect(result.majorCategories).toBeDefined();
    });
  });
});
