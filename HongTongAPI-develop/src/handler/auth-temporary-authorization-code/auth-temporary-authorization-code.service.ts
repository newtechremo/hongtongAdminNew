import {
  BadRequestException,
  ForbiddenException,
  GoneException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY,
  DATA_SOURCE,
  USERS_REPOSITORY,
} from '../../constants/ProvideConstants';
import ValidatorJS from 'validator';
import { AuthTemporaryAuthorizationCode } from './entities/auth-temporary-authorization-code.entity';
import { DataSource, Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { RemoLogger } from '../../logger/RemoLogger';
import { CreateAuthTemporaryAuthorizationCodeDto } from './dto/create-auth-temporary-authorization-code.dto';
import { CountryCode, parsePhoneNumber } from 'libphonenumber-js';
import { SendSmsParamsDto } from './dto/send-sms-dto';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { i18nMessages } from '../../i18n/i18n';
import {
  SensSendSMSRequestBodyTypeV2,
  SensSendSMSResponseBodyTypeV2,
} from './types/SensType';
import { makeSignature } from '../../utils/StringUtil';
import { catchError, firstValueFrom } from 'rxjs';
import { HttpStatusCode } from 'axios';
import { TooManyRequestException } from '../../exceptions/http/tooManyRequestException';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { addMinutes, differenceInMilliseconds } from 'date-fns';
import { UpdateAuthTemporaryAuthorizationCodeDto } from './dto/update-auth-temporary-authorization-code.dto';
import { AUTHORIZATION_PURPOSE_ENUM } from './enum/authorization-purpose.enum';
import { authorizationKey } from '../../constants/RedisKeyConstants';
import { User } from '../users/entities/user.entity';
import { TSendAuthorizationSMSResult } from './interfaces/IAuthTemporaryAuthorizationCodeService';
import { UserAuthTemporaryCodeNotNeedSelect } from '../users/constants/user.default-select';
import { RedisService } from '../../redis/redis.service';
import {
  BAD_REQUEST_RESPONSE_MESSAGE,
  FORBIDDEN_RESPONSE_MESSAGE,
  NOT_FOUND_RESPONSE_MESSAGE,
  TOO_MANY_RESPONSE_MESSAGE,
  UN_AUTHORIZED_RESPONSE_MESSAGE,
} from '../../constants/ErrorDescriptionConstants';
import { USER_STATE } from '../users/enum/user-state.enum';
import {
  CreateShortUrlBodyDto,
  CreateUserWithShortURL,
} from '../users/dto/create-user-with-short-url.dto';
import { ConfigService } from '@nestjs/config';
import { AccessTokenSubjectEnum } from '../../enums/accessTokenSubjectEnum';
import { CheckSalesManagerEmailOwnerShipTokenPayloadTypes } from '../../aws/dto/generate-mail-template-welcome.dto';
import { reformatAndThrowJWTError, verifyJWT } from '../../utils/JWTUtil';
import { JWTAlgorithm } from '../../utils/EnvValidator';

@Injectable()
export class AuthTemporaryAuthorizationCodeService {
  constructor(
    @Inject(AUTH_TEMPORARY_AUTHORIZATION_CODE_REPOSITORY)
    private authTemporaryAuthorizationCodeRepository: Repository<AuthTemporaryAuthorizationCode>,
    @Inject(USERS_REPOSITORY)
    private usersRepository: Repository<User>,
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    private readonly redisService: RedisService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}

  async sendAuthorizationSMS(
    params: CreateAuthTemporaryAuthorizationCodeDto,
    purpose: AUTHORIZATION_PURPOSE_ENUM,
  ): TSendAuthorizationSMSResult {
    /**
     * 해당 전화번호로 가입중이거나 가입한 계정이 있으면 인증번호 보내지 않고 계정 state 에 따른 다음 절차 안내가 필요하다.
     */
    if (purpose === AUTHORIZATION_PURPOSE_ENUM.SIGN_UP) {
      const isSendNeed = await this.isSendingNeedUser(params.phone, purpose);
      if (isSendNeed) return isSendNeed;
    } else if (purpose === AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD) {
      await this.isSendingNeedUser(params.phone, purpose);
    }
    const authorizationCode = this.generateCertificationNumber(5);
    const phoneNumber = parsePhoneNumber(
      params.phone,
      params.locale.split('-')[1] as CountryCode,
    );
    const sendSMSParams: SendSmsParamsDto = {
      type: 'SMS',
      countryCode: phoneNumber.countryCallingCode,
      content: this.generateAuthorizationCodeMessage(
        purpose,
        authorizationCode,
        params.locale,
      ),
      from: process.env.NCP_FROM_NO,
      to: params.phone.replace(/-/g, ''),
    };
    const { statusCode } = await this.sendSMS(sendSMSParams);
    if (!this.isSMSSendingSuccess(parseInt(statusCode, 10))) {
      throw new InternalServerErrorException({
        message: 'NCP Sens request Success. but something was wrong',
      });
    }
    return await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const created = queryRunner.manager.create(
          AuthTemporaryAuthorizationCode,
          {
            phone: params.phone,
            code: authorizationCode,
            purpose,
            expired: this.generateExpiredDate(new Date(), 3),
          },
        );
        await queryRunner.manager.save(AuthTemporaryAuthorizationCode, created);

        const redisKey = `${
          authorizationKey.getKeys('POST')['authorizationCode']
        }:${params.phone}`;
        const redisResponse = await this.redisService.putDataWithExpiredTime(
          redisKey,
          180,
          created.code,
        );
        if (redisResponse !== 'OK') {
          throw new InternalServerErrorException({
            message: `Redis response fail.`,
          });
        }
        return {
          authorizationCode: created,
        };
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  async isSendingNeedUser(phone: string, purpose: AUTHORIZATION_PURPOSE_ENUM) {
    const user = await this.usersRepository.findOne({
      withDeleted: true,
      select: UserAuthTemporaryCodeNotNeedSelect,
      where: {
        phone,
      },
    });
    if (purpose === AUTHORIZATION_PURPOSE_ENUM.SIGN_UP) {
      if (user) {
        return {
          user,
          authorizationCode: null,
        };
      } else return null;
    } else if (purpose === AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD) {
      if (!user) {
        throw new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} user.`,
        });
      } else if (user.deletedAt) {
        throw new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} need recover user.`,
        });
      } else if (user.state === USER_STATE.NEED_PASSWORD_SET) {
        throw new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} set password is required.`,
        });
      } else return null;
    } else return null;
  }

  async sendSMS(
    params: SendSmsParamsDto,
    subject?: string,
  ): Promise<SensSendSMSResponseBodyTypeV2> {
    const host = 'sens.apigw.ntruss.com';
    const protocol = 'https://';
    const method = 'POST';
    const path = `/sms/v2/services/${process.env.NCP_SNS_SERVICE_ID}/messages`;
    const timestamp = Date.now().toString();
    const signature = makeSignature(
      method,
      path,
      timestamp,
      process.env.NCP_API_ACCESSKEY_ID,
      process.env.NCP_API_SECRETKEY,
    );

    const bodyParams: SensSendSMSRequestBodyTypeV2 = {
      type: params.type,
      from: params.from,
      countryCode: params.countryCode,
      subject,
      content: params.content,
      messages: [{ to: params.to }],
    };
    const { data } = await firstValueFrom(
      this.httpService
        .post<SensSendSMSResponseBodyTypeV2>(
          `${protocol}${host}${path}`,
          bodyParams,
          {
            headers: {
              'Content-type': 'application/json; charset=utf-8',
              'x-ncp-apigw-timestamp': timestamp,
              'x-ncp-iam-access-key': process.env.NCP_API_ACCESSKEY_ID,
              'x-ncp-apigw-signature-v2': signature,
            },
          },
        )
        .pipe(
          catchError((err) => {
            this.logger.error(err);
            throw this.generateSMSSendFailedError(err);
          }),
        ),
    );
    return data;
  }

  async updateAuthTemporaryAuthorizationCode(
    updateAuthTemporaryAuthorizationCodeDto: UpdateAuthTemporaryAuthorizationCodeDto,
    purpose: AUTHORIZATION_PURPOSE_ENUM,
  ): Promise<AuthTemporaryAuthorizationCode> {
    const where = {
      purpose,
    };
    Object.entries(updateAuthTemporaryAuthorizationCodeDto).forEach(
      ([key, value]) => {
        where[key] = value;
      },
    );
    const latestCode =
      await this.authTemporaryAuthorizationCodeRepository.findOne({
        where,
        order: {
          createdAt: 'DESC',
        },
      });
    const redisKey = `${authorizationKey.getKeys('GET')['authorizationCode']}:${
      updateAuthTemporaryAuthorizationCodeDto.phone
    }`;
    const redisCode = await this.redisService.getData(redisKey);
    if (!latestCode)
      throw new NotFoundException({
        message: 'Not found temporary authorization code',
      });
    const diff = differenceInMilliseconds(latestCode.expired, new Date());
    if (diff <= 0 || !redisCode)
      throw new GoneException({
        message: `temporary authorization code expired at ${latestCode.expired}`,
      });
    latestCode.certifiedAt = new Date();
    await latestCode.save();
    return latestCode;
  }

  /**
   * 인증용 코드 length 자리 정수 문자열 생성 함수.
   * @param length
   */
  generateCertificationNumber(length: number) {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length);
    return `${Math.floor(Math.random() * (max - min) + min)}`;
  }

  /**
   * NCP Sens sms 로 전송하는 인증 메시지의 내용 생성 함수(인증코드 포함한 문자열)
   * @param purpose
   * @param authorizationCode
   * @param locale
   */
  generateAuthorizationCodeMessage(
    purpose: AUTHORIZATION_PURPOSE_ENUM,
    authorizationCode?: string,
    locale?: ValidatorJS.MobilePhoneLocale,
  ): string {
    if (purpose === AUTHORIZATION_PURPOSE_ENUM.SIGN_UP) {
      return i18nMessages[locale]
        ? i18nMessages[locale].method.getAuthorizationSmsText(authorizationCode)
        : i18nMessages['en-US'].method.getAuthorizationSmsText(
            authorizationCode,
          );
    } else if (purpose === AUTHORIZATION_PURPOSE_ENUM.RESET_PASSWORD) {
      return i18nMessages[locale]
        ? i18nMessages[locale].method.getAuthorizationSmsTextForResetPassword(
            authorizationCode,
          )
        : i18nMessages['en-US'].method.getAuthorizationSmsTextForResetPassword(
            authorizationCode,
          );
    } else {
      throw new Error(
        `generateAuthorizationCodeMessage: ${purpose} is invalid parameter.`,
      );
    }
  }

  /**
   * NCP Sens 요청 Http 상태 코드에 따른 에러 생성 함수.
   * @param err
   */
  generateSMSSendFailedError(err: any) {
    const statusCode: HttpStatusCode = err.response.status;
    switch (statusCode) {
      case HttpStatusCode.BadRequest:
        return new BadRequestException({ message: 'NCP Sens Bad Request' });
      case HttpStatusCode.Unauthorized:
        return new UnauthorizedException({ message: 'NCP Sens Unauthorized' });
      case HttpStatusCode.Forbidden:
        return new ForbiddenException({ message: 'NCP Sens Forbidden' });
      case HttpStatusCode.NotFound:
        return new NotFoundException({ message: 'NCP Sens NotFound' });
      case HttpStatusCode.TooManyRequests:
        return new TooManyRequestException({
          message: 'NCP Sens TooManyRequests',
        });
      default:
        return new InternalServerErrorException({
          message: `NCP Sens Something was wrong. given statusCode ${statusCode}`,
        });
    }
  }

  /**
   * NCP Sens sms 전송 성공 여부 체크 함수.
   * @param statusCode
   */
  isSMSSendingSuccess(statusCode: HttpStatusCode) {
    return statusCode === HttpStatusCode.Accepted;
  }

  /**
   * 인증 코드 만료 시간 생성 함수.
   * @param startedAt
   * @param expiredOffset
   */
  generateExpiredDate(startedAt: Date, expiredOffset: number) {
    return addMinutes(startedAt, expiredOffset);
  }

  // 신규 가입 링크
  /**
   * short url create
   * @param shortUrlParams
   */
  async createShortUrl(shortUrlParams: CreateShortUrlBodyDto) {
    const protocol = 'https://';
    const shortUrlHost = this.configService.get('SHORT_URL_HOST');

    const { data } = await firstValueFrom(
      this.httpService
        .post(`${protocol}${shortUrlHost}`, shortUrlParams, {
          headers: {
            'Content-type': 'application/json; charset=utf-8',
            'x-ncp-apigw-timestamp': new Date().toString(),
            authorization: this.configService.get('GUARD_IGNORE_KEY'),
          },
        })
        .pipe(
          catchError((err) => {
            this.logger.error(err);
            throw this.generateShortUrlFailedError(err);
          }),
        ),
    );
    return data;
  }
  async sendMessageForCreateLinkUser(
    params: CreateUserWithShortURL,
    link: string,
    locale?: string,
  ) {
    const phoneNumber = parsePhoneNumber(
      params.phone,
      params.locale.split('-')[1] as CountryCode,
    );
    const sendSMSParams: SendSmsParamsDto = {
      type: 'SMS',
      countryCode: phoneNumber.countryCallingCode,
      content: this.generateLinkUserMessage(
        link,
        params.password,
        params.locale,
      ),
      from: process.env.NCP_FROM_NO,
      to: params.phone.replace(/-/g, ''),
    };

    const subject = i18nMessages[locale]
      ? i18nMessages[locale].method.getSignUpSubjectHongTong()
      : i18nMessages['en-US'].method.getSignUpSubjectHongTong();
    const { statusCode } = await this.sendSMS(sendSMSParams, subject);

    if (!this.isSMSSendingSuccess(parseInt(statusCode, 10))) {
      throw new InternalServerErrorException({
        message: 'NCP Sens request Success. but something was wrong',
      });
    }

    return statusCode;
  }
  /**
   * 현장통 가입 링크 메세지 생성 함수
   * @param link 현장통 가입 링크
   * @param password 초기 비밀번호
   * @param locale
   * @returns
   */
  generateLinkUserMessage = (
    link: string,
    password: string,
    locale?: ValidatorJS.MobilePhoneLocale,
  ): string => {
    return i18nMessages[locale]
      ? i18nMessages[locale].method.sendSingUpLinkHongTong(link, password)
      : i18nMessages['en-US'].method.sendSingUpLinkHongTong(link, password);
  };
  /**
   * short url 요청 Http 상태 코드에 따른 에러 생성 함수
   * @param err
   */
  generateShortUrlFailedError = (err: any) => {
    const statusCode: HttpStatusCode = err.response.status;
    const message = 'generate Short Url.';
    switch (statusCode) {
      case HttpStatusCode.BadRequest:
        return new BadRequestException({
          message: `${BAD_REQUEST_RESPONSE_MESSAGE} ${message}`,
        });
      case HttpStatusCode.Unauthorized:
        return new UnauthorizedException({
          message: `${UN_AUTHORIZED_RESPONSE_MESSAGE} ${message}`,
        });
      case HttpStatusCode.Forbidden:
        return new ForbiddenException({
          message: `${FORBIDDEN_RESPONSE_MESSAGE} ${message}`,
        });
      case HttpStatusCode.NotFound:
        return new NotFoundException({
          message: `${NOT_FOUND_RESPONSE_MESSAGE} ${message}`,
        });
      case HttpStatusCode.TooManyRequests:
        return new TooManyRequestException({
          message: `${TOO_MANY_RESPONSE_MESSAGE} ${message}`,
        });
      default:
        return new InternalServerErrorException({
          message: `Something was wrong. given statusCode ${statusCode}`,
        });
    }
  };

  generateSalesManagerCheckEmailOwnerShipHistoryRedisKey(email: string) {
    return `${AccessTokenSubjectEnum.SALES_MANAGER_RESET_PASSWORD}:{${email}}`;
  }
  verifyEmailOwnerShipToken(token: string) {
    const jwtSecret = this.configService.get('JWT_SECRET');
    const issuer = this.configService.get('HOST');
    const algorithm = this.configService.get('JWT_ALG');
    try {
      const verified: CheckSalesManagerEmailOwnerShipTokenPayloadTypes =
        verifyJWT(token, jwtSecret, {
          issuer,
          subject: AccessTokenSubjectEnum.SALES_MANAGER_RESET_PASSWORD,
          algorithms: [algorithm as JWTAlgorithm],
        }) as unknown as CheckSalesManagerEmailOwnerShipTokenPayloadTypes;
      return verified;
    } catch (e) {
      reformatAndThrowJWTError(e);
    }
  }
}
