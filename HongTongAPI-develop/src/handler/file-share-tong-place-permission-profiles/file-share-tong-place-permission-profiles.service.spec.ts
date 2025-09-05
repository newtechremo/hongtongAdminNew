import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  FCM,
  FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  FILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
} from './../../constants/ProvideConstants';
import { Test, TestingModule } from '@nestjs/testing';
import { FileShareTongPlacePermissionProfilesService } from './file-share-tong-place-permission-profiles.service';
import { UsersController } from '../users/users.controller';
import { fileShareTongPlacePermissionProfilesProviders } from '../../group-providers/file-share-tong-place-permission-profiles.providers';
import { Logger, NotFoundException } from '@nestjs/common';
import Redis from 'ioredis';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { DatabaseModule } from '../../database/database.module';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { FilesService } from '../files/files.service';
import { join } from 'path';
import {
  DATA_SOURCE,
  LOGGER,
  PROFILES_REPOSITORY,
  REDIS,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import mongoose, { Model } from 'mongoose';
import { delay, Queue } from 'bullmq';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { PermissionsService } from '../permissions/permissions.service';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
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
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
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
import { filesProviders } from '../../group-providers/files.providers';
import { File } from '../files/entities/file.entity';
import { FileShareTongPlacePermissionProfile } from './entities/file-share-tong-place-permission-profile.entity';
import {
  CreateFileDto,
  CreateFileShareDto,
} from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { CreateTongPlacePermissionDto } from '../permissions/dto/create-permission.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { CreateTongPlacePermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { FindFileShareDto } from '../files/dto/find-file.dto';
import { UpdateFileDto } from '../files/dto/update-file.dto';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { Team } from '../teams/entities/team.entity';
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('FileShareTongPlacePermissionProfilesService', () => {
  let service: FileShareTongPlacePermissionProfilesService;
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
  let permissionsService: PermissionsService;
  let filesService: FilesService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let filesRepository: Repository<File>;
  let fileShareTongPlacePermissionProfilesRepository: Repository<FileShareTongPlacePermissionProfile>;

  let jobTitlesRepository: Repository<JobTitle>;
  let teamsRepository: Repository<Team>;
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
      controllers: [UsersController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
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
          new Logger(FileShareTongPlacePermissionProfilesService.name),
        ),
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();

    service = module.get<FileShareTongPlacePermissionProfilesService>(
      FileShareTongPlacePermissionProfilesService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(LOGGER);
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
    permissionsService = module.get<PermissionsService>(PermissionsService);
    filesService = module.get<FilesService>(FilesService);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);
    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);
    fileShareTongPlacePermissionProfilesRepository = module.get<
      Repository<FileShareTongPlacePermissionProfile>
    >(FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);

    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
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
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await fileShareTongPlacePermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await filesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${FileShareTongPlacePermissionProfilesService.name} createFileShareTongPlacePermissionProfile`, () => {
    let user;
    let tongPlace;
    let tongPlacePermissionProfile;
    let fileParams;
    let file;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      const permission =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.REQUESTED,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      tongPlacePermissionProfile = permission.tongPlacePermissionProfile;

      fileParams = new CreateFileDto({
        name: '파일',
        type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
        url: 'file_url',
        thumbnail_url: 'thumbnail_file_url',
        userUUID: user.uuid,
      });
      file = await filesService.createFile(fileParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create file share tong place permission profile`, async () => {
        const params = new CreateFileShareDto({
          ...fileParams,
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          fileUUID: file.uuid,
        });
        const result = await service.createFileShareTongPlacePermissionProfile(
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('contractor') || key.includes('partnerCompany'))
            return;
          expect(result[key]).toEqual(value);
        });

        const shareFile =
          await fileShareTongPlacePermissionProfilesRepository.findOne({
            where: { uuid: result.uuid },
            relations: {
              file: true,
              tongPlacePermissionProfile: true,
            },
          });
        expect(shareFile.file).toBeInstanceOf(File);
        expect(shareFile.tongPlacePermissionProfile).toBeInstanceOf(
          TongPlacePermissionProfile,
        );
        expect(shareFile.file.uuid).toEqual(result.fileUUID);
        expect(shareFile.tongPlacePermissionProfile.uuid).toEqual(
          result.tongPlacePermissionProfileUUID,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create file share tong place permission profile`, async () => {
        const params = new CreateFileShareDto({
          ...fileParams,
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          fileUUID: file.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createFileShareTongPlacePermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('contractor') || key.includes('partnerCompany'))
            return;
          expect(result[key]).toEqual(value);
        });

        const shareFile =
          await fileShareTongPlacePermissionProfilesRepository.findOne({
            where: { uuid: result.uuid },
            relations: {
              file: true,
              tongPlacePermissionProfile: true,
            },
          });
        expect(shareFile.file).toBeInstanceOf(File);
        expect(shareFile.tongPlacePermissionProfile).toBeInstanceOf(
          TongPlacePermissionProfile,
        );
        expect(shareFile.file.uuid).toEqual(result.fileUUID);
        expect(shareFile.tongPlacePermissionProfile.uuid).toEqual(
          result.tongPlacePermissionProfileUUID,
        );
      });
    });
  });
  describe(`${FileShareTongPlacePermissionProfilesService.name} findOneFileShareTongPlacePermissionProfile`, () => {
    let user;
    let tongPlace;
    let tongPlacePermissionProfile;
    let file;
    let fileShareTongPlacePermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      const permission =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.REQUESTED,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      tongPlacePermissionProfile = permission.tongPlacePermissionProfile;

      const fileParams = new CreateFileDto({
        name: '파일',
        type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
        url: 'file_url',
        thumbnail_url: 'thumbnail_file_url',
        userUUID: user.uuid,
      });
      file = await filesService.createFile(fileParams);

      const shareFileParams = new CreateFileShareDto({
        ...fileParams,
        tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
        fileUUID: file.uuid,
      });
      fileShareTongPlacePermissionProfile =
        await service.createFileShareTongPlacePermissionProfile(
          shareFileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find file share tong place permission profile`, async () => {
        const params = new FindFileShareDto({
          fileUUID: file.uuid,
          userUUID: user.uuid,
        });
        const result = await service.findOneFileShareTongPlacePermissionProfile(
          params,
        );
        Object.entries(fileShareTongPlacePermissionProfile).forEach(
          ([key, value]) => {
            expect(result[key]).toEqual(value);
          },
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find file share tong place permission profile`, async () => {
        const params = new FindFileShareDto({
          fileUUID: file.uuid,
          userUUID: user.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneFileShareTongPlacePermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(fileShareTongPlacePermissionProfile).forEach(
          ([key, value]) => {
            expect(result[key]).toEqual(value);
          },
        );
      });
    });
  });
  describe(`${FileShareTongPlacePermissionProfilesService.name} findAllFileShareTongPlacePermissionProfile`, () => {
    const dataSize = 5;
    let user;
    let tongPlace;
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
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      const permission =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.REQUESTED,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      tongPlacePermissionProfile = permission.tongPlacePermissionProfile;

      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const fileParams = new CreateFileDto({
            name: `파일${v}`,
            type: FILE_ENUM.OTHER_FILE,
            url: 'file_url',
            thumbnail_url: 'thumbnail_file_url',
            userUUID: user.uuid,
          });
          return filesService.createFile(fileParams);
        }),
      );
      fileShareTongPlacePermissionProfileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const shareFileParams = new CreateFileShareDto({
            ...fileList[v],
            tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
            type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
          });
          return service.createFileShareTongPlacePermissionProfile(
            shareFileParams,
          );
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all file share tong place permission profile`, async () => {
        const params = new FindFileShareDto({
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
        });
        const result = await service.findAllFileShareTongPlacePermissionProfile(
          params,
        );
        expect(result).toHaveLength(dataSize);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all file share tong place permission profile`, async () => {
        const params = new FindFileShareDto({
          tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllFileShareTongPlacePermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        expect(result).toHaveLength(dataSize);
      });
    });
  });
  describe(`${FileShareTongPlacePermissionProfilesService.name} updateFileShareTongPlacePermissionProfile`, () => {
    const dataSize = 5;
    let user;
    let tongPlace;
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
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      const permission =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            state: PERMISSION_STATE.REQUESTED,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      tongPlacePermissionProfile = permission.tongPlacePermissionProfile;

      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const fileParams = new CreateFileDto({
            name: `파일${v}`,
            type: FILE_ENUM.OTHER_FILE,
            url: 'file_url',
            thumbnail_url: 'thumbnail_file_url',
            userUUID: user.uuid,
          });
          return filesService.createFile(fileParams);
        }),
      );
      fileShareTongPlacePermissionProfileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const shareFileParams = new CreateFileShareDto({
            ...fileList[v],
            tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
            type: FILE_ENUM.TONG_PLACE_OTHER_FILE,
          });
          return service.createFileShareTongPlacePermissionProfile(
            shareFileParams,
          );
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update file share tong place permission profile`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일',
        });
        const result = await service.updateFileShareTongPlacePermissionProfile(
          fileShareTongPlacePermissionProfileList[3],
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
        const fileShare =
          await fileShareTongPlacePermissionProfilesRepository.findOne({
            where: { uuid: fileShareTongPlacePermissionProfileList[3].uuid },
          });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            expect(fileShare[key]).toEqual(value);
          }
        });
      });
      it(`throw NotFoundException`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일',
        });
        let isError = null;
        try {
          await service.updateFileShareTongPlacePermissionProfile(null, params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} file share tong place permission profile.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update file share tong place permission profile`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일',
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateFileShareTongPlacePermissionProfile(
              fileShareTongPlacePermissionProfileList[3],
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
        const fileShare =
          await fileShareTongPlacePermissionProfilesRepository.findOne({
            where: { uuid: fileShareTongPlacePermissionProfileList[3].uuid },
          });
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            expect(fileShare[key]).toEqual(value);
          }
        });
      });
      it(`throw NotFoundException`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일',
        });
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.updateFileShareTongPlacePermissionProfile(
                null,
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
          `${NOT_FOUND_RESPONSE_MESSAGE} file share tong place permission profile.`,
        );
      });
    });
  });
});
