import { Test, TestingModule } from '@nestjs/testing';
import { AnnouncementsController } from './announcements.controller';
import { announcementsProviders } from '../../group-providers/announcements.providers';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ExecutionContext, Logger } from '@nestjs/common';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { UsersController } from '../users/users.controller';
import { riskCategoriesProviders } from '../../group-providers/risk-categories.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import { DocumentsModule } from '../documents/documents.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { AnnouncementsService } from './announcements.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { delay, Queue } from 'bullmq';
import { RedisService } from '../../redis/redis.service';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { ContractorsService } from '../contractors/contractors.service';
import mongoose, { Model } from 'mongoose';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PAYMENT_METHOD_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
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
  AnnouncementDocument,
  AnnouncementSchema,
} from './schemas/announcement.schema';
import {
  AnnouncementCommentDocument,
  AnnouncementCommentSchema,
} from './schemas/announcement-comment.schema';
import {
  AnnouncementRootCommentDocument,
  AnnouncementRootCommentSchema,
} from './schemas/announcement-root-comment.schema';
import {
  AnnouncementReplyCommentDocument,
  AnnouncementReplyCommentSchema,
} from './schemas/announcement-reply-comment.schema';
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
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { JobTitlesService } from '../job-titles/job-titles.service';
import {
  CreateAnnouncementBodyDto,
  CreateAnnouncementForEachAgencyDto,
  CreateAnnouncementParamsDto,
} from './dto/create-announcement.dto';
import {
  AnnouncementEachAgencyTargetAudienceEnum,
  AnnouncementTargetAudienceEnum,
  AnnouncementTargetPermission,
  AnnouncementTypeEnum,
} from './enum/announcement-type.enum';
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
import { genNumberStringTwoPad } from '../../utils/StringUtil';
import {
  SearchAnnouncementsByCursorQueryDto,
  SearchAnnouncementsByPageNationQueryDto,
  SearchAnnouncementsParamsDto,
} from './dto/find-announcements.dto';
import { CreateTongPlacesTransactionService } from '../create-tong-places-transaction/create-tong-places-transaction.service';
import { createTongPlacesTransactionProvider } from '../create-tong-places-transaction/create-tong-places-transaction.provider';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('AnnouncementsController', () => {
  let controller: AnnouncementsController;
  let tongPlacesController: TongPlacesController;
  let service: AnnouncementsService;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let jobTitlesService: JobTitlesService;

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

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;

  let announcementsModel: Model<AnnouncementDocument>;
  let announcementCommentModel: Model<AnnouncementCommentDocument>;
  let announcementRootCommentsModel: Model<AnnouncementRootCommentDocument>;
  let announcementReplyCommentsModel: Model<AnnouncementReplyCommentDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        AnnouncementsController,
        TongPlacesController,
        UsersController,
      ],
      providers: [
        ...announcementsProviders,
        ...riskCategoriesProviders,
        ...usersProviders,
        ...createTongPlacesTransactionProvider,
        CreateTongPlacesTransactionService,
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
    controller = module.get<AnnouncementsController>(AnnouncementsController);

    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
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
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);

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
    announcementsModel = module.get<Model<AnnouncementDocument>>(
      AnnouncementSchema.getModelInjectName(),
    );
    announcementCommentModel = module.get<Model<AnnouncementCommentDocument>>(
      AnnouncementCommentSchema.getModelInjectName(),
    );
    announcementRootCommentsModel = module.get<
      Model<AnnouncementRootCommentDocument>
    >(AnnouncementRootCommentSchema.getModelInjectName());
    announcementReplyCommentsModel = module.get<
      Model<AnnouncementReplyCommentDocument>
    >(AnnouncementReplyCommentSchema.getModelInjectName());
  });
  afterEach(async () => {
    jest.clearAllTimers();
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
      announcementsModel.deleteMany({ _id: { $ne: null } }),
      announcementCommentModel.deleteMany({ _id: { $ne: null } }),
      announcementRootCommentsModel.deleteMany({ _id: { $ne: null } }),
      announcementReplyCommentsModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    // attendance, attendance info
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

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await paymentMethodRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });
  describe(`${AnnouncementsController.name} create spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let tongPlaceDocument;
    let contractorDocument;
    let tongPlacePermissionProfile;
    const files = {
      files: [
        {
          fieldname: 'placeImg',
          originalname: 'asdf.png',
          encoding: '7bit',
          mimetype: 'image/png',
          buffer: 'buffer',
          size: 38126,
        },
      ] as unknown as Array<Express.Multer.File>,
      images: [
        {
          fieldname: 'businessRegisterNumberImg',
          originalname: 'asdf.png',
          encoding: '7bit',
          mimetype: 'image/png',
          buffer: 'buffer',
          size: 38126,
        },
      ] as unknown as Array<Express.Multer.File>,
    };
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
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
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
    });
    it('should return created Contractor Announcement', async () => {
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
      const createAnnouncementParamsDto = new CreateAnnouncementParamsDto();
      const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
      createAnnouncementParamsDto.contractorUUID = contractor.uuid;
      createAnnouncementParamsDto.tongPlaceUUID = tongPlace.uuid;
      createAnnouncementBodyDto.title = 'test 전달사항 제목';
      createAnnouncementBodyDto.description = 'test 전달사항 내용';
      createAnnouncementBodyDto.isPublic = true;
      createAnnouncementBodyDto.announcementType =
        AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
      createAnnouncementBodyDto.images = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
      ];
      createAnnouncementBodyDto.files = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
      ];
      const result = await controller.create(
        createAnnouncementParamsDto,
        createAnnouncementBodyDto,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.contractor.uuid).toEqual(
        createAnnouncementParamsDto.contractorUUID,
      );
      expect(result.tongPlace.uuid).toEqual(
        createAnnouncementParamsDto.tongPlaceUUID,
      );
      expect(result.title).toEqual(createAnnouncementBodyDto.title);
      expect(result.description).toEqual(createAnnouncementBodyDto.description);
      expect(result.isPublic).toEqual(createAnnouncementBodyDto.isPublic);
      expect(result.announcementType).toEqual(
        createAnnouncementBodyDto.announcementType,
      );
      expect(result.images).toBeInstanceOf(Array);
      expect(result.files).toBeInstanceOf(Array);
    });
    it('should return created TongPlace Announcement', async () => {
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
      const createAnnouncementParamsDto = new CreateAnnouncementParamsDto();
      const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
      createAnnouncementParamsDto.contractorUUID = contractor.uuid;
      createAnnouncementParamsDto.tongPlaceUUID = tongPlace.uuid;
      createAnnouncementBodyDto.title = 'test 전달사항 제목';
      createAnnouncementBodyDto.description = 'test 전달사항 내용';
      createAnnouncementBodyDto.isPublic = true;
      createAnnouncementBodyDto.announcementType =
        AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT;
      createAnnouncementBodyDto.images = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
      ];
      createAnnouncementBodyDto.files = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
      ];
      const result = await controller.create(
        createAnnouncementParamsDto,
        createAnnouncementBodyDto,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.contractor.uuid).toEqual(
        createAnnouncementParamsDto.contractorUUID,
      );
      expect(result.tongPlace.uuid).toEqual(
        createAnnouncementParamsDto.tongPlaceUUID,
      );
      expect(result.title).toEqual(createAnnouncementBodyDto.title);
      expect(result.description).toEqual(createAnnouncementBodyDto.description);
      expect(result.isPublic).toEqual(createAnnouncementBodyDto.isPublic);
      expect(result.announcementType).toEqual(
        createAnnouncementBodyDto.announcementType,
      );
      expect(result.images).toBeInstanceOf(Array);
      expect(result.files).toBeInstanceOf(Array);
    });
    it(`should return created Contractor Announcement(${AnnouncementTargetAudienceEnum.ALL_TONG_PLACE}
    ,${AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MANAGER}
    ,${AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MEMBER})`, async () => {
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
      const createAnnouncementParamsDto = new CreateAnnouncementParamsDto();
      const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
      createAnnouncementParamsDto.contractorUUID = contractor.uuid;
      createAnnouncementParamsDto.tongPlaceUUID = tongPlace.uuid;
      createAnnouncementBodyDto.title = 'test 전달사항 제목';
      createAnnouncementBodyDto.description = 'test 전달사항 내용';
      createAnnouncementBodyDto.isPublic = true;
      createAnnouncementBodyDto.announcementType =
        AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT;
      createAnnouncementBodyDto.targetAudienceType =
        AnnouncementTargetAudienceEnum.ALL_TONG_PLACE;
      createAnnouncementBodyDto.images = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
      ];
      createAnnouncementBodyDto.files = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
      ];
      let result = await controller.create(
        createAnnouncementParamsDto,
        createAnnouncementBodyDto,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.contractor.uuid).toEqual(
        createAnnouncementParamsDto.contractorUUID,
      );
      expect(result.tongPlace.uuid).toEqual(
        createAnnouncementParamsDto.tongPlaceUUID,
      );
      expect(result.title).toEqual(createAnnouncementBodyDto.title);
      expect(result.description).toEqual(createAnnouncementBodyDto.description);
      expect(result.isPublic).toEqual(createAnnouncementBodyDto.isPublic);
      expect(result.announcementType).toEqual(
        createAnnouncementBodyDto.announcementType,
      );
      expect(result.targetAudienceType).toEqual(
        createAnnouncementBodyDto.targetAudienceType,
      );
      expect(result.targetPermissions).toEqual(
        AnnouncementTargetPermission.allMember,
      );
      expect(result.images).toBeInstanceOf(Array);
      expect(result.files).toBeInstanceOf(Array);
      createAnnouncementBodyDto.targetAudienceType =
        AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MEMBER;
      result = await controller.create(
        createAnnouncementParamsDto,
        createAnnouncementBodyDto,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.targetAudienceType).toEqual(
        createAnnouncementBodyDto.targetAudienceType,
      );
      expect(result.targetPermissions).toEqual(
        AnnouncementTargetPermission.allMember,
      );
      createAnnouncementBodyDto.targetAudienceType =
        AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MANAGER;
      result = await controller.create(
        createAnnouncementParamsDto,
        createAnnouncementBodyDto,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result.targetAudienceType).toEqual(
        createAnnouncementBodyDto.targetAudienceType,
      );
      expect(result.targetPermissions).toEqual(
        AnnouncementTargetPermission.allManager,
      );
    });

    it(`should return created Contractor Announcement(${AnnouncementTargetAudienceEnum.EACH_AGENCY})`, async () => {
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
      const createAnnouncementParamsDto = new CreateAnnouncementParamsDto();
      const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
      const createAnnouncementForEachAgencyDto =
        new CreateAnnouncementForEachAgencyDto();
      createAnnouncementForEachAgencyDto.uuid = tongPlace.uuid;
      createAnnouncementForEachAgencyDto.organizationResourceType = 'TongPlace';
      createAnnouncementForEachAgencyDto.targetAudienceType =
        AnnouncementEachAgencyTargetAudienceEnum.ALL;
      createAnnouncementForEachAgencyDto.name = tongPlace.name;
      createAnnouncementParamsDto.contractorUUID = contractor.uuid;
      createAnnouncementParamsDto.tongPlaceUUID = tongPlace.uuid;
      createAnnouncementBodyDto.title = 'test 전달사항 제목';
      createAnnouncementBodyDto.description = 'test 전달사항 내용';
      createAnnouncementBodyDto.isPublic = true;
      createAnnouncementBodyDto.announcementType =
        AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
      createAnnouncementBodyDto.targetAudienceType =
        AnnouncementTargetAudienceEnum.EACH_AGENCY;
      createAnnouncementBodyDto.eachAgencyParam =
        createAnnouncementForEachAgencyDto;
      createAnnouncementBodyDto.images = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
      ];
      createAnnouncementBodyDto.files = [
        'https://example.com/images/1.jpg',
        'https://example.com/images/2.jpg',
      ];
      const result = await controller.create(
        createAnnouncementParamsDto,
        createAnnouncementBodyDto,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.contractor.uuid).toEqual(
        createAnnouncementParamsDto.contractorUUID,
      );
      expect(result.tongPlace.uuid).toEqual(
        createAnnouncementParamsDto.tongPlaceUUID,
      );
      expect(result.title).toEqual(createAnnouncementBodyDto.title);
      expect(result.description).toEqual(createAnnouncementBodyDto.description);
      expect(result.isPublic).toEqual(createAnnouncementBodyDto.isPublic);
      expect(result.announcementType).toEqual(
        createAnnouncementBodyDto.announcementType,
      );
      expect(result.eachAgency).toBeDefined();
      expect(result.eachAgency.uuid).toEqual(
        createAnnouncementForEachAgencyDto.uuid,
      );
      expect(result.eachAgency.targetAudienceType).toEqual(
        createAnnouncementForEachAgencyDto.targetAudienceType,
      );
      expect(result.eachAgency.organizationResourceType).toEqual(
        createAnnouncementForEachAgencyDto.organizationResourceType,
      );
      expect(result.images).toBeInstanceOf(Array);
      expect(result.files).toBeInstanceOf(Array);
    });
  });
  describe(`${AnnouncementsController.name} search spec`, () => {
    const dataSize = 40;
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let tongPlaceDocument;
    let contractorDocument;
    let tongPlacePermissionProfile;
    const testTongPlaceAnnouncements = [];
    const testTongPlaceAnnouncementFiles = {
      files: [
        {
          fieldname: 'placeImg',
          originalname: 'asdf.png',
          encoding: '7bit',
          mimetype: 'image/png',
          buffer: 'buffer',
          size: 38126,
        },
      ] as unknown as Array<Express.Multer.File>,
      images: [
        {
          fieldname: 'businessRegisterNumberImg',
          originalname: 'asdf.png',
          encoding: '7bit',
          mimetype: 'image/png',
          buffer: 'buffer',
          size: 38126,
        },
      ] as unknown as Array<Express.Multer.File>,
    };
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
      tongPlaceDocument = new tongPlaceModel({
        uuid: tongPlace.uuid,
        name: tongPlace.name,
      });
      contractorDocument = new contractorModel({
        uuid: contractor.uuid,
        name: contractor.name,
      });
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

      const createTestTongPlaceAnnouncementHeader =
        new AuthorizationHeaderDTO();
      createTestTongPlaceAnnouncementHeader.authorization =
        provider.accessToken;
      const createTestTongPlaceAnnouncementDecodedToken: TAuthGuardDataTypes =
        {};
      createTestTongPlaceAnnouncementDecodedToken.user = verifyJWT(
        provider.accessToken,
        process.env.JWT_SECRET,
      );
      const createTestTongPlaceAnnouncementMockContext =
        createMock<ExecutionContext>({
          switchToHttp: () => ({
            getRequest: () => {
              return {
                headers: createTestTongPlaceAnnouncementHeader,
                decodedToken: createTestTongPlaceAnnouncementDecodedToken,
              };
            },
          }),
        });
      for (let index = 0; index < dataSize; index += 1) {
        await delay(50);
        const createAnnouncementParamsDto = new CreateAnnouncementParamsDto();
        const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
        createAnnouncementParamsDto.contractorUUID = contractor.uuid;
        createAnnouncementParamsDto.tongPlaceUUID = tongPlace.uuid;
        createAnnouncementBodyDto.title = `test 전달사항 제목${genNumberStringTwoPad(
          undefined,
          index,
        )}`;
        createAnnouncementBodyDto.description = `test 전달사항 내용${genNumberStringTwoPad(
          undefined,
          index,
        )}`;
        createAnnouncementBodyDto.isPublic = true;
        createAnnouncementBodyDto.announcementType =
          AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT;
        createAnnouncementBodyDto.images = [
          `https://example.com/images/${genNumberStringTwoPad(
            undefined,
            index,
          )}.jpg`,
          `https://example.com/images/${genNumberStringTwoPad(
            undefined,
            index,
          )}.jpg`,
        ];
        createAnnouncementBodyDto.files = [
          `https://example.com/images/${genNumberStringTwoPad(
            undefined,
            index,
          )}.jpg`,
          `https://example.com/images/${genNumberStringTwoPad(
            undefined,
            index,
          )}.jpg`,
        ];

        const created = await controller.create(
          createAnnouncementParamsDto,
          createAnnouncementBodyDto,
          testTongPlaceAnnouncementFiles,
          createTestTongPlaceAnnouncementMockContext
            .switchToHttp()
            .getRequest() as any,
        );
        testTongPlaceAnnouncements.push(created);
      }
    });
    it('should return TongPlace Announcement List(by Page)', async () => {
      const params = new SearchAnnouncementsParamsDto();
      const queryParams = new SearchAnnouncementsByPageNationQueryDto();
      params.contractorUUID = contractor.uuid;
      queryParams.keyword = '';
      queryParams.page = 1;
      queryParams.count = 1;
      queryParams.announcementType =
        AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT;
      const searchResults = await controller.searchAnnouncementsByPageNation(
        params,
        queryParams,
      );
      expect(
        searchResults.announcements[0].createdAt.valueOf(),
      ).toBeGreaterThanOrEqual(
        testTongPlaceAnnouncements[dataSize - 1].createdAt.valueOf(),
      );
      expect(searchResults.announcements.length).toEqual(1);
      searchResults.announcements.forEach(
        (announcement: AnnouncementDocument) => {
          expect(announcement).toBeDefined();
          expect(announcement._id).toBeDefined();
          expect(announcement.announcementType).toEqual(
            AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT,
          );
          expect(announcement.images).toBeInstanceOf(Array);
          expect(announcement.files).toBeInstanceOf(Array);
        },
      );
    });
    it('should return TongPlace Announcement List(by Cursor)', async () => {
      const params = new SearchAnnouncementsParamsDto();
      const queryParams = new SearchAnnouncementsByCursorQueryDto();
      params.contractorUUID = contractor.uuid;
      queryParams.keyword = '';
      queryParams.count = 1;
      queryParams.announcementType =
        AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT;
      const searchResults = await controller.searchAnnouncementsByCursor(
        params,
        queryParams,
      );
      expect(
        searchResults.announcements[0].createdAt.valueOf(),
      ).toBeGreaterThanOrEqual(
        testTongPlaceAnnouncements[dataSize - 1].createdAt.valueOf(),
      );
      expect(searchResults.announcements.length).toEqual(1);
      searchResults.announcements.forEach(
        (announcement: AnnouncementDocument) => {
          expect(announcement).toBeDefined();
          expect(announcement._id).toBeDefined();
          expect(announcement.announcementType).toEqual(
            AnnouncementTypeEnum.TONG_PLACE_ANNOUNCEMENT,
          );
          expect(announcement.images).toBeInstanceOf(Array);
          expect(announcement.files).toBeInstanceOf(Array);
        },
      );
    });
  });
});
