import { BadRequestException, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Queue } from 'bullmq';
import { app } from 'firebase-admin';
import Redis from 'ioredis';
import mongoose, { Model } from 'mongoose';
import { join } from 'path';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { AwsModule } from '../../aws/aws.module';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import {
  APPROVAL_ITEMS_REPOSITORY,
  APPROVAL_LINES_REPOSITORY,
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
  PROFILES_REPOSITORY,
  REDIS,
  TEAMS_REPOSITORY,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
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
import { APPROVAL_LINE_MAX_LENGTH_CONSTANT } from '../../constants/VarcharConstants';
import { DatabaseModule } from '../../database/database.module';
import { approvalLinesProviders } from '../../group-providers/approval-lines.providers';
import { contractorPermissionsProviders } from '../../group-providers/contractor-permissions.providers';
import { contractorsProviders } from '../../group-providers/contractors.providers';
import { documentsProviders } from '../../group-providers/documents.providers';
import { partnerCompaniesProviders } from '../../group-providers/partner-companies.providers';
import { partnerCompanyPermissionProfilesProviders } from '../../group-providers/partner-company-permission-profiles.providers';
import { partnerCompanyPermissionsProviders } from '../../group-providers/partner-company-permissions.providers';
import { permissionsProviders } from '../../group-providers/permissions.providers';
import { tongPlacePermissionProfilesProviders } from '../../group-providers/tong-place-permission-profiles.providers';
import { tongPlacePermissionsProviders } from '../../group-providers/tong-place-permissions.providers';
import { tongPlacesProviders } from '../../group-providers/tong-places.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { RemoLogger } from '../../logger/RemoLogger';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { RedisService } from '../../redis/redis.service';
import { PERMISSION_STATE } from '../../settings/QuotaManager';
import { createTestUser, delay } from '../../utils/TestUtil';
import { ApprovalItem } from '../approval-items/entities/approval-item.entity';
import {
  ApprovalItem as ApprovalItemSchema,
  ApprovalItemDocument,
} from '../approval-items/schemas/approval-item.schema';
import { ContractorJobTitle } from '../contractor-job-titles/entities/contractor-job-title.entity';
import { contractorPermissionProfilesProvider } from '../contractor-permission-profiles/contractor-permission-profiles.provider';
import { ContractorPermissionProfile } from '../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorPermission } from '../contractor-permissions/entities/contractor-permission.entity';
import { ContractorTeam } from '../contractor-teams/entities/contractor-team.entity';
import { ContractorsService } from '../contractors/contractors.service';
import {
  CreateContractorBodyDto,
  CreateContractorDto,
} from '../contractors/dto/create-contractor.dto';
import { Contractor } from '../contractors/entities/contractor.entity';
import {
  ContractorDocument,
  ContractorSchema,
} from '../contractors/schemas/contractor.schema';
import {
  FirstRiskAssessmentDocument,
  FirstRiskAssessmentDocumentDocument,
} from '../documents/schemas/first-risk-assessment-document.schema';
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from '../documents/schemas/risk-assessment-document.schema';
import { GlobalHttpModule } from '../http.module';
import { JobTitle } from '../job-titles/entities/job-title.entity';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import {
  CreatePartnerCompanyBodyDto,
  CreatePartnerCompanyDto,
} from '../partner-companies/dto/create-partner-company.dto';
import { PartnerCompany } from '../partner-companies/entities/partner-company.entity';
import { PartnerCompaniesService } from '../partner-companies/partner-companies.service';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../partner-companies/schemas/partner-company.schema';
import { PartnerCompanyJoinToTongPlace } from '../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyPermissionProfile } from '../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyPermission } from '../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyTeam } from '../partner-company-teams/entities/partner-company-team.entity';
import {
  CreateContractorPermissionProfileDto,
  CreatePartnerCompanyPermissionProfileDto,
  CreateTongPlacePermissionProfileDto,
} from '../permissions/dto/create-permission-profile.dto';
import {
  CreateContractorPermissionDto,
  CreatePartnerCompanyPermissionDto,
  CreateTongPlacePermissionDto,
} from '../permissions/dto/create-permission.dto';
import { GetApprovalLineAuthorizedPersonQueryDto } from '../permissions/dto/getPermissionProfileByKeywordQuery.dto';
import { PermissionsService } from '../permissions/permissions.service';
import { Profile } from '../profiles/entities/profile.entity';
import { AttendanceProcessor } from '../scehdule-queue/attendance.processor';
import { FCMProcessor } from '../scehdule-queue/fcm.processor';
import { InitializationProcessor } from '../scehdule-queue/initialization.processor';
import { PaymentProcessor } from '../scehdule-queue/payment.processor';
import { ScheduleQueueModule } from '../scehdule-queue/schedule-queue.module';
import { TongPlaceStateProcessor } from '../scehdule-queue/tong-place-state.processor';
import { UserRemoveProcessor } from '../scehdule-queue/user-remove.processor';
import { Team } from '../teams/entities/team.entity';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { ATTENDANCE_COMPANY_TYPE } from '../tong-place-attendance-infos/enum/affiliated-company-type';
import { TongPlaceJobTitle } from '../tong-place-job-titles/entities/tong-place-job-title.entity';
import { TongPlacePermissionProfile } from '../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlacePermission } from '../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlaceTeam } from '../tong-place-teams/entities/tong-place-team.entity';
import {
  CreateTongPlaceBodyDto,
  CreateTongPlaceDto,
} from '../tong-places/dto/create-tong-place.dto';
import { FindTongPlaceDto } from '../tong-places/dto/find-tong-place.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { TONG_PLACE_CONTRACTOR } from '../tong-places/enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../tong-places/enum/tong-place-industry.enum';
import { TONG_PLACE_TYPE } from '../tong-places/enum/tong-place-type.enum';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../tong-places/schemas/tongPlace.schema';
import { TongPlacesService } from '../tong-places/tong-places.service';
import { User } from '../users/entities/user.entity';
import { USER_TYPE } from '../users/enum/user-type.enum';
import { UsersController } from '../users/users.controller';
import { ApprovalLinesController } from './approval-lines.controller';
import { ApprovalLinesModule } from './approval-lines.module';
import { ApprovalLineWithRelationSelect } from './constants/approval-line.relation-select';
import { CreateApprovalLineWithApprovalItemsDto } from './dto/create-approval-line.dto';
import {
  FindApprovalLineDto,
  FindApprovalLineQueryDto,
} from './dto/find-approval-line.dto';
import { UpdatePinStateApprovalLineDto } from './dto/update-approval-line.dto';
import { ApprovalLine } from './entities/approval-line.entity';
import { APPROVAL_LINE_CATEGORY } from './enum/approval-line-category.enum';
import {
  ApprovalLine as ApprovalLineSchema,
  ApprovalLineDocument,
} from './schemas/approval-line.schema';
import { createApprovalLineBodyCheck } from './utils/create-approval-line-body-check';
import App = app.App;

describe('ApprovalLinesController', () => {
  let controller: ApprovalLinesController;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let usersController: UsersController;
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
  let redisService: RedisService;
  let multerService: MulterService;
  let contractorsService: ContractorsService;
  let partnerCompaniesService: PartnerCompaniesService;
  let tongPlacesService: TongPlacesService;
  let permissionsService: PermissionsService;

  let approvalLinesRepository: Repository<ApprovalLine>;
  let approvalItemsRepository: Repository<ApprovalItem>;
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
  let teamsRepository: Repository<Team>;
  let tongPlaceJobTitlesRepository: Repository<TongPlaceJobTitle>;
  let contractorJobTitlesRepository: Repository<ContractorJobTitle>;
  let jobTitlesRepository: Repository<JobTitle>;
  let tongPlaceTeamsRepository: Repository<TongPlaceTeam>;
  let partnerCompanyTeamsRepository: Repository<PartnerCompanyTeam>;
  let contractorTeamsRepository: Repository<ContractorTeam>;
  let joinsRepository: Repository<PartnerCompanyJoinToTongPlace>;

  let approvalItemModel: Model<ApprovalItemDocument>;
  let approvalLineModel: Model<ApprovalLineDocument>;
  let riskAssessmentModel: Model<RiskAssessmentDocumentDocument>;
  let firstRiskAssessmentModel: Model<FirstRiskAssessmentDocumentDocument>;
  let contractorModel: Model<ContractorDocument>;
  let partnerCompanyModel: Model<PartnerCompanyDocument>;
  let tongPlaceModel: Model<TongPlaceDocument>;
  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [ApprovalLinesController, UsersController],
      providers: [
        ...approvalLinesProviders,
        ...usersProviders,
        ...contractorsProviders,
        ...contractorPermissionsProviders,
        ...contractorPermissionProfilesProvider,
        ...partnerCompaniesProviders,
        ...partnerCompanyPermissionsProviders,
        ...partnerCompanyPermissionProfilesProviders,
        ...tongPlacesProviders,
        ...tongPlacePermissionsProviders,
        ...tongPlacePermissionProfilesProviders,
        ...permissionsProviders,
        ...documentsProviders,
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
        RemoLoggerModule.register(new Logger(ApprovalLinesModule.name)),
        GlobalHttpModule,
        AwsModule,
        ScheduleQueueModule.register(),
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    await module.init();

    controller = module.get<ApprovalLinesController>(ApprovalLinesController);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    usersController = module.get<UsersController>(UsersController);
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
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    contractorsService = module.get<ContractorsService>(ContractorsService);
    partnerCompaniesService = module.get<PartnerCompaniesService>(
      PartnerCompaniesService,
    );
    tongPlacesService = module.get<TongPlacesService>(TongPlacesService);
    permissionsService = module.get<PermissionsService>(PermissionsService);

    approvalLinesRepository = module.get<Repository<ApprovalLine>>(
      APPROVAL_LINES_REPOSITORY,
    );
    approvalItemsRepository = module.get<Repository<ApprovalItem>>(
      APPROVAL_ITEMS_REPOSITORY,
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
    >(TONG_PLACE_PERMISSIONS_REPOSITORY);
    jobTitlesRepository = module.get<Repository<JobTitle>>(
      JOB_TITLES_REPOSITORY,
    );
    teamsRepository = module.get<Repository<Team>>(TEAMS_REPOSITORY);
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
    approvalItemModel = module.get<Model<ApprovalItemDocument>>(
      ApprovalItemSchema.getModelInjectName(),
    );
    approvalLineModel = module.get<Model<ApprovalLineDocument>>(
      ApprovalLineSchema.getModelInjectName(),
    );
    riskAssessmentModel = module.get<Model<RiskAssessmentDocumentDocument>>(
      RiskAssessmentDocument.getModelInjectName(),
    );
    firstRiskAssessmentModel = module.get<
      Model<FirstRiskAssessmentDocumentDocument>
    >(FirstRiskAssessmentDocument.getModelInjectName());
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
      approvalItemModel.deleteMany({ _id: { $ne: null } }),
      approvalLineModel.deleteMany({ _id: { $ne: null } }),
      firstRiskAssessmentModel.deleteMany({ _id: { $ne: null } }),
      riskAssessmentModel.deleteMany({ _id: { $ne: null } }),
    ]);

    // job title & join
    await joinsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlaceJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorJobTitlesRepository.delete({ uuid: Not(IsNull()) });
    await contractorPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await contractorPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyPermissionProfilesRepository.delete({
      uuid: Not(IsNull()),
    });
    await partnerCompanyPermissionsRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionProfilesRepository.delete({ uuid: Not(IsNull()) });
    await tongPlacePermissionsRepository.delete({ uuid: Not(IsNull()) });
    await approvalItemsRepository.delete({ uuid: Not(IsNull()) });
    await approvalLinesRepository.delete({ uuid: Not(IsNull()) });

    // team
    await tongPlaceTeamsRepository.delete({ uuid: Not(IsNull()) });
    await partnerCompanyTeamsRepository.delete({ uuid: Not(IsNull()) });
    await contractorTeamsRepository.delete({ uuid: Not(IsNull()) });

    // resource
    await teamsRepository.delete({ uuid: Not(IsNull()) });
    await jobTitlesRepository.delete({ uuid: Not(IsNull()) });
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

  describe(`${ApprovalLinesController.name} createApprovalLine spec`, () => {
    const dataSize = 5;
    let userList;
    let tongPlace;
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
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);
    });
    describe(`createApprovalLineBodyCheck`, () => {
      it(`throw BadRequestException not include resourceUUID`, () => {
        const body = new CreateApprovalLineWithApprovalItemsDto({
          category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
          name: '세팅1',
          approvalItems: Array.from({ length: dataSize }, (k, v) => {
            return {
              sequenceNo: v,
              approvalItemPosition: `안전팀장${v}`,
              workersRepresentationStatus: false,
              userUUID: userList[v].uuid,
            };
          }),
        });

        let isError = null;
        try {
          createApprovalLineBodyCheck(body);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID or partnerCompanyUUID is required.`,
        );
      });
      it(`throw BadRequestException include all resourceUUID`, () => {
        const body = new CreateApprovalLineWithApprovalItemsDto({
          category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
          name: '세팅1',
          contractorUUID: 'contractorUUID',
          partnerCompanyUUID: 'partnerCompanyUUID',
          approvalItems: Array.from({ length: dataSize }, (k, v) => {
            return {
              sequenceNo: v,
              approvalItemPosition: `안전팀장${v}`,
              workersRepresentationStatus: false,
              userUUID: userList[v].uuid,
            };
          }),
        });

        let isError = null;
        try {
          createApprovalLineBodyCheck(body);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} only contractorUUID or partnerCompanyUUID is required.`,
        );
      });
      it(`throw BadRequestException approvalItems length under 2`, () => {
        const body = new CreateApprovalLineWithApprovalItemsDto({
          category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
          name: '세팅1',
          contractorUUID: 'contractorUUID',
          approvalItems: Array.from({ length: 1 }, (k, v) => {
            return {
              sequenceNo: v,
              approvalItemPosition: `안전팀장${v}`,
              workersRepresentationStatus: false,
              userUUID: userList[v].uuid,
            };
          }),
        });

        let isError = null;
        try {
          createApprovalLineBodyCheck(body);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} approval item need at least two people.`,
        );
      });
      it(`category RISK_ASSESSMENT`, () => {
        const body = new CreateApprovalLineWithApprovalItemsDto({
          category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
          name: '세팅1',
          contractorUUID: 'contractorUUID',
          approvalItems: Array.from({ length: 8 }, (k, v) => {
            return {
              sequenceNo: v,
              approvalItemPosition: `안전팀장${v}`,
              workersRepresentationStatus: false,
              userUUID: userList[v % dataSize].uuid,
            };
          }),
        });

        let isError = null;
        try {
          createApprovalLineBodyCheck(body);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.category} approval item maximum of seven people.`,
        );
      });
      it(`category TBM`, () => {
        const body = new CreateApprovalLineWithApprovalItemsDto({
          category: APPROVAL_LINE_CATEGORY.TBM,
          name: '세팅1',
          contractorUUID: 'contractorUUID',
          approvalItems: Array.from({ length: 4 }, (k, v) => {
            return {
              sequenceNo: v,
              approvalItemPosition: `안전팀장${v}`,
              workersRepresentationStatus: false,
              userUUID: userList[v].uuid,
            };
          }),
        });

        let isError = null;
        try {
          createApprovalLineBodyCheck(body);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.category} approval item maximum of three people.`,
        );
      });
      it(`category SAFETY_EDUCATION`, () => {
        const body = new CreateApprovalLineWithApprovalItemsDto({
          category: APPROVAL_LINE_CATEGORY.SAFETY_EDUCATION,
          name: '세팅1',
          contractorUUID: 'contractorUUID',
          approvalItems: Array.from({ length: 4 }, (k, v) => {
            return {
              sequenceNo: v,
              approvalItemPosition: `안전팀장${v}`,
              workersRepresentationStatus: false,
              userUUID: userList[v].uuid,
            };
          }),
        });

        let isError = null;
        try {
          createApprovalLineBodyCheck(body);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(BadRequestException);
        expect(isError.message).toEqual(
          `${BAD_REQUEST_RESPONSE_MESSAGE} ${body.category} approval item maximum of three people.`,
        );
      });
    });
    it(`should return success create approvalLine (first approvalLine pinState true)`, async () => {
      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const body = new CreateApprovalLineWithApprovalItemsDto({
        category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
        name: '세팅1',
        contractorUUID: 'contractorUUID',
        approvalItems: Array.from({ length: dataSize }, (k, v) => {
          return {
            sequenceNo: v,
            approvalItemPosition: `안전팀장${v}`,
            workersRepresentationStatus: false,
            userUUID: userList[v].uuid,
          };
        }),
      });

      const result = await controller.createApprovalLine(params, body);
      Object.entries(body).forEach(([key, value]) => {
        if (key === 'approvalItems' || key.includes('UUID')) return;
        expect(result[key]).toEqual(value);
      });
      expect(result.pinState).toBeTruthy();
      result.approvalItemList.forEach((item: ApprovalItem, idx) => {
        expect(item.sequenceNo).toEqual(body.approvalItems[idx].sequenceNo);
        expect(item.approvalItemPosition).toEqual(
          body.approvalItems[idx].approvalItemPosition,
        );
        expect(item.workersRepresentationStatus).toEqual(
          body.approvalItems[idx].workersRepresentationStatus,
        );
        expect(item.profile).toBeDefined();
      });
    });
    it(`should return success create approvalLine (not first approvalLine pinState false)`, async () => {
      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const body = new CreateApprovalLineWithApprovalItemsDto({
        category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
        name: '세팅1',
        contractorUUID: 'contractorUUID',
        approvalItems: Array.from({ length: dataSize }, (k, v) => {
          return {
            sequenceNo: v,
            approvalItemPosition: `안전팀장${v}`,
            workersRepresentationStatus: false,
            userUUID: userList[v].uuid,
          };
        }),
      });
      await controller.createApprovalLine(params, body);
      body.name = '세팅2';
      const result = await controller.createApprovalLine(params, body);
      Object.entries(body).forEach(([key, value]) => {
        if (key === 'approvalItems' || key.includes('UUID')) return;
        expect(result[key]).toEqual(value);
      });
      expect(result.pinState).toBeFalsy();
    });
    it(`throw BadRequestException approval line over 3 counts`, async () => {
      const approvalLineList = [];
      const tasks = Array.from(
        { length: APPROVAL_LINE_MAX_LENGTH_CONSTANT + 1 },
        (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: '세팅1',
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        },
      );
      for (const task of tasks) {
        const line = await task;
        approvalLineList.push(line);
      }

      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const body = new CreateApprovalLineWithApprovalItemsDto({
        category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
        name: '세팅1',
        pinState: false,
        contractorUUID: 'contractorUUID',
        approvalItems: Array.from({ length: dataSize }, (k, v) => {
          return {
            sequenceNo: v,
            approvalItemPosition: `안전팀장${v}`,
            workersRepresentationStatus: false,
            userUUID: userList[4].uuid,
          };
        }),
      });

      let isError = null;
      try {
        await controller.createApprovalLine(params, body);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} approval line can set up to ${APPROVAL_LINE_MAX_LENGTH_CONSTANT} counts.`,
      );
    });
  });
  describe(`${ApprovalLinesController.name} searchAuthorizedPersonPermissionProfile spec`, () => {
    const dataSize = 10;
    let userList;
    let contractor;
    let partnerCompany;
    let tongPlace;
    let contractorPermissionList;
    let partnerCompanyPermissionList;
    let tongPlacePermissionList;
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `0101111222${v}`,
          );
        }),
      );

      const contractorBody = new CreateContractorBodyDto();
      contractorBody.name = '(주)리모';
      contractorBody.businessRegisterNumber = '123-56-78944';
      const contractorParams = new CreateContractorDto();
      contractorParams.body = contractorBody;
      contractorParams.ownerUUID = userList[0].user.uuid;
      contractor = await contractorsService.createContractor(contractorParams);

      const partnerCompanyBody = new CreatePartnerCompanyBodyDto();
      partnerCompanyBody.name = '(주)모리';
      partnerCompanyBody.businessRegisterNumber = '987654321';
      const partnerCompanyParams = new CreatePartnerCompanyDto();
      partnerCompanyParams.body = partnerCompanyBody;
      partnerCompanyParams.ownerUUID = userList[0].user.uuid;
      partnerCompany = await partnerCompaniesService.createPartnerCompany(
        partnerCompanyParams,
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
      createTongPlaceParams.ownerUUID = userList[0].user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(
        createTongPlaceParams,
      );

      contractorPermissionList = await Promise.all(
        Array.from({ length: dataSize / 2 }, (k, v) => {
          return permissionsService.contractorPermissionAndPermissionProfile(
            new CreateContractorPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: USER_TYPE.COMMON_MEMBER,
              userUUID: userList[v].user.uuid,
              contractorUUID: contractor.uuid,
            }),
            new CreateContractorPermissionProfileDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: userList[v].user.uuid,
              contractorUUID: contractor.uuid,
            }),
          );
        }),
      );
      partnerCompanyPermissionList = await Promise.all(
        Array.from({ length: dataSize - 3 }, (k, v) => {
          return permissionsService.partnerCompanyPermissionAndPermissionProfile(
            new CreatePartnerCompanyPermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: USER_TYPE.COMMON_MEMBER,
              userUUID: userList[v].user.uuid,
              partnerCompanyUUID: partnerCompany.uuid,
            }),
            new CreatePartnerCompanyPermissionProfileDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: userList[v].user.uuid,
              partnerCompanyUUID: partnerCompany.uuid,
            }),
          );
        }),
      );
      tongPlacePermissionList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return permissionsService.tongPlacePermissionAndPermissionProfile(
            new CreateTongPlacePermissionDto({
              state: PERMISSION_STATE.ALLOWED,
              role: USER_TYPE.COMMON_MEMBER,
              userUUID: userList[v].user.uuid,
              tongPlaceUUID: tongPlace.uuid,
            }),
            new CreateTongPlacePermissionProfileDto({
              state: PERMISSION_STATE.ALLOWED,
              userUUID: userList[v].user.uuid,
              tongPlaceUUID: tongPlace.uuid,
              contractorUUID: contractor.uuid,
            }),
          );
        }),
      );
    });
    it(`should return success get tong place permission profile`, async () => {
      const query = new GetApprovalLineAuthorizedPersonQueryDto();
      query.page = 1;
      query.count = 20;
      query.tongPlaceUUID = tongPlace.uuid;
      query.resourceType = ATTENDANCE_COMPANY_TYPE.CONTRACTOR;
      query.resourceUUID = contractor.uuid;
      let result = await controller.searchAuthorizedPersonPermissionProfile(
        query,
      );
      expect(result.count).toEqual(dataSize / 2);
      result.contractorPermissionProfile.forEach((item) => {
        expect(item).toBeInstanceOf(ContractorPermissionProfile);
      });

      query.resourceType = ATTENDANCE_COMPANY_TYPE.PARTNER_COMPANY;
      query.resourceUUID = partnerCompany.uuid;
      result = await controller.searchAuthorizedPersonPermissionProfile(query);
      expect(result.count).toEqual(dataSize - 3);
      result.partnerCompanyPermissionProfile.forEach((item) => {
        expect(item).toBeInstanceOf(PartnerCompanyPermissionProfile);
      });
    });
  });
  describe(`${ApprovalLinesController.name} findTongPlaceApprovalLine spec`, () => {
    const dataSize = 3;
    let userList;
    let tongPlace;
    let tongPlace2;
    let approvalLineList;
    beforeEach(async () => {
      userList = await Promise.all(
        Array.from({ length: dataSize }, (k, v) => {
          return createTestUser(
            usersController,
            multerService,
            redisService,
            true,
            `0101111222${v}`,
          );
        }),
      );

      const body = new CreateTongPlaceBodyDto();
      body.industryClassification = TONG_PLACE_INDUSTRY.INDUSTRY;
      body.name = '강서23 마포 상암';
      body.placeImg = 'image.png';
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = userList[0].user.uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      body.name = '성북';
      body.address = '서울 성북구';
      tongPlace2 = await tongPlacesService.createTongPlace(params);

      approvalLineList = await Promise.all([
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: `세팅${v + 1}`,
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].user.uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: `세팅${v + 1}`,
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].user.uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace2.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: `세팅${v + 1}`,
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].user.uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
      ]);
    });
    it(`should return success find tong place approval line`, async () => {
      const allApprovalLine = await approvalLinesRepository.find({
        select: ApprovalLineWithRelationSelect,
      });
      expect(allApprovalLine).toHaveLength(dataSize * 3);
      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const query = new FindApprovalLineQueryDto({
        contractorUUID: 'contractorUUID',
      });
      const result = await controller.findTongPlaceApprovalLine(params, query);
      expect(result).toHaveLength(dataSize * 2);
      result.forEach((item) => {
        expect(item.approvalItemList).toBeDefined();
        item.approvalItemList.forEach((item) => {
          expect(item.profile).toBeInstanceOf(Profile);
        });
      });
    });
    it(`should return success find tong place approval line with query`, async () => {
      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const query = new FindApprovalLineQueryDto({
        category: APPROVAL_LINE_CATEGORY.TBM,
        contractorUUID: 'contractorUUID',
      });
      const result = await controller.findTongPlaceApprovalLine(params, query);
      expect(result).toHaveLength(dataSize);
    });
    it(`throw BadRequestException`, async () => {
      const params = new FindTongPlaceDto({
        tongPlaceUUID: tongPlace.uuid,
      });
      const query = new FindApprovalLineQueryDto({
        category: APPROVAL_LINE_CATEGORY.TBM,
      });

      let isError = null;
      try {
        await controller.findTongPlaceApprovalLine(params, query);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} contractorUUID or partnerCompanyUUID is required.`,
      );
    });
  });
  describe(`${ApprovalLinesController.name} updatePinStateApprovalLine spec`, () => {
    const dataSize = 3;
    let userList;
    let tongPlace;
    let approvalLineList;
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
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      await Promise.all([
        ...Array.from({ length: 1 }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: '세팅1',
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
        ...Array.from({ length: 1 }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: '세팅1',
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
      ]);
      await Promise.all([
        ...Array.from({ length: dataSize - 1 }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: '세팅1',
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
        ...Array.from({ length: dataSize - 1 }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: '세팅1',
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
      ]);
      approvalLineList = await approvalLinesRepository.find({
        order: { category: 'ASC', pinState: 'ASC' },
      });
    });
    it(`should return success update approval line pin state`, async () => {
      const params = new UpdatePinStateApprovalLineDto({
        approvalLineUUID: approvalLineList[0].uuid,
        tongPlaceUUID: tongPlace.uuid,
        pinState: true,
      });
      const result = await controller.updatePinStateApprovalLine(params);
      expect(result.uuid).toEqual(params.approvalLineUUID);
      expect(result.pinState).toEqual(params.pinState);
    });
    it(`BadRequestException one approval line must be pinned`, async () => {
      const params = new UpdatePinStateApprovalLineDto({
        approvalLineUUID: approvalLineList[2].uuid,
        tongPlaceUUID: tongPlace.uuid,
        pinState: false,
      });
      let isError = null;
      try {
        await controller.updatePinStateApprovalLine(params);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(BadRequestException);
      expect(isError.message).toEqual(
        `${BAD_REQUEST_RESPONSE_MESSAGE} one approval line must be pinned.`,
      );
    });
  });
  describe(`${ApprovalLinesController.name} deleteApprovalLine spec`, () => {
    const dataSize = 3;
    let userList;
    let tongPlace;
    let approvalLineList;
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
      body.placeClassification = TONG_PLACE_CONTRACTOR.NONE;
      body.affiliatedCompany = '(주)리모소속';
      body.constructionStartDate = new Date('2023-12-13');
      body.constructionEndDate = new Date('2024-10-01');
      body.address = '서울특별시 강남구';
      body.addressDetail = '테헤란로77길';
      body.tongPlaceNumber = '070-2481-7821';
      body.constructionType = TONG_PLACE_TYPE.CIVIL_ENGINEERING;
      body.constructionAmount = 15;
      const params = new CreateTongPlaceDto();
      params.body = body;
      params.ownerUUID = userList[0].uuid;
      tongPlace = await tongPlacesService.createTongPlace(params);

      approvalLineList = await Promise.all([
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT,
            name: '세팅1',
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
        ...Array.from({ length: dataSize }, (k, v) => {
          const params = new FindTongPlaceDto({
            tongPlaceUUID: tongPlace.uuid,
          });
          const body = new CreateApprovalLineWithApprovalItemsDto({
            category: APPROVAL_LINE_CATEGORY.TBM,
            name: '세팅1',
            pinState: false,
            contractorUUID: 'contractorUUID',
            approvalItems: Array.from({ length: dataSize }, (k, v) => {
              return {
                sequenceNo: v,
                approvalItemPosition: `안전팀장${v}`,
                workersRepresentationStatus: false,
                userUUID: userList[v].uuid,
              };
            }),
          });
          return controller.createApprovalLine(params, body);
        }),
      ]);
    });
    it(`should return success remove approval line`, async () => {
      const params = new FindApprovalLineDto({
        approvalLineUUID: approvalLineList[3].uuid,
        tongPlaceUUID: tongPlace.uuid,
      });
      const result = await controller.deleteApprovalLineByContractor(params);
      expect(result.uuid).toEqual(params.approvalLineUUID);
      expect(result.deletedAt).not.toBeNull();
      const approvalLine = await approvalLinesRepository.find();
      expect(approvalLine).toHaveLength(dataSize * 2 - 1);
      const approvalItem = await approvalItemsRepository.find();
      expect(approvalItem).toHaveLength(dataSize * dataSize * 2 - dataSize);
    });
  });
});
