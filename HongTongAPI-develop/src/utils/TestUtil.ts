import { ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions, Repository } from 'typeorm';
import * as process from 'process';
import { addDays, addMinutes } from 'date-fns';
import { signJWT, verifyJWT } from './JWTUtil';
import { removeBearerStringFromAuthorization } from './StringUtil';
import { JWTAlgorithm } from './EnvValidator';
import { AccessTokenSubjectEnum } from '../enums/accessTokenSubjectEnum';
import { SensSendSMSResponseBodyTypeV2 } from '../handler/auth-temporary-authorization-code/types/SensType';
import { AxiosResponse } from 'axios';
import { CreateAuthTemporaryAuthorizationCodeDto } from '../handler/auth-temporary-authorization-code/dto/create-auth-temporary-authorization-code.dto';
import { HttpService } from '@nestjs/axios';
import { AuthTemporaryAuthorizationCodeController } from '../handler/auth-temporary-authorization-code/auth-temporary-authorization-code.controller';
import { of } from 'rxjs';
import { AuthTemporaryAuthorizationCode } from '../handler/auth-temporary-authorization-code/entities/auth-temporary-authorization-code.entity';
import { UpdateAuthTemporaryAuthorizationCodeDto } from '../handler/auth-temporary-authorization-code/dto/update-auth-temporary-authorization-code.dto';
import { AUTHORIZATION_PURPOSE_ENUM } from '../handler/auth-temporary-authorization-code/enum/authorization-purpose.enum';
import { UsersController } from '../handler/users/users.controller';
import { GENDER_ENUM } from '../settings/QuotaManager';
import { CreateTemporaryAccessTokenDto } from '../handler/users/dto/create-temporary-access-token.dto';
import { AuthorizationHeaderDTO } from '../base/refresh-token.dto';
import { TAuthGuardDataTypes } from '../types/AuthGuardDataTypes';
import { createMock } from '@golevelup/ts-jest';
import { RedisService } from '../redis/redis.service';
import { SignatureInitializeDto } from '../handler/profiles/dto/signature-initialize.dto';
import { SignInUserDto } from '../handler/users/dto/sign-in-user.dto';
import { SignUpUserDto } from '../handler/users/dto/sign-up-user.dto';
import { MulterService } from '../aws/multerStorageService/MulterStorageService';
import { Job } from 'bullmq';

import { User } from '../handler/users/entities/user.entity';
import { Server } from 'socket.io';
import { Socket } from 'socket.io/dist/socket';
import { Namespace } from 'socket.io/dist/namespace';

export type createTestUserSignInResult = {
  user: User;
  accessToken: string | null;
  refreshToken: string | null;
};
export type createTestUserResult = User | createTestUserSignInResult | any;
export const delay = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(true), ms);
  });
export const isFulfilled = <T>(
  p: PromiseSettledResult<T>,
): p is PromiseFulfilledResult<T> => p.status === 'fulfilled';
export const isRejected = <T>(
  p: PromiseSettledResult<T>,
): p is PromiseRejectedResult => p.status === 'rejected';
export const httpExceptionBaseCheck = (
  e: HttpException,
  expectInstance,
  expectStatus: HttpStatus,
) => {
  expect(e).toBeDefined();
  expect(e).toBeInstanceOf(expectInstance);
  expect(e.getStatus()).toBe(expectStatus);
};
export const generateExpiredAccessToken = (
  authorization: string,
  subject = AccessTokenSubjectEnum.ACCESS_TOKEN,
) => {
  const payload: any = verifyJWT(
    removeBearerStringFromAuthorization(authorization),
    process.env.JWT_SECRET,
    {
      subject,
      issuer: process.env.HOST,
      algorithms: [process.env.JWT_ALG as JWTAlgorithm],
    },
  );
  const jwtSignOptions = Object.assign(
    {},
    {
      issuer: process.env.HOST,
      algorithm: process.env.JWT_ALG as JWTAlgorithm,
      expiresIn: 0,
    },
  );
  if (typeof payload !== 'string') {
    delete payload.iat;
    delete payload.exp;
    delete payload.nbf;
    delete payload.iss;
  }

  return signJWT(payload, process.env.JWT_SECRET, jwtSignOptions);
};
export const generateNotBeforeAccessToken = (
  authorization: string,
  subject = AccessTokenSubjectEnum.ACCESS_TOKEN,
) => {
  const payload: any = verifyJWT(
    removeBearerStringFromAuthorization(authorization),
    process.env.JWT_SECRET,
    {
      subject,
      issuer: process.env.HOST,
      algorithms: [process.env.JWT_ALG as JWTAlgorithm],
    },
  );
  const jwtSignOptions = Object.assign(
    {},
    {
      algorithm: process.env.JWT_ALG as JWTAlgorithm,
      expiresIn: addDays(new Date(), 1).valueOf(),
    },
  );
  if (typeof payload !== 'string') {
    delete payload.iat;
    delete payload.exp;
    delete payload.nbf;
  }
  payload.nbf = addDays(new Date(), 1).valueOf();

  return signJWT(payload, process.env.JWT_SECRET, jwtSignOptions);
};
export const isErrorNull = (isError: any) => {
  if (!isError) {
    throw new Error('isError not falsy. so failed test.');
  }
  return isError;
};
export const getDynamicDBSyncModuleForTest = () => {
  return TypeOrmModule.forRootAsync({
    dataSourceFactory: async (
      options: DataSourceOptions | undefined,
    ): Promise<DataSource> => {
      return await new DataSource(options).initialize();
    },
    useFactory: async () => {
      return {
        type: 'mysql',
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT, 10),
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
        timezone: '+00:00',
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        synchronize: true,
      };
    },
  });
};

// auth-temporary-authorization-code test utils
export const dummySensSendSMSResponseBodyTypeV2: SensSendSMSResponseBodyTypeV2 =
  {
    statusCode: '202',
    statusName: 'Accepted',
    requestId: '1111',
    requestTime: `${Date.now()}`,
  };
export const dummySensSendSMSResponseTypeV2: AxiosResponse<any> = {
  data: dummySensSendSMSResponseBodyTypeV2,
  headers: {},
  config: { url: 'http://localhost:3000/mockUrl' } as any,
  status: 202,
  statusText: 'OK',
};
export const dummyValidCreateAuthTemporaryAuthorizationCodeParams: CreateAuthTemporaryAuthorizationCodeDto =
  {
    phone: '01011112222',
    locale: 'ko-KR',
  };
export const createTestAuthorization = async (
  httpService: HttpService,
  redisService: RedisService,
  authTemporaryAuthorizationCodeController: AuthTemporaryAuthorizationCodeController,
  purposeParam?: AUTHORIZATION_PURPOSE_ENUM,
) => {
  jest
    .spyOn(httpService, 'post')
    .mockImplementation(() => of(dummySensSendSMSResponseTypeV2));
  jest
    .spyOn(redisService, 'putDataWithExpiredTime')
    .mockImplementation(() => Promise.resolve('OK'));
  const purpose: AUTHORIZATION_PURPOSE_ENUM = purposeParam
    ? purposeParam
    : AUTHORIZATION_PURPOSE_ENUM.SIGN_UP;
  return await authTemporaryAuthorizationCodeController.create(
    purpose,
    dummyValidCreateAuthTemporaryAuthorizationCodeParams,
  );
};
export const createTestAuthorizationWithParams = async (
  httpService: HttpService,
  redisService: RedisService,
  authTemporaryAuthorizationCodeController: AuthTemporaryAuthorizationCodeController,
  dummyValidCreateAuthTemporaryAuthorizationCodeParams: CreateAuthTemporaryAuthorizationCodeDto,
  purposeParam?: AUTHORIZATION_PURPOSE_ENUM,
) => {
  jest
    .spyOn(httpService, 'post')
    .mockImplementation(() => of(dummySensSendSMSResponseTypeV2));
  jest
    .spyOn(redisService, 'putDataWithExpiredTime')
    .mockImplementation(() => Promise.resolve('OK'));
  const purpose: AUTHORIZATION_PURPOSE_ENUM = purposeParam
    ? purposeParam
    : AUTHORIZATION_PURPOSE_ENUM.SIGN_UP;
  return await authTemporaryAuthorizationCodeController.create(
    purpose,
    dummyValidCreateAuthTemporaryAuthorizationCodeParams,
  );
};
export const createTestAuthorizationWithParamsAndExpired = async (
  httpService: HttpService,
  redisService: RedisService,
  authTemporaryAuthorizationCodeController: AuthTemporaryAuthorizationCodeController,
  dummyValidCreateAuthTemporaryAuthorizationCodeParams: CreateAuthTemporaryAuthorizationCodeDto,
  authTemporaryAuthorizationCodeRepository: Repository<AuthTemporaryAuthorizationCode>,
  expired: number,
  purposeParam?: AUTHORIZATION_PURPOSE_ENUM,
) => {
  jest
    .spyOn(httpService, 'post')
    .mockImplementation(() => of(dummySensSendSMSResponseTypeV2));
  jest
    .spyOn(redisService, 'putDataWithExpiredTime')
    .mockImplementation(() => Promise.resolve('OK'));
  const purpose: AUTHORIZATION_PURPOSE_ENUM = purposeParam
    ? purposeParam
    : AUTHORIZATION_PURPOSE_ENUM.SIGN_UP;
  const firstCode = await authTemporaryAuthorizationCodeController.create(
    purpose,
    dummyValidCreateAuthTemporaryAuthorizationCodeParams,
  );
  const code = await authTemporaryAuthorizationCodeRepository.findOne({
    where: {
      uuid: firstCode.authorizationCode.uuid,
    },
  });
  code.expired = addMinutes(new Date(), expired);
  await code.save();
  return { authorizationCode: code };
};
export const certificateTestAuthorization = async (
  authorizationCode: AuthTemporaryAuthorizationCode | null,
  authTemporaryAuthorizationCodeController: AuthTemporaryAuthorizationCodeController,
  redisService: RedisService,
  additionalPhone?: string,
) => {
  const params: UpdateAuthTemporaryAuthorizationCodeDto = {
    phone: additionalPhone
      ? additionalPhone
      : dummyValidCreateAuthTemporaryAuthorizationCodeParams.phone,
    code: authorizationCode.code,
  };
  jest
    .spyOn(redisService, 'getData')
    .mockImplementation(() => Promise.resolve(authorizationCode.code));
  return await authTemporaryAuthorizationCodeController.certificate(
    AUTHORIZATION_PURPOSE_ENUM.SIGN_UP,
    params,
  );
};

//signIn = true인 경우 이후 인증 과정까지 진행되고 token 포함해서 return, false인 경우와 return type이 다름
export const createTestUser = async (
  usersController: UsersController,
  multerService: MulterService,
  redisService?: RedisService,
  signIn?: boolean,
  phone = '01011112222',
  password = '123456',
): Promise<createTestUserResult> => {
  const signUpParams = new SignUpUserDto();
  signUpParams.locale = 'ko-KR';
  signUpParams.phone = phone;
  signUpParams.password = password;
  signUpParams.name = `김리모${phone}`;
  signUpParams.birthDay = new Date('1999-01-01');
  signUpParams.gender = GENDER_ENUM.WOMAN;
  signUpParams.nationality = '한국';
  signUpParams.service = true;
  signUpParams.privacy = true;
  signUpParams.location = true;
  await usersController.signUpUser(signUpParams);

  const temporaryAccessTokenParams = new CreateTemporaryAccessTokenDto();
  temporaryAccessTokenParams.phone = phone;
  const accessToken = await usersController.createTemporaryAccessToken(
    temporaryAccessTokenParams,
  );
  const headers = new AuthorizationHeaderDTO();
  headers.authorization = accessToken.temporaryAccessToken;
  const decoded: any = verifyJWT(
    accessToken.temporaryAccessToken,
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
          url: '/v1/users/signature-initialize',
        };
      },
    }),
  });
  // jest.spyOn(redisService, 'getData').mockImplementation((key) => {
  //   return Promise.resolve('60000');
  // });
  // jest
  //   .spyOn(redisService, 'putDataWithExpiredTime')
  //   .mockImplementation((key, expiredTime, data) => {
  //     return Promise.resolve('OK');
  //   });
  jest.spyOn(multerService, 'uploadPublicFile').mockImplementation(() => {
    return Promise.resolve('cloudfront img url');
  });
  jest.spyOn(multerService, 'uploadPrivateFile').mockImplementation(() => {
    return Promise.resolve('private img url');
  });
  const params = new SignatureInitializeDto();
  params.phone = phone;
  params.signature = `signature${phone}.png`;
  params.signature_thumbnail = `signature${phone}.png`;
  const files = {
    signature: [
      {
        fieldname: 'signature',
        originalname: `signature${phone}.png`,
        encoding: '7bit',
        mimetype: 'image/png',
        buffer: 'buffer',
        size: 38126,
      },
    ] as unknown as Express.Multer.File,
    signature_thumbnail: [
      {
        fieldname: 'signature_thumbnail',
        originalname: `signature_thumbnail${phone}.png`,
        encoding: '7bit',
        mimetype: 'image/png',
        buffer: 'buffer',
        size: 38126,
      },
    ] as unknown as Express.Multer.File,
  };

  const signUpResult = await usersController.signatureInitialize(
    params,
    files,
    mockContext.switchToHttp().getRequest() as any,
  );
  if (signIn === true) {
    const signInParams = new SignInUserDto();
    signInParams.phone = phone;
    signInParams.password = password;
    const signInUser = await usersController.signInUser(signInParams);
    return signInUser;
  }
  return signUpResult;
};
export async function waitCompleteJobState(
  job: Job<any, any, any>,
  timeout = 5,
  fakeTimer?: typeof jest,
) {
  return new Promise(async (resolve, reject) => {
    let retryCount = 1;
    async function check() {
      retryCount += 1;
      if (timeout < retryCount) reject('TimeOut');
      if (fakeTimer) fakeTimer.advanceTimersByTime(1 * 1000);
      const jobState = await job.getState();
      console.log(jobState);
      if (jobState !== 'completed') {
        setTimeout(check, 1000); // 1초 후 다시 실행
      } else {
        resolve(jobState);
      }
    }
    check();
  });
}
export function GetJestWSServer() {
  const mockEmitWithAck: jest.Mock = jest.fn();
  const mockEmit: jest.Mock = jest.fn();
  mockEmit.mockImplementation(() => {
    return true;
  });
  const mockNamespace: Partial<Namespace> & any = {
    in: jest.fn().mockReturnThis(),
    timeout: jest.fn().mockReturnThis(),
    emitWithAck: mockEmitWithAck,
    emit: mockEmit,
  };
  const mockServer: Partial<Server> & any = {
    of: jest.fn().mockReturnValue(mockNamespace),
    in: jest.fn().mockReturnValue(mockNamespace),
  };

  const socket: Partial<Socket> & any = {
    id: 'mock-socket-id',
    emit: jest.fn(),
    on: jest.fn(),
    join: jest.fn(),
    leave: jest.fn(),
    disconnect: jest.fn(),
  };
  return { socket, mockServer, mockNamespace, mockEmitWithAck, mockEmit };
}
