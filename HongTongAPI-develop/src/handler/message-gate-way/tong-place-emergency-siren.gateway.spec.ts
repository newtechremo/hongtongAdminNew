import { Test, TestingModule } from '@nestjs/testing';
import { emergencySirensProviders } from '../../group-providers/emergency-sirens.providers';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ExecutionContext, Logger } from '@nestjs/common';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { documentsProviders } from '../../group-providers/documents.providers';
import { tongPlaceAttendancesProviders } from '../../group-providers/tong-place-attendances.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { Redis } from 'ioredis';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { delay, Queue } from 'bullmq';
import { UsersController } from '../users/users.controller';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorsService } from '../contractors/contractors.service';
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
import { RiskMetaMajorCategory } from '../risk-categories/entities/risk-meta-major-category.entity';
import { RiskMetaSubCategory } from '../risk-categories/entities/risk-meta-sub-category.entity';
import { RiskMetaRiskFactorCategory } from '../risk-categories/entities/risk-meta-risk-factor-category.entity';
import { RiskMetaCounterMeasureCategory } from '../risk-categories/entities/risk-meta-counter-measure-category.entity';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../approval-lines/schemas/approval-line.schema';
import {
  ApprovalItem,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import mongoose, { Model } from 'mongoose';
import {
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
} from '../documents/schemas/first-risk-assessment-document.schema';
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
  ConstructionTypeItemDocument,
  ConstructionTypeItemSchema,
} from '../documents/schemas/construction-type-item.schema';
import {
  PermissionProfileAndAttendanceInfoTypeEnum,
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
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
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
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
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
  NATIONAL_HOLLI_DAYS_REPOSITORY,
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
import { DocumentsController } from '../documents/documents.controller';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { TongPlaceAttendancesController } from '../tong-place-attendances/tong-place-attendances.controller';
import { app } from 'firebase-admin';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';

import { File } from '../files/entities/file.entity';
import { NationalHoliday } from '../national-holidays/entities/national-holiday.entity';
import { NationalHolidaysController } from '../national-holidays/national-holidays.controller';
import { nationalHolidaysProvider } from '../national-holidays/national-holidays.provider';
import { NationalHolidaysModule } from '../national-holidays/national-holidays.module';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { EmergencySirensService } from '../emergency-sirens/emergency-sirens.service';
import { EmergencySirenSettingsEntity } from '../emergency-sirens/entities/emergency-siren-setting.entity';
import {
  EmergencySirenDocument,
  EmergencySirenSchema,
} from '../emergency-sirens/schemas/emergency-siren.schema';
import { TongPlaceEmergencySirenGateWayService } from './tong-place-emergency-siren.gateway.service';
import { TongPlacesGateway } from './tong-places.gateway';
import { MessageGateWayModule } from './message-gate-way.module';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import {
  createTestUser,
  createTestUserResult,
  GetJestWSServer,
  isErrorNull,
} from '../../utils/TestUtil';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { ChangeAllowStateBodyDto } from '../tong-places/dto/change-allow-state.dto';
import { CreateTongPlaceBodyDto } from '../tong-places/dto/create-tong-place.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import * as moment from 'moment-timezone';

import {
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import {
  CreateEmergencySirenDto,
  CreateEscapeTargetListDto,
} from '../emergency-sirens/dto/create-emergency-siren.dto';
import {
  EmergencySettingsMode,
  EmergencySettingsModeNumber,
} from '../emergency-sirens/enum/emergency-settings.enum';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { messageGateWayProvider } from './message-gate-way.provider';
import {
  BroadCastIsEscapeUpdatedSingleEscapeTargetDto,
  BroadCastLocationUpdatedSingleEscapeTargetDto,
  sendEmergencySirenDto,
} from './dto/actions/tong-place-attendances-action.dto';
import {
  ActionsClientBaseDto,
  ActionsServerBaseDto,
} from './dto/actions/actions-base.dto';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { AwsModule } from '../../aws/aws.module';
import { FindOneEmergencySirenDto } from '../emergency-sirens/dto/find-emergency-siren.dto';
import {
  AccidentState,
  AccidentStateName,
} from '../emergency-sirens/enum/emergency-siren.enum';
import { MessageBaseDto } from './dto/message.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  generateAffiliatedCompanyWithPermissionProfile,
  generateJobTitleStringWithJobTitle,
  generateJobTitleStringWithPermissionProfile,
} from '../documents/utils/generate-job-title-string';
import { SendMessagesEvents } from './events/send/tong-places.events';
import { platformRoomIdGenerator } from './utils/platform-room-id-generator';
import { WsException } from '@nestjs/websockets';
import {
  EscapeTargetDocument,
  EscapeTargetSchema,
} from '../emergency-sirens/schemas/escape-target.schema';
import { RootGateway } from './root.gateway';
import { TongPlacesApproveAttendancesGateway } from './tong-places-approve-attendances.gateway';
import { EmergencySirenTargetUsersService } from '../emergency-sirens/emergency-siren-target-users.service';
import { GetOneEscapeTargetUserDetailDto } from '../emergency-sirens/dto/target-user.dto';
import { SendLocationsEvents } from './events/send/locations.events';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('tongPlaceEmergencySirenGateway spec', () => {
  let service: TongPlaceEmergencySirenGateWayService;
  let emergencySirenTargetUsersService: EmergencySirenTargetUsersService;
  let module: TestingModule;
  let dataSource: DataSource;
  let fcmApp: App;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;
  let tongPlaceAttendancesService: TongPlaceAttendancesService;
  let emergencySirensService: EmergencySirensService;

  let rootGateWay: RootGateway;
  let tongPlacesGateway: TongPlacesGateway;
  let tongPlacesApproveAttendancesGateway: TongPlacesApproveAttendancesGateway;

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

  let approvalLinesRepository: Repository<ApprovalLine>;
  let approvalItemsRepository: Repository<ApprovalItem>;

  let emergencySirenSettingsRepository: Repository<EmergencySirenSettingsEntity>;
  let filesRepository: Repository<File>;
  let nationalHolidayRepository: Repository<NationalHoliday>;

  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;
  let firstRiskAssessmentModel: Model<FirstRiskAssessmentDocumentDocument>;
  let constructionFrequencyTypeItemModel: Model<ConstructionFrequencyTypeItemDocument>;
  let riskCategoryItemModel: Model<RiskCategoryItemDocument>;

  let majorRiskCategoryItemModel: Model<MajorRiskCategoryItemDocument>;
  let subRiskCategoryItemModel: Model<SubRiskCategoryItemDocument>;
  let constructionTypeItemModel: Model<ConstructionTypeItemDocument>;
  let reviewItemDocumentModel: Model<ReviewItemDocument>;
  let takeActorDocumentModel: Model<TakeActorDocument>;
  let acceptTargetItemDocumentModel: Model<AcceptTargetItemDocument>;
  let simpleTextItemDocumentModel: Model<SimpleTextItemDocument>;
  let optionalInformationItemDocumentModel: Model<OptionalInformationItemDocument>;
  let emergencySirenDocumentModel: Model<EmergencySirenDocument>;
  let escapeTargetDocumentModel: Model<EscapeTargetDocument>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;
  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;

  //모킹용
  const { mockServer, mockEmitWithAck, mockEmit, socket, mockNamespace } =
    GetJestWSServer();
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        TongPlacesGateway,
        DocumentsController,
        TongPlacesController,
        UsersController,
        TongPlaceAttendancesController,
        NationalHolidaysController,
      ],
      providers: [
        ...messageGateWayProvider,
        ...emergencySirensProviders,
        ...documentsProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlacesProviders,
        ...usersProviders,
        ...nationalHolidaysProvider,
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
        RemoLoggerModule.register(new Logger(MessageGateWayModule.name)),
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
    await module.init();
    dataSource = module.get<DataSource>(DATA_SOURCE);
    fcmApp = module.get<App>(FCM);
    redis = module.get<Redis>(REDIS);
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

    rootGateWay = module.get<RootGateway>(RootGateway);
    tongPlacesGateway = module.get<TongPlacesGateway>(TongPlacesGateway);
    tongPlacesApproveAttendancesGateway =
      module.get<TongPlacesApproveAttendancesGateway>(
        TongPlacesApproveAttendancesGateway,
      );

    usersController = module.get<UsersController>(UsersController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);

    service = module.get<TongPlaceEmergencySirenGateWayService>(
      TongPlaceEmergencySirenGateWayService,
    );
    emergencySirenTargetUsersService =
      module.get<EmergencySirenTargetUsersService>(
        EmergencySirenTargetUsersService,
      );
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);
    tongPlaceAttendancesService = module.get<TongPlaceAttendancesService>(
      TongPlaceAttendancesService,
    );
    emergencySirensService = module.get<EmergencySirensService>(
      EmergencySirensService,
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
    emergencySirenSettingsRepository = module.get<
      Repository<EmergencySirenSettingsEntity>
    >(EMERGENCY_SIREN_SETTINGS_REPOSITORY);

    nationalHolidayRepository = module.get<Repository<NationalHoliday>>(
      NATIONAL_HOLLI_DAYS_REPOSITORY,
    );
    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);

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
    firstRiskAssessmentModel = module.get<
      Model<FirstRiskAssessmentDocumentDocument>
    >(FirstRiskAssessmentDocument.getModelInjectName());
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
    emergencySirenDocumentModel = module.get<Model<EmergencySirenDocument>>(
      EmergencySirenSchema.getModelInjectName(),
    );
    escapeTargetDocumentModel = module.get<Model<EscapeTargetDocument>>(
      EscapeTargetSchema.getModelInjectName(),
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
      paymentProcessor.worker.close(true),
      attendanceProcessor.worker.close(true),
      tongPlaceStateProcessor.worker.close(true),
      userRemoveProcessor.worker.close(true),
      initializationProcessor.worker.close(true),
      fcmProcessor.worker.close(true),
    ]);
    await Promise.all([
      constructionTypeItemModel.deleteMany({ _id: { $ne: null } }),
      reviewItemDocumentModel.deleteMany({ _id: { $ne: null } }),
      takeActorDocumentModel.deleteMany({ _id: { $ne: null } }),
      acceptTargetItemDocumentModel.deleteMany({ _id: { $ne: null } }),
      simpleTextItemDocumentModel.deleteMany({ _id: { $ne: null } }),
      optionalInformationItemDocumentModel.deleteMany({ _id: { $ne: null } }),
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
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
      emergencySirenDocumentModel.deleteMany({
        _id: { $ne: null },
      }),
      escapeTargetDocumentModel.deleteMany({
        _id: { $ne: null },
      }),
      constructionFrequencyTypeItemModel.deleteMany({ _id: { $ne: null } }),
      firstRiskAssessmentModel.deleteMany({ _id: { $ne: null } }),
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
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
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
    // emergency sirens setting
    await emergencySirenSettingsRepository.delete({
      tongPlaceUUID: Not(IsNull()),
    });
    //national holiday
    await nationalHolidayRepository.delete({ uuid: Not(IsNull()) });
    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe('TongPlaceEmergencySirenGateWayService spec', () => {
    let provider: createTestUserResult;
    let tongPlace: Record<any, any>;
    let contractor: Contractor;
    let jobTitle: JobTitle;
    let team: Team;
    let tongPlaceAttendanceList: TongPlaceAttendance;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerContractorPermissionProfile: ContractorPermissionProfile;
    let emergencySirenDocument: EmergencySirenDocument;

    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest.spyOn(multerService, 'deletePublicFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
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

      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
          relations: {
            tongPlace: true,
          },
        });
      providerContractorPermissionProfile =
        await contractorPermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
          relations: {
            contractor: true,
          },
        });
      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = provider.user.uuid;
      team = await teamsService.createTeam(teamParams);

      const abody = new CreateTongPlaceAttendanceBodyDto();
      abody.attendanceTime = new Date();
      abody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      abody.attendanceApproved = false;
      abody.teamUUID = team.uuid;
      abody.jobTitleUUID = jobTitle.uuid;
      abody.contractorUUID = contractor.uuid;
      abody.tongPlaceUUID = tongPlace.uuid;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = abody;
      params.userUUID = provider.user.uuid;
      tongPlaceAttendanceList =
        await tongPlaceAttendancesService.createTongPlaceAttendance(params);

      const initiatedAtLocalTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const initiateTimebyUTC = moment
        .tz(new Date(), 'UTC')
        .startOf('day')
        .toDate();

      //위급사이렌 문서 생성
      const createParams = new CreateEmergencySirenDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;
      createParams.tongPlaceName = tongPlace.name;
      createParams.initiatorName = providerContractorPermissionProfile.name;
      createParams.initiatorPhone = providerContractorPermissionProfile.phone;
      createParams.initiatorJobTitle =
        generateJobTitleStringWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      createParams.initiatorAffiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      createParams.initiatorUUID = provider.user.uuid;
      createParams.initiatorPermissionProfileUUID =
        providerContractorPermissionProfile.uuid;
      createParams.initiatorPermissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createParams.accidentStateName = AccidentStateName.Activating;
      createParams.accidentState = AccidentState.Activating;
      createParams.initiatedAtLocal = initiatedAtLocalTime;
      createParams.initiatedAtUTC = initiateTimebyUTC;
      createParams.accidentLocationDescription = '위치 설명 텍스트';
      createParams.initiateMode = EmergencySettingsMode.ALL_DAYS;
      createParams.initiateModeNumber = EmergencySettingsModeNumber.ALL_DAYS;

      await emergencySirensService.createEmergencySiren(createParams);
      emergencySirenDocument =
        await emergencySirensService.findOneEmergencySirenDocumentByTongPlaceUUID(
          new FindOneEmergencySirenDto({
            tongPlaceUUID: createParams.tongPlaceUUID,
            accidentState: createParams.accidentState,
          }),
        );
      const escapeTargetDocument =
        await emergencySirensService.createEscapeTarget(
          provider.user,
          new CreateEscapeTargetListDto({
            affiliatedCompany: contractor.name,
            role: USER_TYPE.COMMON_MEMBER,
            attendanceAtLocal: new Date(),
            attendanceAtUTC: new Date(),
            emergencySiren: emergencySirenDocument,
            isEscape: false,
            jobTitle: generateJobTitleStringWithJobTitle(jobTitle),
            locationHistory: [] as any,
            permissionProfileType:
              PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
            permissionProfileUUID: providerContractorPermissionProfile.uuid,
            phone: provider.user.phone,
            tongPlaceUUID: tongPlace.uuid,
            userName: providerContractorPermissionProfile.name,
            userUUID: provider.user.uuid,
          }),
        );
      await escapeTargetDocument.save();
      mockEmit.mockResolvedValueOnce(true);
    });
    it('sendEmergencySirenIssued spec', async () => {
      const sendSirenDto = new sendEmergencySirenDto();
      const mockClient = new ActionsClientBaseDto();
      const mockServerDto = new ActionsServerBaseDto();
      const messageBaseDto = new MessageBaseDto({
        text: 'test message',
        transactionUUID: generateUUID(),
      });
      mockServerDto.server = mockServer;
      mockClient.client = socket;
      sendSirenDto.server = mockServerDto;
      emergencySirenDocument.accidentState = AccidentState.DeActivated;
      emergencySirenDocument.accidentStateName = AccidentStateName.DeActivated;
      sendSirenDto.emergencySiren = emergencySirenDocument;
      sendSirenDto.message = messageBaseDto;
      let result = await service.sendEmergencySirenIssued(sendSirenDto);
      expect(result).toBeUndefined();
      expect(mockServer.in).not.toBeCalledWith(
        platformRoomIdGenerator(sendSirenDto.emergencySiren.tongPlaceUUID),
      );
      expect(mockEmit).not.toBeCalledWith(
        SendMessagesEvents['EmergencySiren:Activate'],
        result,
      );
      emergencySirenDocument.accidentState = AccidentState.Activating;
      emergencySirenDocument.accidentStateName = AccidentStateName.Activating;
      sendSirenDto.emergencySiren = emergencySirenDocument;
      result = await service.sendEmergencySirenIssued(sendSirenDto);

      expect(result).toBeDefined();
      expect(result.emergencySiren).toBeDefined();
      expect(result.message).toBeDefined();
      expect(result.emergencySiren).toEqual(emergencySirenDocument.toJSON());
      expect(result.message).toEqual(messageBaseDto);
      expect(mockServer.in).toBeCalledWith(
        platformRoomIdGenerator(sendSirenDto.emergencySiren.tongPlaceUUID),
      );
      expect(mockEmit).toBeCalledWith(
        SendMessagesEvents['EmergencySiren:Activate'],
        result,
      );
      const error = new Error('UnKnown Error');
      mockEmit.mockImplementation(() => {
        throw error;
      });
      let isError = null;
      try {
        await service.sendEmergencySirenIssued(sendSirenDto);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(WsException);
      expect(isError.message).toEqual(error.message);
    });
    it('sendEmergencySirenDeactivate spec', async () => {
      const sendSirenDto = new sendEmergencySirenDto();
      const mockClient = new ActionsClientBaseDto();
      const mockServerDto = new ActionsServerBaseDto();
      const messageBaseDto = new MessageBaseDto({
        text: 'test message',
        transactionUUID: generateUUID(),
      });
      mockServerDto.server = mockServer;
      mockClient.client = socket;
      sendSirenDto.server = mockServerDto;
      sendSirenDto.emergencySiren = emergencySirenDocument;
      sendSirenDto.message = messageBaseDto;
      let result = await service.sendEmergencySirenDeactivate(sendSirenDto);
      expect(result).toBeUndefined();
      expect(mockServer.in).not.toBeCalledWith(
        platformRoomIdGenerator(sendSirenDto.emergencySiren.tongPlaceUUID),
      );
      expect(mockEmit).not.toBeCalledWith(
        SendMessagesEvents['EmergencySiren:DeActivate'],
        result,
      );
      emergencySirenDocument.accidentState = AccidentState.DeActivated;
      emergencySirenDocument.accidentStateName = AccidentStateName.DeActivated;
      result = await service.sendEmergencySirenDeactivate(sendSirenDto);
      expect(result).toBeDefined();
      expect(result.emergencySiren).toBeDefined();
      expect(result.message).toBeDefined();
      expect(result.emergencySiren).toEqual(emergencySirenDocument.toJSON());
      expect(result.message).toEqual(messageBaseDto);
      expect(mockServer.in).toBeCalledWith(
        platformRoomIdGenerator(sendSirenDto.emergencySiren.tongPlaceUUID),
      );
      expect(mockEmit).toBeCalledWith(
        SendMessagesEvents['EmergencySiren:DeActivate'],
        result,
      );
    });
    it('broadCastIsEscapeUpdatedSingleEscapeTargetInfo spec', async () => {
      const emergencySirenDocumentData =
        await emergencySirensService.findOneEmergencySirenDocumentWithAggregatedEscapeTargetCount(
          emergencySirenDocument._id,
        );
      const getOneEscapeTargetUserDetailDto =
        new GetOneEscapeTargetUserDetailDto({
          emergencySirenId: emergencySirenDocument._id,
          userUUID: provider.user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
      const escapeTargetData =
        await emergencySirenTargetUsersService.getOneEscapeTargetUserForDetail(
          getOneEscapeTargetUserDetailDto,
        );
      const broadCastIsEscapeUpdatedSingleEscapeTargetDto =
        new BroadCastIsEscapeUpdatedSingleEscapeTargetDto();
      const mockClient = new ActionsClientBaseDto();
      const mockServerDto = new ActionsServerBaseDto();
      const messageBaseDto = new MessageBaseDto({
        text: 'test message',
        transactionUUID: generateUUID(),
      });
      mockServerDto.server = mockServer;
      mockClient.client = socket;
      broadCastIsEscapeUpdatedSingleEscapeTargetDto.server = mockServerDto;
      broadCastIsEscapeUpdatedSingleEscapeTargetDto.escapeTarget =
        escapeTargetData;
      broadCastIsEscapeUpdatedSingleEscapeTargetDto.emergencySirenDocument =
        emergencySirenDocumentData.emergencySirenDocument;
      broadCastIsEscapeUpdatedSingleEscapeTargetDto.emergencySirenSetting =
        {} as any;
      broadCastIsEscapeUpdatedSingleEscapeTargetDto.message = messageBaseDto;
      const result =
        await service.broadCastIsEscapeUpdatedSingleEscapeTargetInfo(
          broadCastIsEscapeUpdatedSingleEscapeTargetDto,
        );
      expect(result).toBeDefined();
      expect(result.escapeTarget).toBeDefined();
      expect(result.message).toBeDefined();
      expect(result.emergencySirenDocument._id.toString()).toEqual(
        emergencySirenDocument._id.toString(),
      );
      expect(result.message).toEqual(messageBaseDto);
      expect(mockServer.in).toBeCalledWith(
        platformRoomIdGenerator(
          broadCastIsEscapeUpdatedSingleEscapeTargetDto.emergencySirenDocument
            .tongPlaceUUID,
        ),
      );
      expect(mockEmit).toBeCalledWith(
        SendMessagesEvents['IsEscape:BroadCastSingle'],
        result,
      );
    });
    it('broadCastLocationUpdatedSingleEscapeTargetInfo spec', async () => {
      const escapeTargetData =
        await emergencySirenTargetUsersService.getOneEscapeTargetUserForDetail(
          new GetOneEscapeTargetUserDetailDto({
            emergencySirenId: emergencySirenDocument._id,
            userUUID: provider.user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      const broadCastLocationUpdatedSingleEscapeTargetDto =
        new BroadCastLocationUpdatedSingleEscapeTargetDto();
      const mockClient = new ActionsClientBaseDto();
      const mockServerDto = new ActionsServerBaseDto();
      const messageBaseDto = new MessageBaseDto({
        text: 'test message',
        transactionUUID: generateUUID(),
      });
      mockServerDto.server = mockServer;
      mockClient.client = socket;
      broadCastLocationUpdatedSingleEscapeTargetDto.server = mockServerDto;
      broadCastLocationUpdatedSingleEscapeTargetDto.escapeTarget =
        escapeTargetData;
      broadCastLocationUpdatedSingleEscapeTargetDto.message = messageBaseDto;
      const result =
        await service.broadCastLocationUpdatedSingleEscapeTargetInfo(
          broadCastLocationUpdatedSingleEscapeTargetDto,
        );
      expect(result).toBeDefined();
      expect(result.escapeTarget).toBeDefined();
      expect(result.message).toBeDefined();
      expect(result.message).toEqual(messageBaseDto);
      expect(mockServer.in).toBeCalledWith(
        platformRoomIdGenerator(
          broadCastLocationUpdatedSingleEscapeTargetDto.escapeTarget
            .tongPlaceUUID,
        ),
      );
      expect(mockEmit).toBeCalledWith(
        SendLocationsEvents['Locations:BroadCastSingle'],
        result,
      );
    });
  });
  describe('TongPlacesGateway spec', () => {
    let provider: createTestUserResult;
    let tongPlace: Record<any, any>;
    let contractor: Contractor;
    let jobTitle: JobTitle;
    let team: Team;
    let tongPlaceAttendanceList: TongPlaceAttendance;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerContractorPermissionProfile: ContractorPermissionProfile;
    let emergencySirenDocument: EmergencySirenDocument;

    beforeEach(async () => {
      provider = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      jest.spyOn(multerService, 'deletePublicFile').mockImplementation(() => {
        return Promise.resolve(true);
      });
      jest.spyOn(multerService, 'deletePrivateFile').mockImplementation(() => {
        return Promise.resolve(true);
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

      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
          relations: {
            tongPlace: true,
          },
        });
      providerContractorPermissionProfile =
        await contractorPermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
          relations: {
            contractor: true,
          },
        });
      const jobTitleParams = new CreateJobTitleDto();
      jobTitleParams.category = JOB_TITLE_CATEGORY.POSITION;
      jobTitleParams.position = '과장';
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = provider.user.uuid;
      team = await teamsService.createTeam(teamParams);

      const abody = new CreateTongPlaceAttendanceBodyDto();
      abody.attendanceTime = new Date();
      abody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      abody.attendanceApproved = false;
      abody.teamUUID = team.uuid;
      abody.jobTitleUUID = jobTitle.uuid;
      abody.contractorUUID = contractor.uuid;
      abody.tongPlaceUUID = tongPlace.uuid;
      const params = new CreateTongPlaceAttendanceDto();
      params.body = abody;
      params.userUUID = provider.user.uuid;
      tongPlaceAttendanceList =
        await tongPlaceAttendancesService.createTongPlaceAttendance(params);

      const initiatedAtLocalTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const initiateTimebyUTC = moment
        .tz(new Date(), 'UTC')
        .startOf('day')
        .toDate();

      //위급사이렌 문서 생성
      const createParams = new CreateEmergencySirenDto();
      createParams.contractorUUID = contractor.uuid;
      createParams.tongPlaceUUID = tongPlace.uuid;
      createParams.tongPlaceName = tongPlace.name;
      createParams.initiatorName = providerContractorPermissionProfile.name;
      createParams.initiatorPhone = providerContractorPermissionProfile.phone;
      createParams.initiatorJobTitle =
        generateJobTitleStringWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      createParams.initiatorAffiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      createParams.initiatorUUID = provider.user.uuid;
      createParams.initiatorPermissionProfileUUID =
        providerContractorPermissionProfile.uuid;
      createParams.initiatorPermissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createParams.accidentStateName = AccidentStateName.Activating;
      createParams.accidentState = AccidentState.Activating;
      createParams.initiatedAtLocal = initiatedAtLocalTime;
      createParams.initiatedAtUTC = initiateTimebyUTC;
      createParams.accidentLocationDescription = '위치 설명 텍스트';
      createParams.initiateMode = EmergencySettingsMode.ALL_DAYS;
      createParams.initiateModeNumber = EmergencySettingsModeNumber.ALL_DAYS;

      await emergencySirensService.createEmergencySiren(createParams);
      emergencySirenDocument =
        await emergencySirensService.findOneEmergencySirenDocumentByTongPlaceUUID(
          new FindOneEmergencySirenDto({
            tongPlaceUUID: createParams.tongPlaceUUID,
            accidentState: createParams.accidentState,
          }),
        );
      const escapeTargetDocument =
        await emergencySirensService.createEscapeTarget(
          provider.user,
          new CreateEscapeTargetListDto({
            affiliatedCompany: contractor.name,
            role: USER_TYPE.COMMON_MEMBER,
            attendanceAtLocal: new Date(),
            attendanceAtUTC: new Date(),
            emergencySiren: emergencySirenDocument,
            isEscape: false,
            jobTitle: generateJobTitleStringWithJobTitle(jobTitle),
            locationHistory: [] as any,
            permissionProfileType:
              PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile,
            permissionProfileUUID: providerContractorPermissionProfile.uuid,
            phone: provider.user.phone,
            tongPlaceUUID: tongPlace.uuid,
            userName: providerContractorPermissionProfile.name,
            userUUID: provider.user.uuid,
          }),
        );
      await escapeTargetDocument.save();
      mockEmit.mockResolvedValueOnce(true);
    });
    it('should return', async () => {
      tongPlacesGateway.server = mockServer;
      const messageBaseDto = new MessageBaseDto({
        text: 'test message',
        transactionUUID: generateUUID(),
      });
      const result = await tongPlacesGateway.sendEmergencySirenIssued(
        tongPlace.uuid,
        messageBaseDto,
      );
      expect(result).toBeDefined();
      expect(result.message).toEqual(messageBaseDto);
      expect(result.emergencySiren).toEqual(emergencySirenDocument.toJSON());
      expect(mockServer.in).toBeCalledWith(
        platformRoomIdGenerator(tongPlace.uuid),
      );
      expect(mockEmit).toBeCalledWith(
        SendMessagesEvents['EmergencySiren:Activate'],
        result,
      );
    });
  });
});
