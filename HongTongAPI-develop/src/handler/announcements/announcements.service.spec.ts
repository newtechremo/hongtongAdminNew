import { createMock } from '@golevelup/ts-jest';
import { BadRequestException, ExecutionContext, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { delay, Queue } from 'bullmq';
import { app } from 'firebase-admin';
import { Redis } from 'ioredis';
import mongoose, { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { AwsModule } from '../../aws/aws.module';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { ANNOUNCEMENT_REPLIES_MAX_LENGTH } from '../../constants/MongoConstraintConstants';
import {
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
import { DatabaseModule } from '../../database/database.module';
import { announcementsProviders } from '../../group-providers/announcements.providers';
import { riskCategoriesProviders } from '../../group-providers/risk-categories.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { getKeysFromEnum } from '../../utils/EnumUtil';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { verifyJWT } from '../../utils/JWTUtil';
import { createTestUser, isErrorNull } from '../../utils/TestUtil';
import { generateUUID } from '../../utils/UUIDUtils';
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
import { DocumentsModule } from '../documents/documents.module';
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
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { PermissionsService } from '../permissions/permissions.service';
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
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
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
import { AnnouncementsService } from './announcements.service';
import {
  AddAnnouncementToUserAnnouncementListDto,
  AddAnnouncementToUsersAnnouncementListDto,
  AddContractorAnnouncementToTargetDto,
} from './dto/add-announcement-to-user-announcement-list.dto';
import { AddFileToAnnouncementDto } from './dto/add-file-to-announcement.dto';
import {
  CreateAnnouncementReplyCommentDto,
  CreateAnnouncementRootCommentDto,
} from './dto/create-announcement-root-comment.dto';
import {
  CreateAnnouncementBodyDto,
  CreateAnnouncementDto,
  CreateAnnouncementForEachAgencyDto,
} from './dto/create-announcement.dto';
import {
  DeleteAnnouncementCommentDto,
  DeleteAnnouncementReplyCommentDto,
} from './dto/delete-announcement-comment.dto';
import { DeleteAnnouncementDto } from './dto/delete-announcement.dto';
import {
  FindAnnouncementReplyCommentByCursorDto,
  FindAnnouncementReplyCommentsByPageNationDto,
} from './dto/find-announcement-reply-comment.dto';
import {
  SearchAnnouncementsByCursorDto,
  SearchAnnouncementsByPageNationDto,
} from './dto/find-announcements.dto';
import {
  FindMyAnnouncementsByCursorDto,
  FindMyAnnouncementsByPageNationDto,
} from './dto/find-my-announcements.dto';
import {
  FindOneAnnouncementWithCommentsByCursorDto,
  FindOneAnnouncementWithCommentsByPageNationDto,
} from './dto/find-one-announcement.dto';
import { RemoveFileFromAnnouncementDto } from './dto/remove-file-from-announcement.dto';
import {
  UpdateAnnouncementCommentDto,
  UpdateAnnouncementReplyCommentDto,
} from './dto/update-announcement-comment.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import {
  AnnouncementEachAgencyTargetAudienceEnum,
  AnnouncementEachAgencyTargetAudienceType,
  AnnouncementTargetAudienceEnum,
  AnnouncementTargetPermission,
  AnnouncementTypeEnum,
} from './enum/announcement-type.enum';
import {
  AnnouncementCommentDocument,
  AnnouncementCommentSchema,
} from './schemas/announcement-comment.schema';
import {
  AnnouncementMyListDocument,
  AnnouncementMyListSchema,
} from './schemas/announcement-my-list.schema';
import {
  AnnouncementReplyCommentDocument,
  AnnouncementReplyCommentSchema,
} from './schemas/announcement-reply-comment.schema';
import {
  AnnouncementRootCommentDocument,
  AnnouncementRootCommentSchema,
} from './schemas/announcement-root-comment.schema';
import {
  AnnouncementDocument,
  AnnouncementSchema,
} from './schemas/announcement.schema';
import App = app.App;

describe.skip('AnnouncementsService', () => {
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
  let attendancesService: AttendancesService;
  let permissionsService: PermissionsService;
  let teamsService: TeamsService;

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
  let contractorAttendancesRepository: Repository<ContractorAttendance>;
  let contractorAttendanceInfoRepository: Repository<ContractorAttendanceInfo>;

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
  let announcementMyListDocumentModel: Model<AnnouncementMyListDocument>;
  let defaultFileModel: Model<DefaultFileDocument>;

  const createContractorAttendance = async (
    tongPlacePermissionProfile,
    teamList,
    contractor,
    tongPlace,
    decoded2,
  ) => {
    const createContractorAttendanceDto = new CreateContractorAttendanceDto();
    const createContractorAttendanceBodyDto =
      new CreateContractorAttendanceBodyDto({
        attendanceTime: new Date(),
        attendanceApproved: true,
        isFirstAttendance: true,
        jobTitleUUID: tongPlacePermissionProfile.jobTitle.uuid,
        role: USER_TYPE.OWNER,
        teamUUID: teamList[0].uuid,
        affiliatedCompany: contractor.name,
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
    createContractorAttendanceDto.body = createContractorAttendanceBodyDto;
    createContractorAttendanceDto.userUUID = decoded2.user.uuid;
    await executeQueryWithTransaction(
      dataSource,
      async (queryRunner) => {
        return await attendancesService.contractorAttendanceAndAttendanceInfo(
          createContractorAttendanceDto,
          queryRunner,
        );
      },
      (e) => {
        throw e;
      },
    );
  };

  const createTongPlaceAttendance = async (
    contractor,
    tongPlacePermissionProfile,
    teamList,
    tongPlace,
    decoded2,
  ) => {
    const createTongPlaceAttendanceDto = new CreateTongPlaceAttendanceDto();
    const createTongPlaceAttendanceBodyDto =
      new CreateTongPlaceAttendanceBodyDto({
        affiliatedCompany: contractor.name,
        affiliatedCompanyType: undefined,
        contractorRole: USER_TYPE.OWNER,
        attendanceTime: new Date(),
        attendanceApproved: true,
        isFirstAttendance: true,
        jobTitleUUID: tongPlacePermissionProfile.jobTitle.uuid,
        role: USER_TYPE.OWNER,
        teamUUID: teamList[0].uuid,
        contractorUUID: contractor.uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
    createTongPlaceAttendanceDto.body = createTongPlaceAttendanceBodyDto;
    createTongPlaceAttendanceDto.userUUID = decoded2.user.uuid;
    await executeQueryWithTransaction(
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
  };

  const createContractorAndTongPlaceAttendance = async (
    tongPlacePermissionProfile,
    teamList,
    contractor,
    tongPlace,
    decoded2,
  ) => {
    await createContractorAttendance(
      tongPlacePermissionProfile,
      teamList,
      contractor,
      tongPlace,
      decoded2,
    );
    await createTongPlaceAttendance(
      contractor,
      tongPlacePermissionProfile,
      teamList,
      tongPlace,
      decoded2,
    );
  };
  beforeAll(async () => {
    module = await Test.createTestingModule({
      controllers: [TongPlacesController, UsersController],
      providers: [
        ...announcementsProviders,
        ...riskCategoriesProviders,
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
    service = module.get<AnnouncementsService>(AnnouncementsService);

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
    attendancesService = module.get<AttendancesService>(AttendancesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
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
    contractorAttendancesRepository = module.get<
      Repository<ContractorAttendance>
    >(CONTRACTOR_ATTENDANCES_REPOSITORY);
    contractorAttendanceInfoRepository = module.get<
      Repository<ContractorAttendanceInfo>
    >(CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY);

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
    announcementMyListDocumentModel = module.get<
      Model<AnnouncementMyListDocument>
    >(AnnouncementMyListSchema.getModelInjectName());

    defaultFileModel = module.get<Model<DefaultFileDocument>>(
      DefaultFileSchema.getModelInjectName(),
    );
  });
  afterEach(async () => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
    await Promise.all([
      announcementsModel.deleteMany({ _id: { $ne: null } }),
      announcementCommentModel.deleteMany({ _id: { $ne: null } }),
      announcementRootCommentsModel.deleteMany({ _id: { $ne: null } }),
      announcementReplyCommentsModel.deleteMany({ _id: { $ne: null } }),
      announcementMyListDocumentModel.deleteMany({ _id: { $ne: null } }),
      defaultFileModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    // attendance, attendance info
    await contractorAttendanceInfoRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permission profile
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });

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
      announcementsModel.deleteMany({ _id: { $ne: null } }),
      announcementCommentModel.deleteMany({ _id: { $ne: null } }),
      announcementRootCommentsModel.deleteMany({ _id: { $ne: null } }),
      announcementReplyCommentsModel.deleteMany({ _id: { $ne: null } }),
      announcementMyListDocumentModel.deleteMany({ _id: { $ne: null } }),
      defaultFileModel.deleteMany({ _id: { $ne: null } }),
      contractorModel.deleteMany({ _id: { $ne: null } }),
      partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
      tongPlaceModel.deleteMany({ _id: { $ne: null } }),
    ]);
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });

    // attendance, attendance info
    await contractorAttendanceInfoRepository.delete({ uuid: Not(IsNull()) });
    await contractorAttendancesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    // permission, permission profile
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });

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
  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  describe(`${AnnouncementsService.name} createAnnouncement spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let tongPlaceDocument;
    let contractorDocument;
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
    it('should return created announcement document', async () => {
      const createAnnouncementDto = new CreateAnnouncementDto();
      createAnnouncementDto.title = 'test 전달사항 제목';
      createAnnouncementDto.description = 'test 전달사항 내용';
      createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
      createAnnouncementDto.authorUUID = decoded2.user.uuid;
      createAnnouncementDto.isPublic = true;
      createAnnouncementDto.announcementType =
        AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
      createAnnouncementDto.targetPermissions =
        AnnouncementTargetPermission.allMember;
      createAnnouncementDto.contractor = contractorDocument;
      createAnnouncementDto.tongPlace = tongPlaceDocument;
      createAnnouncementDto.images = [
        service.createDefaultFileDocument(
          { originalname: '1.jpg' } as any,
          'https://example.com/images/1.jpg',
        ),
        service.createDefaultFileDocument(
          { originalname: '2.jpg' } as any,
          'https://example.com/images/2.jpg',
        ),
      ];
      createAnnouncementDto.files = [
        service.createDefaultFileDocument(
          { originalname: '1.jpg' } as any,
          'https://example.com/images/1.jpg',
        ),
        service.createDefaultFileDocument(
          { originalname: '2.jpg' } as any,
          'https://example.com/images/2.jpg',
        ),
      ];
      let result = await service.createAnnouncement(createAnnouncementDto);
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.title).toEqual(createAnnouncementDto.title);
      expect(result.description).toEqual(createAnnouncementDto.description);
      expect(result.authorName).toEqual(createAnnouncementDto.authorName);
      expect(result.isPublic).toEqual(createAnnouncementDto.isPublic);
      expect(result.targetPermissions).toEqual(
        createAnnouncementDto.targetPermissions,
      );
      result.images.forEach((file, index) => {
        expect(file.name).toEqual(createAnnouncementDto.images[index].name);
      });
      result.files.forEach((file, index) => {
        expect(file.name).toEqual(createAnnouncementDto.files[index].name);
      });
      expect(result.tongPlace.uuid).toEqual(
        createAnnouncementDto.tongPlace.uuid,
      );
      expect(result.contractor.uuid).toEqual(
        createAnnouncementDto.contractor.uuid,
      );
      const createAnnouncementWithOutContractorDto =
        new CreateAnnouncementDto();
      createAnnouncementWithOutContractorDto.title = 'test 전달사항 제목';
      createAnnouncementWithOutContractorDto.description = 'test 전달사항 내용';
      createAnnouncementWithOutContractorDto.authorName =
        'test 전달사항 작성자이름';
      createAnnouncementWithOutContractorDto.authorUUID = decoded2.user.uuid;
      createAnnouncementWithOutContractorDto.isPublic = true;
      createAnnouncementWithOutContractorDto.targetPermissions =
        AnnouncementTargetPermission.allManager;
      createAnnouncementWithOutContractorDto.tongPlace = tongPlaceDocument;
      result = await service.createAnnouncement(
        createAnnouncementWithOutContractorDto,
      );
      expect(result).toBeDefined();
      expect(result._id).toBeDefined();
      expect(result.title).toEqual(
        createAnnouncementWithOutContractorDto.title,
      );
      expect(result.description).toEqual(
        createAnnouncementWithOutContractorDto.description,
      );
      expect(result.authorName).toEqual(
        createAnnouncementWithOutContractorDto.authorName,
      );
      expect(result.isPublic).toEqual(
        createAnnouncementWithOutContractorDto.isPublic,
      );
      expect(result.targetPermissions).toEqual(
        createAnnouncementWithOutContractorDto.targetPermissions,
      );
      expect(result.images).toBeInstanceOf(Array);
      expect(result.files).toBeInstanceOf(Array);
      expect(result.tongPlace.uuid).toEqual(
        createAnnouncementWithOutContractorDto.tongPlace.uuid,
      );
      expect(result.contractor).toBeUndefined();
    });
  });
  describe(`${AnnouncementsService.name} addCommentToAnnouncement spec`, () => {
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let tongPlaceDocument;
    let contractorDocument;
    let tongPlacePermissionProfile;
    let testAnnouncement;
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
      const createAnnouncementDto = new CreateAnnouncementDto();
      createAnnouncementDto.title = 'test 전달사항 제목';
      createAnnouncementDto.description = 'test 전달사항 내용';
      createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
      createAnnouncementDto.authorUUID = decoded2.user.uuid;
      createAnnouncementDto.isPublic = true;
      createAnnouncementDto.announcementType =
        AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
      createAnnouncementDto.targetPermissions =
        AnnouncementTargetPermission.allManager;
      createAnnouncementDto.contractor = contractorDocument;
      createAnnouncementDto.tongPlace = tongPlaceDocument;
      createAnnouncementDto.images = [
        service.createDefaultFileDocument(
          { originalname: '1.jpg' } as any,
          'https://example.com/images/1.jpg',
        ),
        service.createDefaultFileDocument(
          { originalname: '2.jpg' } as any,
          'https://example.com/images/2.jpg',
        ),
      ];
      createAnnouncementDto.files = [
        service.createDefaultFileDocument(
          { originalname: '1.jpg' } as any,
          'https://example.com/images/1.jpg',
        ),
        service.createDefaultFileDocument(
          { originalname: '2.jpg' } as any,
          'https://example.com/images/2.jpg',
        ),
      ];
      testAnnouncement = await service.createAnnouncement(
        createAnnouncementDto,
      );
    });
    it('should return inserted comment', async () => {
      const createAnnouncementCommentDto =
        new CreateAnnouncementRootCommentDto();
      createAnnouncementCommentDto.authorName = '테스트 댓글 작성자이름';
      createAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
      createAnnouncementCommentDto.text = '테스트 댓글 내용';
      createAnnouncementCommentDto.jobTitle = '테스트 댓글 작성자 직책직종';
      createAnnouncementCommentDto.announcement = testAnnouncement._id;
      createAnnouncementCommentDto.tongPlace = tongPlaceDocument;
      createAnnouncementCommentDto.contractor = contractorDocument;
      const comment = await service.addCommentToAnnouncement(
        createAnnouncementCommentDto,
      );
      expect(comment).toBeDefined();
      expect(comment._id).toBeDefined();
      expect(comment.contractor).toBeDefined();
      expect(comment.tongPlace).toBeDefined();
      expect(comment.authorName).toEqual(
        createAnnouncementCommentDto.authorName,
      );
      expect(comment.text).toEqual(createAnnouncementCommentDto.text);
      expect(comment.jobTitle).toEqual(createAnnouncementCommentDto.jobTitle);
      expect(comment.kind).toEqual(
        AnnouncementRootCommentSchema.getCollectionName(),
      );
      expect(comment.tongPlace.uuid).toEqual(
        createAnnouncementCommentDto.tongPlace.uuid,
      );
      expect(comment.contractor.uuid).toEqual(
        createAnnouncementCommentDto.contractor.uuid,
      );
      const insertedAnnouncement = await announcementsModel
        .findOne({ _id: comment.announcement })
        .exec();
      expect(
        insertedAnnouncement.comments.find(
          (item) => item.toString() === comment._id.toString(),
        ),
      ).toBeDefined();
    });
    it('should return inserted reply comment', async () => {
      const createAnnouncementCommentDto =
        new CreateAnnouncementRootCommentDto();
      createAnnouncementCommentDto.authorName = '테스트 댓글 작성자이름';
      createAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
      createAnnouncementCommentDto.text = '테스트 댓글 내용';
      createAnnouncementCommentDto.jobTitle = '테스트 댓글 작성자 직책직종';
      createAnnouncementCommentDto.announcement = testAnnouncement._id;
      createAnnouncementCommentDto.tongPlace = tongPlaceDocument;
      createAnnouncementCommentDto.contractor = contractorDocument;
      const comment = await service.addCommentToAnnouncement(
        createAnnouncementCommentDto,
      );
      const createAnnouncementReplyCommentDto =
        new CreateAnnouncementReplyCommentDto();
      createAnnouncementReplyCommentDto.authorName = '테스트 댓글 작성자이름';
      createAnnouncementReplyCommentDto.authorUUID = decoded2.user.uuid;
      createAnnouncementReplyCommentDto.text = '테스트 댓글 내용';
      createAnnouncementReplyCommentDto.jobTitle =
        '테스트 댓글 작성자 직책직종';
      createAnnouncementReplyCommentDto.announcement = testAnnouncement._id;
      createAnnouncementReplyCommentDto.tongPlace = tongPlaceDocument;
      createAnnouncementReplyCommentDto.contractor = contractorDocument;
      createAnnouncementReplyCommentDto.rootComment = comment._id;
      const replyComment = await service.addCommentToAnnouncement(
        createAnnouncementReplyCommentDto,
      );
      expect(replyComment).toBeDefined();
      expect(replyComment._id).toBeDefined();
      expect(replyComment.contractor).toBeDefined();
      expect(replyComment.tongPlace).toBeDefined();
      expect(replyComment.authorName).toEqual(
        createAnnouncementReplyCommentDto.authorName,
      );
      expect(replyComment.text).toEqual(createAnnouncementReplyCommentDto.text);
      expect(replyComment.jobTitle).toEqual(
        createAnnouncementReplyCommentDto.jobTitle,
      );
      expect(replyComment.kind).toEqual(
        AnnouncementReplyCommentSchema.getCollectionName(),
      );
      expect(replyComment.tongPlace.uuid).toEqual(
        createAnnouncementReplyCommentDto.tongPlace.uuid,
      );
      expect(replyComment.contractor.uuid).toEqual(
        createAnnouncementReplyCommentDto.contractor.uuid,
      );
      const [foundReplyComment, allComment, announcement, count] =
        await Promise.all([
          announcementCommentModel.findOne({ _id: replyComment._id }).exec(),
          announcementCommentModel.find({}).exec(),
          announcementsModel
            .findOne({ _id: createAnnouncementReplyCommentDto.announcement })
            .populate({
              path: 'comments',
              model: announcementCommentModel,
              populate: { path: 'replies' },
            })
            .exec(),
          announcementCommentModel.countDocuments({}).exec(),
        ]);
      expect(foundReplyComment).toBeDefined();
      expect(foundReplyComment._id).toEqual(replyComment._id);
      expect(allComment.length).toEqual(count);
      expect(count).toEqual(2);
      const existComment = announcement.comments.find(
        (item: AnnouncementCommentDocument) =>
          item._id.toString() === comment._id.toString(),
      );
      expect(existComment).toBeDefined();
      const existReplyComment = existComment.replies.find(
        (item: AnnouncementReplyCommentDocument) =>
          item._id.toString() === replyComment._id.toString(),
      );
      expect(existReplyComment).toBeDefined();
    });
    it('should throw BadRequestException(when create comment)', async () => {
      const createAnnouncementCommentDto =
        new CreateAnnouncementRootCommentDto();
      createAnnouncementCommentDto.authorName = '테스트 대댓글 작성자이름';
      createAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
      createAnnouncementCommentDto.text = '테스트 대댓글 내용';
      createAnnouncementCommentDto.jobTitle = '테스트 대댓글 작성자 직책직종';
      createAnnouncementCommentDto.announcement = tongPlaceDocument._id;
      createAnnouncementCommentDto.tongPlace = tongPlaceDocument;
      createAnnouncementCommentDto.contractor = contractorDocument;
      let isError = null;
      try {
        await service.addCommentToAnnouncement(createAnnouncementCommentDto);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} not exist announcement`,
      );
    });
    it('should throw BadRequestException(when create reply comment)', async () => {
      const createAnnouncementCommentDto =
        new CreateAnnouncementRootCommentDto();
      createAnnouncementCommentDto.authorName = '테스트 댓글 작성자이름';
      createAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
      createAnnouncementCommentDto.text = '테스트 댓글 내용';
      createAnnouncementCommentDto.jobTitle = '테스트 댓글 작성자 직책직종';
      createAnnouncementCommentDto.announcement = testAnnouncement._id;
      createAnnouncementCommentDto.tongPlace = tongPlaceDocument;
      createAnnouncementCommentDto.contractor = contractorDocument;
      const comment = await service.addCommentToAnnouncement(
        createAnnouncementCommentDto,
      );
      const createAnnouncementReplyCommentDto =
        new CreateAnnouncementReplyCommentDto();
      createAnnouncementReplyCommentDto.authorName = '테스트 댓글 작성자이름';
      createAnnouncementReplyCommentDto.authorUUID = decoded2.user.uuid;
      createAnnouncementReplyCommentDto.text = '테스트 댓글 내용';
      createAnnouncementReplyCommentDto.jobTitle =
        '테스트 댓글 작성자 직책직종';
      createAnnouncementReplyCommentDto.announcement = testAnnouncement._id;
      createAnnouncementReplyCommentDto.tongPlace = tongPlaceDocument;
      createAnnouncementReplyCommentDto.contractor = contractorDocument;
      createAnnouncementReplyCommentDto.rootComment = tongPlaceDocument._id;
      let isError = null;
      try {
        await service.addCommentToAnnouncement(
          createAnnouncementReplyCommentDto,
        );
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} not exist rootComment`,
      );
    });
  });
  describe(`${AnnouncementsService.name} searchAnnouncementsByPageNation and searchAnnouncementsByCursor spec`, () => {
    const dataSize = 60;
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let tongPlaceDocument;
    let contractorDocument;
    let tongPlacePermissionProfile;
    let testAnnouncements;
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
      testAnnouncements = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const createAnnouncementDto = new CreateAnnouncementDto();
          createAnnouncementDto.title = `test 전달사항 ${v}제목`;
          createAnnouncementDto.description = `test 전달사항 ${v}내용`;
          createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
          createAnnouncementDto.authorUUID = decoded2.user.uuid;
          createAnnouncementDto.isPublic = true;
          createAnnouncementDto.announcementType =
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
          createAnnouncementDto.targetPermissions =
            AnnouncementTargetPermission.allManager;
          createAnnouncementDto.contractor = contractorDocument;
          createAnnouncementDto.tongPlace = tongPlaceDocument;
          createAnnouncementDto.images = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          createAnnouncementDto.files = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          return service.createAnnouncement(createAnnouncementDto);
        }),
      );
    });
    it('should return successfully found announcements by page nation (when keyword empty)', async () => {
      const searchAnnouncementsByPageNationDto =
        new SearchAnnouncementsByPageNationDto();
      searchAnnouncementsByPageNationDto.tongPlaceUUID = tongPlaceDocument.uuid;
      searchAnnouncementsByPageNationDto.contractorUUID =
        contractorDocument.uuid;
      searchAnnouncementsByPageNationDto.keyword = '';
      for (let callCount = 1; callCount < 4; callCount++) {
        searchAnnouncementsByPageNationDto.page = callCount;
        searchAnnouncementsByPageNationDto.count = 20;
        const { announcements, totalCount } =
          await service.searchAnnouncementsByPageNation(
            searchAnnouncementsByPageNationDto,
          );
        expect(announcements).toBeDefined();
        expect(announcements.length).toEqual(
          searchAnnouncementsByPageNationDto.count,
        );
        expect(totalCount).toEqual(dataSize);
      }
      searchAnnouncementsByPageNationDto.page = 1;
      searchAnnouncementsByPageNationDto.count = dataSize;
      const { announcements, totalCount } =
        await service.searchAnnouncementsByPageNation(
          searchAnnouncementsByPageNationDto,
        );
      expect(announcements).toBeDefined();
      expect(announcements.length).toEqual(
        searchAnnouncementsByPageNationDto.count,
      );
      expect(totalCount).toEqual(dataSize);
      searchAnnouncementsByPageNationDto.page = 2;
      searchAnnouncementsByPageNationDto.count = dataSize;
      const emptyResult = await service.searchAnnouncementsByPageNation(
        searchAnnouncementsByPageNationDto,
      );
      expect(emptyResult.announcements).toBeDefined();
      expect(emptyResult.announcements.length).toEqual(0);
      expect(emptyResult.totalCount).toEqual(dataSize);
    });
    it('should return successfully found announcements by page nation (when keyword exist)', async () => {
      const searchAnnouncementsByPageNationDto =
        new SearchAnnouncementsByPageNationDto();
      searchAnnouncementsByPageNationDto.tongPlaceUUID = tongPlaceDocument.uuid;
      searchAnnouncementsByPageNationDto.contractorUUID =
        contractorDocument.uuid;
      searchAnnouncementsByPageNationDto.keyword = '11';
      searchAnnouncementsByPageNationDto.page = 1;
      searchAnnouncementsByPageNationDto.count = dataSize;
      const { announcements, totalCount } =
        await service.searchAnnouncementsByPageNation(
          searchAnnouncementsByPageNationDto,
        );
      expect(announcements).toBeDefined();
      expect(announcements.length).toEqual(1);
      expect(totalCount).toEqual(1);
    });
    it('should return successfully found announcements by cursor (when keyword empty)', async () => {
      const searchAnnouncementsByCursorDto =
        new SearchAnnouncementsByCursorDto();
      searchAnnouncementsByCursorDto.tongPlaceUUID = tongPlaceDocument.uuid;
      searchAnnouncementsByCursorDto.contractorUUID = contractorDocument.uuid;
      searchAnnouncementsByCursorDto.keyword = '';
      searchAnnouncementsByCursorDto.count = dataSize;
      const { announcements, totalCount } =
        await service.searchAnnouncementsByCursor(
          searchAnnouncementsByCursorDto,
        );
      expect(announcements).toBeDefined();
      expect(announcements.length).toEqual(
        searchAnnouncementsByCursorDto.count,
      );
      expect(totalCount).toEqual(dataSize);
      for (let callCount = 1; callCount < 4; callCount++) {
        searchAnnouncementsByCursorDto.count = 20;
        const { announcements, totalCount } =
          await service.searchAnnouncementsByCursor(
            searchAnnouncementsByCursorDto,
          );
        expect(announcements).toBeDefined();
        expect(announcements.length).toEqual(
          searchAnnouncementsByCursorDto.count,
        );
        if (callCount >= 1) {
          searchAnnouncementsByCursorDto.cursor =
            announcements[announcements.length - 1]._id.toString();
          expect(totalCount).toEqual(
            dataSize - searchAnnouncementsByCursorDto.count * (callCount - 1),
          );
        } else {
          expect(totalCount).toEqual(dataSize);
        }
      }
    });
    it('should return successfully found announcements by cursor (when keyword exist)', async () => {
      const searchAnnouncementsByCursorDto =
        new SearchAnnouncementsByCursorDto();
      searchAnnouncementsByCursorDto.tongPlaceUUID = tongPlaceDocument.uuid;
      searchAnnouncementsByCursorDto.contractorUUID = contractorDocument.uuid;
      searchAnnouncementsByCursorDto.keyword = '11';
      searchAnnouncementsByCursorDto.count = dataSize;
      const { announcements, totalCount } =
        await service.searchAnnouncementsByCursor(
          searchAnnouncementsByCursorDto,
        );
      expect(announcements).toBeDefined();
      expect(announcements.length).toEqual(1);
      expect(totalCount).toEqual(1);
      searchAnnouncementsByCursorDto.keyword = '1';
      for (let callCount = 1; callCount < 4; callCount++) {
        searchAnnouncementsByCursorDto.count = 20;
        const { announcements, totalCount } =
          await service.searchAnnouncementsByCursor(
            searchAnnouncementsByCursorDto,
          );
        expect(announcements).toBeDefined();
        if (callCount === 1) expect(announcements.length).toEqual(15);
        else expect(announcements.length).toEqual(0);
        if (callCount >= 1) {
          if (announcements.length)
            searchAnnouncementsByCursorDto.cursor =
              announcements[announcements.length - 1]._id.toString();
          if (callCount === 1) expect(totalCount).toEqual(15);
          else expect(totalCount).toEqual(0);
        } else {
          expect(totalCount).toEqual(0);
        }
      }
    });
  });
  describe(`${AnnouncementsService.name} isTargetAudienceEachAgency & isValidEachAgencyParams & getTargetPermissions spec`, () => {
    describe('isValidEachAgencyParams spec', () => {
      it('should return true', () => {
        const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
        const eachAgencyParam = new CreateAnnouncementForEachAgencyDto();
        eachAgencyParam.uuid = generateUUID();
        eachAgencyParam.organizationResourceType = 'PartnerCompany';
        createAnnouncementBodyDto.eachAgencyParam = eachAgencyParam;
        eachAgencyParam.name = '몰라';
        const isValid = service.isValidEachAgencyParams(
          createAnnouncementBodyDto,
        );
        expect(isValid).toEqual(true);
      });
      it('should throw BadRequestException', () => {
        const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
        let isError = null;
        try {
          service.isValidEachAgencyParams(createAnnouncementBodyDto);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} eachAgencyParam must be provided when target audience is Each Agency`,
        );
      });
    });
    describe('isTargetAudienceEachAgency spec', () => {
      it('should return true', () => {
        const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
        const eachAgencyParam = new CreateAnnouncementForEachAgencyDto();
        eachAgencyParam.uuid = generateUUID();
        eachAgencyParam.organizationResourceType = 'PartnerCompany';
        eachAgencyParam.name = '몰라';
        createAnnouncementBodyDto.eachAgencyParam = eachAgencyParam;
        createAnnouncementBodyDto.targetAudienceType =
          AnnouncementTargetAudienceEnum.EACH_AGENCY;
        const isValid = service.isTargetAudienceEachAgency(
          createAnnouncementBodyDto,
        );
        expect(isValid).toEqual(true);
      });
      it('should return false when targetAudienceType not provide or not EACH_AGENCY', () => {
        const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
        const eachAgencyParam = new CreateAnnouncementForEachAgencyDto();
        eachAgencyParam.uuid = generateUUID();
        eachAgencyParam.organizationResourceType = 'PartnerCompany';
        eachAgencyParam.name = '몰라';
        createAnnouncementBodyDto.eachAgencyParam = eachAgencyParam;
        let isValid = service.isTargetAudienceEachAgency(
          createAnnouncementBodyDto,
        );
        expect(isValid).toEqual(false);
        createAnnouncementBodyDto.targetAudienceType =
          AnnouncementTargetAudienceEnum.ALL_TONG_PLACE;
        isValid = service.isTargetAudienceEachAgency(createAnnouncementBodyDto);
        expect(isValid).toEqual(false);
      });
      it('should throw BadRequestException when not provide each agency param', () => {
        const createAnnouncementBodyDto = new CreateAnnouncementBodyDto();
        createAnnouncementBodyDto.targetAudienceType =
          AnnouncementTargetAudienceEnum.EACH_AGENCY;
        let isError = null;
        try {
          service.isTargetAudienceEachAgency(createAnnouncementBodyDto);
        } catch (e) {
          isError = e;
        }
        isError = isErrorNull(isError);
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} eachAgencyParam must be provided when target audience is Each Agency`,
        );
      });
    });
    describe('getTargetPermissions spec', () => {
      it(`should return targetPermissions[${AnnouncementTargetPermission.allMember}]`, () => {
        const params = [
          AnnouncementTargetAudienceEnum.ALL_TONG_PLACE,
          AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MEMBER,
          undefined,
        ];
        params.forEach((targetAudienceType) => {
          const targetPermissions =
            service.getTargetPermissions(targetAudienceType);
          expect(targetPermissions).toBeInstanceOf(Array);
          expect(targetPermissions).toEqual(
            AnnouncementTargetPermission.allMember,
          );
        });
      });
      it(`should return targetPermissions[${AnnouncementTargetPermission.allManager}]`, () => {
        const params = [AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MANAGER];
        params.forEach((targetAudienceType) => {
          const targetPermissions =
            service.getTargetPermissions(targetAudienceType);
          expect(targetPermissions).toBeInstanceOf(Array);
          expect(targetPermissions).toEqual(
            AnnouncementTargetPermission.allManager,
          );
        });
      });
    });
  });
  describe(`${AnnouncementsService.name} findOneForDetailWithCommentsByPageNation and findOneForDetailWithCommentsByCursor spec`, () => {
    const dataSize = 60;
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let tongPlaceDocument;
    let contractorDocument;
    let tongPlacePermissionProfile;
    let testAnnouncements;
    let testRootComments;
    let testReplyComments;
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
      testAnnouncements = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const createAnnouncementDto = new CreateAnnouncementDto();
          createAnnouncementDto.title = `test 전달사항 ${v}제목`;
          createAnnouncementDto.description = `test 전달사항 ${v}내용`;
          createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
          createAnnouncementDto.authorUUID = decoded2.user.uuid;
          createAnnouncementDto.isPublic = true;
          createAnnouncementDto.announcementType =
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
          createAnnouncementDto.targetPermissions =
            AnnouncementTargetPermission.allManager;
          createAnnouncementDto.contractor = contractorDocument;
          createAnnouncementDto.tongPlace = tongPlaceDocument;
          createAnnouncementDto.images = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          createAnnouncementDto.files = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          return service.createAnnouncement(createAnnouncementDto);
        }),
      );
      testRootComments = await Promise.all(
        testAnnouncements
          .map((announcement, index) => {
            return Array.from({ length: dataSize }, (k, v) => {
              const createAnnouncementCommentDto =
                new CreateAnnouncementRootCommentDto();
              createAnnouncementCommentDto.authorName = `${index}테스트 댓글 작성자이름${v}`;
              createAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
              createAnnouncementCommentDto.text = `${index}테스트 댓글 내용${v}`;
              createAnnouncementCommentDto.jobTitle = `${index}테스트 댓글 작성자 직책직종${v}`;
              createAnnouncementCommentDto.announcement = announcement._id;
              createAnnouncementCommentDto.tongPlace = tongPlaceDocument;
              createAnnouncementCommentDto.contractor = contractorDocument;
              return service.addCommentToAnnouncement(
                createAnnouncementCommentDto,
              );
            });
          })
          .flat(),
      );
      testReplyComments = [];
      const tasks = testRootComments
        .map((rootComment, index) => {
          return Array.from(
            { length: ANNOUNCEMENT_REPLIES_MAX_LENGTH },
            (k, v) => {
              const createAnnouncementReplyCommentDto =
                new CreateAnnouncementReplyCommentDto();
              createAnnouncementReplyCommentDto.authorName = `테스트 댓글${index} 대댓글 작성자이름${v}`;
              createAnnouncementReplyCommentDto.authorUUID = decoded2.user.uuid;
              createAnnouncementReplyCommentDto.text = `테스트 댓글${index} 대댓글 내용${v}`;
              createAnnouncementReplyCommentDto.jobTitle = `테스트 댓글${index} 대댓글 작성자 직책직종${v}`;
              createAnnouncementReplyCommentDto.announcement =
                rootComment.announcement;
              createAnnouncementReplyCommentDto.tongPlace = tongPlaceDocument;
              createAnnouncementReplyCommentDto.contractor = contractorDocument;
              createAnnouncementReplyCommentDto.rootComment = rootComment._id;
              return createAnnouncementReplyCommentDto;
            },
          );
        })
        .flat();
      testReplyComments = await Promise.all(
        tasks.map((param) => service.addCommentToAnnouncement(param)),
      );
      // for (const param of tasks) {
      //   const addReply = await service.addCommentToAnnouncement(param);
      //   testReplyComments.push(addReply);
      // }
    });
    it('should return successfully found announcement by page nation (with comment list)', async () => {
      const findOneAnnouncementWithCommentsByPageNationDto =
        new FindOneAnnouncementWithCommentsByPageNationDto();
      findOneAnnouncementWithCommentsByPageNationDto.announcementId =
        testAnnouncements[0]._id;
      findOneAnnouncementWithCommentsByPageNationDto.contractorUUID =
        contractorDocument.uuid;
      for (let callCount = 1; callCount < 4; callCount++) {
        findOneAnnouncementWithCommentsByPageNationDto.page = callCount;
        findOneAnnouncementWithCommentsByPageNationDto.count = 20;
        const { announcement, totalCount } =
          await service.findOneForDetailWithCommentsByPageNation(
            findOneAnnouncementWithCommentsByPageNationDto,
          );

        expect(announcement).toBeDefined();
        expect(announcement.comments.length).toEqual(
          findOneAnnouncementWithCommentsByPageNationDto.count,
        );
        expect(totalCount).toEqual(dataSize);
        let isGreatest = announcement.comments[0].replies[0]._id;
        announcement.comments[0].replies.forEach((item) => {
          if (item._id > isGreatest) isGreatest = item._id;
        });
        expect(isGreatest).toEqual(announcement.comments[0].replies[0]._id);
      }
    });
    it('should return successfully found announcements by cursor (with comment list)', async () => {
      const findOneAnnouncementWithCommentsByCursorDto =
        new FindOneAnnouncementWithCommentsByCursorDto();
      findOneAnnouncementWithCommentsByCursorDto.announcementId =
        testAnnouncements[0]._id;
      findOneAnnouncementWithCommentsByCursorDto.contractorUUID =
        contractorDocument.uuid;
      findOneAnnouncementWithCommentsByCursorDto.count = dataSize;
      const { announcement, totalCount } =
        await service.findOneForDetailWithCommentsByCursor(
          findOneAnnouncementWithCommentsByCursorDto,
        );
      expect(announcement).toBeDefined();
      expect(announcement.comments.length).toEqual(
        findOneAnnouncementWithCommentsByCursorDto.count,
      );
      expect(totalCount).toEqual(dataSize);
      for (let callCount = 1; callCount < 4; callCount++) {
        findOneAnnouncementWithCommentsByCursorDto.count = 20;
        const { announcement, totalCount } =
          await service.findOneForDetailWithCommentsByCursor(
            findOneAnnouncementWithCommentsByCursorDto,
          );
        expect(announcement).toBeDefined();
        expect(announcement.comments.length).toEqual(
          findOneAnnouncementWithCommentsByCursorDto.count,
        );
        let isGreatest = announcement.comments[0].replies[0]._id;
        announcement.comments[0].replies.forEach((item) => {
          if (item._id > isGreatest) isGreatest = item._id;
        });
        expect(isGreatest).toEqual(announcement.comments[0].replies[0]._id);
        if (callCount >= 1) {
          findOneAnnouncementWithCommentsByCursorDto.commentId =
            announcement.comments[
              announcement.comments.length - 1
            ]._id.toString();
          expect(totalCount).toEqual(
            dataSize -
              findOneAnnouncementWithCommentsByCursorDto.count *
                (callCount - 1),
          );
        } else {
          expect(totalCount).toEqual(dataSize);
        }
      }
    });
  });
  describe(`${AnnouncementsService.name} softDeleteById, softDeleteRootComment, softDeleteReplyComment, updateComment spec`, () => {
    const dataSize = 60;
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let tongPlaceDocument;
    let contractorDocument;
    let tongPlacePermissionProfile;
    let testAnnouncements;
    let testRootComments;
    let testReplyComment;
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
      testAnnouncements = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const createAnnouncementDto = new CreateAnnouncementDto();
          createAnnouncementDto.title = `test 전달사항 ${v}제목`;
          createAnnouncementDto.description = `test 전달사항 ${v}내용`;
          createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
          createAnnouncementDto.authorUUID = decoded2.user.uuid;
          createAnnouncementDto.isPublic = true;
          createAnnouncementDto.announcementType =
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
          createAnnouncementDto.targetPermissions =
            AnnouncementTargetPermission.allManager;
          createAnnouncementDto.contractor = contractorDocument;
          createAnnouncementDto.tongPlace = tongPlaceDocument;
          createAnnouncementDto.images = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          createAnnouncementDto.files = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          return service.createAnnouncement(createAnnouncementDto);
        }),
      );
      testRootComments = await Promise.all(
        testAnnouncements
          .map((announcement, index) => {
            return Array.from({ length: dataSize }, (k, v) => {
              const createAnnouncementCommentDto =
                new CreateAnnouncementRootCommentDto();
              createAnnouncementCommentDto.authorName = `${index}테스트 댓글 작성자이름${v}`;
              createAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
              createAnnouncementCommentDto.text = `${index}테스트 댓글 내용${v}`;
              createAnnouncementCommentDto.jobTitle = `${index}테스트 댓글 작성자 직책직종${v}`;
              createAnnouncementCommentDto.announcement = announcement._id;
              createAnnouncementCommentDto.tongPlace = tongPlaceDocument;
              createAnnouncementCommentDto.contractor = contractorDocument;
              return service.addCommentToAnnouncement(
                createAnnouncementCommentDto,
              );
            });
          })
          .flat(),
      );
      const createAnnouncementReplyCommentDto =
        new CreateAnnouncementReplyCommentDto();
      createAnnouncementReplyCommentDto.authorName = '테스트 댓글 작성자이름';
      createAnnouncementReplyCommentDto.authorUUID = decoded2.user.uuid;
      createAnnouncementReplyCommentDto.text = '테스트 댓글 내용';
      createAnnouncementReplyCommentDto.jobTitle =
        '테스트 댓글 작성자 직책직종';
      createAnnouncementReplyCommentDto.announcement = testAnnouncements[0]._id;
      createAnnouncementReplyCommentDto.tongPlace = tongPlaceDocument;
      createAnnouncementReplyCommentDto.contractor = contractorDocument;
      createAnnouncementReplyCommentDto.rootComment = testRootComments[0]._id;
      testReplyComment = await service.addCommentToAnnouncement(
        createAnnouncementReplyCommentDto,
      );
    });
    it('should return soft deleted announcement', async () => {
      const deleteAnnouncementDto = new DeleteAnnouncementDto();
      deleteAnnouncementDto.announcementId = testAnnouncements[0]._id;
      deleteAnnouncementDto.contractorUUID = contractorDocument.uuid;
      deleteAnnouncementDto.authorUUID = decoded2.user.uuid;
      const findOneAnnouncementWithCommentsByPageNationDto =
        new FindOneAnnouncementWithCommentsByPageNationDto();
      findOneAnnouncementWithCommentsByPageNationDto.announcementId =
        testAnnouncements[0]._id;
      findOneAnnouncementWithCommentsByPageNationDto.contractorUUID =
        contractorDocument.uuid;
      const result = await service.softDeleteById(deleteAnnouncementDto);
      expect(result).toBeDefined();
      expect(result._id).toEqual(testAnnouncements[0]._id);
      expect(result.deletedAt).toBeDefined();
      expect(result.deletedAt).toBeInstanceOf(Date);
    });
    it('should return soft deleted root comment', async () => {
      const deleteAnnouncementCommentDto = new DeleteAnnouncementCommentDto();
      deleteAnnouncementCommentDto.announcementId = testAnnouncements[0]._id;
      deleteAnnouncementCommentDto.contractorUUID = contractorDocument.uuid;
      deleteAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
      deleteAnnouncementCommentDto.tongPlaceUUID = tongPlaceDocument.uuid;
      deleteAnnouncementCommentDto.commentId = testRootComments[0]._id;
      const result = await service.softDeleteRootComment(
        deleteAnnouncementCommentDto,
      );
      expect(result).toBeDefined();
      expect(result._id).toEqual(testRootComments[0]._id);
      expect(result.deletedAt).toBeDefined();
      expect(result.deletedAt).toBeInstanceOf(Date);
    });
    it('should return soft deleted reply comment', async () => {
      const deleteAnnouncementReplyCommentDto =
        new DeleteAnnouncementReplyCommentDto();
      deleteAnnouncementReplyCommentDto.announcementId =
        testAnnouncements[0]._id;
      deleteAnnouncementReplyCommentDto.contractorUUID =
        contractorDocument.uuid;
      deleteAnnouncementReplyCommentDto.authorUUID = decoded2.user.uuid;
      deleteAnnouncementReplyCommentDto.tongPlaceUUID = tongPlaceDocument.uuid;
      deleteAnnouncementReplyCommentDto.commentId = testRootComments[0]._id;
      deleteAnnouncementReplyCommentDto.replyCommentId = testReplyComment._id;
      const result = await service.softDeleteReplyComment(
        deleteAnnouncementReplyCommentDto,
      );
      expect(result).toBeDefined();
      expect(result._id).toEqual(
        deleteAnnouncementReplyCommentDto.replyCommentId,
      );
      expect(result.deletedAt).toBeDefined();
      expect(result.deletedAt).toBeInstanceOf(Date);
      expect(result.rootComment).toEqual(
        deleteAnnouncementReplyCommentDto.commentId,
      );
    });
    it('should return updated comment and reply comment', async () => {
      const updateAnnouncementCommentDto = new UpdateAnnouncementCommentDto();
      updateAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
      updateAnnouncementCommentDto.commentId = testRootComments[0]._id;
      updateAnnouncementCommentDto.text = '루트 댓글 수정 테스트';
      const rootComment = await service.updateComment(
        updateAnnouncementCommentDto,
      );
      expect(rootComment).toBeDefined();
      expect(rootComment._id).toEqual(updateAnnouncementCommentDto.commentId);
      expect(rootComment.text).toEqual(updateAnnouncementCommentDto.text);
      const updateAnnouncementReplyCommentDto =
        new UpdateAnnouncementReplyCommentDto();
      updateAnnouncementReplyCommentDto.authorUUID = decoded2.user.uuid;
      updateAnnouncementReplyCommentDto.commentId = testReplyComment._id;
      updateAnnouncementReplyCommentDto.text = '대댓글 수정 테스트';
      const replyComment = await service.updateComment(
        updateAnnouncementReplyCommentDto,
      );
      expect(replyComment).toBeDefined();
      expect(replyComment._id).toEqual(
        updateAnnouncementReplyCommentDto.commentId,
      );
      expect(replyComment.text).toEqual(updateAnnouncementReplyCommentDto.text);
    });
    it('should throw BadRequestException(invalid commentId, authorUUID) comment and reply comment', async () => {
      let isError = null;
      const expectedErrorMessage = `${BadRequestException} invalid commentId, authorUUID`;
      const updateAnnouncementCommentDto = new UpdateAnnouncementCommentDto();
      updateAnnouncementCommentDto.authorUUID = generateUUID();
      updateAnnouncementCommentDto.commentId = testRootComments[0]._id;
      updateAnnouncementCommentDto.text = '루트 댓글 수정 테스트';
      try {
        await service.updateComment(updateAnnouncementCommentDto);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(expectedErrorMessage);
      isError = null;
      const updateAnnouncementReplyCommentDto =
        new UpdateAnnouncementReplyCommentDto();
      updateAnnouncementReplyCommentDto.authorUUID = generateUUID();
      updateAnnouncementReplyCommentDto.commentId = testReplyComment._id;
      updateAnnouncementReplyCommentDto.text = '대댓글 수정 테스트';
      try {
        await service.updateComment(updateAnnouncementReplyCommentDto);
      } catch (e) {
        isError = e;
      }
      isError = isErrorNull(isError);
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(expectedErrorMessage);
    });
  });
  describe(`${AnnouncementsService.name} updateAnnouncement, addFilesToAnnouncement, removeFilesToAnnouncement spec`, () => {
    const dataSize = 60;
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let tongPlaceDocument;
    let contractorDocument;
    let tongPlacePermissionProfile;
    let testAnnouncements;
    let testRootComments;
    let testReplyComment;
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
      testAnnouncements = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const createAnnouncementDto = new CreateAnnouncementDto();
          createAnnouncementDto.title = `test 전달사항 ${v}제목`;
          createAnnouncementDto.description = `test 전달사항 ${v}내용`;
          createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
          createAnnouncementDto.authorUUID = decoded2.user.uuid;
          createAnnouncementDto.isPublic = true;
          createAnnouncementDto.announcementType =
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
          createAnnouncementDto.targetPermissions =
            AnnouncementTargetPermission.allManager;
          createAnnouncementDto.contractor = contractorDocument;
          createAnnouncementDto.tongPlace = tongPlaceDocument;
          createAnnouncementDto.images = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          createAnnouncementDto.files = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          return service.createAnnouncement(createAnnouncementDto);
        }),
      );
      testRootComments = await Promise.all(
        testAnnouncements
          .map((announcement, index) => {
            return Array.from({ length: dataSize }, (k, v) => {
              const createAnnouncementCommentDto =
                new CreateAnnouncementRootCommentDto();
              createAnnouncementCommentDto.authorName = `${index}테스트 댓글 작성자이름${v}`;
              createAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
              createAnnouncementCommentDto.text = `${index}테스트 댓글 내용${v}`;
              createAnnouncementCommentDto.jobTitle = `${index}테스트 댓글 작성자 직책직종${v}`;
              createAnnouncementCommentDto.announcement = announcement._id;
              createAnnouncementCommentDto.tongPlace = tongPlaceDocument;
              createAnnouncementCommentDto.contractor = contractorDocument;
              return service.addCommentToAnnouncement(
                createAnnouncementCommentDto,
              );
            });
          })
          .flat(),
      );
      const createAnnouncementReplyCommentDto =
        new CreateAnnouncementReplyCommentDto();
      createAnnouncementReplyCommentDto.authorName = '테스트 댓글 작성자이름';
      createAnnouncementReplyCommentDto.authorUUID = decoded2.user.uuid;
      createAnnouncementReplyCommentDto.text = '테스트 댓글 내용';
      createAnnouncementReplyCommentDto.jobTitle =
        '테스트 댓글 작성자 직책직종';
      createAnnouncementReplyCommentDto.announcement = testAnnouncements[0]._id;
      createAnnouncementReplyCommentDto.tongPlace = tongPlaceDocument;
      createAnnouncementReplyCommentDto.contractor = contractorDocument;
      createAnnouncementReplyCommentDto.rootComment = testRootComments[0]._id;
      testReplyComment = await service.addCommentToAnnouncement(
        createAnnouncementReplyCommentDto,
      );
    });
    it('should return modified announcement', async () => {
      const updateAnnouncementDto = new UpdateAnnouncementDto();
      updateAnnouncementDto.announcementId = testAnnouncements[0]._id;
      updateAnnouncementDto.title = '테스트 전달사항 제목 수정1';
      let result = await service.updateAnnouncement(updateAnnouncementDto);
      expect(result).toBeDefined();
      expect(result._id).toEqual(testAnnouncements[0]._id);
      expect(result.title).toEqual(updateAnnouncementDto.title);
      expect(result.title).not.toEqual(testAnnouncements[0].title);
      updateAnnouncementDto.isPublic = false;
      updateAnnouncementDto.description = '테스트 전달사항 내용 수정 1';
      result = await service.updateAnnouncement(updateAnnouncementDto);
      expect(result).toBeDefined();
      expect(result._id).toEqual(testAnnouncements[0]._id);
      expect(result.title).toEqual(updateAnnouncementDto.title);
      expect(result.title).not.toEqual(testAnnouncements[0].title);
      expect(result.description).toEqual(updateAnnouncementDto.description);
      expect(result.description).not.toEqual(testAnnouncements[0].description);
      expect(result.isPublic).toEqual(updateAnnouncementDto.isPublic);
      expect(result.isPublic).not.toEqual(testAnnouncements[0].isPublic);
      updateAnnouncementDto.targetAudienceType =
        AnnouncementTargetAudienceEnum.EACH_AGENCY;
      const createAnnouncementForEachAgencyDto =
        new CreateAnnouncementForEachAgencyDto();
      createAnnouncementForEachAgencyDto.targetAudienceType =
        AnnouncementEachAgencyTargetAudienceEnum.ALL;
      createAnnouncementForEachAgencyDto.uuid = contractorDocument.uuid;
      createAnnouncementForEachAgencyDto.organizationResourceType =
        'Contractor';
      createAnnouncementForEachAgencyDto.name = contractorDocument.name;
      updateAnnouncementDto.eachAgencyParam =
        createAnnouncementForEachAgencyDto;
      result = await service.updateAnnouncement(updateAnnouncementDto);
      expect(result).toBeDefined();
      expect(result._id).toEqual(testAnnouncements[0]._id);
      expect(result.title).toEqual(updateAnnouncementDto.title);
      expect(result.title).not.toEqual(testAnnouncements[0].title);
      expect(result.description).toEqual(updateAnnouncementDto.description);
      expect(result.description).not.toEqual(testAnnouncements[0].description);
      expect(result.isPublic).toEqual(updateAnnouncementDto.isPublic);
      expect(result.isPublic).not.toEqual(testAnnouncements[0].isPublic);
      expect(result.targetAudienceType).toEqual(
        updateAnnouncementDto.targetAudienceType,
      );
      expect(result.targetAudienceType).not.toEqual(
        testAnnouncements[0].targetAudienceType,
      );
      expect(result.eachAgency.uuid).toEqual(
        updateAnnouncementDto.eachAgencyParam.uuid,
      );
      expect(result.eachAgency.organizationResourceType).toEqual(
        updateAnnouncementDto.eachAgencyParam.organizationResourceType,
      );
      expect(result.eachAgency.targetAudienceType).toEqual(
        updateAnnouncementDto.eachAgencyParam.targetAudienceType,
      );
    });
    it('should return modified(files inserted) announcement', async () => {
      const addFileToAnnouncementDto = new AddFileToAnnouncementDto();
      addFileToAnnouncementDto.announcementId = testAnnouncements[0]._id;
      addFileToAnnouncementDto.files = [
        service.createDefaultFileDocument(
          { originalname: '1.jpg' } as any,
          'https://example.com/images/1.jpg',
        ),
        service.createDefaultFileDocument(
          { originalname: '2.jpg' } as any,
          'https://example.com/images/2.jpg',
        ),
      ];
      addFileToAnnouncementDto.images = [
        service.createDefaultFileDocument(
          { originalname: '1.jpg' } as any,
          'https://example.com/images/1.jpg',
        ),
        service.createDefaultFileDocument(
          { originalname: '2.jpg' } as any,
          'https://example.com/images/2.jpg',
        ),
      ];
      const result = await service.addFilesToAnnouncement(
        addFileToAnnouncementDto,
      );
      expect(result).toBeDefined();
      expect(result._id).toEqual(testAnnouncements[0]._id);
      expect(result.files.length).not.toEqual(
        testAnnouncements[0].files.length,
      );
      expect(result.images.length).not.toEqual(
        testAnnouncements[0].images.length,
      );
    });
    it('should return modified(files filtered) announcement', async () => {
      const removeFileFromAnnouncementDto = new RemoveFileFromAnnouncementDto();
      removeFileFromAnnouncementDto.announcementId = testAnnouncements[0]._id;
      removeFileFromAnnouncementDto.files = testAnnouncements[0].files.map(
        (file: DefaultFileDocument) => file._id,
      );
      removeFileFromAnnouncementDto.images = testAnnouncements[0].images.map(
        (file: DefaultFileDocument) => file._id,
      );
      const result = await service.removeFilesToAnnouncement(
        removeFileFromAnnouncementDto,
      );
      expect(result).toBeDefined();
      expect(result._id).toEqual(testAnnouncements[0]._id);
      expect(result.files.length).not.toEqual(
        testAnnouncements[0].files.length,
      );
      expect(result.images.length).not.toEqual(
        testAnnouncements[0].images.length,
      );
    });
  });
  describe(`${AnnouncementsService.name} findReplyCommentsWithRootCommentUUIDListByPageNation, findReplyCommentsWithRootCommentUUIDListByCursor spec`, () => {
    const dataSize = 60;
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let decoded2;
    let tongPlaceDocument;
    let contractorDocument;
    let tongPlacePermissionProfile;
    let testAnnouncements;
    let testRootComments;
    let testReplyComments;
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
      testAnnouncements = await Promise.all(
        Array.from({ length: 3 }, (k, v) => {
          const createAnnouncementDto = new CreateAnnouncementDto();
          createAnnouncementDto.title = `test 전달사항 ${v}제목`;
          createAnnouncementDto.description = `test 전달사항 ${v}내용`;
          createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
          createAnnouncementDto.authorUUID = decoded2.user.uuid;
          createAnnouncementDto.isPublic = true;
          createAnnouncementDto.announcementType =
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
          createAnnouncementDto.targetPermissions =
            AnnouncementTargetPermission.allManager;
          createAnnouncementDto.contractor = contractorDocument;
          createAnnouncementDto.tongPlace = tongPlaceDocument;
          createAnnouncementDto.images = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          createAnnouncementDto.files = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          return service.createAnnouncement(createAnnouncementDto);
        }),
      );
      testRootComments = await Promise.all(
        testAnnouncements
          .map((announcement, index) => {
            return Array.from({ length: dataSize }, (k, v) => {
              const createAnnouncementCommentDto =
                new CreateAnnouncementRootCommentDto();
              createAnnouncementCommentDto.authorName = `${index}테스트 댓글 작성자이름${v}`;
              createAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
              createAnnouncementCommentDto.text = `${index}테스트 댓글 내용${v}`;
              createAnnouncementCommentDto.jobTitle = `${index}테스트 댓글 작성자 직책직종${v}`;
              createAnnouncementCommentDto.announcement = announcement._id;
              createAnnouncementCommentDto.tongPlace = tongPlaceDocument;
              createAnnouncementCommentDto.contractor = contractorDocument;
              return service.addCommentToAnnouncement(
                createAnnouncementCommentDto,
              );
            });
          })
          .flat(),
      );
      testReplyComments = [];
      const tasks = testRootComments
        .map((rootComment, index) => {
          return Array.from(
            { length: ANNOUNCEMENT_REPLIES_MAX_LENGTH },
            (k, v) => {
              const createAnnouncementReplyCommentDto =
                new CreateAnnouncementReplyCommentDto();
              createAnnouncementReplyCommentDto.authorName = `테스트 댓글${index} 대댓글 작성자이름${v}`;
              createAnnouncementReplyCommentDto.authorUUID = decoded2.user.uuid;
              createAnnouncementReplyCommentDto.text = `테스트 댓글${index} 대댓글 내용${v}`;
              createAnnouncementReplyCommentDto.jobTitle = `테스트 댓글${index} 대댓글 작성자 직책직종${v}`;
              createAnnouncementReplyCommentDto.announcement =
                rootComment.announcement;
              createAnnouncementReplyCommentDto.tongPlace = tongPlaceDocument;
              createAnnouncementReplyCommentDto.contractor = contractorDocument;
              createAnnouncementReplyCommentDto.rootComment = rootComment._id;
              return createAnnouncementReplyCommentDto;
            },
          );
        })
        .flat();
      for (const param of tasks) {
        const addReply = await service.addCommentToAnnouncement(param);
        testReplyComments.push(addReply);
      }
    });
    it('should return replyComments(page nation)', async () => {
      const findAnnouncementReplyCommentsByPageNationDto =
        new FindAnnouncementReplyCommentsByPageNationDto();
      findAnnouncementReplyCommentsByPageNationDto.contractorUUID =
        contractorDocument.uuid;
      findAnnouncementReplyCommentsByPageNationDto.commentId =
        testRootComments[0]._id;
      findAnnouncementReplyCommentsByPageNationDto.page = 1;
      findAnnouncementReplyCommentsByPageNationDto.count = 5;
      const result =
        await service.findReplyCommentsWithRootCommentIdByPageNation(
          findAnnouncementReplyCommentsByPageNationDto,
        );
      expect(result).toBeDefined();
      expect(result.replies.length).toEqual(5);
      let isGreatest = result.replies[0]._id;
      result.replies.forEach((item) => {
        if (item._id > isGreatest) isGreatest = item._id;
      });
      expect(isGreatest).toEqual(result.replies[0]._id);

      findAnnouncementReplyCommentsByPageNationDto.page = 2;
      findAnnouncementReplyCommentsByPageNationDto.count = 5;
      const secondResult =
        await service.findReplyCommentsWithRootCommentIdByPageNation(
          findAnnouncementReplyCommentsByPageNationDto,
        );
      expect(secondResult).toBeDefined();
      expect(secondResult.replies.length).toEqual(5);
      secondResult.replies.forEach((item) => {
        if (item._id > isGreatest) isGreatest = item._id;
      });
      expect(isGreatest).toEqual(result.replies[0]._id);
    });
    it('should return replyComments(cursor)', async () => {
      const findAnnouncementReplyCommentByCursorDto =
        new FindAnnouncementReplyCommentByCursorDto();
      findAnnouncementReplyCommentByCursorDto.contractorUUID =
        contractorDocument.uuid;
      findAnnouncementReplyCommentByCursorDto.commentId =
        testRootComments[0]._id;
      findAnnouncementReplyCommentByCursorDto.count = 5;
      const result = await service.findReplyCommentsWithRootCommentIdByCursor(
        findAnnouncementReplyCommentByCursorDto,
      );
      expect(result).toBeDefined();
      expect(result.replies.length).toEqual(5);
      let isGreatest = result.replies[0]._id;
      result.replies.forEach((item) => {
        if (item._id > isGreatest) isGreatest = item._id;
      });
      expect(isGreatest).toEqual(result.replies[0]._id);

      findAnnouncementReplyCommentByCursorDto.replyCommentId =
        result.replies[4]._id;
      findAnnouncementReplyCommentByCursorDto.count = 5;
      const secondResult =
        await service.findReplyCommentsWithRootCommentIdByCursor(
          findAnnouncementReplyCommentByCursorDto,
        );
      expect(secondResult).toBeDefined();
      expect(secondResult.replies.length).toEqual(5);
      secondResult.replies.forEach((item) => {
        if (item._id > isGreatest) isGreatest = item._id;
      });
      expect(isGreatest).toEqual(result.replies[0]._id);
    });
  });

  describe(`${AnnouncementsService.name} addAnnouncementToTargetUserAnnouncementList,
   addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement,
   addAnnouncementToTargetUsersAnnouncementList,
   getMyAnnouncementsByPageNation and getMyAnnouncementsByCursor spec`, () => {
    const dataSize = 60;
    let provider;
    let user;
    let tongPlace;
    let tongPlace2;
    let contractor;
    let teamList;
    let decoded2;
    let tongPlaceDocument;
    let tongPlace2Document;
    let contractorDocument;
    let tongPlacePermissionProfile;
    let testAnnouncements;
    let testEachAgencyAnnouncements;
    let testRootComments;
    let testReplyComments;
    // const bigDummyUserDataSize = 10000;
    // const bigDummyUserPhoneDataList = Array.from(
    //   { length: bigDummyUserDataSize },
    //   (k, v) => {
    //     return `0103333${genNumberStringFourPad(k, v)}`;
    //   },
    // );
    // let bigDummyUserList;
    beforeEach(async () => {
      // console.log(bigDummyUserPhoneDataList);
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
      // bigDummyUserList = await Promise.all(
      //   bigDummyUserPhoneDataList.map((phone) =>
      //     createTestUser(
      //       usersController,
      //       multerService,
      //       redisService,
      //       true,
      //       phone,
      //     ),
      //   ),
      // );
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
      tongPlace2Document = new tongPlaceModel({
        uuid: tongPlace2.uuid,
        name: tongPlace2.name,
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
      teamList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const teamBody = new CreateTeamBodyDto();
          teamBody.name = `안전팀${v}`;
          const teamParams = new CreateTeamDto();
          teamParams.body = teamBody;
          teamParams.ownerUUID = user.uuid;
          return teamsService.createTeam(teamParams);
        }),
      );
      await contractorPermissionsRepository.update(
        {
          contractor: Equal(contractor.uuid),
        },
        { state: PERMISSION_STATE.ALLOWED },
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
      await tongPlacePermissionsRepository.update(
        {
          user: Equal(decoded2.user.uuid),
        },
        { state: PERMISSION_STATE.ALLOWED },
      );
      tongPlacePermissionProfile.jobTitle = jobTitle;
      testAnnouncements = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const createAnnouncementDto = new CreateAnnouncementDto();
          createAnnouncementDto.title = `test 전달사항 ${v}제목`;
          createAnnouncementDto.description = `test 전달사항 ${v}내용`;
          createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
          createAnnouncementDto.authorUUID = decoded2.user.uuid;
          createAnnouncementDto.isPublic = true;
          createAnnouncementDto.announcementType =
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
          createAnnouncementDto.targetPermissions =
            AnnouncementTargetPermission.allManager;
          createAnnouncementDto.contractor = contractorDocument;
          createAnnouncementDto.tongPlace = tongPlaceDocument;
          createAnnouncementDto.images = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          createAnnouncementDto.files = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          return service.createAnnouncement(createAnnouncementDto);
        }),
      );
      const eachAgencyTargetAudienceTypeList = getKeysFromEnum(
        AnnouncementEachAgencyTargetAudienceEnum,
      ) as AnnouncementEachAgencyTargetAudienceType[];
      testEachAgencyAnnouncements = await Promise.all(
        Array.from({ length: 3 }, (k, v) => {
          const createAnnouncementDto = new CreateAnnouncementDto();
          const createAnnouncementForEachAgencyDto =
            new CreateAnnouncementForEachAgencyDto();
          createAnnouncementForEachAgencyDto.uuid = contractorDocument.uuid;
          createAnnouncementForEachAgencyDto.organizationResourceType =
            'Contractor';
          createAnnouncementForEachAgencyDto.name = contractorDocument.name;
          createAnnouncementForEachAgencyDto.targetAudienceType =
            eachAgencyTargetAudienceTypeList[v];
          createAnnouncementDto.title = `test 전달사항 ${v}제목`;
          createAnnouncementDto.description = `test 전달사항 ${v}내용`;
          createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
          createAnnouncementDto.authorUUID = decoded2.user.uuid;
          createAnnouncementDto.isPublic = true;
          createAnnouncementDto.announcementType =
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
          createAnnouncementDto.eachAgency = createAnnouncementForEachAgencyDto;
          createAnnouncementDto.targetPermissions =
            AnnouncementTargetPermission.allManager;
          createAnnouncementDto.contractor = contractorDocument;
          createAnnouncementDto.tongPlace = tongPlaceDocument;
          createAnnouncementDto.images = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          createAnnouncementDto.files = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          return service.createAnnouncement(createAnnouncementDto);
        }),
      );
      testRootComments = await Promise.all(
        testAnnouncements
          .map((announcement, index) => {
            return Array.from({ length: dataSize }, (k, v) => {
              const createAnnouncementCommentDto =
                new CreateAnnouncementRootCommentDto();
              createAnnouncementCommentDto.authorName = `${index}테스트 댓글 작성자이름${v}`;
              createAnnouncementCommentDto.authorUUID = decoded2.user.uuid;
              createAnnouncementCommentDto.text = `${index}테스트 댓글 내용${v}`;
              createAnnouncementCommentDto.jobTitle = `${index}테스트 댓글 작성자 직책직종${v}`;
              createAnnouncementCommentDto.announcement = announcement._id;
              createAnnouncementCommentDto.tongPlace = tongPlaceDocument;
              createAnnouncementCommentDto.contractor = contractorDocument;
              return service.addCommentToAnnouncement(
                createAnnouncementCommentDto,
              );
            });
          })
          .flat(),
      );
      testReplyComments = [];
      const tasks = testRootComments
        .map((rootComment, index) => {
          return Array.from(
            { length: ANNOUNCEMENT_REPLIES_MAX_LENGTH },
            (k, v) => {
              const createAnnouncementReplyCommentDto =
                new CreateAnnouncementReplyCommentDto();
              createAnnouncementReplyCommentDto.authorName = `테스트 댓글${index} 대댓글 작성자이름${v}`;
              createAnnouncementReplyCommentDto.authorUUID = decoded2.user.uuid;
              createAnnouncementReplyCommentDto.text = `테스트 댓글${index} 대댓글 내용${v}`;
              createAnnouncementReplyCommentDto.jobTitle = `테스트 댓글${index} 대댓글 작성자 직책직종${v}`;
              createAnnouncementReplyCommentDto.announcement =
                rootComment.announcement;
              createAnnouncementReplyCommentDto.tongPlace = tongPlaceDocument;
              createAnnouncementReplyCommentDto.contractor = contractorDocument;
              createAnnouncementReplyCommentDto.rootComment = rootComment._id;
              return createAnnouncementReplyCommentDto;
            },
          );
        })
        .flat();
      for (const param of tasks) {
        const addReply = await service.addCommentToAnnouncement(param);
        testReplyComments.push(addReply);
      }
    });
    it('should return upserted my list(addAnnouncementToTargetUserAnnouncementList)', async () => {
      const addAnnouncementToUserAnnouncementListDto =
        new AddAnnouncementToUserAnnouncementListDto();
      addAnnouncementToUserAnnouncementListDto.announcement =
        testAnnouncements[0];
      addAnnouncementToUserAnnouncementListDto.ownerUUID = decoded2.user.uuid;
      const result = await service.addAnnouncementToTargetUserAnnouncementList(
        addAnnouncementToUserAnnouncementListDto,
      );
      expect(result).toBeDefined();
      expect(result.ownerUUID).toEqual(decoded2.user.uuid);
      expect(result.announcements[0].toString()).toEqual(
        testAnnouncements[0]._id.toString(),
      );
    });
    it('should return upserted my list(addAnnouncementToTargetUserAnnouncementList)', async () => {
      const addAnnouncementToUserAnnouncementListDto =
        new AddAnnouncementToUserAnnouncementListDto();
      addAnnouncementToUserAnnouncementListDto.announcement =
        testAnnouncements[0];
      addAnnouncementToUserAnnouncementListDto.ownerUUID = decoded2.user.uuid;
      const [result1, result2, result3, result4] = await Promise.all([
        service.addAnnouncementToTargetUserAnnouncementList(
          addAnnouncementToUserAnnouncementListDto,
        ),
        service.addAnnouncementToTargetUserAnnouncementList(
          addAnnouncementToUserAnnouncementListDto,
        ),
        service.addAnnouncementToTargetUserAnnouncementList(
          addAnnouncementToUserAnnouncementListDto,
        ),
        service.addAnnouncementToTargetUserAnnouncementList(
          addAnnouncementToUserAnnouncementListDto,
        ),
      ]);
      expect(result1).toBeDefined();
      expect(result2).toBeDefined();
      expect(result3).toBeDefined();
      expect(result4).toBeDefined();
      expect(result1.announcements.length).toEqual(1);
      expect(result1.announcements.length).toEqual(
        result2.announcements.length,
      );
      expect(result1.announcements.length).toEqual(
        result3.announcements.length,
      );
      expect(result1.announcements.length).toEqual(
        result4.announcements.length,
      );
      expect(result1.ownerUUID).toEqual(decoded2.user.uuid);
      expect(result1.announcements[0].toString()).toEqual(
        testAnnouncements[0]._id.toString(),
      );
      expect(result2.ownerUUID).toEqual(decoded2.user.uuid);
      expect(result2.announcements[0].toString()).toEqual(
        testAnnouncements[0]._id.toString(),
      );
      expect(result3.ownerUUID).toEqual(decoded2.user.uuid);
      expect(result3.announcements[0].toString()).toEqual(
        testAnnouncements[0]._id.toString(),
      );
      expect(result4.ownerUUID).toEqual(decoded2.user.uuid);
      expect(result4.announcements[0].toString()).toEqual(
        testAnnouncements[0]._id.toString(),
      );
    });
    it('should return upserted my list(addAnnouncementToTargetUsersAnnouncementList)', async () => {
      const addAnnouncementToUsersAnnouncementListDto =
        new AddAnnouncementToUsersAnnouncementListDto();
      addAnnouncementToUsersAnnouncementListDto.announcement =
        testAnnouncements[0];
      addAnnouncementToUsersAnnouncementListDto.ownerUUIDList = [
        decoded2.user.uuid,
        decoded2.user.uuid,
        decoded2.user.uuid,
      ];
      const result = await service.addAnnouncementToTargetUsersAnnouncementList(
        addAnnouncementToUsersAnnouncementListDto,
      );
      expect(result).toBeDefined();
      expect(result.length).toEqual(
        addAnnouncementToUsersAnnouncementListDto.ownerUUIDList.length,
      );
      expect(result[0].ownerUUID).toEqual(decoded2.user.uuid);
      expect(result[0].announcements[0].toString()).toEqual(
        testAnnouncements[0]._id.toString(),
      );
    });
    it('should return upserted my list(addAnnouncementToTargetUsersAnnouncementList)', async () => {
      const addAnnouncementToUsersAnnouncementListDto =
        new AddAnnouncementToUsersAnnouncementListDto();
      addAnnouncementToUsersAnnouncementListDto.announcement =
        testAnnouncements[0];
      addAnnouncementToUsersAnnouncementListDto.ownerUUIDList = [
        decoded2.user.uuid,
      ];
      const [result1, result2] = await Promise.all([
        service.addAnnouncementToTargetUsersAnnouncementList(
          addAnnouncementToUsersAnnouncementListDto,
        ),
        service.addAnnouncementToTargetUsersAnnouncementList(
          addAnnouncementToUsersAnnouncementListDto,
        ),
      ]);
      const list = await announcementMyListDocumentModel
        .find({ ownerUUID: decoded2.user.uuid })
        .exec();
      expect(result1).toBeDefined();
      expect(result2).toBeDefined();
      expect(list.length).toEqual(1);
    });
    it('should return upserted my list(addAnnouncementToTargetUsersAnnouncementList)', async () => {
      const addAnnouncementToUsersAnnouncementListDto =
        new AddAnnouncementToUsersAnnouncementListDto();
      addAnnouncementToUsersAnnouncementListDto.announcement =
        testEachAgencyAnnouncements[0];
      addAnnouncementToUsersAnnouncementListDto.ownerUUIDList = [
        decoded2.user.uuid,
        decoded2.user.uuid,
        decoded2.user.uuid,
      ];
      const result = await service.addAnnouncementToTargetUsersAnnouncementList(
        addAnnouncementToUsersAnnouncementListDto,
      );
      expect(result).toBeDefined();
      expect(result.length).toEqual(
        addAnnouncementToUsersAnnouncementListDto.ownerUUIDList.length,
      );
      expect(result[0].ownerUUID).toEqual(decoded2.user.uuid);
      expect(result[0].announcements[0].toString()).toEqual(
        testEachAgencyAnnouncements[0]._id.toString(),
      );
    });
    it('should return empty array(addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement)', async () => {
      const addContractorAnnouncementToTargetDto =
        new AddContractorAnnouncementToTargetDto();
      addContractorAnnouncementToTargetDto.announcement = testAnnouncements[0];
      addContractorAnnouncementToTargetDto.attendancesService =
        attendancesService;
      addContractorAnnouncementToTargetDto.permissionsService =
        permissionsService;
      const result =
        await service.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
          addContractorAnnouncementToTargetDto,
        );
      const list = await announcementMyListDocumentModel
        .find({ ownerUUID: decoded2.user.uuid })
        .exec();
      expect(result).toBeDefined();
      expect(list.length).toEqual(0);
    });
    it('should return upserted my list when user attendance(addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement)', async () => {
      const addContractorAnnouncementToTargetDto =
        new AddContractorAnnouncementToTargetDto();
      addContractorAnnouncementToTargetDto.announcement = testAnnouncements[0];
      addContractorAnnouncementToTargetDto.attendancesService =
        attendancesService;
      addContractorAnnouncementToTargetDto.permissionsService =
        permissionsService;
      const createContractorAttendanceDto = new CreateContractorAttendanceDto();
      const createContractorAttendanceBodyDto =
        new CreateContractorAttendanceBodyDto({
          attendanceTime: new Date(),
          attendanceApproved: true,
          isFirstAttendance: true,
          jobTitleUUID: tongPlacePermissionProfile.jobTitle.uuid,
          role: USER_TYPE.OWNER,
          teamUUID: teamList[0].uuid,
          affiliatedCompany: contractor.name,
          contractorUUID: contractor.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
      createContractorAttendanceDto.body = createContractorAttendanceBodyDto;
      createContractorAttendanceDto.userUUID = decoded2.user.uuid;
      await service.createAnnouncementToTargetUserAnnouncementList({
        ownerUUID: decoded2.user.uuid,
      });
      await executeQueryWithTransaction(
        dataSource,
        async (queryRunner) => {
          return await attendancesService.contractorAttendanceAndAttendanceInfo(
            createContractorAttendanceDto,
            queryRunner,
          );
        },
        (e) => {
          throw e;
        },
      );
      const result =
        await service.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
          addContractorAnnouncementToTargetDto,
        );
      const list = await announcementMyListDocumentModel
        .find({ ownerUUID: decoded2.user.uuid })
        .exec();
      expect(result).toBeDefined();
      expect(list.length).toEqual(1);
    });
    it('should return my list (getMyAnnouncementsByPageNation). 시공사 전달사항이면서 시공사,현장 출근자', async () => {
      const findMyAnnouncementsByPageNationDto =
        new FindMyAnnouncementsByPageNationDto();
      findMyAnnouncementsByPageNationDto.ownerUUID = decoded2.user.uuid;
      findMyAnnouncementsByPageNationDto.page = 1;
      findMyAnnouncementsByPageNationDto.count = 20;

      await createContractorAndTongPlaceAttendance(
        tongPlacePermissionProfile,
        teamList,
        contractor,
        tongPlace,
        decoded2,
      );
      await service.createAnnouncementToTargetUserAnnouncementList({
        ownerUUID: decoded2.user.uuid,
      });
      await Promise.all(
        testAnnouncements.map((announcement) => {
          const addContractorAnnouncementToTargetDto =
            new AddContractorAnnouncementToTargetDto();
          addContractorAnnouncementToTargetDto.announcement = announcement;
          addContractorAnnouncementToTargetDto.attendancesService =
            attendancesService;
          addContractorAnnouncementToTargetDto.permissionsService =
            permissionsService;
          return service.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
            addContractorAnnouncementToTargetDto,
          );
        }),
      );
      const myAnnouncements = await service.getMyAnnouncementsByPageNation(
        findMyAnnouncementsByPageNationDto,
      );
      expect(myAnnouncements).toBeDefined();
      expect(myAnnouncements.announcements).toBeInstanceOf(Array);
      expect(myAnnouncements.announcements.length).toEqual(
        testAnnouncements.length,
      );
      testAnnouncements.forEach((testAnnouncement) => {
        expect(
          myAnnouncements.announcements.findIndex(
            (announcement) =>
              announcement._id.toString() === testAnnouncement._id.toString(),
          ),
        ).toBeGreaterThan(-1);
      });
    });
    it('should return my list (getMyAnnouncementsByPageNation). 시공사 전달사항이면서 현장 출근자(실제로는 시공사까지 출근되므로 시공사 출근포함한 경우)', async () => {
      const testAnnouncementTargetAudienceTypeList = [
        AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MANAGER,
        AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MEMBER,
      ];
      const testAnnouncements = await Promise.all(
        Array.from({ length: 3 }, (k, v) => {
          const createAnnouncementDto = new CreateAnnouncementDto();
          createAnnouncementDto.title = `test 전달사항 ${v}제목`;
          createAnnouncementDto.description = `test 전달사항 ${v}내용`;
          createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
          createAnnouncementDto.authorUUID = decoded2.user.uuid;
          createAnnouncementDto.isPublic = true;
          createAnnouncementDto.announcementType =
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
          createAnnouncementDto.targetPermissions =
            AnnouncementTargetPermission.allManager;
          createAnnouncementDto.targetAudienceType =
            testAnnouncementTargetAudienceTypeList[v];
          createAnnouncementDto.contractor = contractorDocument;
          createAnnouncementDto.tongPlace = tongPlace2Document;
          createAnnouncementDto.images = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          createAnnouncementDto.files = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          return service.createAnnouncement(createAnnouncementDto);
        }),
      );
      const findMyAnnouncementsByPageNationDto =
        new FindMyAnnouncementsByPageNationDto();
      findMyAnnouncementsByPageNationDto.ownerUUID = decoded2.user.uuid;
      findMyAnnouncementsByPageNationDto.page = 1;
      findMyAnnouncementsByPageNationDto.count = 20;
      await createContractorAndTongPlaceAttendance(
        tongPlacePermissionProfile,
        teamList,
        contractor,
        tongPlace2,
        decoded2,
      );
      await service.createAnnouncementToTargetUserAnnouncementList({
        ownerUUID: decoded2.user.uuid,
      });
      await Promise.all(
        testAnnouncements.map((announcement) => {
          const addContractorAnnouncementToTargetDto =
            new AddContractorAnnouncementToTargetDto();
          addContractorAnnouncementToTargetDto.announcement = announcement;
          addContractorAnnouncementToTargetDto.attendancesService =
            attendancesService;
          addContractorAnnouncementToTargetDto.permissionsService =
            permissionsService;
          return service.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
            addContractorAnnouncementToTargetDto,
          );
        }),
      );
      const myAnnouncements = await service.getMyAnnouncementsByPageNation(
        findMyAnnouncementsByPageNationDto,
      );
      expect(myAnnouncements).toBeDefined();
      expect(myAnnouncements.announcements).toBeInstanceOf(Array);
      expect(myAnnouncements.announcements.length).toEqual(
        testAnnouncements.length,
      );
      testAnnouncements.forEach((testAnnouncement) => {
        expect(
          myAnnouncements.announcements.findIndex(
            (announcement) =>
              announcement._id.toString() === testAnnouncement._id.toString(),
          ),
        ).toBeGreaterThan(-1);
      });
    });
    it('should return my list (getMyAnnouncementsByPageNation). 시공사 전달사항이면서 현장 출근자(현장만 출근한 경우)', async () => {
      const testAnnouncementTargetAudienceTypeList = [
        AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MANAGER,
        AnnouncementTargetAudienceEnum.TONG_PLACE_ALL_MEMBER,
      ];
      await service.createAnnouncementToTargetUserAnnouncementList({
        ownerUUID: decoded2.user.uuid,
      });
      const testAnnouncements = await Promise.all(
        Array.from({ length: 3 }, (k, v) => {
          const createAnnouncementDto = new CreateAnnouncementDto();
          createAnnouncementDto.title = `test 전달사항 ${v}제목`;
          createAnnouncementDto.description = `test 전달사항 ${v}내용`;
          createAnnouncementDto.authorName = 'test 전달사항 작성자이름';
          createAnnouncementDto.authorUUID = decoded2.user.uuid;
          createAnnouncementDto.isPublic = true;
          createAnnouncementDto.announcementType =
            AnnouncementTypeEnum.CONTRACTOR_ANNOUNCEMENT;
          createAnnouncementDto.targetPermissions =
            AnnouncementTargetPermission.allManager;
          createAnnouncementDto.targetAudienceType =
            testAnnouncementTargetAudienceTypeList[v];
          createAnnouncementDto.contractor = contractorDocument;
          createAnnouncementDto.tongPlace = tongPlace2Document;
          createAnnouncementDto.images = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          createAnnouncementDto.files = [
            service.createDefaultFileDocument(
              { originalname: '1.jpg' } as any,
              'https://example.com/images/1.jpg',
            ),
            service.createDefaultFileDocument(
              { originalname: '2.jpg' } as any,
              'https://example.com/images/2.jpg',
            ),
          ];
          return service.createAnnouncement(createAnnouncementDto);
        }),
      );
      const findMyAnnouncementsByPageNationDto =
        new FindMyAnnouncementsByPageNationDto();
      findMyAnnouncementsByPageNationDto.ownerUUID = decoded2.user.uuid;
      findMyAnnouncementsByPageNationDto.page = 1;
      findMyAnnouncementsByPageNationDto.count = 20;
      await createTongPlaceAttendance(
        contractor,
        tongPlacePermissionProfile,
        teamList,
        tongPlace2,
        decoded2,
      );
      await Promise.all(
        testAnnouncements.map((announcement) => {
          const addContractorAnnouncementToTargetDto =
            new AddContractorAnnouncementToTargetDto();
          addContractorAnnouncementToTargetDto.announcement = announcement;
          addContractorAnnouncementToTargetDto.attendancesService =
            attendancesService;
          addContractorAnnouncementToTargetDto.permissionsService =
            permissionsService;
          return service.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
            addContractorAnnouncementToTargetDto,
          );
        }),
      );
      const myAnnouncements = await service.getMyAnnouncementsByPageNation(
        findMyAnnouncementsByPageNationDto,
      );
      expect(myAnnouncements).toBeDefined();
      expect(myAnnouncements.announcements).toBeInstanceOf(Array);
      expect(myAnnouncements.announcements.length).toEqual(
        testAnnouncements.length - 1,
      );
      testAnnouncements.forEach((testAnnouncement) => {
        expect(
          myAnnouncements.announcements.findIndex(
            (announcement) =>
              announcement._id.toString() === testAnnouncement._id.toString(),
          ),
        ).toBeGreaterThan(-1);
      });
    });
    it('should return my list (getMyAnnouncementsByPageNation). 시공사 전달사항이면서 Each Agency 인 경우. 시공사,현장 출근자', async () => {
      const findMyAnnouncementsByPageNationDto =
        new FindMyAnnouncementsByPageNationDto();
      findMyAnnouncementsByPageNationDto.ownerUUID = decoded2.user.uuid;
      findMyAnnouncementsByPageNationDto.page = 1;
      findMyAnnouncementsByPageNationDto.count = 20;

      await createContractorAndTongPlaceAttendance(
        tongPlacePermissionProfile,
        teamList,
        contractor,
        tongPlace,
        decoded2,
      );
      await service.createAnnouncementToTargetUserAnnouncementList({
        ownerUUID: decoded2.user.uuid,
      });
      await Promise.all(
        testAnnouncements.map((announcement) => {
          const addContractorAnnouncementToTargetDto =
            new AddContractorAnnouncementToTargetDto();
          addContractorAnnouncementToTargetDto.announcement = announcement;
          addContractorAnnouncementToTargetDto.attendancesService =
            attendancesService;
          addContractorAnnouncementToTargetDto.permissionsService =
            permissionsService;
          return service.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
            addContractorAnnouncementToTargetDto,
          );
        }),
      );
      const myAnnouncements = await service.getMyAnnouncementsByPageNation(
        findMyAnnouncementsByPageNationDto,
      );
      expect(myAnnouncements).toBeDefined();
      expect(myAnnouncements.announcements).toBeInstanceOf(Array);
      expect(myAnnouncements.announcements.length).toEqual(
        testAnnouncements.length,
      );
      testAnnouncements.forEach((testAnnouncement) => {
        expect(
          myAnnouncements.announcements.findIndex(
            (announcement) =>
              announcement._id.toString() === testAnnouncement._id.toString(),
          ),
        ).toBeGreaterThan(-1);
      });
    });
    it('should return my list with cursor(getMyAnnouncementsByCursor). 시공사 전달사항이면서 Each Agency 인 경우. 시공사,현장 출근자', async () => {
      const findMyAnnouncementsByCursorDto =
        new FindMyAnnouncementsByCursorDto();
      findMyAnnouncementsByCursorDto.ownerUUID = decoded2.user.uuid;
      findMyAnnouncementsByCursorDto.count = 20;

      await createContractorAndTongPlaceAttendance(
        tongPlacePermissionProfile,
        teamList,
        contractor,
        tongPlace,
        decoded2,
      );
      await service.createAnnouncementToTargetUserAnnouncementList({
        ownerUUID: decoded2.user.uuid,
      });
      await Promise.all(
        testAnnouncements.map((announcement) => {
          const addContractorAnnouncementToTargetDto =
            new AddContractorAnnouncementToTargetDto();
          addContractorAnnouncementToTargetDto.announcement = announcement;
          addContractorAnnouncementToTargetDto.attendancesService =
            attendancesService;
          addContractorAnnouncementToTargetDto.permissionsService =
            permissionsService;
          return service.addAnnouncementToTargetWhenAnnouncementTypeIsContractorAnnouncement(
            addContractorAnnouncementToTargetDto,
          );
        }),
      );
      const myAnnouncements = await service.getMyAnnouncementsByCursor(
        findMyAnnouncementsByCursorDto,
      );
      expect(myAnnouncements).toBeDefined();
      expect(myAnnouncements.announcements).toBeInstanceOf(Array);
      expect(myAnnouncements.announcements.length).toEqual(
        findMyAnnouncementsByCursorDto.count,
      );
      let lastAnnouncement =
        myAnnouncements.announcements[myAnnouncements.announcements.length - 1]
          ._id;
      myAnnouncements.announcements.forEach((announcement, index) => {
        if (index === myAnnouncements.announcements.length - 1) return;
        expect(announcement._id > lastAnnouncement._id).toEqual(true);
      });
      findMyAnnouncementsByCursorDto.announcementId = lastAnnouncement._id;
      const secondPageMyAnnouncements =
        await service.getMyAnnouncementsByCursor(
          findMyAnnouncementsByCursorDto,
        );
      expect(secondPageMyAnnouncements).toBeDefined();
      expect(secondPageMyAnnouncements.announcements).toBeInstanceOf(Array);
      expect(secondPageMyAnnouncements.announcements.length).toEqual(
        findMyAnnouncementsByCursorDto.count,
      );
      lastAnnouncement =
        secondPageMyAnnouncements.announcements[
          secondPageMyAnnouncements.announcements.length - 1
        ]._id;
      secondPageMyAnnouncements.announcements.forEach((announcement, index) => {
        if (index === secondPageMyAnnouncements.announcements.length - 1)
          return;
        expect(announcement._id > lastAnnouncement._id).toEqual(true);
      });
    });
  });
});
