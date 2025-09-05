import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Queue } from 'bullmq';
import Redis from 'ioredis';
import mongoose, { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  FILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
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
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { filesProviders } from '../../group-providers/files.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { createTestUser, delay } from '../../utils/TestUtil';
import { ContractorsService } from '../contractors/contractors.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import { FileShareContractorPermissionProfile } from '../file-share-contractor-permission-profiles/entities/file-share-contractor-permission-profile.entity';
import { FileShareContractorPermissionProfilesService } from '../file-share-contractor-permission-profiles/file-share-contractor-permission-profiles.service';
import { FileSharePartnerCompanyPermissionProfile } from '../file-share-partner-company-permission-profiles/entities/file-share-partner-company-permission-profile.entity';
import { FileSharePartnerCompanyPermissionProfilesService } from '../file-share-partner-company-permission-profiles/file-share-partner-company-permission-profiles.service';
import { FileShareTongPlacePermissionProfile } from '../file-share-tong-place-permission-profiles/entities/file-share-tong-place-permission-profile.entity';
import { FileShareTongPlacePermissionProfilesService } from '../file-share-tong-place-permission-profiles/file-share-tong-place-permission-profiles.service';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { Profile } from '../profiles/entities/profile.entity';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { User } from '../users/entities/user.entity';
import { UsersController } from '../users/users.controller';
import { CreateFileDto, CreateFileShareDto } from './dto/create-file.dto';
import { File } from './entities/file.entity';
import { FILE_ENUM } from './enum/file.enum';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { PermissionsService } from '../permissions/permissions.service';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import { FindFileDto } from './dto/find-file.dto';
import { UpdateFileDto } from './dto/update-file.dto';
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

describe('FilesController', () => {
  let controller: FilesController;
  let filesService: FilesService;
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersController: UsersController;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let fileShareContractorPermissionProfilesService: FileShareContractorPermissionProfilesService;
  let fileSharePartnerCompanyPermissionProfilesService: FileSharePartnerCompanyPermissionProfilesService;
  let fileShareTongPlacePermissionProfilesService: FileShareTongPlacePermissionProfilesService;
  let permissionsService: PermissionsService;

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

  let filesRepository: Repository<File>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let fileShareContractorPermissionProfilesRepository: Repository<FileShareContractorPermissionProfile>;
  let fileSharePartnerCompanyPermissionProfilesRepository: Repository<FileSharePartnerCompanyPermissionProfile>;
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
      controllers: [UsersController, FilesController],
      providers: [
        ...filesProviders,
        ...usersProviders,
        ...contractorsProviders,
        ...partnerCompaniesProviders,
        ...tongPlacesProviders,
        ...permissionsProviders,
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
        RemoLoggerModule.register(new Logger(FilesController.name)),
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

    controller = module.get<FilesController>(FilesController);
    filesService = module.get<FilesService>(FilesService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersController = module.get<UsersController>(UsersController);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    fileShareContractorPermissionProfilesService =
      module.get<FileShareContractorPermissionProfilesService>(
        FileShareContractorPermissionProfilesService,
      );
    fileSharePartnerCompanyPermissionProfilesService =
      module.get<FileSharePartnerCompanyPermissionProfilesService>(
        FileSharePartnerCompanyPermissionProfilesService,
      );
    fileShareTongPlacePermissionProfilesService =
      module.get<FileShareTongPlacePermissionProfilesService>(
        FileShareTongPlacePermissionProfilesService,
      );
    permissionsService = module.get<PermissionsService>(PermissionsService);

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

    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);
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
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);

    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    tongPlacePermissionsRepository = module.get<
      Repository<TongPlacePermission>
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    tongPlacePermissionProfilesRepository = module.get<
      Repository<TongPlacePermissionProfile>
    >(TONG_PLACE_PERMISSION_PROFILES_REPOSITORY);

    fileShareContractorPermissionProfilesRepository = module.get<
      Repository<FileShareContractorPermissionProfile>
    >(FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    fileSharePartnerCompanyPermissionProfilesRepository = module.get<
      Repository<FileSharePartnerCompanyPermissionProfile>
    >(FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);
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
    await fileShareTongPlacePermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await fileSharePartnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await fileShareContractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await filesRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${FilesController.name} updateFile spec`, () => {
    const dataSize = 5;
    let user;
    let contractor;
    let partnerCompany;
    let partnerCompany2;
    let tongPlace;
    let contractorPermissionProfile;
    let partnerCompanyPermissionProfile1;
    let partnerCompanyPermissionProfile2;
    let tongPlacePermissionProfile;
    let fileList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );
      partnerCompanyBody.name = '(주)모리리';
      partnerCompanyBody.businessRegisterNumber = '123-456-788';
      partnerCompany2 = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
      );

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
      const tongPlaceParams = new CreateTongPlaceDto();
      tongPlaceParams.body = body;
      tongPlaceParams.ownerUUID = user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

      const contractorPermissionResult =
        await permissionsService.contractorPermissionAndPermissionProfile(
          new CreateContractorPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.MANAGER,
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
          new CreateContractorPermissionProfileDto({
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
        );
      contractorPermissionProfile =
        contractorPermissionResult.contractorPermissionProfile;

      const partnerCompanyPermissionResult1 =
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.MANAGER,
            userUUID: user.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
          new CreatePartnerCompanyPermissionProfileDto({
            userUUID: user.uuid,
            partnerCompanyUUID: partnerCompany.uuid,
          }),
        );
      partnerCompanyPermissionProfile1 =
        partnerCompanyPermissionResult1.partnerCompanyPermissionProfile;
      const partnerCompanyPermissionResult2 =
        await permissionsService.partnerCompanyPermissionAndPermissionProfile(
          new CreatePartnerCompanyPermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            partnerCompanyUUID: partnerCompany2.uuid,
          }),
          new CreatePartnerCompanyPermissionProfileDto({
            userUUID: user.uuid,
            partnerCompanyUUID: partnerCompany2.uuid,
          }),
        );
      partnerCompanyPermissionProfile2 =
        partnerCompanyPermissionResult2.partnerCompanyPermissionProfile;

      const tongPlacePermissionResult =
        await permissionsService.tongPlacePermissionAndPermissionProfile(
          new CreateTongPlacePermissionDto({
            state: PERMISSION_STATE.ALLOWED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
          new CreateTongPlacePermissionProfileDto({
            userUUID: user.uuid,
            tongPlaceUUID: tongPlace.uuid,
          }),
        );
      tongPlacePermissionProfile =
        tongPlacePermissionResult.tongPlacePermissionProfile;

      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileDto({
            name: `파일이름${v}`,
            type: FILE_ENUM.OTHER_FILE,
            url: `https://s3.hongtong.personal-files/${v}`,
            userUUID: user.uuid,
          });
          return filesService.createFile(params);
        }),
      );

      await Promise.all([
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileShareDto({
            ...fileList[v],
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
            contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
          });
          return fileShareContractorPermissionProfilesService.createFileShareContractorPermissionProfile(
            params,
          );
        }),
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileShareDto({
            ...fileList[v],
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
            partnerCompanyPermissionProfileUUID:
              partnerCompanyPermissionProfile1.uuid,
          });
          return fileSharePartnerCompanyPermissionProfilesService.createFileSharePartnerCompanyPermissionProfile(
            params,
          );
        }),
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileShareDto({
            ...fileList[v],
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
            partnerCompanyPermissionProfileUUID:
              partnerCompanyPermissionProfile2.uuid,
          });
          return fileSharePartnerCompanyPermissionProfilesService.createFileSharePartnerCompanyPermissionProfile(
            params,
          );
        }),
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new CreateFileShareDto({
            ...fileList[v],
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
            tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
          });
          return fileShareTongPlacePermissionProfilesService.createFileShareTongPlacePermissionProfile(
            params,
          );
        }),
      ]);
    });
    it(`should return success update file (return file)`, async () => {
      const params = new FindFileDto({
        fileUUID: fileList[3].uuid,
      });
      const body = new UpdateFileDto({
        name: '수정파일',
      });
      const result = await controller.updateFile(params, body);
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(result[key]).toEqual(value);
      });

      const fileShareContractor =
        await fileShareContractorPermissionProfilesRepository.find({
          where: { fileUUID: params.fileUUID },
        });
      const fileSharePartnerCompany =
        await fileSharePartnerCompanyPermissionProfilesRepository.find({
          where: { fileUUID: params.fileUUID },
        });
      const fileShareTongPlace =
        await fileShareTongPlacePermissionProfilesRepository.find({
          where: { fileUUID: params.fileUUID },
        });
      expect(fileShareContractor).toHaveLength(1);
      expect(fileSharePartnerCompany).toHaveLength(2);
      expect(fileShareTongPlace).toHaveLength(1);
      fileShareContractor.forEach((item) => {
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(item[key]).toEqual(value);
        });
      });
      fileSharePartnerCompany.forEach((item) => {
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(item[key]).toEqual(value);
        });
      });
      fileShareTongPlace.forEach((item) => {
        Object.entries(body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(item[key]).toEqual(value);
        });
      });
    });
    it(`should return profile`, async () => {
      const profile = await profilesRepository.findOne({
        where: { owner: { uuid: user.uuid } },
      });
      const params = new FindFileDto({
        fileUUID: fileList[3].uuid,
      });
      const body = new UpdateFileDto({
        name: '수정파일',
        profileUUID: profile.uuid,
      });
      const result = await controller.updateFile(params, body);
      expect(result).toBeInstanceOf(Profile);
      const userFileList = result.fileList;
      const targetFile = userFileList.filter(
        (item) => item.uuid === params.fileUUID,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(targetFile[0][key]).toEqual(value);
      });
    });
    it.only('should return tong place permission profile', async () => {
      const params = new FindFileDto({
        fileUUID: fileList[3].uuid,
      });
      const body = new UpdateFileDto({
        name: '수정파일',
        tongPlacePermissionProfileUUID: tongPlacePermissionProfile.uuid,
      });
      const result = await controller.updateFile(params, body);
      expect(result.tongPlacePermissionProfile).toBeInstanceOf(
        TongPlacePermissionProfile,
      );
      const userFileList =
        result.tongPlacePermissionProfile
          .fileShareTongPlacePermissionProfileList;
      const targetFile = userFileList.filter(
        (item) => item.fileUUID === params.fileUUID,
      );
      Object.entries(body).forEach(([key, value]) => {
        if (key.includes('UUID')) return;
        expect(targetFile[0][key]).toEqual(value);
      });
    });
  });
});
