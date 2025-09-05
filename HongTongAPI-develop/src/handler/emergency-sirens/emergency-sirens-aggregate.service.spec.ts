import { Test, TestingModule } from '@nestjs/testing';
import { EmergencySirensService } from './emergency-sirens.service';
import { emergencySirensProviders } from '../../group-providers/emergency-sirens.providers';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ExecutionContext, Logger } from '@nestjs/common';
import { EmergencySirensModule } from './emergency-sirens.module';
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
import { ApprovalLine } from '../approval-lines/schemas/approval-line.schema';
import { ApprovalItem } from '../approval-items/schemas/approval-item.schema';
import mongoose, { Model } from 'mongoose';
import { PermissionProfileAndAttendanceInfoTypeEnum } from '../documents/schemas/review-item.schema';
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
import { createTestUser } from '../../utils/TestUtil';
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
  CreateEmergencySirenDto,
  CreateEmergencySirenSettingByContractorRoleDto,
  CreateEscapeTargetListDto,
} from './dto/create-emergency-siren.dto';
import {
  EmergencySettingsMode,
  EmergencySettingsModeNumber,
} from './enum/emergency-settings.enum';
import * as moment from 'moment-timezone';
import { EmergencySirenSettingsEntity } from './entities/emergency-siren-setting.entity';
import { PointBaseDto } from './dto/remo-coordinate-base.dto';
import { FilesService } from '../files/files.service';
import { File } from '../files/entities/file.entity';
import { CreateFileDto } from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import { NationalHolidaysService } from '../national-holidays/national-holidays.service';
import { NationalHoliday } from '../national-holidays/entities/national-holiday.entity';
import { NationalHolidaysController } from '../national-holidays/national-holidays.controller';
import { nationalHolidaysProvider } from '../national-holidays/national-holidays.provider';
import { NationalHolidaysModule } from '../national-holidays/national-holidays.module';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../job-titles/job-titles.service';
import {
  CreateTongPlaceAttendanceBodyDto,
  CreateTongPlaceAttendanceDto,
} from '../attendances/dto/create-attendance.dto';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TeamsService } from '../teams/teams.service';
import { TongPlaceAttendancesService } from '../tong-place-attendances/tong-place-attendances.service';
import { FindEmergencySirensDto } from './dto/find-emergency-siren.dto';
import { AwsModule } from '../../aws/aws.module';
import { AccidentState, AccidentStateName } from './enum/emergency-siren.enum';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import {
  generateAffiliatedCompanyWithPermissionProfile,
  generateJobTitleStringWithPermissionProfile,
} from '../documents/utils/generate-job-title-string';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('EmergencySirensService spec', () => {
  let service: EmergencySirensService;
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
  let filesService: FilesService;
  let nationalHolidaysService: NationalHolidaysService;
  let jobTitlesService: JobTitlesService;
  let teamsService: TeamsService;
  let tongPlaceAttendancesService: TongPlaceAttendancesService;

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
        DocumentsController,
        TongPlacesController,
        UsersController,
        TongPlaceAttendancesController,
        NationalHolidaysController,
      ],
      providers: [
        ...emergencySirensProviders,
        ...documentsProviders,
        ...tongPlaceAttendancesProviders,
        ...tongPlacesProviders,
        ...usersProviders,
        ...nationalHolidaysProvider,
      ],
      imports: [
        DatabaseModule,
        await MongodbModule.forRootAsync(
          [join(process.cwd(), '**', '*.schema.ts')],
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
        RemoLoggerModule.register(new Logger(EmergencySirensModule.name)),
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
    usersController = module.get<UsersController>(UsersController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);

    service = module.get<EmergencySirensService>(EmergencySirensService);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    filesService = module.get<FilesService>(FilesService);
    nationalHolidaysService = module.get<NationalHolidaysService>(
      NationalHolidaysService,
    );
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    teamsService = module.get<TeamsService>(TeamsService);
    tongPlaceAttendancesService = module.get<TongPlaceAttendancesService>(
      TongPlaceAttendancesService,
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
  describe(`${EmergencySirensService.name} findEmergencySirenDocumentsWithAggregatedEscapeTargetCount spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let jobTitle;
    let team;
    let tongPlaceAttendance;
    let testEmergencySiren;
    let userTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerTongPlacePermissionProfile: TongPlacePermissionProfile;
    let providerContractorPermissionProfile: ContractorPermissionProfile;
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
      userTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: user.user.uuid },
        });
      providerTongPlacePermissionProfile =
        await tongPlacePermissionProfilesRepository.findOne({
          where: { userUUID: provider.user.uuid },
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

      const createImagesParams = [];
      const createFileDto = new CreateFileDto({
        name: 'file.filename',
        type: FILE_ENUM.TONG_PLACE_FILE,
        url: 'fileURL',
        userUUID: provider.uuid,
      });
      createImagesParams.push(createFileDto);
      const createdFiles = await Promise.all(
        createImagesParams.map((fileParam) =>
          filesService.createFile(fileParam),
        ),
      );
      const possibleInitiateStartedAt = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const possibleInitiateEndedAt = moment
        .tz(possibleInitiateStartedAt, tongPlace.timeZoneLocale)
        .endOf('day')
        .toDate();
      const params = new CreateEmergencySirenSettingByContractorRoleDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        emergencyShelter: '대피장소이름',
        emergencyShelterCoordinates: new PointBaseDto({
          longitude: 180,
          latitude: 90,
        }),
        possibleInitiateStartedAt,
        possibleInitiateEndedAt,
        initiateMode: EmergencySettingsMode.WEEK_DAYS_ONLY,
        initiateModeNumber: EmergencySettingsModeNumber.WEEK_DAYS_ONLY,
      });
      params.images = createdFiles;
      await service.createSetting(params);

      const aBody = new CreateTongPlaceAttendanceBodyDto();
      aBody.attendanceTime = new Date();
      aBody.affiliatedCompanyType = ATTENDANCE_COMPANY_TYPE.TONG_PLACE;
      aBody.attendanceApproved = false;
      aBody.teamUUID = team.uuid;
      aBody.jobTitleUUID = jobTitle.uuid;
      aBody.tongPlaceUUID = tongPlace.uuid;
      const tongPlaceAttendanceDto = new CreateTongPlaceAttendanceDto();
      tongPlaceAttendanceDto.body = aBody;
      tongPlaceAttendanceDto.userUUID = provider.user.uuid;
      tongPlaceAttendance =
        await tongPlaceAttendancesService.createTongPlaceAttendance(
          tongPlaceAttendanceDto,
        );
      const initiatedAtLocalTime = moment
        .tz(new Date(), tongPlace.timeZoneLocale)
        .startOf('day')
        .toDate();
      const initiateTimebyUTC = moment
        .tz(new Date(), 'UTC')
        .startOf('day')
        .toDate();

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

      testEmergencySiren = await service.createEmergencySiren(createParams);
    });
    it('should return successfully find Emergency Sirens and escape target count data(evacueeCount,NonEvacueeCount)', async () => {
      const createEscapeTargetListDto = new CreateEscapeTargetListDto();
      createEscapeTargetListDto.tongPlaceUUID = tongPlace.uuid;
      createEscapeTargetListDto.userUUID = provider.user.uuid;
      createEscapeTargetListDto.userName = provider.user.profile.name;
      createEscapeTargetListDto.emergencySiren = testEmergencySiren._id;
      createEscapeTargetListDto.jobTitle = 'test';
      createEscapeTargetListDto.attendanceAtLocal =
        tongPlaceAttendance.attendanceDateLocal;
      createEscapeTargetListDto.contractorUUID = contractor.uuid;
      createEscapeTargetListDto.permissionProfileUUID =
        providerTongPlacePermissionProfile.uuid;
      createEscapeTargetListDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createEscapeTargetListDto.affiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      const escapeTarget = await service.createEscapeTarget(
        provider.user,
        createEscapeTargetListDto,
      );
      const createUserEscapeTargetListDto = new CreateEscapeTargetListDto();
      createUserEscapeTargetListDto.tongPlaceUUID = tongPlace.uuid;
      createUserEscapeTargetListDto.userUUID = user.user.uuid;
      createUserEscapeTargetListDto.userName = user.user.profile.name;
      createUserEscapeTargetListDto.emergencySiren = testEmergencySiren._id;
      createUserEscapeTargetListDto.jobTitle = 'test';
      createUserEscapeTargetListDto.attendanceAtLocal =
        tongPlaceAttendance.attendanceDateLocal;
      createUserEscapeTargetListDto.contractorUUID = contractor.uuid;
      createUserEscapeTargetListDto.permissionProfileUUID =
        userTongPlacePermissionProfile.uuid;
      createUserEscapeTargetListDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createUserEscapeTargetListDto.affiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      const escapeUserTarget = await service.createEscapeTarget(
        user.user,
        createUserEscapeTargetListDto,
      );
      escapeUserTarget.isEscape = true;
      await Promise.all([escapeTarget.save(), escapeUserTarget.save()]);
      const findEmergencySirensDto = new FindEmergencySirensDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        page: undefined,
        count: undefined,
      });
      const result =
        await service.findEmergencySirenDocumentsWithAggregatedEscapeTargetCount(
          findEmergencySirensDto,
        );
      expect(result).toBeDefined();
      expect(result.emergencySirenDocuments.length).toEqual(1);
      expect(result.emergencySirenDocuments[0]._id).toEqual(
        testEmergencySiren._id,
      );
      expect(result.emergencySirenDocuments[0].contractorUUID).toEqual(
        testEmergencySiren.contractorUUID,
      );
      expect(result.emergencySirenDocuments[0].totalTargetCount).toEqual(2);
      expect(result.emergencySirenDocuments[0].evacueeCount).toEqual(1);
      expect(result.emergencySirenDocuments[0].NonEvacueeCount).toEqual(1);
    });
    it('should return successfully find Emergency Sirens and escape target count data(NonEvacueeCount)', async () => {
      const createEscapeTargetListDto = new CreateEscapeTargetListDto();
      createEscapeTargetListDto.tongPlaceUUID = tongPlace.uuid;
      createEscapeTargetListDto.userUUID = provider.user.uuid;
      createEscapeTargetListDto.userName = provider.user.profile.name;
      createEscapeTargetListDto.emergencySiren = testEmergencySiren._id;
      createEscapeTargetListDto.jobTitle = 'test';
      createEscapeTargetListDto.attendanceAtLocal =
        tongPlaceAttendance.attendanceDateLocal;
      createEscapeTargetListDto.contractorUUID = contractor.uuid;
      createEscapeTargetListDto.permissionProfileUUID =
        providerTongPlacePermissionProfile.uuid;
      createEscapeTargetListDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createEscapeTargetListDto.affiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      const escapeTarget = await service.createEscapeTarget(
        provider.user,
        createEscapeTargetListDto,
      );
      const createUserEscapeTargetListDto = new CreateEscapeTargetListDto();
      createUserEscapeTargetListDto.tongPlaceUUID = tongPlace.uuid;
      createUserEscapeTargetListDto.userUUID = user.user.uuid;
      createUserEscapeTargetListDto.userName = user.user.profile.name;
      createUserEscapeTargetListDto.emergencySiren = testEmergencySiren._id;
      createUserEscapeTargetListDto.jobTitle = 'test';
      createUserEscapeTargetListDto.attendanceAtLocal =
        tongPlaceAttendance.attendanceDateLocal;
      createUserEscapeTargetListDto.contractorUUID = contractor.uuid;
      createUserEscapeTargetListDto.permissionProfileUUID =
        userTongPlacePermissionProfile.uuid;
      createUserEscapeTargetListDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createUserEscapeTargetListDto.affiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      const escapeUserTarget = await service.createEscapeTarget(
        user.user,
        createUserEscapeTargetListDto,
      );
      escapeTarget.isEscape = false;
      escapeUserTarget.isEscape = false;
      await Promise.all([escapeTarget.save(), escapeUserTarget.save()]);
      const findEmergencySirensDto = new FindEmergencySirensDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        page: undefined,
        count: undefined,
      });
      const result =
        await service.findEmergencySirenDocumentsWithAggregatedEscapeTargetCount(
          findEmergencySirensDto,
        );
      expect(result).toBeDefined();
      expect(result.emergencySirenDocuments.length).toEqual(1);
      expect(result.emergencySirenDocuments[0]._id).toEqual(
        testEmergencySiren._id,
      );
      expect(result.emergencySirenDocuments[0].contractorUUID).toEqual(
        testEmergencySiren.contractorUUID,
      );
      expect(result.emergencySirenDocuments[0].totalTargetCount).toEqual(2);
      expect(result.emergencySirenDocuments[0].evacueeCount).toEqual(0);
      expect(result.emergencySirenDocuments[0].NonEvacueeCount).toEqual(2);
    });
    it('should return successfully find Emergency Sirens and escape target count data(evacueeCount)', async () => {
      const createEscapeTargetListDto = new CreateEscapeTargetListDto();
      createEscapeTargetListDto.tongPlaceUUID = tongPlace.uuid;
      createEscapeTargetListDto.userUUID = provider.user.uuid;
      createEscapeTargetListDto.userName = provider.user.profile.name;
      createEscapeTargetListDto.emergencySiren = testEmergencySiren._id;
      createEscapeTargetListDto.jobTitle = 'test';
      createEscapeTargetListDto.attendanceAtLocal =
        tongPlaceAttendance.attendanceDateLocal;
      createEscapeTargetListDto.contractorUUID = contractor.uuid;
      createEscapeTargetListDto.permissionProfileUUID =
        providerTongPlacePermissionProfile.uuid;
      createEscapeTargetListDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createEscapeTargetListDto.affiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      const escapeTarget = await service.createEscapeTarget(
        provider.user,
        createEscapeTargetListDto,
      );
      const createUserEscapeTargetListDto = new CreateEscapeTargetListDto();
      createUserEscapeTargetListDto.tongPlaceUUID = tongPlace.uuid;
      createUserEscapeTargetListDto.userUUID = user.user.uuid;
      createUserEscapeTargetListDto.userName = user.user.profile.name;
      createUserEscapeTargetListDto.emergencySiren = testEmergencySiren._id;
      createUserEscapeTargetListDto.jobTitle = 'test';
      createUserEscapeTargetListDto.attendanceAtLocal =
        tongPlaceAttendance.attendanceDateLocal;
      createUserEscapeTargetListDto.contractorUUID = contractor.uuid;
      createUserEscapeTargetListDto.permissionProfileUUID =
        userTongPlacePermissionProfile.uuid;
      createUserEscapeTargetListDto.permissionProfileType =
        PermissionProfileAndAttendanceInfoTypeEnum.ContractorPermissionProfile;
      createUserEscapeTargetListDto.affiliatedCompany =
        generateAffiliatedCompanyWithPermissionProfile(
          providerContractorPermissionProfile,
        );
      const escapeUserTarget = await service.createEscapeTarget(
        user.user,
        createUserEscapeTargetListDto,
      );
      escapeTarget.isEscape = true;
      escapeUserTarget.isEscape = true;
      await Promise.all([escapeTarget.save(), escapeUserTarget.save()]);
      const findEmergencySirensDto = new FindEmergencySirensDto({
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
        page: undefined,
        count: undefined,
      });
      const result =
        await service.findEmergencySirenDocumentsWithAggregatedEscapeTargetCount(
          findEmergencySirensDto,
        );
      expect(result).toBeDefined();
      expect(result.emergencySirenDocuments.length).toEqual(1);
      expect(result.emergencySirenDocuments[0]._id).toEqual(
        testEmergencySiren._id,
      );
      expect(result.emergencySirenDocuments[0].contractorUUID).toEqual(
        testEmergencySiren.contractorUUID,
      );
      expect(result.emergencySirenDocuments[0].totalTargetCount).toEqual(2);
      expect(result.emergencySirenDocuments[0].evacueeCount).toEqual(2);
      expect(result.emergencySirenDocuments[0].NonEvacueeCount).toEqual(0);
    });
  });
});
