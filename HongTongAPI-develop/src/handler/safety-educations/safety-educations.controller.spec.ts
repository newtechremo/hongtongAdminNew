import { createMock } from '@golevelup/ts-jest';
import { ExecutionContext, Logger, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import { addDays, addHours, startOfDay, subMonths } from 'date-fns';
import { app } from 'firebase-admin';
import Redis from 'ioredis';
import * as moment from 'moment-timezone';
import mongoose, { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { AwsModule } from '../../aws/aws.module';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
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
import { CreateTongPlaceAttendanceBodyDto } from '../attendances/dto/create-attendance.dto';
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
import { CheckDocumentsService } from '../documents/check-documents.service';
import { AddAChaAccidentItemBodyDto } from '../documents/dto/create-optional-information.dto';
import { CreateRiskAssessmentConfirmListDto } from '../documents/dto/create-risk-assessment-confirm-list.dto';
import { FindRiskAssessmentConfirmListDto } from '../documents/dto/find-risk-assessment-confirm-list.dto';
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
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { Team } from '../teams/entities/team.entity';
import { TeamsService } from '../teams/teams.service';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { TongPlaceAttendanceCount } from '../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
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
import {
  AddSafetyEducationImageBodyDto,
  AddSafetyEducationImageParamsDto,
} from './dto/add-safety-education-image.dto';
import { AddNoteItemParamsDto } from './dto/create-note.dto';
import { CreateSafetyEducationLatestConfirmDto } from './dto/create-safety-education-latest-confirm.dto';
import {
  CreateContractorSafetyEducationParamsDto,
  CreatePartnerCompanySafetyEducationParamsDto,
  CreateSafetyEducationBodyDto,
  CreateSafetyEducationDto,
  CreateSafetyEducationEducationTimeItemDto,
  CreateSafetyEducationReviewDto,
} from './dto/create-safety-education.dto';
import { DeleteNoteItemParamsDto } from './dto/delete-note.dto';
import {
  FindSafetyEducationLatestConfirmParamsDto,
  GetOverMonthSafetyEducationLatestConfirmQueryDto,
} from './dto/find-safety-education-latest-confirm.dto';
import {
  GetAllSafetyEducationParamsDto,
  GetAllSafetyEducationQueryDto,
  GetOneDetailSafetyEducationDto,
} from './dto/find-safety-education.dto';
import { RemoveSafetyEducationParamsDto } from './dto/remove-safety-education.dto';
import { UpdateSafetyEducationLatestConfirmDto } from './dto/update-safety-education-latest-confirm';
import {
  ConfirmSafetyEducationBodyDto,
  ConfirmSafetyEducationParamsDto,
} from './dto/update-safety-education.dto';
import { SafetyEducationMetaData } from './entities/safetyEducationMetaData.entity';
import { SAFETY_EDUCATION_CATEGORY } from './enum/safety-education-category.enum';
import { migrationSafeEducationMetaDataTemplate } from './migrations/utils';
import { SafetyEducationMetaDataProviderFactoryResultType } from './safety-education-meta-data-model.provider';
import { SafetyEducationsController } from './safety-educations.controller';
import { SafetyEducationsModule } from './safety-educations.module';
import { SafetyEducationsService } from './safety-educations.service';
import {
  SafetyEducationLatestConfirmDocument,
  SafetyEducationLatestConfirmSchema,
} from './schemas/safety-education-latest-confirm.schema';
import {
  SafetyEducationDocument,
  SafetyEducationSchema,
} from './schemas/safety-education.schema';
import App = app.App;

describe('SafetyEducationsController', () => {
  let service: SafetyEducationsService;
  let controller: SafetyEducationsController;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let tongPlacesController: TongPlacesController;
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
  let contractorsController: ContractorsController;
  let partnerCompaniesController: PartnerCompaniesController;
  let tongPlaceAttendanceController: TongPlaceAttendancesController;
  let partnerCompanyAttendanceController: PartnerCompanyAttendancesController;
  let contractorAttendanceController: ContractorAttendancesController;

  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let approvalLinesService: ApprovalLinesService;
  let approvalItemsService: ApprovalItemsService;
  let jobTitlesService: JobTitlesService;
  let checkDocumentsService: CheckDocumentsService;
  let teamsService: TeamsService;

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
  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;
  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeAll(async () => {
    module = await Test.createTestingModule({
      controllers: [
        SafetyEducationsController,
        UsersController,
        TongPlacesController,
        PartnerCompaniesController,
        TongPlaceAttendancesController,
        PartnerCompanyAttendancesController,
        ContractorAttendancesController,
        ContractorsController,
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
      providers: [
        ...safetyEducationMetaDataProviders,
        ...usersProviders,
        ...documentsProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlacesProviders,
      ],
    }).compile();

    await module.init();
    service = module.get<SafetyEducationsService>(SafetyEducationsService);
    controller = module.get<SafetyEducationsController>(
      SafetyEducationsController,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    safetyEducationMetaDataTemplates =
      module.get<SafetyEducationMetaDataProviderFactoryResultType>(
        SAFETY_EDUCATION_META_DATA_TEMPLATES,
      );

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
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    approvalLinesService =
      module.get<ApprovalLinesService>(ApprovalLinesService);
    approvalItemsService =
      module.get<ApprovalItemsService>(ApprovalItemsService);

    multerService = module.get<MulterService>(MulterService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);
    checkDocumentsService = module.get<CheckDocumentsService>(
      CheckDocumentsService,
    );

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
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    tongPlaceAttendanceCountRepository = module.get<
      Repository<TongPlaceAttendanceCount>
    >(TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY);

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

    safetyEducationMetaDataRepository = module.get<
      Repository<SafetyEducationMetaData>
    >(SAFETY_EDUCATION_META_DATA_REPOSITORY);
    safetyEducationLatestConfirmModel = module.get<
      Model<SafetyEducationLatestConfirmDocument>
    >(SafetyEducationLatestConfirmSchema.getModelInjectName());
    safetyEducationModel = module.get<Model<SafetyEducationDocument>>(
      SafetyEducationSchema.getModelInjectName(),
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
    jest.restoreAllMocks();
    await Promise.all([
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationLatestConfirmModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentCheckUserModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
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
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    // permission, permission profile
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
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
  });
  afterAll(async () => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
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
      riskAssessmentCheckUserModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationLatestConfirmModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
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
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    // permission, permission profile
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
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${SafetyEducationsController.name} getSafetyEducationMetaData spec`, () => {
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let user;
    beforeEach(async () => {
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
    it('should return success response with template data', async () => {
      const result = await controller.getSafetyEducationMetaData();
      expect(result).toBeDefined();
      expect(result.normalSafetyEducationMetaData).toBeInstanceOf(Array);
      expect(result.specialSafetyEducationMetaData).toBeDefined();
      expect(result.normalSafetyEducationMetaData.length).toEqual(
        savedSafeEducationMetaData.length - 1,
      );
      result.normalSafetyEducationMetaData.forEach(
        (item: SafetyEducationMetaData) => {
          expect(item.uuid).toBeDefined();
          expect(item.isSpecial).toEqual(false);
          expect(item.content).toBeDefined();
          expect(item.title).toBeDefined();
          expect(item.sortingIndex).toBeDefined();
          expect(item.createdAt).toBeDefined();
          expect(item.updatedAt).toBeDefined();
          expect(item.deletedAt).toBeNull();
        },
      );
      expect(result.specialSafetyEducationMetaData).toBeDefined();
      expect(result.specialSafetyEducationMetaData.uuid).toBeDefined();
      expect(result.specialSafetyEducationMetaData.isSpecial).toEqual(true);
      expect(result.specialSafetyEducationMetaData.content).toBeDefined();
      expect(result.specialSafetyEducationMetaData.title).toBeDefined();
      expect(result.specialSafetyEducationMetaData.sortingIndex).toBeDefined();
      expect(result.specialSafetyEducationMetaData.createdAt).toBeDefined();
      expect(result.specialSafetyEducationMetaData.updatedAt).toBeDefined();
      expect(result.specialSafetyEducationMetaData.deletedAt).toBeNull();
    });
  });
  describe(`${SafetyEducationsController.name} getAllSafetyEducation spec`, () => {
    const dataSize = 40;
    const today = new Date();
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
    let testSafetyEducationData;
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
      testSafetyEducationData = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const nextDay = startOfDay(addDays(today, v + 1));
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
            '테스트 직접 입력 & meta';
          createSafetyEducationDto.userInputEducationCategory =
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
          return service.createSafetyEducation(createSafetyEducationDto);
        }),
      );
    });
    it('should return default find list', async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      const params = new GetAllSafetyEducationParamsDto();
      const query = new GetAllSafetyEducationQueryDto();
      params.tongPlaceUUID = tongPlaceDocument.uuid;
      query.educationCategory = SAFETY_EDUCATION_CATEGORY.DEFAULT;
      query.page = 1;
      query.count = dataSize;
      const result = await controller.getAllSafetyEducation(
        params,
        query,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.documents).toBeInstanceOf(Array);
      expect(result.documents.length).toEqual(query.count);
      expect(result.totalCount).toEqual(query.count);
      result.documents.forEach((safetyEducation: SafetyEducationDocument) => {
        expect(safetyEducation._id).toBeDefined();
        expect(safetyEducation.authorName).toEqual(decoded.user.profile.name);
        expect(safetyEducation.educationCategory).toEqual(
          query.educationCategory,
        );
        expect(safetyEducation.tongPlace._id).toEqual(tongPlaceDocument._id);
        expect(safetyEducation.tongPlace.uuid).toEqual(tongPlaceDocument.uuid);
        expect(safetyEducation.tongPlace.name).toEqual(tongPlaceDocument.name);
        expect(safetyEducation.approvalLine).toBeDefined();
        expect(safetyEducation.educationCategorySub).toBeDefined();
        expect(safetyEducation.userInputEducationCategory).toBeDefined();
        expect(safetyEducation.educationDate).toBeDefined();
        expect(safetyEducation.educationTimes).toBeDefined();
        expect(safetyEducation.educationTarget).toBeDefined();
        expect(safetyEducation.createdAt).toBeDefined();
        expect(safetyEducation.updatedAt).toBeDefined();
        expect(safetyEducation.deletedAt).not.toBeDefined();
        expect(safetyEducation.isApproved).toEqual(false);
      });
    });
    it('should return default & current Month find list', async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      const params = new GetAllSafetyEducationParamsDto();
      const query = new GetAllSafetyEducationQueryDto();
      params.tongPlaceUUID = tongPlaceDocument.uuid;
      query.educationCategory = SAFETY_EDUCATION_CATEGORY.DEFAULT;
      query.page = 1;
      query.count = dataSize;
      query.educationDate = today;
      const result = await controller.getAllSafetyEducation(
        params,
        query,
        mockContext.switchToHttp().getRequest() as any,
      );
      const expectCount =
        moment
          .duration(
            moment(today)
              .add(1, 'month')
              .startOf('month')
              .diff(moment(today).startOf('day')),
          )
          .as('day') - 1;
      expect(result).toBeDefined();
      expect(result.documents).toBeInstanceOf(Array);
      expect(result.documents.length).toEqual(expectCount);
      expect(result.totalCount).toEqual(expectCount);

      result.documents.forEach((safetyEducation: SafetyEducationDocument) => {
        expect(safetyEducation._id).toBeDefined();
        expect(safetyEducation.authorName).toEqual(decoded.user.profile.name);
        expect(safetyEducation.educationCategory).toEqual(
          query.educationCategory,
        );
        expect(safetyEducation.tongPlace._id).toEqual(tongPlaceDocument._id);
        expect(safetyEducation.tongPlace.uuid).toEqual(tongPlaceDocument.uuid);
        expect(safetyEducation.tongPlace.name).toEqual(tongPlaceDocument.name);
        expect(safetyEducation.approvalLine).toBeDefined();
        expect(safetyEducation.educationCategorySub).toBeDefined();
        expect(safetyEducation.educationDate).toBeDefined();
        expect(safetyEducation.educationTimes).toBeDefined();
        expect(safetyEducation.educationTarget).toBeDefined();
        expect(safetyEducation.createdAt).toBeDefined();
        expect(safetyEducation.updatedAt).toBeDefined();
        expect(safetyEducation.deletedAt).not.toBeDefined();
        expect(safetyEducation.isApproved).toEqual(false);
      });
    });
  });
  describe(`${SafetyEducationsController.name} createContractorSafetyEducationDocument, createPartnerCompanySafetyEducationDocument spec`, () => {
    const dataSize = 40;
    const today = new Date();
    let provider;
    let user;
    let partnerCompanyWorker;
    let tongPlace;
    let tongPlace2;
    let workerPartnerCompany;
    let partnerCompany2;
    let contractor;
    let decoded2;
    let testApprovalLineEntity;
    let testDocument;
    let savedSafeEducationMetaData: SafetyEducationMetaData[];
    let approvalLine;
    let approvalLineDocument;
    let safetyEducationApprovalLine;
    let safetyEducationApprovalLineDocument;
    let contractorDocument;
    let partnerCompanyDocument;
    let tongPlaceDocument;
    let testSafetyEducationData;
    let jobTitle;
    let team;
    let mockContext2;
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
      partnerCompanyWorker = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01034545555',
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
      // 협력사 생성.
      const partnerCompanyWorkerHeaders = new AuthorizationHeaderDTO();
      partnerCompanyWorkerHeaders.authorization =
        partnerCompanyWorker.accessToken;
      const partnerCompanyWorkerDecoded: any = verifyJWT(
        partnerCompanyWorker.accessToken,
        process.env.JWT_SECRET,
      );
      const partnerCompanyWorkerDecodedToken: TAuthGuardDataTypes = {};
      partnerCompanyWorkerDecodedToken.user = partnerCompanyWorkerDecoded;
      const partnerCompanyWorkerMockContext = createMock<ExecutionContext>({
        switchToHttp: () => ({
          getRequest: () => {
            return {
              headers: partnerCompanyWorkerHeaders,
              decodedToken: partnerCompanyWorkerDecodedToken,
            };
          },
        }),
      });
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
          partnerCompanyWorkerMockContext.switchToHttp().getRequest() as any,
        );

      // 다른 유저의 기존 시공사로 현장 생성
      const headers2 = new AuthorizationHeaderDTO();
      headers2.authorization = user.accessToken;
      decoded2 = verifyJWT(user.accessToken, process.env.JWT_SECRET);
      const decodedToken2: TAuthGuardDataTypes = {};
      decodedToken2.user = decoded2;
      mockContext2 = createMock<ExecutionContext>({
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
      const secondTongPlaceUpdateAllowStateParams =
        new ChangeAllowStateBodyDto();
      secondTongPlaceUpdateAllowStateParams.allowState =
        PERMISSION_STATE.ALLOWED;
      secondTongPlaceUpdateAllowStateParams.contractorUUID = contractor.uuid;
      secondTongPlaceUpdateAllowStateParams.tongPlaceUUID = tongPlace2.uuid;

      // 두번쨰 현장 권한 업데이트

      await contractorsController.changeExistingContractorTongPlaceAllowState(
        secondTongPlaceUpdateAllowStateParams,
        mockContext.switchToHttp().getRequest() as any,
      );
      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.user.uuid;
      team = await teamsService.createTeam(teamParams);
      const createApprovalLineDto = new CreateApprovalLineDto();
      createApprovalLineDto.name = '테스트 결제라인';
      createApprovalLineDto.tongPlaceUUID = tongPlace.uuid;
      createApprovalLineDto.category = APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT;
      createApprovalLineDto.pinState = true;
      createApprovalLineDto.contractorUUID = generateUUID();
      approvalLine = await approvalLinesService.createApprovalLine(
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
      // 안전교육 결제 라인 생성.
      const createSafetyEducationApprovalLineDto = new CreateApprovalLineDto();
      createSafetyEducationApprovalLineDto.name = '테스트 안전교육 결제라인';
      createSafetyEducationApprovalLineDto.tongPlaceUUID = tongPlace.uuid;
      createSafetyEducationApprovalLineDto.category =
        APPROVAL_LINE_CATEGORY.SAFETY_EDUCATION;
      createSafetyEducationApprovalLineDto.pinState = true;
      createSafetyEducationApprovalLineDto.contractorUUID = contractor.uuid;
      safetyEducationApprovalLine =
        await approvalLinesService.createApprovalLine(
          createSafetyEducationApprovalLineDto,
        );
      const createSafetyEducationApprovalItemDto = new CreateApprovalItemDto({
        sequenceNo: 0,
        approvalItemPosition: '과장',
        workersRepresentationStatus: true,
        userUUID: partnerCompanyWorkerDecoded.user.uuid,
        approvalLineUUID: safetyEducationApprovalLine.uuid,
      });
      const safetyEducationApprovalItem =
        await approvalItemsService.createApprovalItem(
          createSafetyEducationApprovalItemDto,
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
      testSafetyEducationData = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const nextDay = startOfDay(addDays(today, v + 1));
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
          return service.createSafetyEducation(createSafetyEducationDto);
        }),
      );
      const createPartnerCompanyWorkerTongPlaceAttendanceBodyDto =
        new CreateTongPlaceAttendanceBodyDto();
      createPartnerCompanyWorkerTongPlaceAttendanceBodyDto.attendanceTime =
        new Date();
      createPartnerCompanyWorkerTongPlaceAttendanceBodyDto.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      createPartnerCompanyWorkerTongPlaceAttendanceBodyDto.affiliatedCompany =
        workerPartnerCompany.name;
      createPartnerCompanyWorkerTongPlaceAttendanceBodyDto.attendanceApproved =
        false;
      createPartnerCompanyWorkerTongPlaceAttendanceBodyDto.teamUUID = team.uuid;
      createPartnerCompanyWorkerTongPlaceAttendanceBodyDto.jobTitleUUID =
        jobTitle.uuid;
      createPartnerCompanyWorkerTongPlaceAttendanceBodyDto.tongPlaceUUID =
        tongPlace.uuid;
      createPartnerCompanyWorkerTongPlaceAttendanceBodyDto.partnerCompanyUUID =
        workerPartnerCompany.uuid;
      const partnerCompanyWorkerAttendance =
        await tongPlaceAttendanceController.createTongPlaceAttendance(
          createPartnerCompanyWorkerTongPlaceAttendanceBodyDto,
          partnerCompanyWorkerMockContext.switchToHttp().getRequest() as any,
        );
      const createContractorWorkerTongPlaceAttendanceBodyDto =
        new CreateTongPlaceAttendanceBodyDto();
      createContractorWorkerTongPlaceAttendanceBodyDto.attendanceTime =
        new Date();
      createContractorWorkerTongPlaceAttendanceBodyDto.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      createContractorWorkerTongPlaceAttendanceBodyDto.affiliatedCompany =
        contractor.name;
      createContractorWorkerTongPlaceAttendanceBodyDto.attendanceApproved =
        false;
      createContractorWorkerTongPlaceAttendanceBodyDto.teamUUID = team.uuid;
      createContractorWorkerTongPlaceAttendanceBodyDto.jobTitleUUID =
        jobTitle.uuid;
      createContractorWorkerTongPlaceAttendanceBodyDto.tongPlaceUUID =
        tongPlace.uuid;
      createContractorWorkerTongPlaceAttendanceBodyDto.contractorUUID =
        contractor.uuid;
      const contractorWorkerAttendance =
        await tongPlaceAttendanceController.createTongPlaceAttendance(
          createContractorWorkerTongPlaceAttendanceBodyDto,
          mockContext.switchToHttp().getRequest() as any,
        );
    });
    it('should return successfully created contractor safety education', async () => {
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      const params = new CreateContractorSafetyEducationParamsDto();
      const body = new CreateSafetyEducationBodyDto();
      params.tongPlaceUUID = tongPlaceDocument.uuid;
      params.contractorUUID = contractorDocument.uuid;
      body.educationCategory = SAFETY_EDUCATION_CATEGORY.DEFAULT;
      body.targetTypeOfWork = '대상공종';
      body.educationTarget = '교육대상 김지운 외 3명';
      body.safetyEducationMetaDataUUIDList = service
        .getNormalSafetyEducationMetaDataList()
        .slice(0, 3)
        .map((item) => item.uuid);
      body.educationDate = nextDay;
      body.educationCategorySub = '테스트 직접 입력 카테고리';
      body.userInputEducationCategory = '테스트 userInputEducationCategory';
      body.educationContent = '교육내용교육내용';
      body.educationInstructor = '교육강사 김민엽';
      body.targetTypeOfWork = '대상공종';
      body.educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 6),
          endedAt: addHours(nextDay, 9),
        }),
      ];
      const result = await controller.createContractorSafetyEducationDocument(
        params,
        body,
        {},
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.safetyEducation).toBeDefined();
      expect(result.safetyEducation._id).toBeDefined();
      expect(result.safetyEducation.authorName).toEqual(
        decoded.user.profile.name,
      );
      expect(result.safetyEducation.educationCategory).toEqual(
        body.educationCategory,
      );
      expect(result.safetyEducation.tongPlace.uuid).toEqual(
        tongPlaceDocument.uuid,
      );
      expect(result.safetyEducation.contractor.uuid).toEqual(
        contractorDocument.uuid,
      );
      expect(result.safetyEducation.tongPlace.name).toEqual(
        tongPlaceDocument.name,
      );
      expect(result.safetyEducation.contractor.name).toEqual(
        contractorDocument.name,
      );
      expect(result.safetyEducation.approvalLine).toBeDefined();
      expect(result.safetyEducation.educationCategorySub).toBeDefined();
      expect(result.safetyEducation.educationDate).toBeDefined();
      expect(result.safetyEducation.educationTimes).toBeDefined();
      expect(result.safetyEducation.educationTarget).toBeDefined();
      expect(result.safetyEducation.createdAt).toBeDefined();
      expect(result.safetyEducation.updatedAt).toBeDefined();
      expect(result.safetyEducation.deletedAt).not.toBeDefined();
      expect(result.safetyEducation.isApproved).toEqual(false);
    });
    it('should return successfully created partner company safety education', async () => {
      const today = new Date();
      const todayStartOf = startOfDay(today);
      const nextDay = startOfDay(addDays(today, 1));
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = partnerCompanyWorker.accessToken;
      const decoded: any = verifyJWT(
        partnerCompanyWorker.accessToken,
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
      const params = new CreatePartnerCompanySafetyEducationParamsDto({
        tongPlaceUUID: tongPlace.uuid,
        partnerCompanyUUID: workerPartnerCompany.uuid,
      });
      const body = new CreateSafetyEducationBodyDto();
      body.approveLineUUID = safetyEducationApprovalLine.uuid;
      body.educationCategory = SAFETY_EDUCATION_CATEGORY.DEFAULT;
      body.targetTypeOfWork = '대상공종';
      body.educationTarget = '교육대상 김지운 외 3명';
      body.safetyEducationMetaDataUUIDList = service
        .getNormalSafetyEducationMetaDataList()
        .slice(0, 3)
        .map((item) => item.uuid);
      body.educationDate = todayStartOf;
      body.educationCategorySub = '테스트 직접 입력 카테고리';
      body.userInputEducationCategory = '테스트 userInputEducationCategory';
      body.educationContent = '교육내용교육내용';
      body.educationInstructor = '교육강사 김민엽';
      body.targetTypeOfWork = '대상공종';
      body.educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(todayStartOf, 3),
          endedAt: addHours(todayStartOf, 6),
        }),
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(todayStartOf, 6),
          endedAt: addHours(todayStartOf, 9),
        }),
      ];
      const response =
        await controller.createPartnerCompanySafetyEducationDocument(
          params,
          body,
          {},
          mockContext.switchToHttp().getRequest() as any,
        );
      expect(response).toBeDefined();
      expect(response).not.toBeNull();
      expect(response.safetyEducation).toBeDefined();
      expect(response.safetyEducation._id).toBeDefined();
      expect(response.safetyEducation.authorName).toEqual(
        decoded.user.profile.name,
      );
      expect(response.safetyEducation.educationCategory).toEqual(
        body.educationCategory,
      );
      expect(response.safetyEducation.contractor).toBeUndefined();
      expect(response.safetyEducation.tongPlace.uuid).toEqual(
        tongPlaceDocument.uuid,
      );
      expect(response.safetyEducation.partnerCompany.uuid).toEqual(
        partnerCompanyDocument.uuid,
      );
      expect(response.safetyEducation.tongPlace.name).toEqual(
        tongPlaceDocument.name,
      );
      expect(response.safetyEducation.partnerCompany.name).toEqual(
        partnerCompanyDocument.name,
      );
      expect(response.safetyEducation.approvalLine).toBeDefined();
      expect(response.safetyEducation.educationCategorySub).toBeDefined();
      expect(response.safetyEducation.educationDate).toBeDefined();
      expect(response.safetyEducation.educationTimes).toBeDefined();
      expect(response.safetyEducation.educationTarget).toBeDefined();
      expect(response.safetyEducation.createdAt).toBeDefined();
      expect(response.safetyEducation.updatedAt).toBeDefined();
      expect(response.safetyEducation.deletedAt).not.toBeDefined();
      expect(response.safetyEducation.isApproved).toEqual(false);
      const createOtherWorkerTongPlaceAttendanceBodyDto =
        new CreateTongPlaceAttendanceBodyDto();
      createOtherWorkerTongPlaceAttendanceBodyDto.attendanceTime = new Date();
      createOtherWorkerTongPlaceAttendanceBodyDto.affiliatedCompanyType =
        ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      createOtherWorkerTongPlaceAttendanceBodyDto.affiliatedCompany =
        contractor.name;
      createOtherWorkerTongPlaceAttendanceBodyDto.attendanceApproved = false;
      createOtherWorkerTongPlaceAttendanceBodyDto.teamUUID = team.uuid;
      createOtherWorkerTongPlaceAttendanceBodyDto.jobTitleUUID = jobTitle.uuid;
      createOtherWorkerTongPlaceAttendanceBodyDto.tongPlaceUUID =
        tongPlace.uuid;
      createOtherWorkerTongPlaceAttendanceBodyDto.contractorUUID =
        contractor.uuid;
      const userAttendance =
        await tongPlaceAttendanceController.createTongPlaceAttendance(
          createOtherWorkerTongPlaceAttendanceBodyDto,
          mockContext2.switchToHttp().getRequest() as any,
        );
      const initSafetEducationUnConfirmedList =
        await checkDocumentsService.findSafetyEducationUnConfirmedList(
          new FindRiskAssessmentConfirmListDto({
            checkWorkingDate: todayStartOf,
            document: response.safetyEducation._id,
          }),
          tongPlace,
        );
      expect(initSafetEducationUnConfirmedList).toBeDefined();
      expect(initSafetEducationUnConfirmedList).not.toBeNull();
      expect(
        initSafetEducationUnConfirmedList.unConfirmedUserList,
      ).not.toBeNull();
      expect(
        initSafetEducationUnConfirmedList.unConfirmedUserList.length,
      ).toEqual(3);
      expect(
        initSafetEducationUnConfirmedList.unConfirmedUserList.find(
          (unConfirmUser) =>
            unConfirmUser.uuid === partnerCompanyWorker.user.uuid,
        ),
      ).toBeDefined();
      expect(
        initSafetEducationUnConfirmedList.unConfirmedUserList.find(
          (unConfirmUser) => unConfirmUser.uuid === provider.user.uuid,
        ),
      ).toBeDefined();
      expect(
        initSafetEducationUnConfirmedList.unConfirmedUserList.find(
          (unConfirmUser) => unConfirmUser.uuid === user.user.uuid,
        ),
      ).toBeDefined();
    });
  });
  describe(`${SafetyEducationsController.name} addNote & deleteNote spec`, () => {
    const dataSize = 40;
    const today = new Date();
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
    let testSafetyEducationData;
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
      testSafetyEducationData = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const nextDay = startOfDay(addDays(today, v + 1));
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
          return service.createSafetyEducation(createSafetyEducationDto);
        }),
      );
    });
    it('should return safety education that is inserted note', async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      const params = new AddNoteItemParamsDto();
      const body = new AddAChaAccidentItemBodyDto();
      params.tongPlaceUUID = tongPlaceDocument.uuid;
      params.safetyEducationId = testSafetyEducationData[0]._id;
      body.text = '비고 추가 컨트롤러 테스트';
      const result = await controller.addNote(
        params,
        body,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result._id).toEqual(params.safetyEducationId);
      expect(result.notes.length).toEqual(
        testSafetyEducationData[0].notes.length + 1,
      );
      expect(
        result.notes.find((item) => item.text === body.text),
      ).toBeDefined();
    });
    it('should return safety education that is removed note', async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      const params = new DeleteNoteItemParamsDto();
      params.tongPlaceUUID = tongPlaceDocument.uuid;
      params.safetyEducationId = testSafetyEducationData[0]._id;
      params.noteId = testSafetyEducationData[0].notes[0]._id;
      const result = await controller.deleteNote(
        params,
        mockContext.switchToHttp().getRequest() as any,
      );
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
  describe(`${SafetyEducationsController.name} ConfirmSafetyEducation spec`, () => {
    const dataSize = 40;
    const today = new Date();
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
    let testSafetyEducationData;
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
      const createApprovalLineDto = new CreateApprovalLineDto();
      createApprovalLineDto.name = '테스트 결제라인';
      createApprovalLineDto.tongPlaceUUID = tongPlace.uuid;
      createApprovalLineDto.category = APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT;
      createApprovalLineDto.contractorUUID = contractor.uuid;
      createApprovalLineDto.pinState = true;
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
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        name: '테스트 결제라인',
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
      testSafetyEducationData = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const nextDay = startOfDay(addDays(today, v + 1));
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
          return service.createSafetyEducation(createSafetyEducationDto);
        }),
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
            userUUID: decoded.user.uuid,
            tongPlaceUUID: tongPlaceDocument.uuid,
          },
          relations: {
            jobTitle: true,
            user: true,
          },
        });
      tongPlacePermissionProfile.jobTitle = jobTitle;
      await tongPlacePermissionProfile.save();
    });
    it('should return confirm and unConfirm list.', async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      const params = new ConfirmSafetyEducationParamsDto();
      const body = new ConfirmSafetyEducationBodyDto();
      params.tongPlaceUUID = tongPlaceDocument.uuid;
      params.contractorUUID = contractorDocument.uuid;
      params.safetyEducationId = testSafetyEducationData[0]._id;
      body.userUUID = tongPlacePermissionProfile.user.uuid;
      body.checkWorkingDate = testSafetyEducationData[0].educationDate;
      const result = await controller.ConfirmSafetyEducation(
        params,
        body,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.riskAssessmentConfirmedList).toBeDefined();
      expect(result.riskAssessmentUnConfirmedList).toBeDefined();
      expect(result.safetyEducationLatestConfirm).toBeDefined();
      expect(result.safetyEducationLatestConfirm._id).toBeDefined();
      expect(result.safetyEducationLatestConfirm.userUUID).toEqual(
        body.userUUID,
      );
      expect(result.safetyEducationLatestConfirm.educationDate).toEqual(
        body.checkWorkingDate,
      );
      expect(result.safetyEducationLatestConfirm.user).toBeDefined();
      expect(result.safetyEducationLatestConfirm.createdAt).toBeDefined();
      expect(result.safetyEducationLatestConfirm.updatedAt).toBeDefined();
      expect(result.safetyEducationLatestConfirm.user.uuid).toEqual(
        body.userUUID,
      );
      expect(
        result.safetyEducationLatestConfirm.user.permissionProfileUUID,
      ).toEqual(tongPlacePermissionProfile.uuid);
      expect(result.safetyEducationLatestConfirm.user.phone).toEqual(
        tongPlacePermissionProfile.user.phone,
      );
      expect(result.safetyEducationLatestConfirm.user.name).toEqual(
        tongPlacePermissionProfile.name,
      );
      expect(result.safetyEducationLatestConfirm.user.profileType).toEqual(
        TongPlacePermissionProfile.name,
      );
      expect(result.safetyEducationLatestConfirm.user.jobTitle).toBeDefined();
    });
  });
  describe(`${SafetyEducationsController.name} getOverMonthSafetyEducationLatestConfirm spec`, () => {
    const dataSize = 40;
    const today = new Date();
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
    let testSafetyEducationData;
    let tongPlacePermissionProfile;
    let testDefaultSafetyEducation;
    let testSafetyEducationConfirm;
    beforeEach(async () => {
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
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
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        name: '테스트 결제라인',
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
      testSafetyEducationData = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const nextDay = startOfDay(addDays(today, v + 1));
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
          return service.createSafetyEducation(createSafetyEducationDto);
        }),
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
            userUUID: decoded.user.uuid,
            tongPlaceUUID: tongPlaceDocument.uuid,
          },
          relations: {
            jobTitle: true,
            user: true,
          },
        });
      tongPlacePermissionProfile.jobTitle = jobTitle;
      await tongPlacePermissionProfile.save();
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
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
      const createParams = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        contractor: contractorDocument,
        user: decoded2.user,
        permissionProfile: tongPlacePermissionProfile,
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
          userUUID: decoded2.user.uuid,
          safetyEducation: testDefaultSafetyEducation,
        });
      await service.setLatestParticipation(
        updateSafetyEducationLatestConfirmDto,
      );
    });
    it('should return SafetyEducationLatestConfirmDocument list that is confirmed less than One Month from now', async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      const params = new FindSafetyEducationLatestConfirmParamsDto();
      const query = new GetOverMonthSafetyEducationLatestConfirmQueryDto();
      params.tongPlaceUUID = tongPlaceDocument.uuid;
      params.monthCount = 1;
      query.withDeleted = false;
      query.page = 1;
      query.count = 20;
      let result = await controller.getOverMonthSafetyEducationLatestConfirm(
        params,
        query,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.documents).toBeInstanceOf(Array);
      expect(
        result.documents.find(
          (item) =>
            item._id.toString() === testSafetyEducationConfirm._id.toString(),
        ),
      ).toBeDefined();
      expect(result.totalCount).toEqual(1);
      query.page = 2;
      query.count = 20;
      result = await controller.getOverMonthSafetyEducationLatestConfirm(
        params,
        query,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.documents).toBeInstanceOf(Array);
      expect(result.documents.length).toEqual(0);
      expect(result.totalCount).toEqual(1);
    });
    it('should return empty list that is confirmed less than One Month from now', async () => {
      testDefaultSafetyEducation.educationDate = new Date(Date.now());
      const createParams = new CreateSafetyEducationLatestConfirmDto({
        safetyEducation: testDefaultSafetyEducation,
        tongPlace: tongPlaceDocument,
        contractor: contractorDocument,
        user: decoded2.user,
        permissionProfile: tongPlacePermissionProfile,
      });
      testSafetyEducationConfirm =
        await service.upsertLatestSafetyEducationConfirm(createParams);
      const updateSafetyEducationLatestConfirmDto =
        new UpdateSafetyEducationLatestConfirmDto({
          confirmId: testSafetyEducationConfirm._id,
          userUUID: decoded2.user.uuid,
          safetyEducation: testDefaultSafetyEducation,
        });
      await service.setLatestParticipation(
        updateSafetyEducationLatestConfirmDto,
      );
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      const params = new FindSafetyEducationLatestConfirmParamsDto();
      const query = new GetOverMonthSafetyEducationLatestConfirmQueryDto();
      params.tongPlaceUUID = tongPlaceDocument.uuid;
      params.monthCount = 1;
      query.withDeleted = false;
      query.page = 1;
      query.count = 20;
      const result = await controller.getOverMonthSafetyEducationLatestConfirm(
        params,
        query,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result.documents).toBeInstanceOf(Array);
      expect(result.documents.length).toEqual(0);
      expect(result.totalCount).toEqual(0);
    });
  });
  describe(`${SafetyEducationsController.name} addSafetyEducationImages & deleteSafetyEducationImages spec`, () => {
    const dataSize = 40;
    const today = new Date();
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
    let testSafetyEducationData;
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
      testSafetyEducationData = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const nextDay = startOfDay(addDays(today, v + 1));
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
          return service.createSafetyEducation(createSafetyEducationDto);
        }),
      );
    });
    it('should return safety education that is inserted note', async () => {
      const headers = new AuthorizationHeaderDTO();
      headers.authorization = user.accessToken;
      const decoded: any = verifyJWT(user.accessToken, process.env.JWT_SECRET);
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
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      const params = new AddSafetyEducationImageParamsDto();
      const body = new AddSafetyEducationImageBodyDto();
      const files = {
        safetyEducationImages: [
          {
            fieldname: 'safetyEducationImages',
            originalname: '1.jpeg',
            encoding: '8byte',
            mimetype: 'image/jpeg',
            size: 1234,
            stream: {} as any,
            buffer: 'dsafas',
          } as any,
        ],
      };
      params.tongPlaceUUID = tongPlaceDocument.uuid;
      params.safetyEducationId = testSafetyEducationData[0]._id;
      body.contractorUUID = contractor.uuid;
      const result = await controller.addSafetyEducationImages(
        params,
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.safetyEducation._id).toEqual(params.safetyEducationId);
      expect(result.safetyEducation.safetyEducationImages.length).not.toEqual(
        testSafetyEducationData[0].safetyEducationImages.length,
      );
    });
  });
  describe(`${SafetyEducationsController.name} removeSafetyEducationDocument spec`, () => {
    const dataSize = 3;
    const today = new Date();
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
    let testSafetyEducationData;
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
      testSafetyEducationData = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const nextDay = startOfDay(addDays(today, v + 1));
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
          return service.createSafetyEducation(createSafetyEducationDto);
        }),
      );
    });
    it('should return safety education that is removed', async () => {
      const today = new Date();
      const startOfToday = startOfDay(today);
      const params = new RemoveSafetyEducationParamsDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlaceDocument.uuid,
        safetyEducationId: testSafetyEducationData[0]._id,
      });
      const { safetyEducationConfirmedList, safetyEducationUnConfirmedList } =
        await checkDocumentsService.createSafetyEducationConfirmAndUnConfirmList(
          new CreateRiskAssessmentConfirmListDto({
            checkWorkingDate: startOfToday,
            document: testSafetyEducationData[0]._id,
          }),
          tongPlace,
        );
      const result = await controller.removeSafetyEducationDocument(params);
      expect(result).toBeDefined();
      expect(result._id.toString()).toEqual(
        testSafetyEducationData[0]._id.toString(),
      );
      expect(safetyEducationConfirmedList).toBeDefined();
      expect(safetyEducationConfirmedList).not.toBeNull();
      expect(safetyEducationUnConfirmedList).toBeDefined();
      expect(safetyEducationUnConfirmedList).not.toBeNull();
      const [existConfirmList, existUnConfirmList] = await Promise.all([
        checkDocumentsService.findConfirmedListByDocumentId(
          testSafetyEducationData[0]._id,
        ),
        checkDocumentsService.findUnConfirmedListByDocumentId(
          testSafetyEducationData[0]._id,
        ),
      ]);
      expect(existConfirmList).toBeNull();
      expect(existUnConfirmList).toBeNull();
      let isError = null;
      try {
        await service.findOneInternalSafetyEducation(
          new GetOneDetailSafetyEducationDto({
            documentId: testSafetyEducationData[0]._id,
          }),
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual(
        `${NOT_FOUND_RESPONSE_MESSAGE} document not exists`,
      );
    });
  });
});
