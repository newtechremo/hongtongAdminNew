import { createMock } from '@golevelup/ts-jest';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import { addDays, addHours, startOfDay, subDays, subMonths } from 'date-fns';
import { app } from 'firebase-admin';
import { Redis } from 'ioredis';
import mongoose, { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { AwsModule } from '../../aws/aws.module';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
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
  SAFETY_EDUCATION_META_DATA_REPOSITORY,
  SAFETY_EDUCATION_META_DATA_TEMPLATES,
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
import { DatabaseModule } from '../../database/database.module';
import { documentsProviders } from '../../group-providers/documents.providers';
import { safetyEducationMetaDataProviders } from '../../group-providers/safety-education-meta-data.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { verifyJWT } from '../../utils/JWTUtil';
import { createTestUser, isErrorNull } from '../../utils/TestUtil';
import { generateUUID } from '../../utils/UUIDUtils';
import { ApprovalItemsService } from '../approval-items/approval-items.service';
import { CreateApprovalItemDto } from '../approval-items/dto/create-approval-item.dto';
import {
  ApprovalItem,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import { ApprovalLinesService } from '../approval-lines/approval-lines.service';
import { CreateApprovalLineDto } from '../approval-lines/dto/create-approval-line.dto';
import { FindApprovalLineDto } from '../approval-lines/dto/find-approval-line.dto';
import { APPROVAL_LINE_CATEGORY } from '../approval-lines/enum/approval-line-category.enum';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
import { ContractorAttendanceCount } from '../contractor-attendance-counts/entities/contractor-attendance-count.entity';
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
import {
  RiskAssessmentCheckUserDocument,
  RiskAssessmentCheckUserSchema,
} from '../documents/schemas/risk-assessment-check-user.schema';
import {
  RiskAssessmentConfirmedListDocument,
  RiskAssessmentConfirmedListSchema,
} from '../documents/schemas/risk-assessment-confirmed-list.schema';
import {
  RiskAssessmentUnConfirmedListDocument,
  RiskAssessmentUnConfirmedListSchema,
} from '../documents/schemas/risk-assessment-unconfirmed-list.schema';
import { SimpleTextItemDocument } from '../documents/schemas/simple-text-item-schema';
import { GlobalHttpModule } from '../http.module';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { CreatePartnerCompanyBodyDto } from '../partner-companies/dto/create-partner-company.dto';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesController } from '../partner-companies/partner-companies.controller';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PartnerCompanyAttendanceCount } from '../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyAttendancesController } from '../partner-company-attendances/partner-company-attendances.controller';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { Profile } from '../profiles/entities/profile.entity';
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { Team } from '../teams/entities/team.entity';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TIME_ZONE } from '../tong-places/enum/tong-place-time-zone';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { User } from '../users/entities/user.entity';
import { UsersController } from '../users/users.controller';
import { AddSafetyEducationImageDto } from './dto/add-safety-education-image.dto';
import { AddNoteItemDto } from './dto/create-note.dto';
import { CreateSafetyEducationLatestConfirmDto } from './dto/create-safety-education-latest-confirm.dto';
import {
  CreateSafetyEducationDto,
  CreateSafetyEducationEducationTimeItemDto,
  CreateSafetyEducationReviewDto,
} from './dto/create-safety-education.dto';
import { DeleteNoteItemDto } from './dto/delete-note.dto';
import { DeleteSafetyEducationImageDto } from './dto/delete-safety-education-image.dto';
import { GetOverMonthSafetyEducationLatestConfirmDto } from './dto/find-safety-education-latest-confirm.dto';
import { UpdateSafetyEducationLatestConfirmDto } from './dto/update-safety-education-latest-confirm';
import {
  removeSafetyEducationEducationTimeItemDto,
  UpdateSafetyEducationDayDto,
  UpdateSafetyEducationTimeBodyDto,
  UpdateSafetyEducationTimeDto,
} from './dto/update-safety-education.dto';
import { SafetyEducationMetaData } from './entities/safetyEducationMetaData.entity';
import { SAFETY_EDUCATION_CATEGORY } from './enum/safety-education-category.enum';
import { migrationSafeEducationMetaDataTemplate } from './migrations/utils';
import { SafetyEducationMetaDataProviderFactoryResultType } from './safety-education-meta-data-model.provider';
import { SafetyEducationsModule } from './safety-educations.module';
import { SafetyEducationsService } from './safety-educations.service';
import {
  SafetyEducationLatestConfirmDocument,
  SafetyEducationLatestConfirmSchema,
} from './schemas/safety-education-latest-confirm.schema';
import {
  SafetyEducationTimeDocument,
  SafetyEducationTimeSchema,
} from './schemas/safety-education-time.schema';
import {
  SafetyEducationDocument,
  SafetyEducationSchema,
} from './schemas/safety-education.schema';
import App = app.App;

describe('SafetyEducationsService', () => {
  let service: SafetyEducationsService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let tongPlacesController: TongPlacesController;
  let contractorsController: ContractorsController;
  let partnerCompaniesController: PartnerCompaniesController;
  let tongPlaceAttendanceController: TongPlaceAttendancesController;
  let partnerCompanyAttendanceController: PartnerCompanyAttendancesController;
  let contractorAttendanceController: ContractorAttendancesController;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let approvalLinesService: ApprovalLinesService;
  let approvalItemsService: ApprovalItemsService;
  let jobTitlesService: JobTitlesService;

  let safetyEducationMetaDataTemplates: SafetyEducationMetaDataProviderFactoryResultType;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorAttendanceRepository: Repository<ContractorAttendance>;
  let contractorAttendanceInfoRepository: Repository<ContractorAttendanceInfo>;
  let contractorAttendanceCountRepository: Repository<ContractorAttendanceCount>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyAttendanceRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceInfoRepository: Repository<PartnerCompanyAttendanceInfo>;
  let partnerCompanyAttendanceCountRepository: Repository<PartnerCompanyAttendanceCount>;
  let partnerCompanyPermissionRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfileRepository: Repository<PartnerCompanyPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlaceAttendanceCountRepository: Repository<TongPlaceAttendanceCount>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;
  let paymentMethodRepository: Repository<PaymentMethod>;
  let subscribePlanRepository: Repository<SubscribePlan>;
  let safetyEducationMetaDataRepository: Repository<SafetyEducationMetaData>;
  let approvalLinesRepository: Repository<ApprovalLine>;
  let approvalItemsRepository: Repository<ApprovalItem>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let riskAssessmentCheckUserModel: Model<RiskAssessmentCheckUserDocument>;
  let riskAssessmentConfirmedListModel: Model<RiskAssessmentConfirmedListDocument>;
  let riskAssessmentUnConfirmedListModel: Model<RiskAssessmentUnConfirmedListDocument>;
  let safetyEducationLatestConfirmModel: Model<SafetyEducationLatestConfirmDocument>;
  let safetyEducationModel: Model<SafetyEducationDocument>;
  let safetyEducationTimeModel: Model<SafetyEducationTimeDocument>;
  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;
  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeAll(async () => {
    module = await Test.createTestingModule({
      controllers: [
        UsersController,
        TongPlacesController,
        PartnerCompaniesController,
        TongPlaceAttendancesController,
        PartnerCompanyAttendancesController,
        ContractorAttendancesController,
        ContractorsController,
      ],
      providers: [
        ...safetyEducationMetaDataProviders,
        ...documentsProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlacesProviders,
        ...usersProviders,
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
        RemoLoggerModule.register(new Logger(SafetyEducationsModule.name)),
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
    service = module.get<SafetyEducationsService>(SafetyEducationsService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    safetyEducationMetaDataTemplates =
      module.get<SafetyEducationMetaDataProviderFactoryResultType>(
        SAFETY_EDUCATION_META_DATA_TEMPLATES,
      );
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
    partnerCompaniesController = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    contractorsController = module.get<ContractorsController>(
      ContractorsController,
    );
    tongPlaceAttendanceController = module.get<TongPlaceAttendancesController>(
      TongPlaceAttendancesController,
    );
    partnerCompanyAttendanceController =
      module.get<PartnerCompanyAttendancesController>(
        PartnerCompanyAttendancesController,
      );
    contractorAttendanceController =
      module.get<ContractorAttendancesController>(
        ContractorAttendancesController,
      );
    contractorsService = module.get<ContractorsService>(ContractorsService);
    approvalLinesService =
      module.get<ApprovalLinesService>(ApprovalLinesService);
    approvalItemsService =
      module.get<ApprovalItemsService>(ApprovalItemsService);

    multerService = module.get<MulterService>(MulterService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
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
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    contractorAttendanceRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    contractorAttendanceInfoRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);
    contractorAttendanceCountRepository = module.get<
      Repository<ContractorAttendanceCount>
    >(CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);
    tongPlaceAttendanceCountRepository = module.get<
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
    approvalLinesRepository = module.get<Repository<ApprovalLine>>(
      APPROVAL_LINES_REPOSITORY,
    );
    approvalItemsRepository = module.get<Repository<ApprovalItem>>(
      APPROVAL_ITEMS_REPOSITORY,
    );

    safetyEducationLatestConfirmModel = module.get<
      Model<SafetyEducationLatestConfirmDocument>
    >(SafetyEducationLatestConfirmSchema.getModelInjectName());
    safetyEducationMetaDataRepository = module.get<
      Repository<SafetyEducationMetaData>
    >(SAFETY_EDUCATION_META_DATA_REPOSITORY);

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
    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
    );
    joinsRepository = module.get<Repository<PartnerCompanyJoinToTongPlace>>(
      PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
    );

    safetyEducationModel = module.get<Model<SafetyEducationDocument>>(
      SafetyEducationSchema.getModelInjectName(),
    );
    safetyEducationTimeModel = module.get<Model<SafetyEducationTimeDocument>>(
      SafetyEducationTimeSchema.getModelInjectName(),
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
    approvalItemModel = module.get<Model<ApprovalItemDocument>>(
      ApprovalItem.getModelInjectName(),
    );
    approvalLineModel = module.get<Model<ApprovalLineDocument>>(
      ApprovalLine.getModelInjectName(),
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
  });
  afterEach(async () => {
    jest.clearAllMocks();
    jest.clearAllTimers();
    await Promise.all([
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationTimeModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationLatestConfirmModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentCheckUserModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await safetyEducationMetaDataRepository.delete({ uuid: Not(IsNull()) });
    await approvalItemsRepository.delete({ uuid: Not(IsNull()) });
    await approvalLinesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    await contractorAttendanceCountRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendanceInfoRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendanceRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceCountRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendanceInfoRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendanceRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceCountRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfileRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
  });
  afterAll(async () => {
    jest.clearAllMocks();
    jest.clearAllTimers();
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
      safetyEducationTimeModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationLatestConfirmModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentCheckUserModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await safetyEducationMetaDataRepository.delete({ uuid: Not(IsNull()) });
    await approvalItemsRepository.delete({ uuid: Not(IsNull()) });
    await approvalLinesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    await contractorAttendanceCountRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendanceInfoRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendanceRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyAttendanceCountRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendanceInfoRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyAttendanceRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceCountRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfileRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionRepository.delete({ uuid: Not(IsNull()) });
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
  describe(`${SafetyEducationsService.name}.template provider spec`, () => {
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    beforeEach(async () => {
      savedSafeEducationMetaData = await executeQueryWithTransaction(
        dataSource,
        migrationSafeEducationMetaDataTemplate,
        getSerializedErrorHandler(logger),
      );
      jest
        .spyOn(safetyEducationMetaDataTemplates, 'get')
        .mockImplementation(() => {
          return {
            specialSafetyEducationMetaDataTemplate:
              savedSafeEducationMetaData.find(
                (item: SafetyEducationMetaData) => item.isSpecial,
              ),
            normalSafetyEducationMetaDataTemplates:
              savedSafeEducationMetaData.filter(
                (item: SafetyEducationMetaData) => !item.isSpecial,
              ),
          };
        });
    });
    describe(`${SafetyEducationsService.name}.getNormalSafetyEducationMetaDataList spec`, () => {
      it('should return normal safetyEducationMetaData from template', () => {
        const result = service.getNormalSafetyEducationMetaDataList();
        expect(result).toBeInstanceOf(Array);
        expect(result.length).toEqual(savedSafeEducationMetaData.length - 1);
        result.forEach((item: SafetyEducationMetaData) => {
          expect(item.uuid).toBeDefined();
          expect(item.isSpecial).toEqual(false);
          expect(item.content).toBeDefined();
          expect(item.title).toBeDefined();
          expect(item.sortingIndex).toBeDefined();
          expect(item.createdAt).toBeDefined();
          expect(item.updatedAt).toBeDefined();
          expect(item.deletedAt).toBeNull();
        });
      });
    });
    describe(`${SafetyEducationsService.name}.getSpecialSafetyEducationMetaData spec`, () => {
      it('should return special safetyEducationMetaData from template', () => {
        const result = service.getSpecialSafetyEducationMetaData();
        expect(result).toBeDefined();
        expect(result.uuid).toBeDefined();
        expect(result.isSpecial).toEqual(true);
        expect(result.content).toBeDefined();
        expect(result.title).toBeDefined();
        expect(result.sortingIndex).toBeDefined();
        expect(result.createdAt).toBeDefined();
        expect(result.updatedAt).toBeDefined();
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`${SafetyEducationsService.name}.getSafetyEducationMetaDataListWithUUIDList spec`, () => {
      it('should return all safetyEducationMetaData from template', () => {
        const uuidListParams = savedSafeEducationMetaData
          .slice(0, 3)
          .map((item) => item.uuid);
        const result =
          service.getSafetyEducationMetaDataListWithUUIDList(uuidListParams);
        expect(result).toBeInstanceOf(Array);
        expect(result.length).toEqual(uuidListParams.length);
        result.forEach((item: SafetyEducationMetaData) => {
          expect(
            uuidListParams.find((uuid) => item.uuid === uuid),
          ).toBeDefined();
          expect(item.uuid).toBeDefined();
          expect(item.content).toBeDefined();
          expect(item.title).toBeDefined();
          expect(item.sortingIndex).toBeDefined();
          expect(item.createdAt).toBeDefined();
          expect(item.updatedAt).toBeDefined();
          expect(item.deletedAt).toBeNull();
        });
      });
    });
  });
  describe(`${SafetyEducationsService.name} createSafetyEducation spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLineDocument;
    let contractorDocument;
    let tongPlaceDocument;
    beforeEach(async () => {
      savedSafeEducationMetaData = await executeQueryWithTransaction(
        dataSource,
        migrationSafeEducationMetaDataTemplate,
        getSerializedErrorHandler(logger),
      );
      jest
        .spyOn(safetyEducationMetaDataTemplates, 'get')
        .mockImplementation(() => {
          return {
            specialSafetyEducationMetaDataTemplate:
              savedSafeEducationMetaData.find(
                (item: SafetyEducationMetaData) => item.isSpecial,
              ),
            normalSafetyEducationMetaDataTemplates:
              savedSafeEducationMetaData.filter(
                (item: SafetyEducationMetaData) => !item.isSpecial,
              ),
          };
        });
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
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
    });
    it('should return created safety education document(default)', async () => {
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      const createdDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
      expect(createdDefaultSafetyEducation).toBeDefined();
      expect(createdDefaultSafetyEducation._id).toBeDefined();
      expect(createdDefaultSafetyEducation.authorName).toEqual(
        createSafetyEducationDto.authorName,
      );
      expect(createdDefaultSafetyEducation.contractor).toBeDefined();
      expect(createdDefaultSafetyEducation.contractor._id).toBeDefined();
      expect(createdDefaultSafetyEducation.contractor.uuid).toEqual(
        contractorDocument.uuid,
      );
      expect(createdDefaultSafetyEducation.contractor.name).toEqual(
        contractorDocument.name,
      );
      expect(createdDefaultSafetyEducation.tongPlace).toBeDefined();
      expect(createdDefaultSafetyEducation.tongPlace._id).toBeDefined();
      expect(createdDefaultSafetyEducation.tongPlace.uuid).toEqual(
        tongPlaceDocument.uuid,
      );
      expect(createdDefaultSafetyEducation.tongPlace.name).toEqual(
        tongPlaceDocument.name,
      );
      expect(createdDefaultSafetyEducation.educationCategory).toEqual(
        createSafetyEducationDto.educationCategory,
      );
      expect(createdDefaultSafetyEducation.educationDate).toEqual(
        createSafetyEducationDto.educationDate,
      );
      expect(createdDefaultSafetyEducation.educationTimes).toBeInstanceOf(
        Array,
      );
      createdDefaultSafetyEducation.educationTimes.forEach(
        (educationTime, index) => {
          expect(educationTime._id).toBeDefined();
          expect(educationTime.createdAt).toBeDefined();
          expect(educationTime.updatedAt).toBeDefined();
          expect(educationTime.startedAt).toEqual(
            createSafetyEducationDto.educationTimes[index].startedAt,
          );
          expect(educationTime.endedAt).toEqual(
            createSafetyEducationDto.educationTimes[index].endedAt,
          );
        },
      );
      expect(createdDefaultSafetyEducation.educationTarget).toEqual(
        createSafetyEducationDto.educationTarget,
      );
      expect(createdDefaultSafetyEducation.educationInstructor).toEqual(
        createSafetyEducationDto.educationInstructor,
      );
      expect(createdDefaultSafetyEducation.targetTypeOfWork).toEqual(
        createSafetyEducationDto.targetTypeOfWork,
      );
      expect(createdDefaultSafetyEducation.educationContent).toEqual(
        createSafetyEducationDto.educationContent,
      );
      expect(createdDefaultSafetyEducation.safetyEducationImages).toEqual(
        createSafetyEducationDto.safetyEducationImages,
      );

      expect(createdDefaultSafetyEducation.notes).toBeDefined();
    });

    it('should return created safety education document(special education)', async () => {
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.safetyEducationMetaData =
        savedSafeEducationMetaData;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.SPECIAL_EDUCATION;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.userInputEducationCategory =
        '테스트 userInputEducationCategory';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      const createdSpecialSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
      expect(createdSpecialSafetyEducation).toBeDefined();
      expect(createdSpecialSafetyEducation._id).toBeDefined();
      expect(createdSpecialSafetyEducation.authorName).toEqual(
        createSafetyEducationDto.authorName,
      );
      expect(createdSpecialSafetyEducation.contractor).toBeDefined();
      expect(createdSpecialSafetyEducation.contractor._id).toBeDefined();
      expect(createdSpecialSafetyEducation.contractor.uuid).toEqual(
        contractorDocument.uuid,
      );
      expect(createdSpecialSafetyEducation.contractor.name).toEqual(
        contractorDocument.name,
      );
      expect(createdSpecialSafetyEducation.tongPlace).toBeDefined();
      expect(createdSpecialSafetyEducation.tongPlace._id).toBeDefined();
      expect(createdSpecialSafetyEducation.tongPlace.uuid).toEqual(
        tongPlaceDocument.uuid,
      );
      expect(createdSpecialSafetyEducation.tongPlace.name).toEqual(
        tongPlaceDocument.name,
      );
      expect(createdSpecialSafetyEducation.educationCategory).toEqual(
        createSafetyEducationDto.educationCategory,
      );
      expect(createdSpecialSafetyEducation.userInputEducationCategory).toEqual(
        createSafetyEducationDto.userInputEducationCategory,
      );
      expect(createdSpecialSafetyEducation.educationDate).toEqual(
        createSafetyEducationDto.educationDate,
      );
      expect(createdSpecialSafetyEducation.educationTimes).toBeInstanceOf(
        Array,
      );
      createdSpecialSafetyEducation.educationTimes.forEach(
        (educationTime, index) => {
          expect(educationTime._id).toBeDefined();
          expect(educationTime.createdAt).toBeDefined();
          expect(educationTime.updatedAt).toBeDefined();
          expect(educationTime.startedAt).toEqual(
            createSafetyEducationDto.educationTimes[index].startedAt,
          );
          expect(educationTime.endedAt).toEqual(
            createSafetyEducationDto.educationTimes[index].endedAt,
          );
        },
      );
      expect(createdSpecialSafetyEducation.educationTarget).toEqual(
        createSafetyEducationDto.educationTarget,
      );
      expect(createdSpecialSafetyEducation.educationInstructor).toEqual(
        createSafetyEducationDto.educationInstructor,
      );
      expect(createdSpecialSafetyEducation.targetTypeOfWork).toEqual(
        createSafetyEducationDto.targetTypeOfWork,
      );
      expect(createdSpecialSafetyEducation.educationContent).toEqual(
        createSafetyEducationDto.educationContent,
      );
      expect(createdSpecialSafetyEducation.safetyEducationImages).toEqual(
        createSafetyEducationDto.safetyEducationImages,
      );
      expect(
        createdSpecialSafetyEducation.safetyEducationMetaData,
      ).toBeInstanceOf(Array);
      expect(
        createdSpecialSafetyEducation.safetyEducationMetaData.length,
      ).toEqual(savedSafeEducationMetaData.length);
      expect(
        createdSpecialSafetyEducation.safetyEducationMetaData.length,
      ).not.toEqual(0);
      createdSpecialSafetyEducation.safetyEducationMetaData.forEach(
        (metaDataDocument, index) => {
          expect(metaDataDocument.uuid).toEqual(
            savedSafeEducationMetaData[index].uuid,
          );
          expect(metaDataDocument.sortingIndex).toEqual(
            savedSafeEducationMetaData[index].sortingIndex,
          );
          expect(metaDataDocument.isSpecial).toEqual(
            savedSafeEducationMetaData[index].isSpecial,
          );
          expect(metaDataDocument.title).toEqual(
            savedSafeEducationMetaData[index].title,
          );
          expect(metaDataDocument.content).toEqual(
            savedSafeEducationMetaData[index].content,
          );
        },
      );

      expect(createdSpecialSafetyEducation.notes).toBeDefined();
    });
    it('should throw BadRequestException', async () => {
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const previousDay = startOfDay(addDays(today, -1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = previousDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      let isError = null;
      try {
        await service.createSafetyEducation(createSafetyEducationDto);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).toBeInstanceOf(BadRequestException);
    });
  });
  describe(`${SafetyEducationsService.name} addNote spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLineDocument;
    let contractorDocument;
    let tongPlaceDocument;
    let testDefaultSafetyEducation;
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
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
    });
    it('should return safety education document(default) what is inserted noteItem', async () => {
      const params = new AddNoteItemDto();
      params.safetyEducationId = testDefaultSafetyEducation._id;
      params.text = '비고비고 안전교육 비고';
      params.authorUUID = decoded2.user.uuid;
      const result = await service.addNote(params);
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.notes.length).toEqual(
        testDefaultSafetyEducation.notes.length + 1,
      );
    });
  });
  describe(`${SafetyEducationsService.name} deleteNote spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLineDocument;
    let contractorDocument;
    let tongPlaceDocument;
    let testDefaultSafetyEducation;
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
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
    });
    it('should return safety education document(default) what is deleted noteItem', async () => {
      const params = new DeleteNoteItemDto();
      params.safetyEducationId = testDefaultSafetyEducation._id;
      params.noteId = testDefaultSafetyEducation.notes[0]._id;
      const result = await service.deleteNote(params);
      expect(result).toBeDefined();
      expect(result._id).toEqual(params.noteId);
      const modifiedSafetyEducationDocument = await safetyEducationModel
        .findOne({ _id: params.safetyEducationId }, {})
        .exec();
      expect(
        modifiedSafetyEducationDocument.notes.id(params.noteId),
      ).toBeNull();
      expect(
        modifiedSafetyEducationDocument.notes.find(
          (item: SimpleTextItemDocument) =>
            item._id.toString() === params.noteId.toString(),
        ),
      ).toBeUndefined();
    });
  });
  describe(`${SafetyEducationsService.name} modifyEducationTimes spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLineDocument;
    let contractorDocument;
    let tongPlaceDocument;
    let testDefaultSafetyEducation;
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
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
    });
    it('should throw BadRequestException.(invalid length)', async () => {
      const updateSafetyEducationBodyDto =
        new UpdateSafetyEducationTimeBodyDto();
      updateSafetyEducationBodyDto.insertEducationTimes = [];
      updateSafetyEducationBodyDto.removeEducationTimes =
        testDefaultSafetyEducation.educationTimes.map(
          (item) =>
            new removeSafetyEducationEducationTimeItemDto({
              educationTimeId: item._id,
            }),
        );
      const params = new UpdateSafetyEducationTimeDto({
        safetyEducationId: testDefaultSafetyEducation._id,
        tongPlace: tongPlace,
        educationTimesParams: updateSafetyEducationBodyDto,
      });
      let isError = null;
      try {
        await service.modifyEducationTimes(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        'Bad request. invalid parameter. educationTimes has reached a minimum length of less than 1 or a maximum length of 2.',
      );
    });
    it('should return safety education that is education times removed and inserted', async () => {
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const updateSafetyEducationBodyDto =
        new UpdateSafetyEducationTimeBodyDto();
      updateSafetyEducationBodyDto.insertEducationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
      ];
      updateSafetyEducationBodyDto.removeEducationTimes =
        testDefaultSafetyEducation.educationTimes.slice(0, 1).map(
          (item) =>
            new removeSafetyEducationEducationTimeItemDto({
              educationTimeId: item._id,
            }),
        );
      const params = new UpdateSafetyEducationTimeDto({
        safetyEducationId: testDefaultSafetyEducation._id,
        tongPlace: tongPlace,
        educationTimesParams: updateSafetyEducationBodyDto,
      });
      const result = await service.modifyEducationTimes(params);
      expect(result).toBeDefined();
      expect(result._id).toEqual(params.safetyEducationId);
      expect(result.educationTimes.length).toEqual(
        testDefaultSafetyEducation.educationTimes.length,
      );
      expect(
        result.educationTimes.find(
          (item) =>
            item._id.toString() ===
            updateSafetyEducationBodyDto.removeEducationTimes[0].educationTimeId.toString(),
        ),
      ).toBeUndefined();
    });
  });
  describe(`${SafetyEducationsService.name} modifyEducationDate spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLineDocument;
    let contractorDocument;
    let tongPlaceDocument;
    let testDefaultSafetyEducation;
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
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
    });
    it('should throw BadRequestException.(invalid date)', async () => {
      const prevDay = subDays(new Date(), 1);
      const params = new UpdateSafetyEducationDayDto({
        safetyEducationId: testDefaultSafetyEducation._id,
        tongPlace: tongPlace,
        educationDate: prevDay,
      });
      let isError = null;
      try {
        await service.modifyEducationDayByContractor(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        'Bad request. invalid parameter. educationDate must be after current day',
      );
    });
    // it('should throw BadRequestException.(invalid safety education educationDate)', async () => {
    //   const prevDay = subDays(new Date(), 1);
    //   const afterTwoDay = addDays(new Date(), 2);
    //   const params = new UpdateSafetyEducationDayDto({
    //     safetyEducationId: testDefaultSafetyEducation._id,
    //     tongPlace: tongPlace,
    //     educationDate: afterTwoDay,
    //   });
    //   let isError = null;
    //   try {
    //     await service.modifyEducationDay(params);
    //   } catch (e) {
    //     isError = e;
    //   }
    //   isError = isErrorNull(isError);
    //   expect(isError).not.toBeNull();
    //   expect(isError).toBeInstanceOf(BadRequestException);
    //   expect(isError.message).toEqual(
    //     'Bad request. invalid parameter. educationDate must be after current day',
    //   );
    // });
    it('should return safety education that is educationDate modified', async () => {
      const afterTwoDay = addDays(new Date(), 2);
      const params = new UpdateSafetyEducationDayDto({
        safetyEducationId: testDefaultSafetyEducation._id,
        tongPlace: tongPlace,
        educationDate: afterTwoDay,
      });
      const result = await service.modifyEducationDayByContractor(params);
      expect(result).toBeDefined();
      expect(result._id).toEqual(params.safetyEducationId);
      expect(result.educationDate).not.toEqual(
        testDefaultSafetyEducation.educationDate,
      );
      expect(result.educationDate).toEqual(params.educationDate);
    });
  });
  describe(`${SafetyEducationsService.name} createLatestParticipation & setLatestParticipation spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let workerPartnerCompany;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLineDocument;
    let contractorDocument;
    let partnerCompanyDocument;
    let tongPlaceDocument;
    let testDefaultSafetyEducation;
    let tongPlacePermissionProfile;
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

      const createPartnerCompanyBodyDto = new CreatePartnerCompanyBodyDto();
      createPartnerCompanyBodyDto.name = '워커 협력사';
      createPartnerCompanyBodyDto.tel = '010-1234-5050';
      createPartnerCompanyBodyDto.contractorUUID = contractor.uuid;
      createPartnerCompanyBodyDto.email = 'remo@remofine.org';
      createPartnerCompanyBodyDto.timeZoneLocale = TIME_ZONE['Asia/Seoul'];
      createPartnerCompanyBodyDto.phone = '010-1234-5050';
      createPartnerCompanyBodyDto.businessRegisterNumber = '123-56-78944';
      createPartnerCompanyBodyDto.address = '서울특별시 강남구';
      createPartnerCompanyBodyDto.addressDetail = '테헤란로77길';
      createPartnerCompanyBodyDto.tongPlaceUUID = tongPlace.uuid;
      workerPartnerCompany =
        await partnerCompaniesController.createPartnerCompany(
          createPartnerCompanyBodyDto,
          files,
          mockContext2.switchToHttp().getRequest() as any,
        );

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
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      partnerCompanyDocument = new partnerCompanyModel({
        uuid: workerPartnerCompany.uuid,
        name: workerPartnerCompany.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
      const jobTitle = await jobTitlesService.createJobTitle(
        new CreateJobTitleDto({
          category: JOB_TITLE_CATEGORY.ARCHITECTURE,
          tongPlaceUUID: tongPlaceDocument.uuid,
          position: '직책',
          occupation: '직종',
          default: false,
        }),
      );
      tongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: {
            userUUID: decoded2.user.uuid,
          },
          relations: {
            jobTitle: true,
          },
        });
      tongPlacePermissionProfile.jobTitle = jobTitle;
      await tongPlacePermissionProfile.save();
    });
    it('should return created Latest Participation(SafetyEducationLatestConfirmDocument)', async () => {
      const params = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        contractor: contractorDocument,
        user: decoded2.user,
        permissionProfile: tongPlacePermissionProfile,
      });
      const result = await service.upsertLatestSafetyEducationConfirm(params);
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.userUUID).toEqual(params.user.uuid);
      expect(result.educationDate).toEqual(
        params.safetyEducation.educationDate,
      );
      expect(result.tongPlace).toBeDefined();
      expect(result.contractor).toBeDefined();
      expect(result.tongPlace.uuid).toEqual(params.tongPlace.uuid);
      expect(result.contractor.uuid).toEqual(params.contractor.uuid);
      expect(result.user).toBeDefined();
      expect(result.user.uuid).toEqual(params.user.uuid);
      expect(result.user.phone).toEqual(params.user.phone);
      expect(result.user.name).toEqual(params.user.profile.name);
      expect(result.user.permissionProfileUUID).toEqual(
        params.permissionProfile.uuid,
      );
    });
    it('should return created PartnerCompany Latest Participation(SafetyEducationLatestConfirmDocument)', async () => {
      const params = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        partnerCompany: partnerCompanyDocument,
        user: decoded2.user,
        permissionProfile: tongPlacePermissionProfile,
      });
      const result = await service.upsertLatestSafetyEducationConfirm(params);
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.userUUID).toEqual(params.user.uuid);
      expect(result.educationDate).toEqual(
        params.safetyEducation.educationDate,
      );
      expect(result.tongPlace).toBeDefined();
      expect(result.contractor).toBeUndefined();
      expect(result.partnerCompany).toBeDefined();
      expect(result.tongPlace.uuid).toEqual(params.tongPlace.uuid);
      expect(result.partnerCompany.uuid).toEqual(params.partnerCompany.uuid);
      expect(result.user).toBeDefined();
      expect(result.user.uuid).toEqual(params.user.uuid);
      expect(result.user.phone).toEqual(params.user.phone);
      expect(result.user.name).toEqual(params.user.profile.name);
      expect(result.user.permissionProfileUUID).toEqual(
        params.permissionProfile.uuid,
      );
    });
    it('should return updated Latest Participation(SafetyEducationLatestConfirmDocument)', async () => {
      const createParams = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        contractor: contractorDocument,
        user: decoded2.user,
        permissionProfile: tongPlacePermissionProfile,
      });
      const safetyEducationConfirm =
        await service.upsertLatestSafetyEducationConfirm(createParams);
      testDefaultSafetyEducation.educationDate = addDays(
        testDefaultSafetyEducation.educationDate,
        2,
      );
      const params = new UpdateSafetyEducationLatestConfirmDto({
        confirmId: safetyEducationConfirm._id,
        userUUID: decoded2.user.uuid,
        safetyEducation: testDefaultSafetyEducation,
      });
      const modified = await service.setLatestParticipation(params);
      expect(modified).toBeDefined();
      expect(modified._id).toEqual(safetyEducationConfirm._id);
      expect(modified.educationDate).toEqual(
        params.safetyEducation.educationDate,
      );
    });
    it('should return updated PartnerCompany Latest Participation(SafetyEducationLatestConfirmDocument)', async () => {
      const createParams = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        partnerCompany: partnerCompanyDocument,
        user: decoded2.user,
        permissionProfile: tongPlacePermissionProfile,
      });
      const safetyEducationConfirm =
        await service.upsertLatestSafetyEducationConfirm(createParams);
      testDefaultSafetyEducation.educationDate = addDays(
        testDefaultSafetyEducation.educationDate,
        2,
      );
      const params = new UpdateSafetyEducationLatestConfirmDto({
        confirmId: safetyEducationConfirm._id,
        userUUID: decoded2.user.uuid,
        safetyEducation: testDefaultSafetyEducation,
      });
      const modified = await service.setLatestParticipation(params);
      expect(modified).toBeDefined();
      expect(modified._id).toEqual(safetyEducationConfirm._id);
      expect(modified.educationDate).toEqual(
        params.safetyEducation.educationDate,
      );
    });
  });
  describe(`${SafetyEducationsService.name} getOverMonthSafetyEducationLatestConfirm spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let workerPartnerCompany;
    let contractor;
    let decoded;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLineDocument;
    let contractorDocument;
    let partnerCompanyDocument;
    let tongPlaceDocument;
    let testDefaultSafetyEducation;
    let tongPlacePermissionProfile;
    let testSafetyEducationConfirm;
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
      decoded = verifyJWT(provider.accessToken, process.env.JWT_SECRET);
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

      const createPartnerCompanyBodyDto = new CreatePartnerCompanyBodyDto();
      createPartnerCompanyBodyDto.name = '워커 협력사';
      createPartnerCompanyBodyDto.tel = '010-1234-5050';
      createPartnerCompanyBodyDto.contractorUUID = contractor.uuid;
      createPartnerCompanyBodyDto.email = 'remo@remofine.org';
      createPartnerCompanyBodyDto.timeZoneLocale = TIME_ZONE['Asia/Seoul'];
      createPartnerCompanyBodyDto.phone = '010-1234-5050';
      createPartnerCompanyBodyDto.businessRegisterNumber = '123-56-78944';
      createPartnerCompanyBodyDto.address = '서울특별시 강남구';
      createPartnerCompanyBodyDto.addressDetail = '테헤란로77길';
      createPartnerCompanyBodyDto.tongPlaceUUID = tongPlace.uuid;
      workerPartnerCompany =
        await partnerCompaniesController.createPartnerCompany(
          createPartnerCompanyBodyDto,
          files,
          mockContext2.switchToHttp().getRequest() as any,
        );
      const createApprovalLineDto = new CreateApprovalLineDto();
      createApprovalLineDto.name = '테스트 결제라인';
      createApprovalLineDto.tongPlaceUUID = tongPlace.uuid;
      createApprovalLineDto.category = APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT;
      createApprovalLineDto.pinState = true;
      createApprovalLineDto.contractorUUID = contractor.uuid;
      const approvalLine = await approvalLinesService.createApprovalLine(
        createApprovalLineDto,
      );
      const createApprovalItemDto = new CreateApprovalItemDto({
        sequenceNo: 0,
        approvalItemPosition: '과장',
        workersRepresentationStatus: true,
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      partnerCompanyDocument = new partnerCompanyModel({
        uuid: workerPartnerCompany.uuid,
        name: workerPartnerCompany.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
      const jobTitle = await jobTitlesService.createJobTitle(
        new CreateJobTitleDto({
          category: JOB_TITLE_CATEGORY.ARCHITECTURE,
          tongPlaceUUID: tongPlaceDocument.uuid,
          position: '직책',
          occupation: '직종',
          default: false,
        }),
      );
      tongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: {
            userUUID: decoded2.user.uuid,
          },
          relations: {
            jobTitle: true,
          },
        });
      tongPlacePermissionProfile.jobTitle = jobTitle;
      await tongPlacePermissionProfile.save();
      const userOneTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: {
            userUUID: decoded.user.uuid,
          },
          relations: {
            jobTitle: true,
          },
        });
      userOneTongPlacePermissionProfile.jobTitle = jobTitle;
      await userOneTongPlacePermissionProfile.save();
      const createParams = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        contractor: contractorDocument,
        user: decoded.user,
        permissionProfile: userOneTongPlacePermissionProfile,
      });
      testSafetyEducationConfirm =
        await service.upsertLatestSafetyEducationConfirm(createParams);
      testDefaultSafetyEducation.educationDate = subMonths(
        testDefaultSafetyEducation.educationDate,
        2,
      );
      const updateSafetyEducationLatestConfirmDto =
        new UpdateSafetyEducationLatestConfirmDto({
          confirmId: testSafetyEducationConfirm._id,
          userUUID: decoded.user.uuid,
          safetyEducation: testDefaultSafetyEducation,
        });
      await service.setLatestParticipation(
        updateSafetyEducationLatestConfirmDto,
      );
    });
    it('should return SafetyEducationLatestConfirmDocument list that is confirmed less than One Month from now', async () => {
      const createParams = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        partnerCompany: partnerCompanyDocument,
        user: decoded2.user,
        permissionProfile: tongPlacePermissionProfile,
      });
      const testSafetyEducationConfirm =
        await service.upsertLatestSafetyEducationConfirm(createParams);
      testDefaultSafetyEducation.educationDate = subMonths(
        testDefaultSafetyEducation.educationDate,
        2,
      );
      const updateSafetyEducationLatestConfirmDto =
        new UpdateSafetyEducationLatestConfirmDto({
          confirmId: testSafetyEducationConfirm._id,
          userUUID: decoded2.user.uuid,
          safetyEducation: testDefaultSafetyEducation,
        });
      await service.setLatestParticipation(
        updateSafetyEducationLatestConfirmDto,
      );
      const params = new GetOverMonthSafetyEducationLatestConfirmDto();
      params.tongPlace = tongPlace;
      params.educationCategory = SAFETY_EDUCATION_CATEGORY.REGULAR_EDUCATION;
      params.confirmedAt = new Date();
      params.monthCount = 1;
      const result = await service.getOverMonthSafetyEducationLatestConfirmList(
        params,
      );
      expect(result).toBeDefined();
      expect(result.safetyEducationLatestConfirm).toBeInstanceOf(Array);
      expect(
        result.safetyEducationLatestConfirm.find(
          (item) =>
            item._id.toString() === testSafetyEducationConfirm._id.toString(),
        ),
      ).toBeDefined();
      expect(result.totalCount).toEqual(2);
    });
    it('should return empty list that is confirmed less than One Month from now', async () => {
      testDefaultSafetyEducation.educationDate = new Date(Date.now());
      const createParams = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        contractor: contractorDocument,
        user: decoded.user,
        permissionProfile: tongPlacePermissionProfile,
      });
      testSafetyEducationConfirm =
        await service.upsertLatestSafetyEducationConfirm(createParams);
      const updateSafetyEducationLatestConfirmDto =
        new UpdateSafetyEducationLatestConfirmDto({
          confirmId: testSafetyEducationConfirm._id,
          userUUID: decoded.user.uuid,
          safetyEducation: testDefaultSafetyEducation,
        });
      await service.setLatestParticipation(
        updateSafetyEducationLatestConfirmDto,
      );
      const params = new GetOverMonthSafetyEducationLatestConfirmDto();
      params.tongPlace = tongPlace;
      params.educationCategory = SAFETY_EDUCATION_CATEGORY.REGULAR_EDUCATION;
      params.confirmedAt = new Date();
      params.monthCount = 1;
      const result = await service.getOverMonthSafetyEducationLatestConfirmList(
        params,
      );
      expect(result).toBeDefined();
      expect(result.safetyEducationLatestConfirm).toBeInstanceOf(Array);
      expect(result.totalCount).toEqual(0);
    });
    it('should return empty list that is confirmed less than One Month from now(PartnerCompany SafetyEducation)', async () => {
      testDefaultSafetyEducation.educationDate = new Date(Date.now());
      const createParams = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        partnerCompany: partnerCompanyDocument,
        user: decoded.user,
        permissionProfile: tongPlacePermissionProfile,
      });
      testSafetyEducationConfirm =
        await service.upsertLatestSafetyEducationConfirm(createParams);
      const updateSafetyEducationLatestConfirmDto =
        new UpdateSafetyEducationLatestConfirmDto({
          confirmId: testSafetyEducationConfirm._id,
          userUUID: decoded.user.uuid,
          safetyEducation: testDefaultSafetyEducation,
        });
      await service.setLatestParticipation(
        updateSafetyEducationLatestConfirmDto,
      );
      const params = new GetOverMonthSafetyEducationLatestConfirmDto();
      params.tongPlace = tongPlace;
      params.educationCategory = SAFETY_EDUCATION_CATEGORY.REGULAR_EDUCATION;
      params.confirmedAt = new Date();
      params.monthCount = 1;
      const result = await service.getOverMonthSafetyEducationLatestConfirmList(
        params,
      );
      expect(result).toBeDefined();
      expect(result.safetyEducationLatestConfirm).toBeInstanceOf(Array);
      expect(result.totalCount).toEqual(0);
    });
  });
  describe(`${SafetyEducationsService.name} addSafetyEducationImages spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLineDocument;
    let contractorDocument;
    let tongPlaceDocument;
    let testDefaultSafetyEducation;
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
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
    });
    it('should return safety education that is safetyImages modified', async () => {
      const params = new AddSafetyEducationImageDto({
        safetyEducationId: testDefaultSafetyEducation._id,
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        safetyEducationImages: [
          'https://example.com/images/3',
          'https://example.com/images/4',
        ],
      });
      const result = await service.addSafetyEducationImages(params);
      expect(result).toBeDefined();
      expect(result._id).toEqual(params.safetyEducationId);
      expect(result.safetyEducationImages.length).not.toEqual(
        testDefaultSafetyEducation.safetyEducationImages.length,
      );
      params.safetyEducationImages.forEach((url) => {
        expect(
          result.safetyEducationImages.find((imageURL) => imageURL === url),
        ).toBeDefined();
      });
    });
    it('should throw BadRequestException(Not found SafetyEducation)', async () => {
      const params = new AddSafetyEducationImageDto({
        safetyEducationId: testDefaultSafetyEducation._id,
        tongPlaceUUID: generateUUID(),
        contractorUUID: contractor.uuid,
        safetyEducationImages: [
          'https://example.com/images/3',
          'https://example.com/images/4',
        ],
      });
      let isError = null;
      try {
        await service.addSafetyEducationImages(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} not found safety education`,
      );
    });
    it('should throw BadRequestException(reached the maximum length)', async () => {
      const params = new AddSafetyEducationImageDto({
        safetyEducationId: testDefaultSafetyEducation._id,
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        safetyEducationImages: [
          'https://example.com/images/3',
          'https://example.com/images/4',
          'https://example.com/images/5',
          'https://example.com/images/6',
          'https://example.com/images/7',
          'https://example.com/images/8',
          'https://example.com/images/9',
          'https://example.com/images/10',
          'https://example.com/images/11',
          'https://example.com/images/12',
          'https://example.com/images/13',
        ],
      });
      let isError = null;
      try {
        await service.addSafetyEducationImages(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
    });
  });
  describe(`${SafetyEducationsService.name} deleteSafetyEducationImage spec`, () => {
    let defaultMetaMajorCategories: RiskMetaMajorCategory[];
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLineDocument;
    let contractorDocument;
    let tongPlaceDocument;
    let testDefaultSafetyEducation;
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
        userUUID: decoded2.user.uuid,
        approvalLineUUID: approvalLine.uuid,
      });
      const approvalItem = await approvalItemsService.createApprovalItem(
        createApprovalItemDto,
      );
      const findApproveLineParam = new FindApprovalLineDto({
        approvalLineUUID: approvalLine.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      testApprovalLineEntity =
        await approvalLinesService.findOneApprovalLineWithUserRelation(
          findApproveLineParam,
        );
      const approvalItemListParam = [
        new approvalItemModel({
          uuid: generateUUID(),
          name: '테스트 유저1',
          ownerUUID: decoded2.user.uuid,
          sequenceNo: 0,
          approvalItemPosition: '시공사 팀장.',
          approvalState: true,
          workersRepresentationStatus: true,
          profileUUID: decoded2.user.profile.uuid,
          signImageURL: 'https://example.com/signatures/1.jpeg',
        }),
      ];
      approvalLineDocument = await approvalLineModel.create({
        uuid: generateUUID(),
        name: '테스트 결제라인',
        contractorUUID: generateUUID(),
        tongPlaceUUID: tongPlace.uuid,
        approvalItemList: approvalItemListParam,
      });
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const createReviewItemDtoList = [
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new CreateSafetyEducationReviewDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const createSafetyEducationDto = new CreateSafetyEducationDto();
      createSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSafetyEducationDto.contractor = contractorDocument;
      createSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSafetyEducationDto.educationDate = nextDay;
      createSafetyEducationDto.educationTimes = educationTimes;
      createSafetyEducationDto.educationTarget = '교육대상 김지운 외 3명';
      createSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSafetyEducationDto.educationContent = '교육내용교육내용';
      createSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
        'https://example.com/images/2',
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
    });
    it('should return safety education that is safetyImages modified', async () => {
      const params = new DeleteSafetyEducationImageDto({
        safetyEducationId: testDefaultSafetyEducation._id,
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        safetyEducationImageURL:
          testDefaultSafetyEducation.safetyEducationImages[0],
      });
      const result = await service.deleteSafetyEducationImage(params);
      expect(result).toBeDefined();
      expect(result._id).toEqual(params.safetyEducationId);
      expect(result.safetyEducationImages.length).not.toEqual(
        testDefaultSafetyEducation.safetyEducationImages.length,
      );
      expect(
        result.safetyEducationImages.find(
          (imageURL) => imageURL === params.safetyEducationImageURL,
        ),
      ).toBeUndefined();
    });
    it('should throw BadRequestException(Not found SafetyEducation)', async () => {
      const params = new DeleteSafetyEducationImageDto({
        safetyEducationId: testDefaultSafetyEducation._id,
        tongPlaceUUID: generateUUID(),
        contractorUUID: contractor.uuid,
        safetyEducationImageURL:
          testDefaultSafetyEducation.safetyEducationImages[0],
      });
      let isError = null;
      try {
        await service.deleteSafetyEducationImage(params);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
    });
  });
});
