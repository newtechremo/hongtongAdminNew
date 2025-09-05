import { Test, TestingModule } from '@nestjs/testing';
import { FileShareContractorPermissionProfilesService } from './file-share-contractor-permission-profiles.service';
import { delay, Queue } from 'bullmq';
import Redis from 'ioredis';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { RemoLogger } from '../../logger/RemoLogger';
import { RedisService } from '../../redis/redis.service';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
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
import { fileShareContractorPermissionProfilesProviders } from '../../group-providers/file-share-contractor-permission-profiles.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { join } from 'path';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  FILES_REPOSITORY,
  JOB_TITLES_REPOSITORY,
  LOGGER,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_TEAMS_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_TEAMS_REPOSITORY,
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
import { ContractorsService } from '../contractors/contractors.service';
import { FilesService } from '../files/files.service';
import { PermissionsService } from '../permissions/permissions.service';
import { Contractor } from '../contractors/entities/contractor.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { File } from '../files/entities/file.entity';
import { FileShareContractorPermissionProfile } from './entities/file-share-contractor-permission-profile.entity';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { filesProviders } from '../../group-providers/files.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { createTestUser } from '../../utils/TestUtil';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { CreateContractorPermissionDto } from '../permissions/dto/create-permission.dto';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { USER_TYPE } from '../users/enum/user-type.enum';
import {
  CreateFileDto,
  CreateFileShareDto,
} from '../files/dto/create-file.dto';
import { FILE_ENUM } from '../files/enum/file.enum';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { CreateContractorPermissionProfileDto } from '../permissions/dto/create-permission-profile.dto';
import { FindFileDto, FindFileShareDto } from '../files/dto/find-file.dto';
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

describe('FileShareContractorPermissionProfilesService', () => {
  let service: FileShareContractorPermissionProfilesService;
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
  let contractorsService: ContractorsService;
  let permissionsService: PermissionsService;
  let filesService: FilesService;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let filesRepository: Repository<File>;
  let fileShareContractorPermissionProfilesRepository: Repository<FileShareContractorPermissionProfile>;

  let teamsRepository: Repository<Team>;
  let jobTitlesRepository: Repository<JobTitle>;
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
        ...contractorsProviders,
        ...permissionsProviders,
        ...filesProviders,
        ...fileShareContractorPermissionProfilesProviders,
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
          new Logger(FileShareContractorPermissionProfilesService.name),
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

    service = module.get<FileShareContractorPermissionProfilesService>(
      FileShareContractorPermissionProfilesService,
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
    contractorsService = module.get<ContractorsService>(ContractorsService);
    permissionsService = module.get<PermissionsService>(PermissionsService);
    filesService = module.get<FilesService>(FilesService);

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
    filesRepository = module.get<Repository<File>>(FILES_REPOSITORY);
    fileShareContractorPermissionProfilesRepository = module.get<
      Repository<FileShareContractorPermissionProfile>
    >(FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);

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
    await fileShareContractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await filesRepository.delete({ uuid: Not(IsNull()) });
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
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${FileShareContractorPermissionProfilesService.name} createFileShareContractorPermissionProfile`, () => {
    let user;
    let contractor;
    let contractorPermissionProfile;
    let fileParams;
    let file;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const permission =
        await permissionsService.contractorPermissionAndPermissionProfile(
          new CreateContractorPermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
          new CreateContractorPermissionProfileDto({
            state: PERMISSION_STATE.REQUESTED,
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
        );
      contractorPermissionProfile = permission.contractorPermissionProfile;

      fileParams = new CreateFileDto({
        name: '파일',
        type: FILE_ENUM.CONTRACTOR_OTHER_FILE,
        url: 'file_url',
        thumbnail_url: 'thumbnail_file_url',
        userUUID: user.uuid,
      });
      file = await filesService.createFile(fileParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create file share contractor permission profile`, async () => {
        const params = new CreateFileShareDto({
          ...fileParams,
          contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
          fileUUID: file.uuid,
        });
        const result = await service.createFileShareContractorPermissionProfile(
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('tongPlace') || key.includes('partnerCompany'))
            return;
          expect(result[key]).toEqual(value);
        });

        const shareFile =
          await fileShareContractorPermissionProfilesRepository.findOne({
            where: { uuid: result.uuid },
            relations: {
              file: true,
              contractorPermissionProfile: true,
            },
          });
        expect(shareFile.file).toBeInstanceOf(File);
        expect(shareFile.contractorPermissionProfile).toBeInstanceOf(
          ContractorPermissionProfile,
        );
        expect(shareFile.file.uuid).toEqual(result.fileUUID);
        expect(shareFile.contractorPermissionProfile.uuid).toEqual(
          result.contractorPermissionProfileUUID,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create file share tong place permission profile`, async () => {
        const params = new CreateFileShareDto({
          ...fileParams,
          contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
          fileUUID: file.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createFileShareContractorPermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          if (key.includes('tongPlace') || key.includes('partnerCompany'))
            return;
          expect(result[key]).toEqual(value);
        });

        const shareFile =
          await fileShareContractorPermissionProfilesRepository.findOne({
            where: { uuid: result.uuid },
            relations: {
              file: true,
              contractorPermissionProfile: true,
            },
          });
        expect(shareFile.file).toBeInstanceOf(File);
        expect(shareFile.contractorPermissionProfile).toBeInstanceOf(
          ContractorPermissionProfile,
        );
        expect(shareFile.file.uuid).toEqual(result.fileUUID);
        expect(shareFile.contractorPermissionProfile.uuid).toEqual(
          result.contractorPermissionProfileUUID,
        );
      });
    });
  });
  describe(`${FileShareContractorPermissionProfilesService.name} findOneFileShareContractorPermissionProfile`, () => {
    let user;
    let contractor;
    let contractorPermissionProfile;
    let file;
    let fileShareContractorPermissionProfile;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const permission =
        await permissionsService.contractorPermissionAndPermissionProfile(
          new CreateContractorPermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
          new CreateContractorPermissionProfileDto({
            state: PERMISSION_STATE.REQUESTED,
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
        );
      contractorPermissionProfile = permission.contractorPermissionProfile;

      const fileParams = new CreateFileDto({
        name: '파일',
        type: FILE_ENUM.CONTRACTOR_OTHER_FILE,
        url: 'file_url',
        thumbnail_url: 'thumbnail_file_url',
        userUUID: user.uuid,
      });
      file = await filesService.createFile(fileParams);
      const shareFileParams = new CreateFileShareDto({
        ...fileParams,
        contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
        fileUUID: file.uuid,
      });
      fileShareContractorPermissionProfile =
        await service.createFileShareContractorPermissionProfile(
          shareFileParams,
        );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find file share contractor permission profile`, async () => {
        const params = new FindFileDto({
          fileUUID: file.uuid,
          userUUID: user.uuid,
        });
        const result =
          await service.findOneFileShareContractorPermissionProfile(params);
        Object.entries(fileShareContractorPermissionProfile).forEach(
          ([key, value]) => {
            if (key.includes('tongPlace') || key.includes('partnerCompany'))
              return;
            expect(result[key]).toEqual(value);
          },
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find file share contractor permission profile`, async () => {
        const params = new FindFileDto({
          fileUUID: file.uuid,
          userUUID: user.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findOneFileShareContractorPermissionProfile(
              params,
              queryRunner,
            );
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(fileShareContractorPermissionProfile).forEach(
          ([key, value]) => {
            if (key.includes('tongPlace') || key.includes('partnerCompany'))
              return;
            expect(result[key]).toEqual(value);
          },
        );
      });
    });
  });
  describe(`${FileShareContractorPermissionProfilesService.name} findAllFileShareContractorPermissionProfile`, () => {
    const dataSize = 5;
    let user;
    let contractor;
    let contractorPermissionProfile;
    let fileList;
    let fileShareContractorPermissionProfileList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const permission =
        await permissionsService.contractorPermissionAndPermissionProfile(
          new CreateContractorPermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
          new CreateContractorPermissionProfileDto({
            state: PERMISSION_STATE.REQUESTED,
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
        );
      contractorPermissionProfile = permission.contractorPermissionProfile;

      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const fileParams = new CreateFileDto({
            name: '파일',
            type: FILE_ENUM.CONTRACTOR_OTHER_FILE,
            url: 'file_url',
            thumbnail_url: 'thumbnail_file_url',
            userUUID: user.uuid,
          });
          return filesService.createFile(fileParams);
        }),
      );
      fileShareContractorPermissionProfileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const shareFileParams = new CreateFileShareDto({
            ...fileList[v],
            contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
            type: FILE_ENUM.CONTRACTOR_OTHER_FILE,
          });
          return service.createFileShareContractorPermissionProfile(
            shareFileParams,
          );
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success find all file share contractor permission profile`, async () => {
        const params = new FindFileShareDto({
          contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
        });
        const result =
          await service.findAllFileShareContractorPermissionProfile(params);
        expect(result).toHaveLength(dataSize);
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find all file share contractor permission profile`, async () => {
        const params = new FindFileShareDto({
          contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findAllFileShareContractorPermissionProfile(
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
  describe(`${FileShareContractorPermissionProfilesService.name} updateFileShareContractorPermissionProfile`, () => {
    const dataSize = 5;
    let user;
    let contractor;
    let contractorPermissionProfile;
    let fileList;
    let fileShareContractorPermissionProfileList;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const permission =
        await permissionsService.contractorPermissionAndPermissionProfile(
          new CreateContractorPermissionDto({
            state: PERMISSION_STATE.REQUESTED,
            role: USER_TYPE.COMMON_MEMBER,
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
          new CreateContractorPermissionProfileDto({
            state: PERMISSION_STATE.REQUESTED,
            userUUID: user.uuid,
            contractorUUID: contractor.uuid,
          }),
        );
      contractorPermissionProfile = permission.contractorPermissionProfile;

      fileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const fileParams = new CreateFileDto({
            name: '파일',
            type: FILE_ENUM.CONTRACTOR_OTHER_FILE,
            url: 'file_url',
            thumbnail_url: 'thumbnail_file_url',
            userUUID: user.uuid,
          });
          return filesService.createFile(fileParams);
        }),
      );
      fileShareContractorPermissionProfileList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const shareFileParams = new CreateFileShareDto({
            ...fileList[v],
            contractorPermissionProfileUUID: contractorPermissionProfile.uuid,
            fileUUID: fileList[v].uuid,
            userUUID: user.uuid,
            type: FILE_ENUM.CONTRACTOR_OTHER_FILE,
          });
          return service.createFileShareContractorPermissionProfile(
            shareFileParams,
          );
        }),
      );
    });
    describe(`not queryRunner`, () => {
      it(`should return success update file share contractor permission profile`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일',
        });
        const result = await service.updateFileShareContractorPermissionProfile(
          fileShareContractorPermissionProfileList[3],
          params,
        );
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            expect(result[key]).toEqual(value);
          }
        });
        const fileShare =
          await fileShareContractorPermissionProfilesRepository.findOne({
            where: { uuid: fileShareContractorPermissionProfileList[3].uuid },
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
          await service.updateFileShareContractorPermissionProfile(
            null,
            params,
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} file share contractor permission profile.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update file share contractor permission profile`, async () => {
        const params = new UpdateFileDto({
          name: '수정파일',
        });
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updateFileShareContractorPermissionProfile(
              fileShareContractorPermissionProfileList[3],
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
          await fileShareContractorPermissionProfilesRepository.findOne({
            where: { uuid: fileShareContractorPermissionProfileList[3].uuid },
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
              return await service.updateFileShareContractorPermissionProfile(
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
          `${NOT_FOUND_RESPONSE_MESSAGE} file share contractor permission profile.`,
        );
      });
    });
  });
});
