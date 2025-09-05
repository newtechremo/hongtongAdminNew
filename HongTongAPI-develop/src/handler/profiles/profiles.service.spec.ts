import { Test, TestingModule } from '@nestjs/testing';
import { ProfilesService } from './profiles.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import {
  DATA_SOURCE,
  PROFILES_REPOSITORY,
  REDIS,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { Profile } from './entities/profile.entity';
import { ForbiddenException, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { ProfilesController } from './profiles.controller';
import { ProfilesModule } from './profiles.module';
import { RemoLogger } from '../../logger/RemoLogger';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { ProfileInitializeDto } from './dto/profile-initialize.dto';
import { CreateAccountDto } from '../users/dto/create-account.dto';
import { SetPasswordDto } from '../users/dto/set-password.dto';
import {
  FORBIDDEN_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { USER_STATE } from '../users/enum/user-state.enum';
import { SignatureInitializeDto } from './dto/signature-initialize.dto';
import { TermsOfServiceAgreementDto } from '../users/dto/terms-of-service-agreement.dto';
import { UsersController } from '../users/users.controller';
import { GENDER_ENUM } from '../../settings/QuotaManager';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { generateUUID } from '../../utils/UUIDUtils';
import { Redis } from 'ioredis';
import { RedisService } from '../../redis/redis.service';
import { createTestUser } from '../../utils/TestUtil';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { MulterService } from '../../aws/multerStorageService/MulterStorageService';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import {
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  EMERGENCY_CONTACT_RELATION_ENUM,
  WEEKLY_DRINKING_ENUM,
} from './enum/profile.enum';
import { AwsModule } from '../../aws/aws.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('ProfilesService', () => {
  let service: ProfilesService;
  let module: TestingModule;
  let dataSource: DataSource;
  let logger: RemoLogger;
  let redis: Redis;
  let redisService: RedisService;
  let multerService: MulterService;
  let usersService: UsersService;
  let usersController: UsersController;

  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [ProfilesController, UsersController],
      providers: [...profilesProviders, ...usersProviders],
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
        RemoLoggerModule.register(new Logger(ProfilesModule.name)),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<ProfilesService>(ProfilesService);
    dataSource = module.get<DataSource>(DATA_SOURCE);
    logger = module.get<RemoLogger>(RemoLogger);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    multerService = module.get<MulterService>(MulterService);
    usersService = module.get<UsersService>(UsersService);
    usersController = module.get<UsersController>(UsersController);

    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });

    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${ProfilesService.name} profileInitialize spec`, () => {
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      await usersService.createAccount(createParams);
    });
    describe(`not queryRunner`, () => {
      it(`should return initialized profile`, async () => {
        const accountInitializeParam = new SetPasswordDto();
        accountInitializeParam.password = '123456';
        accountInitializeParam.phone = '01011112222';
        await usersService.setPassword(accountInitializeParam);

        const params = new ProfileInitializeDto();
        params.phone = '01011112222';
        params.locale = 'ko-KR';
        params.name = '김리모';
        params.birthDay = new Date('1999-01-01');
        params.gender = GENDER_ENUM.WOMAN;
        params.nationality = '한국';
        const result = await service.profileInitialize(params);
        expect(result.profile).toBeDefined();
        expect(result.phone).toEqual(result.profile.phone);
        expect(result.state).toEqual(USER_STATE.PROFILE_SETTING_INITIALIZED);
        expect(result.password).not.toBeDefined();
      });
      it(`should return NotFoundException`, async () => {
        const params = new ProfileInitializeDto();
        params.phone = '01011112223';
        params.locale = 'ko-KR';
        params.name = '김리모';
        params.birthDay = new Date('1999-01-01');
        params.gender = GENDER_ENUM.WOMAN;
        params.nationality = '한국';
        let isError = null;
        try {
          await service.profileInitialize(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return ForbiddenException`, async () => {
        const params = new ProfileInitializeDto();
        params.phone = '01011112222';
        params.locale = 'ko-KR';
        params.name = '김리모';
        params.birthDay = new Date('1999-01-01');
        params.gender = GENDER_ENUM.WOMAN;
        params.nationality = '한국';
        let isError = null;
        try {
          await service.profileInitialize(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ForbiddenException);
        expect(isError.message).toEqual(
          `${FORBIDDEN_RESPONSE_MESSAGE} set password is required.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return initialized profile`, async () => {
        const accountInitializeParam = new SetPasswordDto();
        accountInitializeParam.password = '123456';
        accountInitializeParam.phone = '01011112222';
        await usersService.setPassword(accountInitializeParam);

        const params = new ProfileInitializeDto();
        params.phone = '01011112222';
        params.locale = 'ko-KR';
        params.name = '김리모';
        params.birthDay = new Date('1999-01-01');
        params.gender = GENDER_ENUM.WOMAN;
        params.nationality = '한국';
        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.profileInitialize(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.profile).toBeDefined();
        expect(result.phone).toEqual(result.profile.phone);
        expect(result.state).toEqual(USER_STATE.PROFILE_SETTING_INITIALIZED);
        expect(result.password).not.toBeDefined();
      });
      it(`should return NotFoundException`, async () => {
        const params = new ProfileInitializeDto();
        params.phone = '01011112223';
        params.locale = 'ko-KR';
        params.name = '김리모';
        params.birthDay = new Date('1999-01-01');
        params.gender = GENDER_ENUM.WOMAN;
        params.nationality = '한국';
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.profileInitialize(params, queryRunner);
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
      it(`should return ForbiddenException`, async () => {
        const params = new ProfileInitializeDto();
        params.phone = '01011112222';
        params.locale = 'ko-KR';
        params.name = '김리모';
        params.birthDay = new Date('1999-01-01');
        params.gender = GENDER_ENUM.WOMAN;
        params.nationality = '한국';
        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.profileInitialize(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(ForbiddenException);
        expect(isError.message).toEqual(
          `${FORBIDDEN_RESPONSE_MESSAGE} set password is required.`,
        );
      });
    });
  });
  describe(`${ProfilesService.name} signatureInitialize spec`, () => {
    beforeEach(async () => {
      const createParams = new CreateAccountDto();
      createParams.locale = 'ko-KR';
      createParams.phone = '01011112222';
      await usersService.createAccount(createParams);

      const accountInitializeParam = new SetPasswordDto();
      accountInitializeParam.password = '1234';
      accountInitializeParam.phone = '01011112222';
      await usersService.setPassword(accountInitializeParam);
    });
    describe(`not queryRunner`, () => {
      it(`should return success initialized signature`, async () => {
        const profileInitializeParams = new ProfileInitializeDto();
        profileInitializeParams.phone = '01011112222';
        profileInitializeParams.name = '김리모';
        profileInitializeParams.birthDay = new Date('1999-01-01');
        profileInitializeParams.gender = GENDER_ENUM.WOMAN;
        profileInitializeParams.nationality = '한국';
        await service.profileInitialize(profileInitializeParams);

        const termsOfServiceAgreementParams = new TermsOfServiceAgreementDto();
        termsOfServiceAgreementParams.phone = '01011112222';
        termsOfServiceAgreementParams.service = true;
        termsOfServiceAgreementParams.privacy = true;
        termsOfServiceAgreementParams.location = true;
        await usersService.termsOfServiceAgreement(
          termsOfServiceAgreementParams,
        );

        const params = new SignatureInitializeDto();
        params.phone = '01011112222';
        params.signature = 'signature.png';
        params.signature_thumbnail = 'signature_thumbnail.png';

        const result = await service.signatureInitialize(params);
        expect(result.phone).toEqual(params.phone);
        expect(result.state).toEqual(
          USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED,
        );
        Object.entries(params).forEach(([key, value]) => {
          expect(result.profile[key]).toEqual(value);
        });
        expect(result.password).not.toBeDefined();
      });
      it(`should return NotFoundException user`, async () => {
        const params = new SignatureInitializeDto();
        params.phone = '01011112223';
        params.signature = 'signature.png';
        params.signature_thumbnail = 'signature_thumbnail.png';

        let isError = null;
        try {
          await service.signatureInitialize(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return NotFoundException profile`, async () => {
        const params = new SignatureInitializeDto();
        params.phone = '01011112222';
        params.signature = 'signature.png';
        params.signature_thumbnail = 'signature_thumbnail.png';

        let isError = null;
        try {
          await service.signatureInitialize(params);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} profile.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return success initialized profile`, async () => {
        const profileInitializeParams = new ProfileInitializeDto();
        profileInitializeParams.phone = '01011112222';
        profileInitializeParams.name = '김리모';
        profileInitializeParams.birthDay = new Date('1999-01-01');
        profileInitializeParams.gender = GENDER_ENUM.WOMAN;
        profileInitializeParams.nationality = '한국';
        await service.profileInitialize(profileInitializeParams);

        const termsOfServiceAgreementParams = new TermsOfServiceAgreementDto();
        termsOfServiceAgreementParams.phone = '01011112222';
        termsOfServiceAgreementParams.service = true;
        termsOfServiceAgreementParams.privacy = true;
        termsOfServiceAgreementParams.location = true;
        await usersService.termsOfServiceAgreement(
          termsOfServiceAgreementParams,
        );

        const params = new SignatureInitializeDto();
        params.phone = '01011112222';
        params.signature = 'signature.png';
        params.signature_thumbnail = 'signature_thumbnail.png';

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return await service.signatureInitialize(params, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        expect(result.phone).toEqual(params.phone);
        expect(result.state).toEqual(
          USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED,
        );
        Object.entries(params).forEach(([key, value]) => {
          expect(result.profile[key]).toEqual(value);
        });
        expect(result.password).not.toBeDefined();
      });
      it(`should return NotFoundException user`, async () => {
        const params = new SignatureInitializeDto();
        params.phone = '01011112223';
        params.signature = 'signature.png';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.signatureInitialize(params, queryRunner);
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
      it(`should return NotFoundException profile`, async () => {
        const params = new SignatureInitializeDto();
        params.phone = '01011112222';
        params.signature = 'signature.png';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return await service.signatureInitialize(params, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} profile.`,
        );
      });
    });
  });
  describe(`${ProfilesService.name} updateProfile spec`, () => {
    let user;
    beforeEach(async () => {
      user = await createTestUser(usersController, multerService, redisService);
    });
    describe(`not queryRunner`, () => {
      it(`should return updated profile`, async () => {
        const userUUID = user.uuid;
        const param = new UpdateProfileDto();
        param.name = '박리모';
        param.birthDay = new Date('2000-01-01');
        param.gender = GENDER_ENUM.MAN;
        param.nationality = '일본';
        param.address = '서울 성북구';
        param.representativeIndustry = '목수';
        param.career = 3;
        param.emergencyContactName = '박미로';
        param.emergencyContactGender = GENDER_ENUM.WOMAN;
        param.emergencyContactRelation = EMERGENCY_CONTACT_RELATION_ENUM.딸;
        param.emergencyContactPhone = '01099999999';
        param.emergencyContactLocale = 'ko-KR';
        param.bloodType = BLOOD_TYPE_ENUM.A;
        param.dailySmoking = DAILY_SMOKING_ENUM.비흡연;
        param.weeklyDrinking = WEEKLY_DRINKING_ENUM['주 1~2회'];

        const result = await service.updateProfile(param, userUUID);
        Object.entries(param).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return NotFoundException`, async () => {
        const userUUID = generateUUID();
        const param = new UpdateProfileDto();
        param.name = '박리모';

        let isError = null;
        try {
          await service.updateProfile(param, userUUID);
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} profile.`,
        );
      });
    });
    describe(`queryRunner`, () => {
      it(`should return updated profile`, async () => {
        const userUUID = user.uuid;
        const param = new UpdateProfileDto();
        param.name = '박리모';
        param.birthDay = new Date('2000-01-01');
        param.gender = GENDER_ENUM.MAN;
        param.nationality = '일본';
        param.address = '서울 성북구';
        param.representativeIndustry = '목수';
        param.career = 3;
        param.emergencyContactName = '박미로';
        param.emergencyContactGender = GENDER_ENUM.WOMAN;
        param.emergencyContactRelation = EMERGENCY_CONTACT_RELATION_ENUM.딸;
        param.emergencyContactPhone = '01099999999';
        param.emergencyContactLocale = 'ko-KR';
        param.bloodType = BLOOD_TYPE_ENUM.A;
        param.dailySmoking = DAILY_SMOKING_ENUM.비흡연;
        param.weeklyDrinking = WEEKLY_DRINKING_ENUM['주 1~2회'];

        const result = await executeQueryWithTransaction(
          dataSource,
          async (queryRunner) => {
            return service.updateProfile(param, userUUID, queryRunner);
          },
          getSerializedErrorHandler(logger),
        );
        Object.entries(param).forEach(([key, value]) => {
          expect(result[key]).toEqual(value);
        });
      });
      it(`should return NotFoundException`, async () => {
        const userUUID = generateUUID();
        const param = new UpdateProfileDto();
        param.name = '박리모';

        let isError = null;
        try {
          await executeQueryWithTransaction(
            dataSource,
            async (queryRunner) => {
              return service.updateProfile(param, userUUID, queryRunner);
            },
            getSerializedErrorHandler(logger),
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(
          `${NOT_FOUND_RESPONSE_MESSAGE} profile.`,
        );
      });
    });
  });
});
