import { Test, TestingModule } from '@nestjs/testing';
import { TongPlacePermissionProfilesService } from './tong-place-permission-profiles.service';
import { DataSource, Equal, IsNull, Not, Repository } from 'typeorm';
import { ExecutionContext, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { TongPlacePermissionProfilesController } from './tong-place-permission-profiles.controller';
import { TongPlacePermissionProfilesModule } from './tong-place-permission-profiles.module';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  FILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { RemoLogger } from '../../logger/RemoLogger';
import { UsersController } from '../users/users.controller';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlacePermissionsService } from '../tong-place-permissions/tong-place-permissions.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlacePermissionProfile } from './entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { generateUUID } from '../../utils/UUIDUtils';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { createTestUser } from '../../utils/TestUtil';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { delay, Queue } from 'bullmq';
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
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import { CreateTongPlacePermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { FindTongPlacePermissionProfileDto } from '../permissions/dto/find-permission-profile.dto';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { UpsertTongPlacePermissionDto } from '../tong-place-permissions/dto/upsert-tong-place-permission.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { PermissionsService } from '../permissions/permissions.service';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import {
  GetTongPlacePermissionProfileQueryDto,
  GetWorkerTongPlacePermissionProfileQueryDto,
} from '../permissions/dto/getPermissionProfileByKeywordQuery.dto';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose, { Model } from 'mongoose';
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
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { JobTitlesService } from '../job-titles/job-titles.service';
import { TeamsService } from '../teams/teams.service';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { Team } from '../teams/entities/team.entity';
import { CreateJobTitleDto } from '../job-titles/dto/create-job-title.dto';
import { JOB_TITLE_CATEGORY } from '../job-titles/enum/job-title-category.enum';
import { CreateTeamBodyDto, CreateTeamDto } from '../teams/dto/create-team.dto';
import { UpdatePermissionProfileDto } from '../permissions/dto/update-permission-profile.dto';
import { USER_STATE } from '../users/enum/user-state.enum';
import { addDays, addYears } from 'date-fns';
import { SignInUserDto } from '../users/dto/sign-in-user.dto';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { FilesService } from '../files/files.service';
import { FileShareTongPlacePermissionProfilesService } from '../file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { FileShareTongPlacePermissionProfile } from '../file-share-tong-place-permission-profiles/entities/file-share-tong-place-permission-profile.entity';
import { File } from '../files/entities/file.entity';
import { fileShareTongPlacePermissionProfilesProviders } from '../../group-providers/file-share-tong-place-permission-profiles.providers';
import { filesProviders } from '../../group-providers/files.providers';
import {
  CreateFileDto,
  CreateFileShareDto,
} from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { TongPlacePermissionProfileWithUserTeamJobTitleSelect } from './constants/tong-place-permission-profile.relation-select';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('TongPlacePermissionProfilesService', () => {
  let service: TongPlacePermissionProfilesService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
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
  let tongPlacesService: TongPlacesService;
  let tongPlacePermissionsService: TongPlacePermissionsService;
  let permissionsService: PermissionsService;
  let teamsService: TeamsService;
  let jobTitlesService: JobTitlesService;
  let filesService: FilesService;
  let fileShareTongPlacePermissionProfilesService: FileShareTongPlacePermissionProfilesService;

  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacesRepository: Repository<TongPlace>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;
  let filesRepository: Repository<File>;
  let fileShareTongPlacePermissionProfilesRepository: Repository<FileShareTongPlacePermissionProfile>;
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
      controllers: [TongPlacePermissionProfilesController, UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...permissionsProviders,
        ...filesProviders,
        ...fileShareTongPlacePermissionProfilesProviders,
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
        RemoLoggerModule.register(
          new Logger(TongPlacePermissionProfilesModule.name),
        ),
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
    service = module.get<TongPlacePermissionProfilesService>(
      TongPlacePermissionProfilesService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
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
    usersController = module.get<UsersController>(UsersController);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    tongPlacePermissionsService = module.get<TongPlacePermissionsService>(
      TongPlacePermissionsService,
    );
    permissionsService = module.get<PermissionsService>(PermissionsService);
    teamsService = module.get<TeamsService>(TeamsService);
    jobTitlesService = module.get<JobTitlesService>(JobTitlesService);
    filesService = module.get<FilesService>(FilesService);
    fileShareTongPlacePermissionProfilesService =
      module.get<FileShareTongPlacePermissionProfilesService>(
        FileShareTongPlacePermissionProfilesService,
      );

    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);
    fileShareTongPlacePermissionProfilesRepository = module.get<
      Repository<FileShareTongPlacePermissionProfile>
    >(FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);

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
    await fileShareTongPlacePermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await filesRepository.delete({ uuid: Not(IsNull()) });
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${TongPlacePermissionProfilesService.name} createTongPlacePermissionProfile spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );
      const createTongPlacePermissionParams =
        new CreateTongPlacePermissionDto();
      createTongPlacePermissionParams.userUUID = user.uuid;
      createTongPlacePermissionParams.tongPlaceUUID = tongPlace.uuid;
      createTongPlacePermissionParams.role = USER_TYPE.OWNER;
      tongPlacePermission =
        await tongPlacePermissionsService.createTongPlacePermission(
          createTongPlacePermissionParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success create tong place permission profile`, async () => {
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await service.createTongPlacePermissionProfile(params);
        expect(result).toBeDefined();
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
      });
      it(`should return create file share tong place`, async () => {
        const dataSize = 5;
        const fileList = await Promise.all(
          Array.from({ length: dataSize }, (k, v) => {
            const params = new CreateFileDto({
              name: `파일${v}`,
              type: FILE_ENUM.OTHER_FILE,
              url: 'file_url',
              userUUID: user.uuid,
            });
            return filesService.createFile(params);
          }),
        );
        const basicCertificateParams = new CreateFileDto({
          name: `기초안전보건교육증`,
          type: FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
          url: 'file url',
          userUUID: user.uuid,
        });
        await filesService.createFile(basicCertificateParams);
        const fileParams = new CreateFileDto({
          name: `개인정보 수집 이용 및 제공 동의서`,
          type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
          url: 'file url',
          userUUID: user.uuid,
        });
        await filesService.createFile(fileParams);
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await service.createTongPlacePermissionProfile(params);
        expect(result).toBeDefined();
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);

        const fileShareTongPlacePermissionProfile =
          await fileShareTongPlacePermissionProfilesRepository.find();
        const tongPlacePermissionProfileWithFile =
          await tongPlacePermissionProfilesRepository.find({
            relations: {
              fileShareTongPlacePermissionProfileList: true,
            },
          });
        expect(fileShareTongPlacePermissionProfile).toHaveLength(dataSize + 1);
        expect(
          tongPlacePermissionProfileWithFile[0]
            .fileShareTongPlacePermissionProfileList,
        ).toHaveLength(dataSize + 1);
        fileShareTongPlacePermissionProfile.forEach((item) => {
          if (item.name.includes('기초')) {
            expect(item.type).toEqual(
              FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
            );
          } else {
            expect(item.type).toEqual(FILE_ENUM.TONG_PLACE_OTHER_FILE);
          }
        });
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await service.createTongPlacePermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException tongPlace`, async () => {
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await service.createTongPlacePermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
      it(`should return NotFoundException tongPlace permission`, async () => {
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        await tongPlacePermissionsRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
        });

        let isError = null;
        try {
          await service.createTongPlacePermissionProfile(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create tong place permission profile`, async () => {
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTongPlacePermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
      });
      it(`should return create file share tong place`, async () => {
        const dataSize = 5;
        const fileList = await Promise.all(
          Array.from({ length: dataSize }, (k, v) => {
            const params = new CreateFileDto({
              name: `파일${v}`,
              type: FILE_ENUM.OTHER_FILE,
              url: 'file_url',
              userUUID: user.uuid,
            });
            return filesService.createFile(params);
          }),
        );
        const basicCertificateParams = new CreateFileDto({
          name: `기초안전보건교육증`,
          type: FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
          url: 'file url',
          userUUID: user.uuid,
        });
        await filesService.createFile(basicCertificateParams);
        const fileParams = new CreateFileDto({
          name: `개인정보 수집 이용 및 제공 동의서`,
          type: FILE_ENUM.CONSENT_TO_PERSONAL_INFORMATION,
          url: 'file url',
          userUUID: user.uuid,
        });
        await filesService.createFile(fileParams);
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createTongPlacePermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeDefined();
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);

        const fileShareTongPlacePermissionProfile =
          await fileShareTongPlacePermissionProfilesRepository.find();
        const tongPlacePermissionProfileWithFile =
          await tongPlacePermissionProfilesRepository.find({
            relations: {
              fileShareTongPlacePermissionProfileList: true,
            },
          });
        expect(fileShareTongPlacePermissionProfile).toHaveLength(dataSize + 1);
        expect(
          tongPlacePermissionProfileWithFile[0]
            .fileShareTongPlacePermissionProfileList,
        ).toHaveLength(dataSize + 1);
        fileShareTongPlacePermissionProfile.forEach((item) => {
          if (item.name.includes('기초')) {
            expect(item.type).toEqual(
              FILE_ENUM.BASIC_SAFETY_AND_HEALTH_TRAINING_CERTIFICATE,
            );
          } else {
            expect(item.type).toEqual(FILE_ENUM.TONG_PLACE_OTHER_FILE);
          }
        });
      });
      it(`should return NotFoundException user`, async () => {
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTongPlacePermissionProfile(
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException tongPlace`, async () => {
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTongPlacePermissionProfile(
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place.`,
        );
      });
      it(`should return NotFoundException tongPlace permission`, async () => {
        const params = new CreateTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;

        await tongPlacePermissionsRepository.delete({
          user: Equal(user.uuid),
          tongPlace: Equal(tongPlace.uuid),
        });

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createTongPlacePermissionProfile(
                params,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission.`,
        );
      });
    });
  });
  describe(`${TongPlacePermissionProfilesService.name} findOneTongPlacePermissionProfile spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const createTongPlacePermissionParams =
        new CreateTongPlacePermissionDto();
      createTongPlacePermissionParams.userUUID = user.uuid;
      createTongPlacePermissionParams.tongPlaceUUID = tongPlace.uuid;
      createTongPlacePermissionParams.role = USER_TYPE.OWNER;
      tongPlacePermission =
        await tongPlacePermissionsService.createTongPlacePermission(
          createTongPlacePermissionParams,
        );

      const createTongPlacePermissionProfileParams =
        new CreateTongPlacePermissionProfileDto();
      createTongPlacePermissionProfileParams.userUUID = user.uuid;
      createTongPlacePermissionProfileParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermissionProfile =
        await service.createTongPlacePermissionProfile(
          createTongPlacePermissionProfileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneTongPlacePermissionProfile(params);
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneTongPlacePermissionProfile(params);
        expect(result).toBeNull();
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        const result = await service.findOneTongPlacePermissionProfile(params);
        expect(result).toBeNull();
      });
      it(`should return success find tong place permission profile with uuid`, async () => {
        const params = new FindTongPlacePermissionProfileDto({
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          userUUID: user.uuid,
        });
        const result = await service.findOneTongPlacePermissionProfile(params);
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermissionProfile(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermissionProfile(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermissionProfile(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return success find tong place permission profile with uuid`, async () => {
        const params = new FindTongPlacePermissionProfileDto({
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          userUUID: user.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermissionProfile(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
      });
    });
  });
  describe(`${TongPlacePermissionProfilesService.name} findOneTongPlacePermissionProfileWithFiles spec`, () => {
    const dataSize = 5;
    let user;
    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
    let fileList;
    let fileShareTongPlacePermissionProfileList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const createTongPlacePermissionParams =
        new CreateTongPlacePermissionDto();
      createTongPlacePermissionParams.userUUID = user.uuid;
      createTongPlacePermissionParams.tongPlaceUUID = tongPlace.uuid;
      createTongPlacePermissionParams.role = USER_TYPE.OWNER;
      tongPlacePermission =
        await tongPlacePermissionsService.createTongPlacePermission(
          createTongPlacePermissionParams,
        );

      const createTongPlacePermissionProfileParams =
        new CreateTongPlacePermissionProfileDto();
      createTongPlacePermissionProfileParams.userUUID = user.uuid;
      createTongPlacePermissionProfileParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermissionProfile =
        await service.createTongPlacePermissionProfile(
          createTongPlacePermissionProfileParams,
        );

      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileDto({
            name: `파일${v}`,
            type: FILE_ENUM.OTHER_FILE,
            url: `file_url${v}`,
            thumbnail_url: `thumbnail_file_url${v}`,
            userUUID: user.uuid,
          });
          return filesService.createFile(params);
        }),
      );
      fileShareTongPlacePermissionProfileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileShareDto({
            ...fileList[v],
            userUUID: user.uuid,
            fileUUID: fileList[v].uuid,
            tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          });
          return fileShareTongPlacePermissionProfilesService.createFileShareTongPlacePermissionProfile(
            params,
          );
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneTongPlacePermissionProfileWithFiles(
          params,
        );
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
        expect(result.fileShareTongPlacePermissionProfileList).toBeDefined();
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await service.findOneTongPlacePermissionProfileWithFiles(
          params,
        );
        expect(result).toBeNull();
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        const result = await service.findOneTongPlacePermissionProfileWithFiles(
          params,
        );
        expect(result).toBeNull();
      });
      it(`should return success find tong place permission profile with uuid`, async () => {
        const params = new FindTongPlacePermissionProfileDto({
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          userUUID: user.uuid,
        });
        const result = await service.findOneTongPlacePermissionProfileWithFiles(
          params,
        );
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.fileShareTongPlacePermissionProfileList).toBeDefined();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermissionProfileWithFiles(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.tongPlaceUUID).toEqual(tongPlace.uuid);
        expect(result.fileShareTongPlacePermissionProfileList).toBeDefined();
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = generateUUID();
        params.tongPlaceUUID = tongPlace.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermissionProfileWithFiles(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        params.tongPlaceUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermissionProfileWithFiles(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeNull();
      });
      it(`should return success find tong place permission profile with uuid`, async () => {
        const params = new FindTongPlacePermissionProfileDto({
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          userUUID: user.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneTongPlacePermissionProfileWithFiles(
              params,
              false,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(tongPlacePermission).forEach(([key, value]) => {
          if (key === 'state') expect(result[key]).toEqual(value);
          else return;
        });
        Object.entries(user.profile).forEach(([key, value]) => {
          if (key === 'id' || key === 'uuid' || key.includes('edAt')) return;
          expect(result[key]).toEqual(value);
        });
        expect(result.userUUID).toEqual(user.uuid);
        expect(result.fileShareTongPlacePermissionProfileList).toBeDefined();
      });
    });
  });
  describe(`${TongPlacePermissionProfilesService.name} findAllUserTongPlacePermissionProfiles spec`, () => {
    let user;
    let user2;
    let tongPlace;
    let tongPlace2;
    let tongPlacePermission;
    let tongPlacePermission2;
    let tongPlacePermissionProfile;
    let tongPlacePermissionProfile2;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      user2 = await createTestUser(
        usersController,
        multerService,
        redisService,
        false,
        '01033334444',
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );
      body.name = '강북2';
      tongPlace2 = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const createTongPlacePermissionParams =
        new CreateTongPlacePermissionDto();
      createTongPlacePermissionParams.userUUID = user.uuid;
      createTongPlacePermissionParams.tongPlaceUUID = tongPlace.uuid;
      createTongPlacePermissionParams.role = USER_TYPE.OWNER;
      tongPlacePermission =
        await tongPlacePermissionsService.createTongPlacePermission(
          createTongPlacePermissionParams,
        );
      createTongPlacePermissionParams.tongPlaceUUID = tongPlace2.uuid;
      tongPlacePermission2 =
        await tongPlacePermissionsService.createTongPlacePermission(
          createTongPlacePermissionParams,
        );

      const createTongPlacePermissionProfileParams =
        new CreateTongPlacePermissionProfileDto();
      createTongPlacePermissionProfileParams.userUUID = user.uuid;
      createTongPlacePermissionProfileParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermissionProfile =
        await service.createTongPlacePermissionProfile(
          createTongPlacePermissionProfileParams,
        );
      createTongPlacePermissionProfileParams.tongPlaceUUID = tongPlace2.uuid;
      tongPlacePermissionProfile =
        await service.createTongPlacePermissionProfile(
          createTongPlacePermissionProfileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all user's tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        const result = await service.findAllUserTongPlacePermissionProfiles(
          params,
        );
        expect(result).toHaveLength(2);
        result.forEach((item) => {
          expect(item.userUUID).toEqual(user.uuid);
        });
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = generateUUID();
        const result = await service.findAllUserTongPlacePermissionProfiles(
          params,
        );
        expect(result).toHaveLength(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all user's tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllUserTongPlacePermissionProfiles(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(2);
        result.forEach((item) => {
          expect(item.userUUID).toEqual(user.uuid);
        });
      });
      it(`should return null find tong place permission profile`, async () => {
        const params = new FindTongPlacePermissionProfileDto();
        params.userUUID = generateUUID();
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllUserTongPlacePermissionProfiles(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(0);
      });
    });
  });
  describe(`${TongPlacePermissionProfilesService.name} upsertTongPlacePermission spec`, () => {
    let user;
    let secondUser;
    let tongPlace;
    let tongPlacePermission;
    let secondTongPlacePermission;
    let tongPlacePermissionProfile;
    let secondTongPlacePermissionProfile;

    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      secondUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
        '01098765432',
      );
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const createTongPlacePermissionParams =
        new CreateTongPlacePermissionDto();
      createTongPlacePermissionParams.userUUID = user.uuid;
      createTongPlacePermissionParams.tongPlaceUUID = tongPlace.uuid;
      createTongPlacePermissionParams.role = USER_TYPE.OWNER;
      tongPlacePermission =
        await tongPlacePermissionsService.createTongPlacePermission(
          createTongPlacePermissionParams,
        );
      createTongPlacePermissionParams.userUUID = secondUser.user.uuid;
      createTongPlacePermissionParams.role = USER_TYPE.CO_OWNER;
      secondTongPlacePermission =
        await tongPlacePermissionsService.createTongPlacePermission(
          createTongPlacePermissionParams,
        );
      const createTongPlacePermissionProfileParams =
        new CreateTongPlacePermissionProfileDto();
      createTongPlacePermissionProfileParams.userUUID = user.uuid;
      createTongPlacePermissionProfileParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermissionProfile =
        await service.createTongPlacePermissionProfile(
          createTongPlacePermissionProfileParams,
        );
      createTongPlacePermissionProfileParams.userUUID = secondUser.user.uuid;
      secondTongPlacePermissionProfile =
        await service.createTongPlacePermissionProfile(
          createTongPlacePermissionProfileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success upsert tong place permission`, async () => {
        const params = new UpsertTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        tongPlacePermission =
          await tongPlacePermissionsService.upsertTongPlacePermission(
            tongPlacePermission,
            null,
            params,
          );
        const result = await service.upsertTongPlacePermission(
          tongPlacePermissionProfile,
          tongPlacePermission,
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'tongPlaceUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should create contractor permission`, async () => {
        await tongPlacePermissionProfilesRepository.delete({
          userUUID: Equal(user.uuid),
          tongPlaceUUID: Equal(tongPlace.uuid),
        });
        const params = new UpsertTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await service.upsertTongPlacePermission(
          null,
          tongPlacePermission,
          params,
        );
        expect(result).toBeInstanceOf(TongPlacePermissionProfile);
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'tongPlaceUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success upsert tong place permission`, async () => {
        const params = new UpsertTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        tongPlacePermission =
          await tongPlacePermissionsService.upsertTongPlacePermission(
            tongPlacePermission,
            null,
            params,
          );
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertTongPlacePermission(
              tongPlacePermissionProfile,
              tongPlacePermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'tongPlaceUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return success upsert(Owner Change tongPlace and permission) tong place permission`, async () => {
        const params = new UpsertTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        tongPlacePermission =
          await tongPlacePermissionsService.upsertTongPlacePermission(
            tongPlacePermission,
            null,
            params,
          );
        params.userUUID = secondUser.user.uuid;
        params.role = USER_TYPE.OWNER;
        const notModifiedTongPlace = await tongPlacesRepository.findOne({
          where: { uuid: tongPlace.uuid },
        });
        const notModified = await tongPlacePermissionsRepository.findOne({
          where: { uuid: secondTongPlacePermission.uuid },
        });
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await tongPlacePermissionsService.upsertTongPlacePermission(
              secondTongPlacePermission,
              null,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const modified = await tongPlacePermissionsRepository.findOne({
          where: { uuid: secondTongPlacePermission.uuid },
        });
        const modifiedTongPlace = await tongPlacesRepository.findOne({
          where: { uuid: tongPlace.uuid },
        });
        expect(modifiedTongPlace.ownerUUID).toEqual(params.userUUID);
        expect(modifiedTongPlace.ownerUUID).not.toEqual(
          notModifiedTongPlace.ownerUUID,
        );
        expect(modified.role).toEqual(params.role);
        expect(modified.role).not.toEqual(notModified.role);
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertTongPlacePermission(
              tongPlacePermissionProfile,
              tongPlacePermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'tongPlaceUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
      it(`should create contractor permission`, async () => {
        await tongPlacePermissionProfilesRepository.delete({
          userUUID: Equal(user.uuid),
          tongPlaceUUID: Equal(tongPlace.uuid),
        });
        const params = new UpsertTongPlacePermissionDto({
          state: PERMISSION_STATE.ALLOWED,
          role: USER_TYPE.VIEWER,
          userUUID: user.uuid,
          tongPlaceUUID: tongPlace.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.upsertTongPlacePermission(
              null,
              tongPlacePermission,
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toBeInstanceOf(TongPlacePermissionProfile);
        Object.entries(params).forEach(([key, value]) => {
          if (key === 'role' || key === 'tongPlaceUUID' || key === 'userUUID')
            return;
          expect(result[key]).toEqual(value);
        });
      });
    });
  });
  describe(`${TongPlacePermissionProfilesService.name} updateTongPlacePermissionProfile spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
    let jobTitle;
    let team;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const createTongPlacePermissionParams =
        new CreateTongPlacePermissionDto();
      createTongPlacePermissionParams.userUUID = user.uuid;
      createTongPlacePermissionParams.tongPlaceUUID = tongPlace.uuid;
      createTongPlacePermissionParams.role = USER_TYPE.OWNER;
      tongPlacePermission =
        await tongPlacePermissionsService.createTongPlacePermission(
          createTongPlacePermissionParams,
        );

      const createTongPlacePermissionProfileParams =
        new CreateTongPlacePermissionProfileDto();
      createTongPlacePermissionProfileParams.userUUID = user.uuid;
      createTongPlacePermissionProfileParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermissionProfile =
        await service.createTongPlacePermissionProfile(
          createTongPlacePermissionProfileParams,
        );

      const jobTitleParams = new CreateJobTitleDto({
        category: JOB_TITLE_CATEGORY.POSITION,
        position: '과장',
      });
      jobTitle = await jobTitlesService.createJobTitle(jobTitleParams);

      const teamBody = new CreateTeamBodyDto();
      teamBody.name = '안전팀';
      const teamParams = new CreateTeamDto();
      teamParams.body = teamBody;
      teamParams.ownerUUID = user.uuid;
      team = await teamsService.createTeam(teamParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update tong place permission profile`, async () => {
        const beforeTongPlacePermissionProfile =
          await tongPlacePermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeTongPlacePermissionProfile.jobTitle).toBeNull();
        expect(beforeTongPlacePermissionProfile.team).toBeNull();

        const params = new UpdatePermissionProfileDto({
          address: '업데이트 주소',
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await service.updateTongPlacePermissionProfile(
          tongPlacePermissionProfile,
          params,
        );
        const afterTongPlacePermissionProfile =
          await tongPlacePermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            if (key.includes('UUID')) return;
            expect(result[key]).toEqual(value);
            expect(afterTongPlacePermissionProfile[key]).toEqual(value);
          }
        });
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team.uuid).toEqual(team.uuid);
        expect(afterTongPlacePermissionProfile.jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(afterTongPlacePermissionProfile.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(tongPlacePermissionProfile.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePermissionProfileDto();
        params.address = '업데이트 주소';

        let isError = null;
        try {
          await service.updateTongPlacePermissionProfile(null, params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission profile.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update tong place permission profile`, async () => {
        const beforeTongPlacePermissionProfile =
          await tongPlacePermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        expect(beforeTongPlacePermissionProfile.jobTitle).toBeNull();
        expect(beforeTongPlacePermissionProfile.team).toBeNull();

        const params = new UpdatePermissionProfileDto({
          address: '업데이트 주소',
          jobTitleUUID: jobTitle.uuid,
          teamUUID: team.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateTongPlacePermissionProfile(
              tongPlacePermissionProfile,
              params,
              null,
              null,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        const afterTongPlacePermissionProfile =
          await tongPlacePermissionProfilesRepository.findOne({
            where: {
              user: Equal(user.uuid),
              tongPlace: Equal(tongPlace.uuid),
            },
            relations: {
              jobTitle: true,
              team: true,
            },
          });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            if (key.includes('UUID')) return;
            expect(result[key]).toEqual(value);
            expect(afterTongPlacePermissionProfile[key]).toEqual(value);
          }
        });
        expect(result.jobTitle.uuid).toEqual(jobTitle.uuid);
        expect(result.team.uuid).toEqual(team.uuid);
        expect(afterTongPlacePermissionProfile.jobTitle.uuid).toEqual(
          jobTitle.uuid,
        );
        expect(afterTongPlacePermissionProfile.team.uuid).toEqual(team.uuid);
        expect(result.uuid).toEqual(tongPlacePermissionProfile.uuid);
      });
      it(`should return NotFoundException`, async () => {
        const params = new UpdatePermissionProfileDto();
        params.address = '업데이트 주소';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateTongPlacePermissionProfile(
                null,
                params,
                null,
                null,
                queryRunner,
              );
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} tong place permission profile.`,
        );
      });
    });
  });
  describe(`${TongPlacePermissionProfilesService.name} recoverTongPlacePermissionProfile spec`, () => {
    let user;
    let tongPlace;
    let tongPlacePermission;
    let tongPlacePermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      const createTongPlacePermissionParams =
        new CreateTongPlacePermissionDto();
      createTongPlacePermissionParams.userUUID = user.uuid;
      createTongPlacePermissionParams.tongPlaceUUID = tongPlace.uuid;
      createTongPlacePermissionParams.role = USER_TYPE.OWNER;
      tongPlacePermission =
        await tongPlacePermissionsService.createTongPlacePermission(
          createTongPlacePermissionParams,
        );

      const createTongPlacePermissionProfileParams =
        new CreateTongPlacePermissionProfileDto();
      createTongPlacePermissionProfileParams.userUUID = user.uuid;
      createTongPlacePermissionProfileParams.tongPlaceUUID = tongPlace.uuid;
      tongPlacePermissionProfile =
        await service.createTongPlacePermissionProfile(
          createTongPlacePermissionProfileParams,
        );

      await tongPlacePermissionsRepository.softRemove(
        tongPlacePermissionProfile,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success recover tong place permission profile`, async () => {
        const result = await service.recoverTongPlacePermissionProfile(
          tongPlacePermissionProfile,
        );
        expect(result.deletedAt).toBeNull();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success recover tong place permission profile`, async () => {
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.recoverTongPlacePermissionProfile(
              tongPlacePermissionProfile,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.deletedAt).toBeNull();
      });
    });
  });
  describe(`${TongPlacePermissionProfilesService.name} searchTongPlacePermissionProfileWithResourceUUID spec`, () => {
    const dataSize = 10;
    const contractorUUID = generateUUID();
    const partnerCompanyUUID = generateUUID();
    let userList;
    let tongPlace;
    let tongPlacePermissionList;
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111222${v}`,
          );
        }),
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      tongPlacePermissionList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return permissionsService.tongPlacePermissionAndPermissionProfile(
            new CreateTongPlacePermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: USER_TYPE.COMMON_MEMBER,
              userUUID: userList[v].uuid,
              tongPlaceUUID: tongPlace.uuid,
            }),
            new CreateTongPlacePermissionProfileDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: userList[v].uuid,
              tongPlaceUUID: tongPlace.uuid,
              contractorUUID: contractorUUID,
              partnerCompanyUUID: partnerCompanyUUID,
            }),
          );
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success get tong place permission profile`, async () => {
        const query = new GetTongPlacePermissionProfileQueryDto();
        query.page = 1;
        query.count = 20;
        query.tongPlaceUUID = tongPlace.uuid;
        query.contractorUUID = contractorUUID;
        let result =
          await service.searchTongPlacePermissionProfileWithResourceUUID(query);
        expect(result.count).toEqual(dataSize);

        query.keyword = '8';
        result = await service.searchTongPlacePermissionProfileWithResourceUUID(
          query,
        );
        expect(result.count).toEqual(1);

        query.contractorUUID = generateUUID();
        result = await service.searchTongPlacePermissionProfileWithResourceUUID(
          query,
        );
        expect(result.count).toEqual(0);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success get tong place permission profile`, async () => {
        const query = new GetTongPlacePermissionProfileQueryDto();
        query.page = 1;
        query.count = 20;
        query.tongPlaceUUID = tongPlace.uuid;
        query.contractorUUID = contractorUUID;
        let result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.searchTongPlacePermissionProfileWithResourceUUID(
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(dataSize);

        query.keyword = '8';
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.searchTongPlacePermissionProfileWithResourceUUID(
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);

        query.contractorUUID = generateUUID();
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.searchTongPlacePermissionProfileWithResourceUUID(
              query,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(0);
      });
    });
  });
  describe(`${TongPlacePermissionProfilesService.name} searchWorkerTongPlacePermissionProfile spec`, () => {
    const dataSize = 10;
    const contractorUUIDList = Array.from({ length: 2 }, generateUUID);
    const partnerCompanyUUIDList = Array.from({ length: 5 }, generateUUID);
    let userList;
    let tongPlace;
    let jobTitleList;
    let tongPlacePermissionList;
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0101111222${v}`,
          );
        }),
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const createTongPlaceParams = new CreateTongPlaceDto();
      createTongPlaceParams.body = body;
      createTongPlaceParams.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      jobTitleList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateJobTitleDto({
            category: 0,
            position: `직책직종${v}`,
          });
          return jobTitlesService.createJobTitle(params);
        }),
      );

      tongPlacePermissionList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return permissionsService.tongPlacePermissionAndPermissionProfile(
            new CreateTongPlacePermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: USER_TYPE.COMMON_MEMBER,
              userUUID: userList[v].uuid,
              tongPlaceUUID: tongPlace.uuid,
              jobTitleUUID: jobTitleList[v].uuid,
            }),
            new CreateTongPlacePermissionProfileDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: userList[v].uuid,
              tongPlaceUUID: tongPlace.uuid,
              jobTitleUUID: jobTitleList[v].uuid,
              contractorUUID: contractorUUIDList[v % 2],
              partnerCompanyUUID: partnerCompanyUUIDList[v % 5],
            }),
          );
        }),
      );

      const signInParams = new SignInUserDto();
      signInParams.phone = '01011112220';
      signInParams.password = '123456';
      const signInUser = await usersController.signInUser(signInParams);

      const headers = new AuthorizationHeaderDTO();
      headers.authorization = signInUser.accessToken;
      const decoded: any = verifyJWT(
        signInUser.accessToken,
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
      await usersController.removeUser(
        mockContext.switchToHttp().getRequest() as any,
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success get tong place permission profile`, async () => {
        const query = new GetWorkerTongPlacePermissionProfileQueryDto();
        query.page = 1;
        query.count = 20;
        query.tongPlaceUUID = tongPlace.uuid;
        let result = await service.searchWorkerTongPlacePermissionProfile(
          query,
          true,
        );
        expect(result.count).toEqual(dataSize);

        query.keyword = '8';
        result = await service.searchWorkerTongPlacePermissionProfile(
          query,
          true,
        );
        expect(result.count).toEqual(1);

        query.keyword = null;
        query.contractorUUID = contractorUUIDList[0];
        result = await service.searchWorkerTongPlacePermissionProfile(
          query,
          true,
        );
        expect(result.count).toEqual(5);

        query.contractorUUID = null;
        query.partnerCompanyUUID = partnerCompanyUUIDList[3];
        result = await service.searchWorkerTongPlacePermissionProfile(
          query,
          true,
        );
        expect(result.count).toEqual(2);

        query.partnerCompanyUUID = null;
        query.jobTitleUUID = jobTitleList[4].uuid;
        result = await service.searchWorkerTongPlacePermissionProfile(
          query,
          true,
        );
        expect(result.count).toEqual(1);

        query.jobTitleUUID = null;
        query.userState = USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED;
        result = await service.searchWorkerTongPlacePermissionProfile(
          query,
          true,
        );
        expect(result.count).toEqual(dataSize - 1);

        await tongPlacePermissionProfilesRepository.update(
          { userUUID: userList[3].uuid },
          { underlyingDiseases: true },
        );
        query.userState = null;
        query.underlyingDiseases = true;
        result = await service.searchWorkerTongPlacePermissionProfile(
          query,
          true,
        );
        expect(result.count).toEqual(1);

        await tongPlacePermissionProfilesRepository.update(
          { userUUID: userList[4].uuid },
          { birthDay: addDays(addYears(new Date(), -65), -1) },
        );
        query.underlyingDiseases = null;
        query.elderly = true;
        result = await service.searchWorkerTongPlacePermissionProfile(
          query,
          true,
        );
        expect(result.count).toEqual(1);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success get tong place permission profile`, async () => {
        const query = new GetWorkerTongPlacePermissionProfileQueryDto();
        query.page = 1;
        query.count = 20;
        query.tongPlaceUUID = tongPlace.uuid;
        let result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchWorkerTongPlacePermissionProfile(
              query,
              true,
              TongPlacePermissionProfileWithUserTeamJobTitleSelect,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(dataSize);

        query.keyword = '8';
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchWorkerTongPlacePermissionProfile(
              query,
              true,
              TongPlacePermissionProfileWithUserTeamJobTitleSelect,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);

        query.keyword = null;
        query.contractorUUID = contractorUUIDList[0];
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchWorkerTongPlacePermissionProfile(
              query,
              true,
              TongPlacePermissionProfileWithUserTeamJobTitleSelect,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(5);

        query.contractorUUID = null;
        query.partnerCompanyUUID = partnerCompanyUUIDList[3];
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchWorkerTongPlacePermissionProfile(
              query,
              true,
              TongPlacePermissionProfileWithUserTeamJobTitleSelect,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(2);

        query.partnerCompanyUUID = null;
        query.jobTitleUUID = jobTitleList[4].uuid;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchWorkerTongPlacePermissionProfile(
              query,
              true,
              TongPlacePermissionProfileWithUserTeamJobTitleSelect,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);

        query.jobTitleUUID = null;
        query.userState = USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchWorkerTongPlacePermissionProfile(
              query,
              true,
              TongPlacePermissionProfileWithUserTeamJobTitleSelect,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(dataSize - 1);

        await tongPlacePermissionProfilesRepository.update(
          { userUUID: userList[3].uuid },
          { underlyingDiseases: true },
        );
        query.userState = null;
        query.underlyingDiseases = true;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchWorkerTongPlacePermissionProfile(
              query,
              true,
              TongPlacePermissionProfileWithUserTeamJobTitleSelect,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);

        await tongPlacePermissionProfilesRepository.update(
          { userUUID: userList[4].uuid },
          { birthDay: addDays(addYears(new Date(), -65), -1) },
        );
        query.underlyingDiseases = null;
        query.elderly = true;
        result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.searchWorkerTongPlacePermissionProfile(
              query,
              true,
              TongPlacePermissionProfileWithUserTeamJobTitleSelect,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.count).toEqual(1);
      });
    });
  });
});
