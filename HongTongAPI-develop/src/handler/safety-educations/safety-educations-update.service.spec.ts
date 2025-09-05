import { createMock } from '@golevelup/ts-jest';
import {
  BadRequestException,
  ExecutionContext,
  Logger,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import { addDays, addHours, startOfDay } from 'date-fns';
import { app } from 'firebase-admin';
import { Redis } from 'ioredis';
import mongoose, { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { AwsModule } from '../../aws/aws.module';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import {
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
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
  PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY,
  PARTNER_COMPANY_ATTENDANCES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PAYMENT_METHOD_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  SAFETY_EDUCATION_META_DATA_REPOSITORY,
  SAFETY_EDUCATION_META_DATA_TEMPLATES,
  SUBSCRIBE_PLAN_REPOSITORY,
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
import { AttendancesService } from '../attendances/attendances.service';
import {
  CreateContractorAttendanceBodyDto,
  CreateContractorAttendanceDto,
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { ContractorAttendanceInfo } from '../contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { ContractorAttendance } from '../contractor-attendances/entities/contractor-attendance.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { ContractorsService } from '../contractors/contractors.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import { CheckDocumentsService } from '../documents/check-documents.service';
import { DocumentsService } from '../documents/documents.service';
import { CreateDefaultFileDto } from '../documents/dto/create-default-file.dto';
import { CreateRiskAssessmentConfirmListDto } from '../documents/dto/create-risk-assessment-confirm-list.dto';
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
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../files/schemas/default-file.schema';
import { GlobalHttpModule } from '../http.module';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PartnerCompanyAttendanceInfo } from '../partner-company-attendance-infos/entities/partner-company-attendance-info.entity';
import { PartnerCompanyAttendance } from '../partner-company-attendances/entities/partner-company-attendance.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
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
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { Team } from '../teams/entities/team.entity';
import { TeamsService } from '../teams/teams.service';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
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
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { User } from '../users/entities/user.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UsersController } from '../users/users.controller';
import { AddSafetyEducationAttachmentDto } from './dto/add-safety-education-image.dto';
import {
  CreateSafetyEducationDto,
  CreateSafetyEducationEducationTimeItemDto,
  CreateSafetyEducationReviewDto,
} from './dto/create-safety-education.dto';
import { GetOneDetailSafetyEducationDto } from './dto/find-safety-education.dto';
import { RemoveSafetyEducationDto } from './dto/remove-safety-education.dto';
import {
  UpdateSafetyEducationAllPropertiesDto,
  UpdateSafetyEducationEducationTimeItemDto,
  UpdateSafetyEducationMetaDataItemDto,
  UpdateSafetyEducationReviewItemDto,
} from './dto/update-safety-education-all-properties.dto';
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
import { SafetyEducationMetaDataDocument } from './schemas/safety-education-meta-data.schema';
import {
  SafetyEducationTimeDocument,
  SafetyEducationTimeSchema,
} from './schemas/safety-education-time.schema';
import {
  SafetyEducationDocument,
  SafetyEducationSchema,
} from './schemas/safety-education.schema';
import App = app.App;

describe('SafetyEducationsService modifySafetyEducationAllProperties, remove spec', () => {
  let service: SafetyEducationsService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let tongPlacesController: TongPlacesController;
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
  let checkDocumentsService: CheckDocumentsService;
  let documentsService: DocumentsService;
  let attendancesService: AttendancesService;
  let teamsService: TeamsService;

  let safetyEducationMetaDataTemplates: SafetyEducationMetaDataProviderFactoryResultType;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;

  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceInfosRepository: Repository<ContractorAttendanceInfo>;

  let partnerCompanyAttendancesRepository: Repository<PartnerCompanyAttendance>;
  let partnerCompanyAttendanceInfosRepository: Repository<PartnerCompanyAttendanceInfo>;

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

  let safetyEducationLatestConfirmModel: Model<SafetyEducationLatestConfirmDocument>;
  let safetyEducationModel: Model<SafetyEducationDocument>;
  let safetyEducationTimeModel: Model<SafetyEducationTimeDocument>;
  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;
  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  let riskAssessmentConfirmedListModel: Model<RiskAssessmentConfirmedListDocument>;
  let riskAssessmentUnConfirmedListModel: Model<RiskAssessmentUnConfirmedListDocument>;
  let riskAssessmentCheckUserModel: Model<RiskAssessmentCheckUserDocument>;
  let defaultFileModel: Model<DefaultFileDocument>;
  beforeAll(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController, TongPlacesController],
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

    contractorsService = module.get<ContractorsService>(ContractorsService);
    approvalLinesService =
      module.get<ApprovalLinesService>(ApprovalLinesService);
    approvalItemsService =
      module.get<ApprovalItemsService>(ApprovalItemsService);

    multerService = module.get<MulterService>(MulterService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    checkDocumentsService = module.get<CheckDocumentsService>(
      CheckDocumentsService,
    );
    documentsService = module.get<DocumentsService>(DocumentsService);
    attendancesService = module.get<AttendancesService>(AttendancesService);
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
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlaceAttendancesRepository = module.get<
      Repository<TongPlaceAttendance>
    >(TONG_PLACE_ATTENDANCES_REPOSITORY);
    tongPlaceAttendanceInfosRepository = module.get<
      Repository<TongPlaceAttendanceInfo>
    >(TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY);

    partnerCompanyAttendancesRepository = module.get<
      Repository<PartnerCompanyAttendance>
    >(PARTNER_COMPANY_ATTENDANCES_REPOSITORY);
    partnerCompanyAttendanceInfosRepository = module.get<
      Repository<PartnerCompanyAttendanceInfo>
    >(PARTNER_COMPANY_ATTENDANCE_INFOS_REPOSITORY);

    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    contractorAttendanceInfosRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);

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
    riskAssessmentConfirmedListModel = module.get<
      Model<RiskAssessmentConfirmedListDocument>
    >(RiskAssessmentConfirmedListSchema.getModelInjectName());
    riskAssessmentUnConfirmedListModel = module.get<
      Model<RiskAssessmentUnConfirmedListDocument>
    >(RiskAssessmentUnConfirmedListSchema.getModelInjectName());
    riskAssessmentCheckUserModel = module.get<
      Model<RiskAssessmentCheckUserDocument>
    >(RiskAssessmentCheckUserSchema.getModelInjectName());
    defaultFileModel = module.get<Model<DefaultFileDocument>>(
      DefaultFileSchema.getModelInjectName(),
    );
  });
  afterEach(async () => {
    jest.clearAllMocks();
    jest.clearAllTimers();
    jest.restoreAllMocks();
    await Promise.all([
      defaultFileModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentCheckUserModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationTimeModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationLatestConfirmModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    // attendances & attendanceInfos
    await Promise.all([
      contractorAttendanceInfosRepository.delete({
        uuid: Not(IsNull()),
      }),
      await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) }),
      await partnerCompanyAttendanceInfosRepository.delete({
        uuid: Not(IsNull()),
      }),
      await partnerCompanyAttendancesRepository.delete({
        uuid: Not(IsNull()),
      }),
      await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) }),
      await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) }),
    ]);
    await safetyEducationMetaDataRepository.delete({ uuid: Not(IsNull()) });
    await approvalItemsRepository.delete({ uuid: Not(IsNull()) });
    await approvalLinesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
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
      defaultFileModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentCheckUserModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentUnConfirmedListModel.deleteMany({ _id: { $ne: null } }),
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationTimeModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationModel.deleteMany({ _id: { $ne: null } }),
      safetyEducationLatestConfirmModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    // attendances & attendanceInfos
    await Promise.all([
      contractorAttendanceInfosRepository.delete({
        uuid: Not(IsNull()),
      }),
      await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) }),
      await partnerCompanyAttendanceInfosRepository.delete({
        uuid: Not(IsNull()),
      }),
      await partnerCompanyAttendancesRepository.delete({
        uuid: Not(IsNull()),
      }),
      await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) }),
      await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) }),
    ]);
    await safetyEducationMetaDataRepository.delete({ uuid: Not(IsNull()) });
    await approvalItemsRepository.delete({ uuid: Not(IsNull()) });
    await approvalLinesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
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
  describe(`${SafetyEducationsService.name} isEducationDateModifiable spec`, () => {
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
    it(`should throw BadRequestException.${BAD_REQUEST_RESPONSE_MESSAGE} Safety education past the education date cannot be modified.`, async () => {
      const today = new Date();
      const pastDay = startOfDay(addDays(today, -1));
      const nextDay = startOfDay(addDays(today, 1));
      const pastSafetyEducation = await safetyEducationModel
        .findOneAndUpdate(
          { _id: testDefaultSafetyEducation._id },
          { educationDate: pastDay },
          { new: true },
        )
        .exec();
      let isError = null;
      try {
        await service.isEducationDateModifiable(
          tongPlace,
          pastSafetyEducation,
          nextDay,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} Safety education past the education date cannot be modified.`,
      );
    });
    it(`should throw BadRequestException.${BAD_REQUEST_RESPONSE_MESSAGE} educationDate must be after current day`, async () => {
      const today = new Date();
      const pastDay = startOfDay(addDays(today, -1));
      let isError = null;
      try {
        await service.isEducationDateModifiable(
          tongPlace,
          testDefaultSafetyEducation,
          pastDay,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} educationDate must be after current day`,
      );
    });
    it(`should throw BadRequestException.${BAD_REQUEST_RESPONSE_MESSAGE} not permitted modify to already initialized safety education`, async () => {
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const startOfToday = startOfDay(today);
      const params = new CreateRiskAssessmentConfirmListDto({
        checkWorkingDate: startOfToday,
        document: testDefaultSafetyEducation._id,
      });
      const { safetyEducationConfirmedList, safetyEducationUnConfirmedList } =
        await checkDocumentsService.createSafetyEducationConfirmAndUnConfirmList(
          params,
          tongPlace,
        );
      await riskAssessmentConfirmedListModel
        .updateOne(
          { _id: safetyEducationConfirmedList._id },
          {
            count: 1,
            confirmedUserList: [
              new riskAssessmentCheckUserModel({
                uuid: generateUUID(),
                permissionProfileUUID: generateUUID(),
                profileType: 'ContractorPermissionProfile',
                name: 'ContractorPermissionProfile',
                affiliatedCompany: 'ContractorPermissionProfile',
                jobTitle: 'ContractorPermissionProfile',
                signature: 'ContractorPermissionProfile',
              }),
            ],
          },
        )
        .exec();
      let isError = null;
      try {
        await service.isEducationDateModifiable(
          tongPlace,
          testDefaultSafetyEducation,
          nextDay,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} not permitted modify to already initialized safety education`,
      );
    });
    it(`should return true(is mean modifiable)`, async () => {
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const result = await service.isEducationDateModifiable(
        tongPlace,
        testDefaultSafetyEducation,
        nextDay,
      );
      expect(result).toBeDefined();
      expect(result).toEqual(true);
    });
  });
  describe(`${SafetyEducationsService.name} isPastSafetyEducation spec`, () => {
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
    it("should return false(is mean safetyEducation's education date is not past)", () => {
      const result = service.isPastSafetyEducation(
        tongPlace,
        testDefaultSafetyEducation,
      );
      expect(result).toBeDefined();
      expect(result).toEqual(false);
    });
    it("should return true(is mean safetyEducation's education date is past)", async () => {
      const today = new Date();
      const pastDay = startOfDay(addDays(today, -1));
      const pastSafetyEducation = await safetyEducationModel
        .findOneAndUpdate(
          { _id: testDefaultSafetyEducation._id },
          { educationDate: pastDay },
          { new: true },
        )
        .exec();
      const result = service.isPastSafetyEducation(
        tongPlace,
        pastSafetyEducation,
      );
      expect(result).toBeDefined();
      expect(result).toEqual(true);
    });
  });
  describe(`${SafetyEducationsService.name} isInitializedSafetyEducation spec`, () => {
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
      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      const jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.user.uuid;
      const team = await teamsService.createTeam(teamParams);
      const createContractorAttendanceDto = new CreateContractorAttendanceDto();
      const createContractorAttendanceBodyDto =
        new CreateContractorAttendanceBodyDto({
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          attendanceTime: new Date(),
          affiliatedCompany: '시공사',
          attendanceApproved: true,
          isFirstAttendance: true,
          role: USER_TYPE.OWNER,
          isAttendanceApprovedForceTrue: true,
        });
      createContractorAttendanceDto.userUUID = user.user.uuid;
      createContractorAttendanceDto.body = createContractorAttendanceBodyDto;
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          await attendancesService.contractorAttendanceAndAttendanceInfo(
            createContractorAttendanceDto,
            queryRunner,
          );
        },
        (e) => {
          throw e;
        },
      );
      const createTongPlaceAttendanceDto = new CreateTongPlaceAttendanceDto();
      const createTongPlaceAttendanceBodyDto =
        new CreateTongPlaceAttendanceBodyDto({
          affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE.TONG_PLACE,
          tongPlaceUUID: tongPlace.uuid,
          teamUUID: team.uuid,
          jobTitleUUID: jobTitle.uuid,
          attendanceTime: new Date(),
          affiliatedCompany: '시공사',
          attendanceApproved: true,
          isFirstAttendance: true,
          role: USER_TYPE.OWNER,
          isAttendanceApprovedForceTrue: true,
        });
      createTongPlaceAttendanceDto.userUUID = user.user.uuid;
      createTongPlaceAttendanceDto.body = createTongPlaceAttendanceBodyDto;
      const tongPlaceAttendances = await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await attendancesService.tongPlaceAttendanceAndAttendanceInfo(
            createTongPlaceAttendanceDto,
            queryRunner,
          );
        },
        (e) => {
          throw e;
        },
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
    it('should return false(is mean safetyEducation does not has confirmList or unConfirmList)', async () => {
      const result = await service.isInitializedSafetyEducation(
        testDefaultSafetyEducation,
      );
      expect(result).toBeDefined();
      expect(result).toEqual(false);
    });
    it('should return true(is mean safetyEducation has confirmList or unConfirmList)', async () => {
      const today = new Date();
      const startOfToday = startOfDay(today);
      const params = new CreateRiskAssessmentConfirmListDto({
        checkWorkingDate: startOfToday,
        document: testDefaultSafetyEducation._id,
      });
      const { safetyEducationConfirmedList, safetyEducationUnConfirmedList } =
        await checkDocumentsService.createSafetyEducationConfirmAndUnConfirmList(
          params,
          tongPlace,
        );
      await riskAssessmentConfirmedListModel
        .updateOne(
          { _id: safetyEducationConfirmedList._id },
          {
            count: 1,
            confirmedUserList: [
              new riskAssessmentCheckUserModel({
                uuid: generateUUID(),
                permissionProfileUUID: generateUUID(),
                profileType: 'ContractorPermissionProfile',
                name: 'ContractorPermissionProfile',
                affiliatedCompany: 'ContractorPermissionProfile',
                jobTitle: 'ContractorPermissionProfile',
                signature: 'ContractorPermissionProfile',
              }),
            ],
          },
        )
        .exec();
      const result = await service.isInitializedSafetyEducation(
        testDefaultSafetyEducation,
      );
      expect(result).toBeDefined();
      expect(result).toEqual(true);
    });
  });
  describe(`${SafetyEducationsService.name} modifySafetyEducationAllProperties spec`, () => {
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
    let testSpecialSafetyEducation;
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
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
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
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
      const createSpecialSafetyEducationDto = new CreateSafetyEducationDto();
      createSpecialSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSpecialSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSpecialSafetyEducationDto.contractor = contractorDocument;
      createSpecialSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSpecialSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSpecialSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSpecialSafetyEducationDto.educationDate = nextDay;
      createSpecialSafetyEducationDto.educationTimes = educationTimes;
      createSpecialSafetyEducationDto.educationTarget =
        '교육대상 김지운 외 3명';
      createSpecialSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSpecialSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSpecialSafetyEducationDto.educationContent = '교육내용교육내용';
      createSpecialSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
      ];
      createSpecialSafetyEducationDto.notes = createReviewItemDtoList;
      createSpecialSafetyEducationDto.tongPlaceEntity = tongPlace;
      createSpecialSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.SPECIAL_EDUCATION;
      createSpecialSafetyEducationDto.safetyEducationMetaData =
        savedSafeEducationMetaData;
      createSpecialSafetyEducationDto.attachments = [
        {
          url: 'https://example.com/attachments/1.pdf',
          name: '1.pdf',
          sizeInBytes: 1024 * 1024 * 4,
        },
        {
          url: 'https://example.com/attachments/2.xlsx',
          name: '2.xlsx',
          sizeInBytes: 1024 * 1024 * 12,
        },
        {
          url: 'https://example.com/attachments/3.png',
          name: '3.png',
          sizeInBytes: 1024 * 1024 * 2,
        },
      ];
      testSpecialSafetyEducation = await service.createSafetyEducation(
        createSpecialSafetyEducationDto,
      );
    });
    it(`should return true(is mean modifiable)`, async () => {
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const pastDay = startOfDay(addDays(today, -1));

      const paramsDto = new UpdateSafetyEducationAllPropertiesDto();
      const specialSafetyEducationUpdateParamsDto =
        new UpdateSafetyEducationAllPropertiesDto();
      const specialSafetyEducationToOtherSafetyEducationUpdateParamsDto =
        new UpdateSafetyEducationAllPropertiesDto();
      const educationTimesDtoList = [
        ...testDefaultSafetyEducation.educationTimes.map((item: any) => {
          return new UpdateSafetyEducationEducationTimeItemDto({
            ...item.toJSON(),
          });
        }),
        new UpdateSafetyEducationEducationTimeItemDto({
          startedAt: pastDay,
          endedAt: pastDay,
        }),
      ];
      const UpdateReviewItemDtoList = [
        ...testDefaultSafetyEducation.notes
          .map(
            (item: any) =>
              new UpdateSafetyEducationReviewItemDto({ ...item.toJSON() }),
          )
          .slice(0, 1),
        new UpdateSafetyEducationReviewItemDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new UpdateSafetyEducationReviewItemDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      const images = [
        'https://example.com/images/1',
        'https://example.com/images/3',
      ];
      paramsDto.educationTimes = educationTimesDtoList;
      paramsDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.ADMINISTRATOR_EDUCATION;
      paramsDto.educationCategorySub = '수정테스트 educationCategorySub';
      paramsDto.userInputEducationCategory =
        '수정테스트 userInputEducationCategory';
      paramsDto.educationTarget = '수정테스트 educationTarget';
      paramsDto.educationInstructor = '수정테스트 educationInstructor';
      paramsDto.targetTypeOfWork = '수정테스트 targetTypeOfWork';
      paramsDto.educationContent = '수정테스트 educationContent';
      paramsDto.safetyEducationImages = images;
      paramsDto.notes = UpdateReviewItemDtoList;
      const modifiedDefaultSafetyEducation =
        await service.modifySafetyEducationAllProperties(
          testDefaultSafetyEducation._id,
          tongPlace,
          paramsDto,
        );

      expect(modifiedDefaultSafetyEducation).toBeDefined();
      expect(modifiedDefaultSafetyEducation.educationTimes).toBeInstanceOf(
        Array,
      );
      expect(modifiedDefaultSafetyEducation.educationTimes.length).toEqual(
        educationTimesDtoList.length,
      );
      expect(modifiedDefaultSafetyEducation.educationTimes.length).not.toEqual(
        testDefaultSafetyEducation.educationTimes.length,
      );

      expect(modifiedDefaultSafetyEducation.notes.length).toEqual(
        UpdateReviewItemDtoList.length,
      );
      expect(modifiedDefaultSafetyEducation.notes.length).not.toEqual(
        testDefaultSafetyEducation.notes.length,
      );

      expect(
        modifiedDefaultSafetyEducation.safetyEducationImages.length,
      ).toEqual(images.length);
      expect(
        modifiedDefaultSafetyEducation.safetyEducationImages.length,
      ).not.toEqual(testDefaultSafetyEducation.safetyEducationImages.length);
      expect(modifiedDefaultSafetyEducation.educationCategory).toEqual(
        paramsDto.educationCategory,
      );
      expect(modifiedDefaultSafetyEducation.educationCategory).not.toEqual(
        testDefaultSafetyEducation.educationCategory,
      );

      expect(modifiedDefaultSafetyEducation.educationCategorySub).toEqual(
        paramsDto.educationCategorySub,
      );
      expect(modifiedDefaultSafetyEducation.educationCategorySub).not.toEqual(
        testDefaultSafetyEducation.educationCategorySub,
      );

      expect(modifiedDefaultSafetyEducation.userInputEducationCategory).toEqual(
        paramsDto.userInputEducationCategory,
      );
      expect(
        modifiedDefaultSafetyEducation.userInputEducationCategory,
      ).not.toEqual(testDefaultSafetyEducation.userInputEducationCategory);

      expect(modifiedDefaultSafetyEducation.educationTarget).toEqual(
        paramsDto.educationTarget,
      );
      expect(modifiedDefaultSafetyEducation.educationTarget).not.toEqual(
        testDefaultSafetyEducation.educationTarget,
      );

      expect(modifiedDefaultSafetyEducation.educationInstructor).toEqual(
        paramsDto.educationInstructor,
      );
      expect(modifiedDefaultSafetyEducation.educationInstructor).not.toEqual(
        testDefaultSafetyEducation.educationInstructor,
      );

      expect(modifiedDefaultSafetyEducation.targetTypeOfWork).toEqual(
        paramsDto.targetTypeOfWork,
      );
      expect(modifiedDefaultSafetyEducation.targetTypeOfWork).not.toEqual(
        testDefaultSafetyEducation.targetTypeOfWork,
      );
      expect(modifiedDefaultSafetyEducation.educationContent).toEqual(
        paramsDto.educationContent,
      );
      expect(modifiedDefaultSafetyEducation.educationContent).not.toEqual(
        testDefaultSafetyEducation.educationContent,
      );
      const specialEducationEducationTimes = [
        ...testSpecialSafetyEducation.educationTimes.map((item: any) => {
          return new UpdateSafetyEducationEducationTimeItemDto({
            ...item.toJSON(),
          });
        }),
        new UpdateSafetyEducationEducationTimeItemDto({
          startedAt: new Date(),
          endedAt: new Date(),
        }),
      ];
      const specialEducationNotes = [
        ...testSpecialSafetyEducation.notes
          .map(
            (item: any) =>
              new UpdateSafetyEducationReviewItemDto({ ...item.toJSON() }),
          )
          .slice(0, 1),
        new UpdateSafetyEducationReviewItemDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new UpdateSafetyEducationReviewItemDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      specialSafetyEducationUpdateParamsDto.educationTimes =
        specialEducationEducationTimes;
      specialSafetyEducationUpdateParamsDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.SPECIAL_EDUCATION;
      specialSafetyEducationUpdateParamsDto.safetyEducationMetaData =
        testSpecialSafetyEducation.safetyEducationMetaData
          .map(
            (metaData: SafetyEducationMetaDataDocument) =>
              new UpdateSafetyEducationMetaDataItemDto({
                ...metaData.toJSON(),
              }),
          )
          .concat([
            new UpdateSafetyEducationMetaDataItemDto({
              uuid: generateUUID(),
              sortingIndex: 2,
              title: '추가됨',
              content: '추가됨',
              isSpecial: true,
              createdAt: new Date(),
              updatedAt: new Date(),
              version: 3,
            }),
          ]);
      specialSafetyEducationUpdateParamsDto.educationCategorySub =
        '수정테스트 educationCategorySub';
      specialSafetyEducationUpdateParamsDto.educationTarget =
        '수정테스트 educationTarget';
      specialSafetyEducationUpdateParamsDto.educationInstructor =
        '수정테스트 educationInstructor';
      specialSafetyEducationUpdateParamsDto.targetTypeOfWork =
        '수정테스트 targetTypeOfWork';
      specialSafetyEducationUpdateParamsDto.educationContent =
        '수정테스트 educationContent';
      specialSafetyEducationUpdateParamsDto.safetyEducationImages = images;
      specialSafetyEducationUpdateParamsDto.notes = specialEducationNotes;
      const modifiedSpecialSafetyEducation =
        await service.modifySafetyEducationAllProperties(
          testSpecialSafetyEducation._id,
          tongPlace,
          specialSafetyEducationUpdateParamsDto,
        );
      expect(modifiedSpecialSafetyEducation).toBeDefined();
      expect(modifiedSpecialSafetyEducation.educationTimes).toBeInstanceOf(
        Array,
      );
      expect(modifiedSpecialSafetyEducation.educationTimes.length).toEqual(
        specialEducationEducationTimes.length,
      );
      expect(modifiedSpecialSafetyEducation.educationTimes.length).not.toEqual(
        testSpecialSafetyEducation.educationTimes.length,
      );

      expect(modifiedSpecialSafetyEducation.notes.length).toEqual(
        UpdateReviewItemDtoList.length,
      );
      expect(modifiedSpecialSafetyEducation.notes.length).not.toEqual(
        testSpecialSafetyEducation.notes.length,
      );

      expect(
        modifiedSpecialSafetyEducation.safetyEducationImages.length,
      ).toEqual(images.length);
      expect(
        modifiedSpecialSafetyEducation.safetyEducationImages.length,
      ).not.toEqual(testSpecialSafetyEducation.safetyEducationImages.length);
      expect(modifiedSpecialSafetyEducation.educationCategory).toEqual(
        specialSafetyEducationUpdateParamsDto.educationCategory,
      );

      expect(modifiedSpecialSafetyEducation.educationCategorySub).toEqual(
        specialSafetyEducationUpdateParamsDto.educationCategorySub,
      );
      expect(modifiedSpecialSafetyEducation.educationCategorySub).not.toEqual(
        testSpecialSafetyEducation.educationCategorySub,
      );

      expect(modifiedSpecialSafetyEducation.educationTarget).toEqual(
        specialSafetyEducationUpdateParamsDto.educationTarget,
      );
      expect(modifiedSpecialSafetyEducation.educationTarget).not.toEqual(
        testSpecialSafetyEducation.educationTarget,
      );

      expect(modifiedSpecialSafetyEducation.educationInstructor).toEqual(
        specialSafetyEducationUpdateParamsDto.educationInstructor,
      );
      expect(modifiedSpecialSafetyEducation.educationInstructor).not.toEqual(
        testSpecialSafetyEducation.educationInstructor,
      );

      expect(modifiedSpecialSafetyEducation.targetTypeOfWork).toEqual(
        specialSafetyEducationUpdateParamsDto.targetTypeOfWork,
      );
      expect(modifiedSpecialSafetyEducation.targetTypeOfWork).not.toEqual(
        testSpecialSafetyEducation.targetTypeOfWork,
      );
      expect(modifiedSpecialSafetyEducation.educationContent).toEqual(
        specialSafetyEducationUpdateParamsDto.educationContent,
      );
      expect(modifiedSpecialSafetyEducation.educationContent).not.toEqual(
        testSpecialSafetyEducation.educationContent,
      );
      const specialEducationEducationTimesToOther = [
        ...testSpecialSafetyEducation.educationTimes.map((item: any) => {
          return new UpdateSafetyEducationEducationTimeItemDto({
            ...item.toJSON(),
          });
        }),
        new UpdateSafetyEducationEducationTimeItemDto({
          startedAt: new Date(),
          endedAt: new Date(),
        }),
      ];
      const specialEducationNotesToOther = [
        ...testSpecialSafetyEducation.notes
          .map(
            (item: any) =>
              new UpdateSafetyEducationReviewItemDto({ ...item.toJSON() }),
          )
          .slice(0, 1),
        new UpdateSafetyEducationReviewItemDto({
          text: '테스트 리뷰1',
          authorUUID: decoded2.user.uuid,
        }),
        new UpdateSafetyEducationReviewItemDto({
          text: '테스트 리뷰2',
          authorUUID: decoded2.user.uuid,
        }),
      ];
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationTimes =
        specialEducationEducationTimesToOther;
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.safetyEducationMetaData =
        testSpecialSafetyEducation.safetyEducationMetaData
          .map(
            (metaData: SafetyEducationMetaDataDocument) =>
              new UpdateSafetyEducationMetaDataItemDto({
                ...metaData.toJSON(),
              }),
          )
          .concat([
            new UpdateSafetyEducationMetaDataItemDto({
              uuid: generateUUID(),
              sortingIndex: 2,
              title: '추가됨',
              content: '추가됨',
              isSpecial: true,
              createdAt: new Date(),
              updatedAt: new Date(),
              version: 3,
            }),
          ]);
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationCategorySub =
        '수정테스트 카테고리 스페셜에서 다른걸로 educationCategorySub';
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationTarget =
        '수정테스트 카테고리 스페셜에서 다른걸로 educationTarget';
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationInstructor =
        '수정테스트 카테고리 스페셜에서 다른걸로 educationInstructor';
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.targetTypeOfWork =
        '수정테스트 카테고리 스페셜에서 다른걸로 targetTypeOfWork';
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationContent =
        '수정테스트 카테고리 스페셜에서 다른걸로 educationContent';
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.safetyEducationImages =
        images;
      specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.notes =
        specialEducationNotesToOther;
      const modifiedSpecialSafetyEducationToOtherResult =
        await service.modifySafetyEducationAllProperties(
          testSpecialSafetyEducation._id,
          tongPlace,
          specialSafetyEducationToOtherSafetyEducationUpdateParamsDto,
        );
      expect(modifiedSpecialSafetyEducationToOtherResult).toBeDefined();
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationTimes,
      ).toBeInstanceOf(Array);
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationTimes.length,
      ).toEqual(specialEducationEducationTimesToOther.length);
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationTimes.length,
      ).not.toEqual(testSpecialSafetyEducation.educationTimes.length);

      expect(modifiedSpecialSafetyEducationToOtherResult.notes.length).toEqual(
        specialEducationNotesToOther.length,
      );
      expect(
        modifiedSpecialSafetyEducationToOtherResult.notes.length,
      ).not.toEqual(testSpecialSafetyEducation.notes.length);
      expect(
        modifiedSpecialSafetyEducationToOtherResult.safetyEducationMetaData
          .length,
      ).toEqual(0);
      expect(
        modifiedSpecialSafetyEducationToOtherResult.safetyEducationImages
          .length,
      ).toEqual(images.length);
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationCategory,
      ).toEqual(
        specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationCategory,
      );
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationCategorySub,
      ).toBeUndefined();
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationCategorySub,
      ).not.toEqual(
        specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationCategorySub,
      );
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationCategorySub,
      ).not.toEqual(modifiedSpecialSafetyEducation.educationCategorySub);

      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationTarget,
      ).toEqual(
        specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationTarget,
      );
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationTarget,
      ).not.toEqual(modifiedSpecialSafetyEducation.educationTarget);

      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationInstructor,
      ).toEqual(
        specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationInstructor,
      );
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationInstructor,
      ).not.toEqual(modifiedSpecialSafetyEducation.educationInstructor);

      expect(
        modifiedSpecialSafetyEducationToOtherResult.targetTypeOfWork,
      ).toEqual(
        specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.targetTypeOfWork,
      );
      expect(
        modifiedSpecialSafetyEducationToOtherResult.targetTypeOfWork,
      ).not.toEqual(modifiedSpecialSafetyEducation.targetTypeOfWork);
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationContent,
      ).toEqual(
        specialSafetyEducationToOtherSafetyEducationUpdateParamsDto.educationContent,
      );
      expect(
        modifiedSpecialSafetyEducationToOtherResult.educationContent,
      ).not.toEqual(modifiedSpecialSafetyEducation.educationContent);
    });
    it('should return successfully modified safety education that is add and remove attachments', async () => {
      const paramsDto = new UpdateSafetyEducationAllPropertiesDto({
        ...testSpecialSafetyEducation.toJSON(),
      });
      const addFileDto = new CreateDefaultFileDto({
        url: 'https://example.com/attachments/4.xlsx',
        name: '4.xlsx',
        sizeInBytes: 1024 * 1024 * 3,
      });
      paramsDto.attachments = [
        ...paramsDto.attachments.slice(0, 1),
        addFileDto,
      ];
      const safetyEducation = await service.modifySafetyEducationAllProperties(
        testSpecialSafetyEducation._id,
        tongPlace,
        paramsDto,
      );
      expect(safetyEducation).toBeDefined();
      expect(safetyEducation).not.toBeNull();
      expect(safetyEducation.attachments.length).toEqual(
        paramsDto.attachments.length,
      );
      safetyEducation.attachments.forEach((attachment, index) => {
        if (index < paramsDto.attachments.length - 2)
          expect(
            attachment._id.equals(paramsDto.attachments[index]._id),
          ).toEqual(true);
        expect(attachment.name).toEqual(paramsDto.attachments[index].name);
        expect(attachment.url).toEqual(paramsDto.attachments[index].url);
        expect(attachment.sizeInBytes).toEqual(
          paramsDto.attachments[index].sizeInBytes,
        );
      });
      expect(
        safetyEducation.attachments.find(
          (attachment) => attachment.name === addFileDto.name,
        ),
      ).toBeDefined();
    });
    it('should throw error when exceeded field length', async () => {
      const paramsDto = new UpdateSafetyEducationAllPropertiesDto({
        ...testSpecialSafetyEducation.toJSON(),
      });
      const addFileDtoList = [
        new CreateDefaultFileDto({
          url: 'https://example.com/attachments/4.xlsx',
          name: '4.xlsx',
          sizeInBytes: 1024 * 1024 * 2,
        }),
        new CreateDefaultFileDto({
          url: 'https://example.com/attachments/5.xlsx',
          name: '5.xlsx',
          sizeInBytes: 1024 * 1024 * 2,
        }),
        new CreateDefaultFileDto({
          url: 'https://example.com/attachments/6.xlsx',
          name: '6.xlsx',
          sizeInBytes: 1024 * 1024 * 2,
        }),
      ];
      paramsDto.attachments = [...paramsDto.attachments, ...addFileDtoList];
      let isError = null;
      try {
        await service.modifySafetyEducationAllProperties(
          testSpecialSafetyEducation._id,
          tongPlace,
          paramsDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).toBeDefined();
      expect(isError).not.toBeNull();
    });
  });
  describe(`${SafetyEducationsService.name} removeSafetyEducationByContractor spec`, () => {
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
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
    });
    it(`should return true(is mean modifiable)`, async () => {
      const today = new Date();
      const startOfToday = startOfDay(today);
      const params = new CreateRiskAssessmentConfirmListDto({
        checkWorkingDate: startOfToday,
        document: testDefaultSafetyEducation._id,
      });
      const { safetyEducationConfirmedList, safetyEducationUnConfirmedList } =
        await checkDocumentsService.createSafetyEducationConfirmAndUnConfirmList(
          params,
          tongPlace,
        );
      const result = await service.removeSafetyEducationByContractor(
        new RemoveSafetyEducationDto({
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
          safetyEducationId: testDefaultSafetyEducation._id,
        }),
        documentsService,
      );
      expect(result).toBeDefined();
      expect(result._id.toString()).toEqual(
        testDefaultSafetyEducation._id.toString(),
      );
      expect(safetyEducationConfirmedList).toBeDefined();
      expect(safetyEducationConfirmedList).not.toBeNull();
      expect(safetyEducationUnConfirmedList).toBeDefined();
      expect(safetyEducationUnConfirmedList).not.toBeNull();
      const [existConfirmList, existUnConfirmList] = await Promise.all([
        checkDocumentsService.findConfirmedListByDocumentId(
          testDefaultSafetyEducation._id,
        ),
        checkDocumentsService.findUnConfirmedListByDocumentId(
          testDefaultSafetyEducation._id,
        ),
      ]);
      expect(existConfirmList).toBeNull();
      expect(existUnConfirmList).toBeNull();
      let isError = null;
      try {
        await service.findOneInternalSafetyEducation(
          new GetOneDetailSafetyEducationDto({
            documentId: testDefaultSafetyEducation._id,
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
  describe(`${SafetyEducationsService.name} addSafetyEducationAttachment, deleteSafetyEducationAttachment spec `, () => {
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
    let testSpecialSafetyEducation;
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
      const today = new Date();
      const nextDay = startOfDay(addDays(today, 1));
      const educationTimes = [
        new CreateSafetyEducationEducationTimeItemDto({
          startedAt: addHours(nextDay, 3),
          endedAt: addHours(nextDay, 6),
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
      ];
      createSafetyEducationDto.notes = createReviewItemDtoList;
      createSafetyEducationDto.tongPlaceEntity = tongPlace;
      testDefaultSafetyEducation = await service.createSafetyEducation(
        createSafetyEducationDto,
      );
      const createSpecialSafetyEducationDto = new CreateSafetyEducationDto();
      createSpecialSafetyEducationDto.authorName = decoded2.user.profile.name;
      createSpecialSafetyEducationDto.tongPlace = tongPlaceDocument;
      createSpecialSafetyEducationDto.contractor = contractorDocument;
      createSpecialSafetyEducationDto.approvalLine = testApprovalLineEntity;
      createSpecialSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.DEFAULT;
      createSpecialSafetyEducationDto.educationCategorySub =
        '테스트 직접 입력 카테고리';
      createSpecialSafetyEducationDto.educationDate = nextDay;
      createSpecialSafetyEducationDto.educationTimes = educationTimes;
      createSpecialSafetyEducationDto.educationTarget =
        '교육대상 김지운 외 3명';
      createSpecialSafetyEducationDto.educationInstructor = '교육강사 김민엽';
      createSpecialSafetyEducationDto.targetTypeOfWork = '대상공종';
      createSpecialSafetyEducationDto.educationContent = '교육내용교육내용';
      createSpecialSafetyEducationDto.safetyEducationImages = [
        'https://example.com/images/1',
      ];
      createSpecialSafetyEducationDto.notes = createReviewItemDtoList;
      createSpecialSafetyEducationDto.tongPlaceEntity = tongPlace;
      createSpecialSafetyEducationDto.educationCategory =
        SAFETY_EDUCATION_CATEGORY.SPECIAL_EDUCATION;
      createSpecialSafetyEducationDto.safetyEducationMetaData =
        savedSafeEducationMetaData;
      createSpecialSafetyEducationDto.attachments = [
        {
          url: 'https://example.com/attachments/1.pdf',
          name: '1.pdf',
          sizeInBytes: 1024 * 1024 * 4,
        },
        {
          url: 'https://example.com/attachments/2.xlsx',
          name: '2.xlsx',
          sizeInBytes: 1024 * 1024 * 12,
        },
        {
          url: 'https://example.com/attachments/3.png',
          name: '3.png',
          sizeInBytes: 1024 * 1024 * 2,
        },
      ];
      testSpecialSafetyEducation = await service.createSafetyEducation(
        createSpecialSafetyEducationDto,
      );
    });
    it('should return attachment inserted safetyEducation document', async () => {
      const addFileDto = new CreateDefaultFileDto({
        url: 'https://example.com/attachments/4.xlsx',
        name: '4.xlsx',
        sizeInBytes: 1024 * 1024 * 1,
      });

      const paramsDto = new AddSafetyEducationAttachmentDto({
        safetyEducationId: testSpecialSafetyEducation._id,
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        attachments: [addFileDto],
      });
      const safetyEducation = await service.addSafetyEducationAttachments(
        paramsDto,
      );
      expect(safetyEducation).toBeDefined();
      expect(safetyEducation).not.toBeNull();
      expect(safetyEducation._id.equals(testSpecialSafetyEducation._id)).toBe(
        true,
      );
      expect(safetyEducation.attachments.length).not.toEqual(
        testSpecialSafetyEducation.attachments.length,
      );
      const addedAttachment = safetyEducation.attachments.filter((attachment) =>
        testSpecialSafetyEducation.attachments.find((testAttachment) =>
          attachment._id.equals(testAttachment._id),
        ),
      )[0];
      expect(addedAttachment).toBeDefined();
      safetyEducation.attachments.forEach((attachment, index) => {
        if (index < testSpecialSafetyEducation.attachments.length - 2)
          expect(
            attachment._id.equals(
              testSpecialSafetyEducation.attachments[index]._id,
            ),
          ).toBe(true);
      });
    });
    it('should throw PayloadTooLargeException', async () => {
      const addFileDto = new CreateDefaultFileDto({
        url: 'https://example.com/attachments/4.xlsx',
        name: '4.xlsx',
        sizeInBytes: 1024 * 1024 * 5,
      });

      const paramsDto = new AddSafetyEducationAttachmentDto({
        safetyEducationId: testSpecialSafetyEducation._id,
        tongPlaceUUID: tongPlace.uuid,
        contractorUUID: contractor.uuid,
        attachments: [addFileDto],
      });
      let isError = null;
      try {
        await service.addSafetyEducationAttachments(paramsDto);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).toBeDefined();
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(PayloadTooLargeException);
    });
  });
});
