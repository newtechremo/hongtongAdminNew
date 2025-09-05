import { Test, TestingModule } from '@nestjs/testing';
import { TongPlacesController } from '../src/handler/tong-places/tong-places.controller';
import { AnnouncementsService } from '../src/handler/announcements/announcements.service';
import { DataSource, Repository } from 'typeorm';
import { RemoLogger } from '../src/logger/RemoLogger';
import { Redis } from 'ioredis';
import { InitializationProcessor } from '../src/handler/scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../src/handler/scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../src/handler/scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../src/handler/scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../src/handler/scehdule-queue/tong-place-state.processor';
import { Queue } from 'bullmq';
import { UsersController } from '../src/handler/users/users.controller';
import { RedisService } from '../src/redis/redis.service';
import { MulterService } from '../src/aws/multerStorageService/MulterStorageService';
import { ContractorsService } from '../src/handler/contractors/contractors.service';
import { JobTitlesService } from '../src/handler/job-titles/job-titles.service';
import { AttendancesService } from '../src/handler/attendances/attendances.service';
import { PermissionsService } from '../src/handler/permissions/permissions.service';
import { TeamsService } from '../src/handler/teams/teams.service';
import { User } from '../src/handler/users/entities/user.entity';
import { Profile } from '../src/handler/profiles/entities/profile.entity';
import { Contractor } from '../src/handler/contractors/entities/contractor.entity';
import { ContractorPermission } from '../src/handler/contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../src/handler/contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlace } from '../src/handler/tong-places/entities/tong-place.entity';
import { TongPlaceAttendance } from '../src/handler/tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../src/handler/tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermission } from '../src/handler/tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../src/handler/tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { Team } from '../src/handler/teams/entities/team.entity';
import { JobTitle } from '../src/handler/job-titles/entities/job-title.entity';
import { PaymentMethod } from '../src/handler/payment-method/entities/payment-method.entity';
import { SubscribePlan } from '../src/handler/subscribe-plans/entities/subscribe-plan.entity';
import { ContractorAttendance } from '../src/handler/contractor-attendances/entities/contractor-attendance.entity';
import { ContractorAttendanceInfo } from '../src/handler/contractor-attendance-infos/entities/contractor-attendance-info.entity';
import { TongPlaceJobTitle } from '../src/handler/tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../src/handler/contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../src/handler/tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../src/handler/partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../src/handler/contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../src/handler/partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { Model } from 'mongoose';
import {
  ContractorDocument,
  ContractorSchema,
} from '../src/handler/contractors/schemas/contractor.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../src/handler/partner-companies/schemas/partner-company.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../src/handler/tong-places/schemas/tongPlace.schema';
import {
  AnnouncementDocument,
  AnnouncementSchema,
} from '../src/handler/announcements/schemas/announcement.schema';
import {
  AnnouncementCommentDocument,
  AnnouncementCommentSchema,
} from '../src/handler/announcements/schemas/announcement-comment.schema';
import {
  AnnouncementRootCommentDocument,
  AnnouncementRootCommentSchema,
} from '../src/handler/announcements/schemas/announcement-root-comment.schema';
import {
  AnnouncementReplyCommentDocument,
  AnnouncementReplyCommentSchema,
} from '../src/handler/announcements/schemas/announcement-reply-comment.schema';
import {
  AnnouncementMyListDocument,
  AnnouncementMyListSchema,
} from '../src/handler/announcements/schemas/announcement-my-list.schema';
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../src/handler/files/schemas/default-file.schema';
import { announcementsProviders } from '../src/group-providers/announcements.providers';
import { riskCategoriesProviders } from '../src/group-providers/risk-categories.providers';
import { usersProviders } from '../src/group-providers/users.providers';
import { DatabaseModule } from '../src/database/database.module';
import { MongodbModule } from '../src/mongo-database/mongodb.module';
import { join } from 'path';
import { RemoLoggerModule } from '../src/logger/RemoLogger.module';
import { Logger } from '@nestjs/common';
import { DocumentsModule } from '../src/handler/documents/documents.module';
import { ScheduleQueueModule } from '../src/handler/scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../src/handler/payment-method/payment-method.module';
import { PaymentsModule } from '../src/handler/payments/payments.module';
import { SubscribePlansModule } from '../src/handler/subscribe-plans/subscribe-plans.module';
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
} from '../src/constants/ProvideConstants';
import {
  ATTENDANCE_PROCESSOR,
  BULL_ATTENDANCE_QUEUE,
  BULL_INITIALIZATION_QUEUE,
  BULL_QUEUE,
  BULL_TONG_PLACE_STATE_QUEUE,
  BULL_USER_REMOVE_QUEUE,
  INITIALIZATION_PROCESSOR,
  PAYMENT_PROCESSOR,
  TONG_PLACE_STATE_PROCESSOR,
  USER_REMOVE_PROCESSOR,
} from '../src/constants/QueueNameConstants';
import { app } from 'firebase-admin';
import { AwsModule } from '../src/aws/aws.module';
import { GlobalHttpModule } from '../src/handler/http.module';
import App = app.App;

/**
 * @TODO 2024-07-21 앱 스토어 배포전에 서버 배포시 잊지말고 실행하도록 한다.
 */
describe('전달사항 MyList 미초기화자 마이그레이션 스크립트', () => {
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
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let initializationQueue: Queue;
  let userRemoveQueue: Queue;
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
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [TongPlacesController, UsersController],
      providers: [
        ...announcementsProviders,
        ...riskCategoriesProviders,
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
        RemoLoggerModule.register(new Logger(DocumentsModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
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
    initializationQueue = module.get(BULL_INITIALIZATION_QUEUE);
    userRemoveQueue = module.get(BULL_USER_REMOVE_QUEUE);
    paymentQueue = module.get<Queue>(BULL_QUEUE);
    attendanceQueue = module.get<Queue>(BULL_ATTENDANCE_QUEUE);
    tongPlaceStateQueue = module.get<Queue>(BULL_TONG_PLACE_STATE_QUEUE);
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
  describe('테스트', () => {
    it('가입 유저중 myAnnouncementList 미 초기화자들 초기화 마이그레이션', async () => {
      const migrationTimeLabel = 'myListMigration';
      const migrationSingleTaskTimeLabel = 'myListMigrationSingleTask';
      console.time(migrationTimeLabel);
      const allUsers = await usersRepository.find({ select: { uuid: true } });
      const allUserUUIDList = allUsers.map((user) => user.uuid);
      const listHasUserList = await announcementMyListDocumentModel
        .find(
          {
            ownerUUID: { $in: allUserUUIDList },
          },
          { ownerUUID: 1 },
        )
        .exec();
      const listNotHasUserUUIDList = allUserUUIDList.filter((uuid) => {
        const isExist = listHasUserList.find((list) => list.ownerUUID === uuid);
        return isExist === undefined;
      });
      const singleTaskCount = 50;
      const iterationCount = Math.ceil(
        listNotHasUserUUIDList.length / singleTaskCount,
      );
      for (let index = 0; index < iterationCount; index += 1) {
        console.time(migrationSingleTaskTimeLabel);
        await Promise.all(
          listNotHasUserUUIDList.splice(0, singleTaskCount).map((uuid) =>
            service.createAnnouncementToTargetUserAnnouncementList({
              ownerUUID: uuid,
            }),
          ),
        );
        console.timeEnd(migrationSingleTaskTimeLabel);
      }
      const initAfterListHasUserList = await announcementMyListDocumentModel
        .find(
          {
            ownerUUID: { $in: allUserUUIDList },
          },
          { ownerUUID: 1 },
        )
        .exec();
      expect(initAfterListHasUserList.length).toEqual(allUserUUIDList.length);
      console.timeEnd(migrationTimeLabel);
    });
  });
});
