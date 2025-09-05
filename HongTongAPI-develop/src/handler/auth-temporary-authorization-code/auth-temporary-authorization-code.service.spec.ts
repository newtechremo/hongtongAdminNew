import { Test, TestingModule } from '@nestjs/testing';
import { AuthTemporaryAuthorizationCodeService } from './auth-temporary-authorization-code.service';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { AuthTemporaryAuthorizationCode } from './entities/auth-temporary-authorization-code.entity';
import {
  AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY,
  DATA_SOURCE,
  PROFILES_REPOSITORY,
  REDIS,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import {
  BadRequestException,
  ForbiddenException,
  GoneException,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { RemoLoggerModule } from '../../logger/RemoLogger.module';
import { AuthTemporaryAuthorizationCodeController } from './auth-temporary-authorization-code.controller';
import { AuthTemporaryAuthorizationCodeModule } from './auth-temporary-authorization-code.module';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { SensSendSMSResponseBodyTypeV2 } from './types/SensType';
import { AxiosResponse } from 'axios';
import { TooManyRequestException } from '../../exceptions/http/tooManyRequestException';
import { SendSmsParamsDto } from './dto/send-sms-dto';
import { CountryCode, parsePhoneNumber } from 'libphonenumber-js';
import { of } from 'rxjs';
import { CreateAuthTemporaryAuthorizationCodeDto } from './dto/create-auth-temporary-authorization-code.dto';
import {
  FORBIDDEN_RESPONSE_MESSAGE,
  INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { UpdateAuthTemporaryAuthorizationCodeDto } from './dto/update-auth-temporary-authorization-code.dto';
import { addMinutes } from 'date-fns';
import { AUTHORIZATION_PURPOSE_ENUM } from './enum/authorization-purpose.enum';
import { Redis } from 'ioredis';
import { CreateAccountDto } from '../users/dto/create-account.dto';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { USER_STATE } from '../users/enum/user-state.enum';
import { SetPasswordDto } from '../users/dto/set-password.dto';
import { ProfilesService } from '../profiles/profiles.service';
import { Profile } from '../profiles/entities/profile.entity';
import { ProfileInitializeDto } from '../profiles/dto/profile-initialize.dto';
import { GENDER_ENUM } from '../../settings/QuotaManager';
import { TermsOfServiceAgreementDto } from '../users/dto/terms-of-service-agreement.dto';
import { SignatureInitializeDto } from '../profiles/dto/signature-initialize.dto';
import { RedisService } from '../../redis/redis.service';
import { authTemporaryAuthorizationCodesProviders } from '../../group-providers/auth-temporary-authorization-code.providers';
import { usersProviders } from '../../group-providers/users.providers';
import { profilesProviders } from '../../group-providers/profiles.providers';
import { MongodbModule } from '../../mongo-database/mongodb.module';
import { join } from 'path';
import mongoose from 'mongoose';
import { AwsModule } from '../../aws/aws.module';
import { RemoThrottlerModule } from '../throttlers/remo-throttler.module';
import { MessageGateWayModule } from '../message-gate-way/message-gate-way.module';
import { MongoProvidersModule } from '../../mongo-database/mongo-providers.module';
import { GlobalHttpModule } from '../http.module';

describe('AuthTemporaryAuthorizationCodeService', () => {
  let service: AuthTemporaryAuthorizationCodeService;
  let module: TestingModule;
  let dataSource: DataSource;
  let httpService: HttpService;
  let redis: Redis;
  let redisService: RedisService;
  let usersService: UsersService;
  let profilesService: ProfilesService;
  const data: SensSendSMSResponseBodyTypeV2 = {
    statusCode: '202',
    statusName: 'Accepted',
    requestId: '1111',
    requestTime: `${Date.now()}`,
  };
  const response: AxiosResponse<any> = {
    data,
    headers: {},
    config: { url: 'http://localhost:3000/mockUrl' } as any,
    status: 202,
    statusText: 'OK',
  };

  let authTemporaryAuthorizationCodesRepository: Repository<AuthTemporaryAuthorizationCode>;
  let usersRepository: Repository<User>;
  let profilesRepository: Repository<Profile>;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      controllers: [AuthTemporaryAuthorizationCodeController],
      providers: [
        ...authTemporaryAuthorizationCodesProviders,
        ...usersProviders,
        ...profilesProviders,
        ConfigService,
        RedisService,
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
          new Logger(AuthTemporaryAuthorizationCodeModule.name),
        ),
        GlobalHttpModule,
        AwsModule,
        RemoThrottlerModule,
        MessageGateWayModule,
      ],
    }).compile();
    service = module.get<AuthTemporaryAuthorizationCodeService>(
      AuthTemporaryAuthorizationCodeService,
    );
    dataSource = module.get<DataSource>(DATA_SOURCE);
    httpService = module.get<HttpService>(HttpService);
    redis = module.get<Redis>(REDIS);
    redisService = module.get<RedisService>(RedisService);
    usersService = module.get<UsersService>(UsersService);
    profilesService = module.get<ProfilesService>(ProfilesService);
    authTemporaryAuthorizationCodesRepository = module.get<
      Repository<AuthTemporaryAuthorizationCode>
    >(AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY);
    usersRepository = module.get<Repository<User>>(USERS_REPOSITORY);
    profilesRepository = module.get<Repository<Profile>>(PROFILES_REPOSITORY);
  });
  afterEach(async () => {
    jest.clearAllMocks();
    await authTemporaryAuthorizationCodesRepository.delete({
      uuid: Not(IsNull()),
    });
    await profilesRepository.delete({ uuid: Not(IsNull()) });
    await usersRepository.delete({ uuid: Not(IsNull()) });
    await redis.flushdb('ASYNC');
    await redis.quit();
    await dataSource.destroy();
    await mongoose.disconnect();
    await module.close();
  });

  describe(`${AuthTemporaryAuthorizationCodeService.name} not async function spec`, () => {
    it('generateAuthorizationCodeMessage spec', () => {
      let purpose: AUTHORIZATION_PURPOSE_ENUM =
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP;
      const authorizationCode = '1234';
      const result = service.generateAuthorizationCodeMessage(
        purpose,
        authorizationCode,
        'ko-KR',
      );
      expect(result).toBeDefined();
      expect(result).toEqual(
        `가입을 위한 본인 인증 번호입니다. ${authorizationCode}`,
      );

      purpose = 'a' as any;
      let isError = null;
      try {
        service.generateAuthorizationCodeMessage(
          purpose,
          authorizationCode,
          'ko-KR',
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(Error);
      expect(isError.message).toEqual(
        `generateAuthorizationCodeMessage: ${purpose} is invalid parameter.`,
      );
    });
    it('generateSMSSendFailedError spec', () => {
      const dummyBadRequestErrorResponse = {
        response: {
          status: HttpStatus.BAD_REQUEST,
        },
      };
      const dummyUnAuthorizedErrorResponse = {
        response: {
          status: HttpStatus.UNAUTHORIZED,
        },
      };
      const dummyForbiddenErrorResponse = {
        response: {
          status: HttpStatus.FORBIDDEN,
        },
      };
      const dummyNotFoundErrorResponse = {
        response: {
          status: HttpStatus.NOT_FOUND,
        },
      };
      const dummyTooManyRequestErrorResponse = {
        response: {
          status: HttpStatus.TOO_MANY_REQUESTS,
        },
      };
      const dummyInternalErrorResponse = {
        response: {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
        },
      };
      let error = service.generateSMSSendFailedError(
        dummyBadRequestErrorResponse,
      );
      expect(error).toBeDefined();
      expect(error).toBeInstanceOf(BadRequestException);
      expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      expect(error.message).toBe('NCP Sens Bad Request');
      error = service.generateSMSSendFailedError(
        dummyUnAuthorizedErrorResponse,
      );
      expect(error).toBeDefined();
      expect(error).toBeInstanceOf(UnauthorizedException);
      expect(error.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(error.message).toBe('NCP Sens Unauthorized');
      error = service.generateSMSSendFailedError(dummyForbiddenErrorResponse);
      expect(error).toBeDefined();
      expect(error).toBeInstanceOf(ForbiddenException);
      expect(error.getStatus()).toBe(HttpStatus.FORBIDDEN);
      expect(error.message).toBe('NCP Sens Forbidden');
      error = service.generateSMSSendFailedError(dummyNotFoundErrorResponse);
      expect(error).toBeDefined();
      expect(error).toBeInstanceOf(NotFoundException);
      expect(error.getStatus()).toBe(HttpStatus.NOT_FOUND);
      expect(error.message).toBe('NCP Sens NotFound');
      error = service.generateSMSSendFailedError(
        dummyTooManyRequestErrorResponse,
      );
      expect(error).toBeDefined();
      expect(error).toBeInstanceOf(TooManyRequestException);
      expect(error.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
      expect(error.message).toBe('NCP Sens TooManyRequests');
      error = service.generateSMSSendFailedError(dummyInternalErrorResponse);
      expect(error).toBeDefined();
      expect(error).toBeInstanceOf(InternalServerErrorException);
      expect(error.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
      expect(error.message).toBe(
        `NCP Sens Something was wrong. given statusCode ${dummyInternalErrorResponse.response.status}`,
      );
    });
    it('generateExpiredDate spec', () => {
      const expiredOffset = 3;
      const now = new Date();
      const result = service.generateExpiredDate(now, expiredOffset);
      expect(result).toBeInstanceOf(Date);
    });
  });
  describe(`${AuthTemporaryAuthorizationCodeService.name} sendSMS spec`, () => {
    it('should throw Handled HttpException', async () => {
      jest.spyOn(httpService, 'post').mockImplementation(() => {
        throw new BadRequestException({ message: 'NCP Sens BadRequest' });
      });
      let isError = null;
      const params: SendSmsParamsDto = {
        type: 'SMS',
        countryCode: '82',
        from: '01011112222',
        to: '01033334444',
        content: '테스트',
      };
      try {
        await service.sendSMS(params);
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(HttpException);
    });
  });
  describe(`${AuthTemporaryAuthorizationCodeService.name} sendAuthorizationSMS spec`, () => {
    it('should return countryCode', () => {
      const params = {
        locale: 'ko-KR',
        phone: '01011112222',
      };
      const phoneNumber = parsePhoneNumber(
        params.phone,
        params.locale.split('-')[1] as CountryCode,
      );
      expect(phoneNumber).toBeDefined();
      expect(phoneNumber.countryCallingCode).toEqual('82');
    });
    it('should throw InternalServerErrorException 400', async () => {
      const data: SensSendSMSResponseBodyTypeV2 = {
        statusCode: '400',
        statusName: 'Accepted',
        requestId: '1111',
        requestTime: `${Date.now()}`,
      };
      const response: AxiosResponse<any> = {
        data,
        headers: {},
        config: { url: 'http://localhost:3000/mockUrl' } as any,
        status: 400,
        statusText: 'OK',
      };
      jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
      jest
        .spyOn(redisService, 'putDataWithExpiredTime')
        .mockImplementation(() => Promise.resolve('OK'));
      let isError = null;
      const params: CreateAuthTemporaryAuthorizationCodeDto = {
        phone: '01011112222',
        locale: 'ko-KR',
      };
      try {
        await service.sendAuthorizationSMS(
          params,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(InternalServerErrorException);
      expect(isError.status).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
      expect(isError.message).toBe(
        'NCP Sens request Success. but something was wrong',
      );
    });
    it('should throw InternalServerErrorException 202 processing executeQueryWithTransaction', async () => {
      const data: SensSendSMSResponseBodyTypeV2 = {
        statusCode: '202',
        statusName: 'Accepted',
        requestId: '1111',
        requestTime: `${Date.now()}`,
      };
      const response: AxiosResponse<any> = {
        data,
        headers: {},
        config: { url: 'http://localhost:3000/mockUrl' } as any,
        status: 202,
        statusText: 'OK',
      };
      jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
      jest
        .spyOn(redisService, 'putDataWithExpiredTime')
        .mockImplementation(() => Promise.resolve('OK'));
      jest.spyOn(service, 'generateExpiredDate').mockImplementation(() => {
        throw new Error('Unknown error');
      });
      let isError = null;
      const params: CreateAuthTemporaryAuthorizationCodeDto = {
        phone: '01011112222',
        locale: 'ko-KR',
      };
      try {
        await service.sendAuthorizationSMS(
          params,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(InternalServerErrorException);
      expect(isError.status).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
      expect(isError.message).toBe(INTERNAL_SERVER_ERROR_RESPONSE_MESSAGE);
    });
    describe(`purpose SING_UP`, () => {
      it('should make AuthTemporaryAuthorizationCode', async () => {
        // sendSMS
        const data: SensSendSMSResponseBodyTypeV2 = {
          statusCode: '202',
          statusName: 'Accepted',
          requestId: '1111',
          requestTime: `${Date.now()}`,
        };
        const response: AxiosResponse<any> = {
          data,
          headers: {},
          config: { url: 'http://localhost:3000/mockUrl' } as any,
          status: 202,
          statusText: 'OK',
        };
        jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
        jest
          .spyOn(redisService, 'putDataWithExpiredTime')
          .mockImplementation(() => Promise.resolve('OK'));
        const params: CreateAuthTemporaryAuthorizationCodeDto = {
          phone: '01011112222',
          locale: 'ko-KR',
        };
        const result = await service.sendAuthorizationSMS(
          params,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
        expect(result.authorizationCode).toBeDefined();
        expect(result.authorizationCode.phone).toEqual(params.phone);
        expect(result.authorizationCode.purpose).toEqual(
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
        expect(result.authorizationCode.certifiedAt).toBeNull();
      });
      it('should return existing user', async () => {
        let result;
        // 폰 번호로 계정만 생성된 상태 (비밀번호x)
        const createAccountUserParams = new CreateAccountDto();
        createAccountUserParams.locale = 'ko-KR';
        createAccountUserParams.phone = '01011112222';
        await usersService.createAccount(createAccountUserParams);

        // sendSMS
        const data: SensSendSMSResponseBodyTypeV2 = {
          statusCode: '202',
          statusName: 'Accepted',
          requestId: '1111',
          requestTime: `${Date.now()}`,
        };
        const response: AxiosResponse<any> = {
          data,
          headers: {},
          config: { url: 'http://localhost:3000/mockUrl' } as any,
          status: 202,
          statusText: 'OK',
        };
        jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
        jest
          .spyOn(redisService, 'putDataWithExpiredTime')
          .mockImplementation(() => Promise.resolve('OK'));
        const params: CreateAuthTemporaryAuthorizationCodeDto = {
          phone: '01011112222',
          locale: 'ko-KR',
        };
        result = await service.sendAuthorizationSMS(
          params,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
        expect(result.user).toBeDefined();
        expect(result.user.phone).toEqual(params.phone);
        expect(result.user.state).toEqual(USER_STATE.NEED_PASSWORD_SET);
        expect(result.authorizationCode).toBeNull();

        // 비밀번호 업데이트 상태
        const setPasswordParams = new SetPasswordDto();
        setPasswordParams.phone = '01011112222';
        setPasswordParams.password = '123456';
        await usersService.setPassword(setPasswordParams);
        result = await service.sendAuthorizationSMS(
          params,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
        expect(result.user).toBeDefined();
        expect(result.user.phone).toEqual(params.phone);
        expect(result.user.state).toEqual(USER_STATE.ACCOUNT_INITIALIZED);
        expect(result.authorizationCode).toBeNull();

        // 프로필 생성된 상태
        const profileParams = new ProfileInitializeDto();
        profileParams.phone = '01011112222';
        profileParams.birthDay = new Date('1994-04-17');
        profileParams.gender = GENDER_ENUM.WOMAN;
        profileParams.name = '김리모';
        profileParams.nationality = '한국';
        await profilesService.profileInitialize(profileParams);
        result = await service.sendAuthorizationSMS(
          params,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
        expect(result.user).toBeDefined();
        expect(result.user.phone).toEqual(params.phone);
        expect(result.user.state).toEqual(
          USER_STATE.PROFILE_SETTING_INITIALIZED,
        );
        expect(result.authorizationCode).toBeNull();

        // 이용약관 동의여부 완료 상태
        const termsOfServiceAgreementParams = new TermsOfServiceAgreementDto();
        termsOfServiceAgreementParams.phone = '01011112222';
        termsOfServiceAgreementParams.location = true;
        termsOfServiceAgreementParams.privacy = true;
        termsOfServiceAgreementParams.service = true;
        await usersService.termsOfServiceAgreement(
          termsOfServiceAgreementParams,
        );
        result = await service.sendAuthorizationSMS(
          params,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
        expect(result.user).toBeDefined();
        expect(result.user.phone).toEqual(params.phone);
        expect(result.user.state).toEqual(
          USER_STATE.TERMS_OF_SERVICE_AGREEMENT,
        );
        expect(result.authorizationCode).toBeNull();

        // 서명 등록 완료 상태
        const signatureParams = new SignatureInitializeDto();
        signatureParams.phone = '01011112222';
        signatureParams.signature =
          'https://hongtong.com/signature/1111111111111-111.png';
        await profilesService.signatureInitialize(signatureParams);
        result = await service.sendAuthorizationSMS(
          params,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
        expect(result.user).toBeDefined();
        expect(result.user.phone).toEqual(params.phone);
        expect(result.user.state).toEqual(
          USER_STATE.SIGNATURE_INITIALIZED_AND_COMPLETED,
        );
        expect(result.authorizationCode).toBeNull();
      });
    });
    describe(`purpose RESET_PASSWORD`, () => {
      it(`should return AuthTemporaryAuthorizationCode`, async () => {
        // 폰 번호로 계정만 생성된 상태 (비밀번호x)
        const createAccountUserParams = new CreateAccountDto();
        createAccountUserParams.locale = 'ko-KR';
        createAccountUserParams.phone = '01011112222';
        await usersService.createAccount(createAccountUserParams);
        const setPasswordParams = new SetPasswordDto();
        setPasswordParams.phone = '01011112222';
        setPasswordParams.password = '123456';
        await usersService.setPassword(setPasswordParams);
        // sendSMS
        const data: SensSendSMSResponseBodyTypeV2 = {
          statusCode: '202',
          statusName: 'Accepted',
          requestId: '1111',
          requestTime: `${Date.now()}`,
        };
        const response: AxiosResponse<any> = {
          data,
          headers: {},
          config: { url: 'http://localhost:3000/mockUrl' } as any,
          status: 202,
          statusText: 'OK',
        };
        jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
        jest
          .spyOn(redisService, 'putDataWithExpiredTime')
          .mockImplementation(() => Promise.resolve('OK'));
        const params: CreateAuthTemporaryAuthorizationCodeDto = {
          phone: '01011112222',
          locale: 'ko-KR',
        };
        const result = await service.sendAuthorizationSMS(
          params,
          AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD,
        );
        expect(result.authorizationCode).toBeDefined();
        expect(result.authorizationCode.phone).toEqual(params.phone);
        expect(result.authorizationCode.purpose).toEqual(
          AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD,
        );
        expect(result.authorizationCode.certifiedAt).toBeNull();
      });
      it(`should return NotFoundException`, async () => {
        const params: CreateAuthTemporaryAuthorizationCodeDto = {
          phone: '01011112222',
          locale: 'ko-KR',
        };

        let isError = null;
        try {
          await service.sendAuthorizationSMS(
            params,
            AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD,
          );
        } catch (e) {
          isError = e;
        }
        expect(isError).not.toBeNull();
        expect(isError).toBeInstanceOf(NotFoundException);
        expect(isError.message).toEqual(`${NOT_FOUND_RESPONSE_MESSAGE} user.`);
      });
      it(`should return ForbiddenException`, async () => {
        // 폰 번호로 계정만 생성된 상태 (비밀번호x)
        const createAccountUserParams = new CreateAccountDto();
        createAccountUserParams.locale = 'ko-KR';
        createAccountUserParams.phone = '01011112222';
        await usersService.createAccount(createAccountUserParams);

        const params: CreateAuthTemporaryAuthorizationCodeDto = {
          phone: '01011112222',
          locale: 'ko-KR',
        };
        let isError = null;
        try {
          await service.sendAuthorizationSMS(
            params,
            AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD,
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
  describe(`${AuthTemporaryAuthorizationCodeService.name} updateAuthTemporaryAuthorizationCode spec (phone)`, () => {
    it('should return update code', async () => {
      jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
      jest
        .spyOn(redisService, 'putDataWithExpiredTime')
        .mockImplementation(() => Promise.resolve('OK'));
      const params: CreateAuthTemporaryAuthorizationCodeDto = {
        phone: '01011112222',
        locale: 'ko-KR',
      };
      const created = await service.sendAuthorizationSMS(
        params,
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
      );
      const certificateParams: UpdateAuthTemporaryAuthorizationCodeDto = {
        code: created.authorizationCode.code,
        phone: params.phone,
      };
      jest
        .spyOn(redisService, 'getData')
        .mockImplementation(() =>
          Promise.resolve(created.authorizationCode.code),
        );
      const result = await service.updateAuthTemporaryAuthorizationCode(
        certificateParams,
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
      );
      expect(result).toBeDefined();
      expect(result.code).toEqual(created.authorizationCode.code);
    });
    it('should throw NotFoundException', async () => {
      jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
      jest
        .spyOn(redisService, 'putDataWithExpiredTime')
        .mockImplementation(() => Promise.resolve('OK'));
      const params: CreateAuthTemporaryAuthorizationCodeDto = {
        phone: '01011112222',
        locale: 'ko-KR',
      };
      const created = await service.sendAuthorizationSMS(
        params,
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
      );
      await authTemporaryAuthorizationCodesRepository.update(
        {
          uuid: created.authorizationCode.uuid,
        },
        { code: '00000' },
      );

      let isError = null;
      const certificateParams: UpdateAuthTemporaryAuthorizationCodeDto = {
        code: created.authorizationCode.code,
        phone: params.phone,
      };
      try {
        await service.updateAuthTemporaryAuthorizationCode(
          certificateParams,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(NotFoundException);
      expect(isError.message).toEqual('Not found temporary authorization code');
    });
    it('should throw GoneException', async () => {
      jest.spyOn(httpService, 'post').mockImplementation(() => of(response));
      jest
        .spyOn(redisService, 'putDataWithExpiredTime')
        .mockImplementation(() => Promise.resolve('OK'));
      jest
        .spyOn(redisService, 'getData')
        .mockImplementation(() =>
          Promise.resolve(created.authorizationCode.code),
        );
      const params: CreateAuthTemporaryAuthorizationCodeDto = {
        phone: '01011112222',
        locale: 'ko-KR',
      };
      const created = await service.sendAuthorizationSMS(
        params,
        AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
      );
      await authTemporaryAuthorizationCodesRepository.update(
        {
          uuid: created.authorizationCode.uuid,
        },
        { expired: addMinutes(new Date(), -1) },
      );

      let isError = null;
      const certificateParams: UpdateAuthTemporaryAuthorizationCodeDto = {
        code: created.authorizationCode.code,
        phone: params.phone,
      };
      try {
        await service.updateAuthTemporaryAuthorizationCode(
          certificateParams,
          AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
        );
      } catch (e) {
        isError = e;
      }
      expect(isError).not.toBeNull();
      expect(isError).toBeInstanceOf(GoneException);
      expect(isError.status).toEqual(HttpStatus.GONE);
    });
  });
});
