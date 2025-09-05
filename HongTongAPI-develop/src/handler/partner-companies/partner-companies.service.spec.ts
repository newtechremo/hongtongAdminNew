import { Test, TestingModule } from '@nestjs/testing';
import { PartnerCompaniesService } from './partner-companies.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  CONTRACTOR_JOB_TITLES_REPOSITORY,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  CONTRACTOR_TEAMS_REPOSITORY,
  CONTRACTORS_REPOSITORY,
  DATA_SOURCE,
  FCM,
  JOB_TITLES_REPOSITORY,
  PARTNER_COMPANIES_REPOSITORY,
  PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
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
import { PartnerCompany } from './entities/partner-company.entity';
import {
  ConflictException,
  ExecutionContext,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { PartnerCompaniesModule } from './partner-companies.module';
import { RemoLogger } from '../../logger/RemoLogger';
import { Redis } from 'ioredis';
import { UsersController } from '../users/users.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { RedisService } from '../../redis/redis.service';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from './dto/create-partner-company.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import {
  CONFLICT_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { FindPartnerCompanyDto } from './dto/find-partner-company.dto';
import { createTestUser, delay } from '../../utils/TestUtil';
import { ContractorsService } from '../contractors/contractors.service';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { PartnerCompaniesController } from './partner-companies.controller';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import { createMock } from '@golevelup/ts-jest';
import { AuthorizationHeaderDTO } from '../../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../../types/AuthGuardDataTypes';
import { verifyJWT } from '../../utils/JWTUtil';
import { GetPartnerCompanyQueryDto } from './dto/getPartnerCompanyByKeywordQuery.dto';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { TongPlacesController } from '../tong-places/tong-places.controller';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentsModule } from '../payments/payments.module';
import { SubscribePlansModule } from '../subscribe-plans/subscribe-plans.module';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorPermissionProfilesProviders } from '../../group-providers/contractor-permission-profiles.providers';
import { teamsProviders } from '../../group-providers/teams.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { teamPermissionsProviders } from '../../group-providers/team-permissions.providers';
import { teamPermissionProfilesProviders } from '../../group-providers/team-permission-profiles.providers';
import { attendancesProviders } from '../../group-providers/attendances.provider';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { TongPlaceAttendance } from '../tong-place-attendances/entities/tong-place-attendance.entity';
import { TongPlaceAttendanceInfo } from '../tong-place-attendance-infos/entities/tong-place-attendance-info.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { Team } from '../teams/entities/team.entity';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { SubscribePlan } from '../subscribe-plans/entities/subscribe-plan.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import { UpdatePartnerCompanyDto } from './dto/update-partner-company.dto';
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
} from './schemas/partner-company.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { Queue } from 'bullmq';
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
import { app } from 'firebase-admin';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';
import App = app.App;

describe('PartnerCompaniesService', () => {
  let controller: PartnerCompaniesController;
  let service: PartnerCompaniesService;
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
  let tongPlacesController: TongPlacesController;
  let redisService: RedisService;
  let contractorsService: ContractorsService;
  let tongPlacesService: TongPlacesService;
  let multerService: MulterService;

  let tongPlacesRepository: Repository<TongPlace>;
  let partnerCompaniesRepository: Repository<PartnerCompany>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;
  let contractorsRepository: Repository<Contractor>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;
  let contractorPermissionsRepository: Repository<ContractorPermission>;
  let contractorPermissionProfilesRepository: Repository<ContractorPermissionProfile>;
  let tongPlaceAttendancesRepository: Repository<TongPlaceAttendance>;
  let tongPlaceAttendanceInfosRepository: Repository<TongPlaceAttendanceInfo>;
  let tongPlacePermissionsRepository: Repository<TongPlacePermission>;
  let tongPlacePermissionProfilesRepository: Repository<TongPlacePermissionProfile>;
  let partnerCompanyPermissionsRepository: Repository<PartnerCompanyPermission>;
  let partnerCompanyPermissionProfilesRepository: Repository<PartnerCompanyPermissionProfile>;
  let teamsRepository: Repository<Team>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let jobTitlesRepository: Repository<JobTitle>;
  let paymentMethodRepository: Repository<PaymentMethod>;
  let subscribePlanRepository: Repository<SubscribePlan>;

  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;

  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [
        UsersController,
        PartnerCompaniesController,
        TongPlacesController,
      ],
      providers: [
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProviders,
        ...teamsProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...teamPermissionsProviders,
        ...teamPermissionProfilesProviders,
        ...attendancesProviders,
        ...usersProviders,
        ...profilesProviders,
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
        RemoLoggerModule.register(new Logger(PartnerCompaniesModule.name)),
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
    controller = module.get<PartnerCompaniesController>(
      PartnerCompaniesController,
    );
    service = module.get<PartnerCompaniesService>(PartnerCompaniesService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    usersController = module.get<UsersController>(UsersController);
    tongPlacesController =
      module.get<TongPlacesController>(TongPlacesController);
    redisService = module.get<RedisService>(RedisService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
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

    tongPlacesRepository = module.get<Repository<TongPlace>>(
      TONG_PLACES_REPOSITORY,
    );
    partnerCompaniesRepository = module.get<Repository<PartnerCompany>>(
      PARTNER_COMPANIES_REPOSITORY,
    );
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
    contractorsRepository = module.get<Repository<Contractor>>(
      CONTRACTORS_REPOSITORY,
    );
    joinsRepository = module.get<Repository<PartnerCompanyJoinToTongPlace>>(
      PARTNER_COMPANY_JOIN_TO_TONG_PLACE_REPOSITORY,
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
    partnerCompanyTeamsRepository = module.get<Repository<PartnerCompanyTeam>>(
      PARTNER_COMPANY_TEAMS_REPOSITORY,
    );
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    paymentMethodRepository = module.get<Repository<PaymentMethod>>(
      PAYMENT_METHOD_REPOSITORY,
    );
    subscribePlanRepository = module.get<Repository<SubscribePlan>>(
      SUBSCRIBE_PLAN_REPOSITORY,
    );
    partnerCompanyPermissionsRepository = module.get<
      Repository<PartnerCompanyPermission>
    >(PARTNER_COMPANY_PERMISSIONS_REPOSITORY);
    partnerCompanyPermissionProfilesRepository = module.get<
      Repository<PartnerCompanyPermissionProfile>
    >(PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY);

    tongPlaceTeamsRepository = module.get<Repository<TongPlaceTeam>>(
      TONG_PLACE_TEAMS_REPOSITORY,
    );
    contractorTeamsRepository = module.get<Repository<ContractorTeam>>(
      CONTRACTOR_TEAMS_REPOSITORY,
    );
    tongPlaceJobTitlesRepository = module.get<Repository<TongPlaceJobTitle>>(
      TONG_PLACE_JOB_TITLES_REPOSITORY,
    );
    contractorJobTitlesRepository = module.get<Repository<ContractorJobTitle>>(
      CONTRACTOR_JOB_TITLES_REPOSITORY,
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
    await tongPlaceAttendanceInfosRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceAttendancesRepository.delete({ uuid: Not(IsNull()) });
    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });

    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await subscribePlanRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacesRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompaniesRepository.delete({ uuid: Not(IsNull()) });
    await contractorsRepository.delete({ uuid: Not(IsNull()) });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${PartnerCompaniesService.name} createPartnerCompany spec`, () => {
    let user;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
    });
    describe(`not queryRunner`, () => {
      it(`should return success create partner company`, async () => {
        const body = new CreatePartnerCompanyBodyDto();
        body.name = '(주)모리';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreatePartnerCompanyDto();
        params.body = body;
        params.ownerUUID = user.uuid;

        const result = await service.createPartnerCompany(params);
        Object.entries(params.body).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const body = new CreatePartnerCompanyBodyDto();
        body.name = '(주)모리';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreatePartnerCompanyDto();
        params.body = body;
        params.ownerUUID = generateUUID();

        let isError = null;
        try {
          await service.createPartnerCompany(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return ConflictException`, async () => {
        const body = new CreatePartnerCompanyBodyDto();
        body.name = '(주)모리';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreatePartnerCompanyDto();
        params.body = body;
        params.ownerUUID = user.uuid;
        await service.createPartnerCompany(params);

        let isError = null;
        try {
          await service.createPartnerCompany(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} create partner company.`,
        );
      });
      it(`should return success create partner company with contractor`, async () => {
        const contractorBodyParams = new CreateContractorBodyDto();
        contractorBodyParams.name = '(주)리모';
        contractorBodyParams.businessRegisterNumber = '123456789';
        const contractorParams = new CreateContractorDto();
        contractorParams.body = contractorBodyParams;
        contractorParams.ownerUUID = user.uuid;
        const contractor = await contractorsService.createContractor(
          contractorParams,
        );

        const body = new CreatePartnerCompanyBodyDto();
        body.name = '(주)모리';
        body.businessRegisterNumber = '123-456-789';
        body.contractorUUID = contractor.uuid;
        const params = new CreatePartnerCompanyDto();
        params.body = body;
        params.ownerUUID = user.uuid;
        const result = await service.createPartnerCompany(params);
        Object.entries(params.body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
        expect(result.contractor).toBeDefined();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success create partner company`, async () => {
        const body = new CreatePartnerCompanyBodyDto();
        body.name = '(주)모리';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreatePartnerCompanyDto();
        params.body = body;
        params.ownerUUID = user.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompany(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params.body).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const body = new CreatePartnerCompanyBodyDto();
        body.name = '(주)모리';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreatePartnerCompanyDto();
        params.body = body;
        params.ownerUUID = generateUUID();

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.createPartnerCompany(params, queryRunner);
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
      it(`should return ConflictException`, async () => {
        const body = new CreatePartnerCompanyBodyDto();
        body.name = '(주)모리';
        body.businessRegisterNumber = '123-456-789';
        const params = new CreatePartnerCompanyDto();
        params.body = body;
        params.ownerUUID = user.uuid;
        await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            await service.createPartnerCompany(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              await service.createPartnerCompany(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ConflictException);
        expect(isError.message).toEqual(
          `${CONFLICT_RESPONSE_MESSAGE} create partner company.`,
        );
      });
      it(`should return success create partner company with contractor`, async () => {
        const contractorBodyParams = new CreateContractorBodyDto();
        contractorBodyParams.name = '(주)리모';
        contractorBodyParams.businessRegisterNumber = '123456789';
        const contractorParams = new CreateContractorDto();
        contractorParams.body = contractorBodyParams;
        contractorParams.ownerUUID = user.uuid;
        const contractor = await contractorsService.createContractor(
          contractorParams,
        );

        const body = new CreatePartnerCompanyBodyDto();
        body.name = '(주)모리';
        body.businessRegisterNumber = '123-456-789';
        body.contractorUUID = contractor.uuid;
        const params = new CreatePartnerCompanyDto();
        params.body = body;
        params.ownerUUID = user.uuid;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.createPartnerCompany(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params.body).forEach(([key, value]) => {
          if (key.includes('UUID')) return;
          expect(result[key]).toEqual(value);
        });
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
        expect(result.contractor).toBeDefined();
      });
    });
  });
  describe(`${PartnerCompaniesService.name} findPartnerCompany spec`, () => {
    let user;
    let partnerCompany;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);

      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = body;
      partnerCompanyParams.ownerUUID = user.uuid;
      partnerCompany = await service.createPartnerCompany(partnerCompanyParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return success find`, async () => {
        const params = new FindPartnerCompanyDto();
        params.name = partnerCompany.name;
        params.businessRegisterNumber = partnerCompany.businessRegisterNumber;
        params.partnerCompanyUUID = partnerCompany.uuid;

        const result = await service.findPartnerCompany(params);
        expect(result.uuid).toEqual(params.partnerCompanyUUID);
        expect(result.businessRegisterNumber).toEqual(
          params.businessRegisterNumber,
        );
        expect(result.name).toEqual(params.name);
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindPartnerCompanyDto();
        params.name = '(주)가나다';
        params.businessRegisterNumber = partnerCompany.businessRegisterNumber;

        let isError = null;
        try {
          await service.findPartnerCompany(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success find`, async () => {
        const params = new FindPartnerCompanyDto();
        params.name = partnerCompany.name;
        params.businessRegisterNumber = partnerCompany.businessRegisterNumber;
        params.partnerCompanyUUID = partnerCompany.uuid;

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.findPartnerCompany(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.uuid).toEqual(params.partnerCompanyUUID);
        expect(result.businessRegisterNumber).toEqual(
          params.businessRegisterNumber,
        );
        expect(result.name).toEqual(params.name);
        Object.entries(result).forEach(([key, value]) => {
          expect(key).not.toMatch(/__/);
        });
      });
      it(`should return NotFoundException`, async () => {
        const params = new FindPartnerCompanyDto();
        params.name = '(주)가나다';
        params.businessRegisterNumber = partnerCompany.businessRegisterNumber;

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.findPartnerCompany(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} partner company.`,
        );
      });
    });
  });
  describe(`${PartnerCompaniesService.name} getPartnerCompanyWithTongPlaceUUIDWithContractorUUID spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlace;
    let partnerCompanyList;
    beforeEach(async () => {
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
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
      tongPlaceParams.ownerUUID = signInUser.user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(tongPlaceParams);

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

      partnerCompanyList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreatePartnerCompanyBodyDto();
          body.name = `(주)모리${v}`;
          body.businessRegisterNumber = `0123456789${v}`;
          body.tongPlaceUUID = tongPlace.uuid;
          const files = {
            logoImg: [
              {
                fieldname: 'logoImg',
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
          jest
            .spyOn(multerService, 'uploadPublicFile')
            .mockImplementation(() => {
              return Promise.resolve('cloudfront img url');
            });
          jest
            .spyOn(multerService, 'uploadPrivateFile')
            .mockImplementation(() => {
              return Promise.resolve('private img url');
            });
          return controller.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
      const defaultTeam = await teamsRepository.save({
        name: 'ddd',
        default: true,
      });
      const partnerCompanyTeam = await partnerCompanyTeamsRepository.save({
        team: defaultTeam,
        partnerCompany: partnerCompanyList[0],
      });
      partnerCompanyList[0].partnerCompanyTeamList = [partnerCompanyTeam];
      await partnerCompanyList[0].save();
    });
    it(`should return success get partner company`, async () => {
      const query = new GetPartnerCompanyQueryDto();
      query.count = 100;
      query.page = 1;
      query.keyword = '리';
      query.tongPlaceUUID = tongPlace.uuid;
      const result =
        await service.getPartnerCompanyWithTongPlaceUUIDWithContractorUUID(
          query,
        );
      expect(result.partnerCompany.length).toEqual(dataSize);
    });
  });
  describe(`${PartnerCompaniesService.name} softRemovePartnerCompany spec`, () => {
    const dataSize = 10;
    let signInUser;
    let tongPlace;
    let tongPlaceWithContractor;
    let contractor;
    let partnerCompanyList;
    beforeEach(async () => {
      jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
        return Promise.resolve('cloudfront img url');
      });
      jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
        return Promise.resolve('private img url');
      });
      signInUser = await createTestUser(
        usersController,
        multerService,
        redisService,
        true,
      );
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

      tongPlaceWithContractor =
        await tongPlacesService.findOneTongPlaceByTongPlaceUUID(
          tongPlace.uuid,
          {
            contractor: true,
          },
        );
      contractor = await tongPlaceWithContractor.contractor;
      partnerCompanyList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          const body = new CreatePartnerCompanyBodyDto();
          body.name = `(주)모리${v}`;
          body.businessRegisterNumber = `0123456789${v}`;
          body.tongPlaceUUID = tongPlace.uuid;
          body.contractorUUID = contractor.uuid;
          const files = {
            logoImg: [
              {
                fieldname: 'logoImg',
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
          jest
            .spyOn(multerService, 'uploadPublicFile')
            .mockImplementation(() => {
              return Promise.resolve('cloudfront img url');
            });
          jest
            .spyOn(multerService, 'uploadPrivateFile')
            .mockImplementation(() => {
              return Promise.resolve('private img url');
            });
          return controller.createPartnerCompany(
            body,
            files,
            mockContext.switchToHttp().getRequest() as any,
          );
        }),
      );
    });
    it(`should return success soft removed partner company.`, async () => {
      const params = {
        partnerCompanyUUID: partnerCompanyList[0].uuid,
      };
      const beforeDeleteContractorWithPartnerCompany =
        await contractorsRepository.findOne({
          where: { uuid: contractor.uuid },
          relations: {
            partnerCompanyList: true,
          },
        });
      const beforeDeletedExistPartnerCompanyInContractor =
        await beforeDeleteContractorWithPartnerCompany.partnerCompanyList;
      expect(
        beforeDeletedExistPartnerCompanyInContractor.find(
          (partnerCompany) =>
            partnerCompany.uuid === partnerCompanyList[0].uuid,
        ),
      ).toBeDefined();
      const result = await service.softRemovePartnerCompany(params);
      const partnerCompanyPermissions =
        await partnerCompanyPermissionsRepository.find({
          where: { partnerCompany: partnerCompanyList[0].uuid },
        });
      const afterDeleted = await partnerCompaniesRepository.findOne({
        where: { uuid: partnerCompanyList[0].uuid },
      });
      const afterDeleteContractorWithPartnerCompany =
        await contractorsRepository.findOne({
          where: { uuid: contractor.uuid },
          relations: {
            partnerCompanyList: true,
          },
        });
      const afterDeletedExistPartnerCompanyInContractor =
        await afterDeleteContractorWithPartnerCompany.partnerCompanyList;
      expect(result.softRemovedPartnerCompany).toBeDefined();
      expect(result.softRemovedPartnerCompany).not.toBeNull();
      expect(result.softRemovedPartnerCompany.uuid).toEqual(
        partnerCompanyList[0].uuid,
      );
      expect(result.softRemovedPartnerCompany.deletedAt).not.toBeNull();
      expect(result.softRemovedPartnerCompany.uuid).toEqual(
        partnerCompanyPermissions[0].partnerCompany,
      );
      expect(afterDeleted).toBeNull();
      expect(
        afterDeletedExistPartnerCompanyInContractor.find(
          (partnerCompany) =>
            partnerCompany.uuid === partnerCompanyList[0].uuid,
        ),
      ).not.toBeDefined();
      expect(
        afterDeletedExistPartnerCompanyInContractor.find(
          (partnerCompany) =>
            partnerCompany.uuid === partnerCompanyList[1].uuid,
        ),
      ).toBeDefined();
    });
  });
  describe(`${PartnerCompaniesService.name} updatePartnerCompany spec`, () => {
    let user;
    let partnerCompany;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
      const body = new CreatePartnerCompanyBodyDto();
      body.name = '(주)모리';
      body.businessRegisterNumber = '123-456-789';
      const params = new CreatePartnerCompanyDto();
      params.body = body;
      params.ownerUUID = user.uuid;
      partnerCompany = await service.createPartnerCompany(params);
    });
    describe(`not queryRunner`, () => {
      it(`should return success update partner company`, async () => {
        const params = new UpdatePartnerCompanyDto();
        params.address = '서울 강남구';
        params.latitude = 37.5283169;
        params.longitude = 126.9294254;
        const result = await service.updatePartnerCompany(params);
        Object.entries(params).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });

        const mongoPartnerCompany = await partnerCompanyModel.findOne({
          uuid: partnerCompany.uuid,
        });
        expect(mongoPartnerCompany.partnerCompanyCoordinated).toBeDefined();
        expect(mongoPartnerCompany.partnerCompanyCoordinated).not.toBeNull();
        expect(
          mongoPartnerCompany.partnerCompanyCoordinated.coordinates,
        ).toBeDefined();
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success update partner company`, async () => {
        const params = new UpdatePartnerCompanyDto();
        params.address = '서울 강남구';
        params.latitude = 37.5283169;
        params.longitude = 126.9294254;
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.updatePartnerCompany(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(params).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });

        const mongoPartnerCompany = await partnerCompanyModel.findOne({
          uuid: partnerCompany.uuid,
        });
        expect(mongoPartnerCompany.partnerCompanyCoordinated).toBeDefined();
        expect(mongoPartnerCompany.partnerCompanyCoordinated).not.toBeNull();
        expect(
          mongoPartnerCompany.partnerCompanyCoordinated.coordinates,
        ).toBeDefined();
      });
    });
  });
});
