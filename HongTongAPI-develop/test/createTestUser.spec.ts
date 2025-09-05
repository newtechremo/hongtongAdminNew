import { ExecutionContext, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Queue } from 'bullmq';
import Redis from 'ioredis';
import { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, Repository } from 'typeorm';
import { MulterService } from '../src/aws/multerStorageService/MulterStorageService';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
  TONG_PLACES_REPOSITORY,
  USERS_REPOSITORY,
} from '../src/constants/ProvideConstants';
import {
  ATTENDANCE_PROCESSOR,
  BULL_ATTENDANCE_QUEUE,
  BULL_QUEUE,
  BULL_TONG_PLACE_STATE_QUEUE,
  PAYMENT_PROCESSOR,
  TONG_PLACE_STATE_PROCESSOR,
} from '../src/constants/QueueNameConstants';
import { DatabaseModule } from '../src/database/database.module';
import { contractorJobTitlesProviders } from '../src/group-providers/contractor-job-titles.providers';
import { contractorPermissionProfilesProviders } from '../src/group-providers/contractor-permission-profiles.providers';
import { contractorPermissionsProviders } from '../src/group-providers/contractor-permissions.providers';
import { contractorsProviders } from '../src/group-providers/contractors.providers';
import { jobTitlesProviders } from '../src/group-providers/job-titles.providers';
import { permissionsProviders } from '../src/group-providers/permissions.providers';
import { profilesProviders } from '../src/group-providers/profiles.providers';
import { tongPlaceJobTitlesProviders } from '../src/group-providers/tong-place-job-titles.providers';
import { tongPlacePermissionProfilesProviders } from '../src/group-providers/tong-place-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../src/group-providers/tong-place-permissions.providers';
import { tongPlacesProviders } from '../src/group-providers/tong-places.providers';
import { usersProviders } from '../src/group-providers/users.providers';
import { ContractorJobTitle } from '../src/handler/contractor-job-titles/entities/contractor-job-title.entity';
import { ContractorPermissionProfile } from '../src/handler/contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../src/handler/contractor-permissions/entities/contractor-permission.entity';
import { Contractor } from '../src/handler/contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../src/handler/contractors/schemas/contractor.schema';
import { JobTitle } from '../src/handler/job-titles/entities/job-title.entity';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../src/handler/partner-companies/schemas/partner-company.schema';
import { PaymentMethodModule } from '../src/handler/payment-method/payment-method.module';
import { PaymentsModule } from '../src/handler/payments/payments.module';
import { Profile } from '../src/handler/profiles/entities/profile.entity';
import { AttendanceProcessor } from '../src/handler/scehdule-queue/attendance.processor';
import { PaymentProcessor } from '../src/handler/scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../src/handler/scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../src/handler/scehdule-queue/tong-place-state.processor';
import { SubscribePlansModule } from '../src/handler/subscribe-plans/subscribe-plans.module';
import { TongPlaceAttendancesModule } from '../src/handler/tong-place-attendances/tong-place-attendances.module';
import { TongPlaceJobTitle } from '../src/handler/tong-place-job-titles/entities/tong-place-job-title.entity';
import { TongPlacePermissionProfile } from '../src/handler/tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../src/handler/tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlace } from '../src/handler/tong-places/entities/tong-place.entity';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../src/handler/tong-places/schemas/tongPlace.schema';
import { TongPlacesController } from '../src/handler/tong-places/tong-places.controller';
import { User } from '../src/handler/users/entities/user.entity';
import { UsersController } from '../src/handler/users/users.controller';
import { RemoLogger } from '../src/logger/RemoLogger';
import { RemoLoggerModule } from '../src/logger/RemoLogger.module';
import { MongodbModule } from '../src/mongo-database/mongodb.module';
import { RedisService } from '../src/redis/redis.service';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../src/base/refresh-token.dto';
import { SignInUserDto } from '../src/handler/users/dto/sign-in-user.dto';
import { TAuthGuardDataTypes } from '../src/types/AuthGuardDataTypes';
import { verifyJWT } from '../src/utils/JWTUtil';
import { createTestUser } from '../src/utils/TestUtil';
import { CreateTongPlaceBodyDto } from '../src/handler/tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_CONTRACTOR } from '../src/handler/tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../src/handler/tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../src/handler/tong-places/enum/tong-place-type.enum';
import { Team } from '../src/handler/teams/entities/team.entity';
import { ChangeAllowStateBodyDto } from '../src/handler/tong-places/dto/change-allow-state.dto';
import { PERMISSION_STATE } from '../src/settings/QuotaManager';
import { app } from 'firebase-admin';
import { AwsModule } from '../src/aws/aws.module';
import { RemoThrottlerModule } from '../src/handler/throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../src/handler/message-gate-way/message-gate-way.module';
import { GlobalHttpModule } from '../src/handler/http.module';
import App = app.App;

describe(`createTestUser`, () => {
  let module: TestingModule;
  let fcmApp: App;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let paymentProcessor: PaymentProcessor;
  let attendanceProcessor: AttendanceProcessor;
  let tongPlaceStateProcessor: TongPlaceStateProcessor;
  let paymentQueue: Queue;
  let attendanceQueue: Queue;
  let tongPlaceStateQueue: Queue;
  let usersController: UsersController;
  let tongPlaceController: TongPlacesController;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let tongPlacesRepository: Repository<TongPlace>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let contractorsRepository: Repository<Contractor>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let teamsRepository: Repository<Team>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [UsersController, TongPlacesController],
      providers: [
        ...usersProviders,
        ...profilesProviders,
        ...tongPlacesProviders,
        ...tongPlaceJobTitlesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...contractorsProviders,
        ...contractorJobTitlesProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...jobTitlesProviders,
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
        GlobalHttpModule,
        AwsModule,
        RemoLoggerModule.register(new Logger(TongPlaceAttendancesModule.name)),
        ScheduleQueueModule.register(),
        PaymentMethodModule,
        PaymentsModule,
        SubscribePlansModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();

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
    paymentQueue = module.get<Queue>(BULL_QUEUE);
    attendanceQueue = module.get<Queue>(BULL_ATTENDANCE_QUEUE);
    tongPlaceStateQueue = module.get<Queue>(BULL_TONG_PLACE_STATE_QUEUE);

    usersController = module.get<UsersController>(UsersController);
    tongPlaceController =
      module.get<TongPlacesController>(TongPlacesController);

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
    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
    );
    contractorPermissionsRepository = module.get<
      Repository<ContractorPermission>
    >(CONTRACTOR_PERMISSIONS_REPOSITORY);
    contractorPermissionProfilesRepository = module.get<
      Repository<ContractorPermissionProfile>
    >(CONTRACTOR_PERMISSION_PROFILES_REPOSITORY);
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);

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

  // afterEach(async () => {
  //   await fcmApp.delete();
  //   jest.clearAllMocks();
  //   await Promise.all([
  //     contractorModel.deleteMany({ _id: { $ne: null } }),
  //     partnerCompanyModel.deleteMany({ _id: { $ne: null } }),
  //     tongPlaceModel.deleteMany({ _id: { $ne: null } }),
  //   ]);

  //   // resource job title & join
  //   await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
  //   await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

  //   // permission, permission profile
  //   await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
  //   await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
  //   await contractorPermissionProfilesRepository.delete({
  //     uuid: Not(IsNull()),
  //   });
  //   await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });

  //   // resource
  //   await teamsRepository.delete({ uuid: Not(IsNull()) });
  //   await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
  //   await contractorsRepository.delete({ uuid: Not(IsNull()) });
  //   await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
  //   await profilesRepository.delete({ uuid: Not(IsNull()) });
  //   await usersRepository.delete({ uuid: Not(IsNull()) });
  //   await paymentQueue.close();
  //   await attendanceQueue.close();
  //   await tongPlaceStateQueue.close();
  //   await delay(300);
  //   await paymentProcessor.worker.close();
  //   await attendanceProcessor.worker.close();
  //   await tongPlaceStateProcessor.worker.close();
  //   await redis.quit();
  //   await dataSource.destroy();
  //   await mongoose.disconnect();
  //   await module.close();
  // });

  describe.only(`5명 유저 만들기 (1번 유저는 시공사 오너)`, () => {
    let userList;
    beforeEach(async () => {
      /**
       * 1000번이 시공사 Owner 현장 Owner
       * 2000 ~ 5000 번은 가입 되고 현장에 일반 근로자로 추가된 계정
       */
      userList = await Promise.all(
        Array.from({ length: 10 }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            false,
            `0102345100${v}`,
            `123123`,
          );
        }),
      );
    });
    it(`test`, async () => {
      const signInParams = new SignInUserDto();
      signInParams.phone = '01000001000';
      signInParams.password = '123123';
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

      // 최초 시공사로 현장 만들기
      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR;
      body.contractorName = '(주)리모';
      body.contractorBusinessRegisterNumber = '123-56-78944';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2100-10-01');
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
      const result = await tongPlaceController.createTongPlace(
        body,
        files,
        mockContext.switchToHttp().getRequest() as any,
      );
      const contractor = await contractorsRepository.findOne({
        where: {
          ownerUUID: signInUser.user.uuid,
        },
      });

      // 시공사 및 현장 승인
      const changeAllowState = new ChangeAllowStateBodyDto();
      changeAllowState.allowState = PERMISSION_STATE.ALLOWED;
      changeAllowState.contractorUUID = contractor.uuid;
      changeAllowState.tongPlaceUUID = result.uuid;
      await tongPlaceController.changeTongPlaceAllowState(
        changeAllowState,
        mockContext.switchToHttp().getRequest() as any,
      );
      expect(true).toBeTruthy();
    });
  });
});
