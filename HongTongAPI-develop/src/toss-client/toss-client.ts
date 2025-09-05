import { TOSS_PAYMENT_API_HOST } from '../handler/payments/constants/toss-payment-type-constants';
import { HttpService } from '@nestjs/axios';
import { ITossClientMethodInterface } from './interface/toss-client.inerface';
import { GetTossBillingKeyWithCustomerKeyBodyDto } from './dto/get-toss-billing-key-with-customer-key.dto';
import { instanceToPlain } from 'class-transformer';
import { catchError, firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { TossCoreAPIHttpExceptionRecord } from '../handler/payments/constants/toss-core-api-error-code-constants';
import { TooManyRequestException } from '../exceptions/http/tooManyRequestException';
import { GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse } from './responses/get-toss-billing-key-with-customer-or-auth-key-success.response';
import { GetTossBillingKeyWithAuthKeyBodyDto } from './dto/get-toss-billing-key-with-auth-key.dto';
import {
  AcceptCardAutoBillingBodyDto,
  AcceptCardAutoBillingParamDto,
} from './dto/accept-card-auto-billing.dto';
import { AcceptTossCardAutoBillingResponse } from './responses/accept-toss-card-auto-billing.response';
import { isEmpty, isString } from 'lodash';

export class TossClientInvalidSecretKeyError extends Error {
  constructor(message = `${TossClient.name} must be provided secretKey`) {
    super(message);
  }
}
export class TossClient implements ITossClientMethodInterface {
  private readonly API_VERSION = 1;
  private readonly HOST = TOSS_PAYMENT_API_HOST;
  private readonly API_BASE_URL = `https://${this.HOST}/v${this.API_VERSION}`;
  private readonly HTTP_SERVICE: HttpService;
  private Authorization: string;
  public static readonly PREFIX_AUTHORIZATION = 'Basic ';
  constructor(httpService: HttpService, secretKey: string) {
    this.HTTP_SERVICE = httpService;
    this.Authorization = TossClient.generateAuthorization(secretKey);
  }

  static generateAuthorization(secretKey: string) {
    if (isEmpty(secretKey) || !isString(secretKey))
      throw new TossClientInvalidSecretKeyError(
        `${TossClient.name}.generateAuthorization must be provided secretKey`,
      );
    return (
      TossClient.PREFIX_AUTHORIZATION +
      Buffer.from(secretKey + ':').toString('base64')
    );
  }
  setAuthorization(authorization: string) {
    this.Authorization = authorization;
    return this;
  }

  /**
   * customerKey 로 빌링키 발급 요청.
   *
   * 필요한 파라미터들이 위젯을 커스텀 구성하는게 아니라면 사용할 수 없으므로 일단 사용하지 않는다.
   *
   * 대신 getBillingKeyWithAuthKey 를 사용한다.
   * @param bodyData
   */
  async getBillingKeyWithCustomerKey(
    bodyData: GetTossBillingKeyWithCustomerKeyBodyDto,
  ) {
    const plainData = instanceToPlain(bodyData);
    const { data } = await firstValueFrom(
      this.HTTP_SERVICE.post<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse>(
        `${this.API_BASE_URL}/billing/authorization/card`,
        plainData,
        {
          headers: {
            Authorization: this.Authorization,
          },
        },
      ).pipe(
        catchError((err: AxiosError) => {
          throw this.reformatTossAPIError(err);
        }),
      ),
    );
    return data;
  }

  /**
   * 카드등록 위젯 사용시에는 성공 URL 로 넘어오는 파라미터가 customerKey, authKey 가 넘어옴.
   *
   * 그러므로 customerKey 로 카드인증하고 빌링키 발급받는 getBillingKeyWithCustomer 는 사용안됨.
   * 아마 위젯 내부사용 API 인듯.
   * @param bodyData
   */
  async getBillingKeyWithAuthKey(
    bodyData: GetTossBillingKeyWithAuthKeyBodyDto,
  ) {
    const plainData = instanceToPlain(bodyData);
    const { data } = await firstValueFrom(
      this.HTTP_SERVICE.post<GetTossBillingKeyWithCustomerOrAuthKeySuccessResponse>(
        `${this.API_BASE_URL}/billing/authorizations/issue`,
        plainData,
        {
          headers: {
            Authorization: this.Authorization,
          },
        },
      ).pipe(
        catchError((err: AxiosError) => {
          throw this.reformatTossAPIError(err);
        }),
      ),
    );
    return data;
  }
  async acceptCardAutoBilling(
    pathData: AcceptCardAutoBillingParamDto,
    bodyData: AcceptCardAutoBillingBodyDto,
  ) {
    const plainPathData =
      instanceToPlain<AcceptCardAutoBillingParamDto>(pathData);
    const plainBodyData =
      instanceToPlain<AcceptCardAutoBillingBodyDto>(bodyData);
    const { data } = await firstValueFrom(
      this.HTTP_SERVICE.post<AcceptTossCardAutoBillingResponse>(
        `${this.API_BASE_URL}/billing/authorizations/issue/${plainPathData.billingKey}`,
        plainBodyData,
        {
          params: plainPathData,
          headers: {
            Authorization: this.Authorization,
          },
        },
      ).pipe(
        catchError((err: AxiosError) => {
          throw this.reformatTossAPIError(err);
        }),
      ),
    );
    return data;
  }
  reformatTossAPIError(err: AxiosError) {
    try {
      const {
        status,
        data,
        statusText,
      }: { status: number; data: any; statusText: string } = err.response;
      switch (status) {
        case 400:
          return new BadRequestException({
            message:
              TossCoreAPIHttpExceptionRecord[400][
                data?.code ? data.code : statusText
              ],
          });
        case 401:
          return new BadRequestException({
            message:
              TossCoreAPIHttpExceptionRecord[401][
                data?.code ? data.code : statusText
              ],
          });
        case 403:
          return new ForbiddenException({
            message:
              TossCoreAPIHttpExceptionRecord[403][
                data?.code ? data.code : statusText
              ],
          });
        case 404:
          return new NotFoundException({
            message:
              TossCoreAPIHttpExceptionRecord[404][
                data?.code ? data.code : statusText
              ],
          });
        case 429:
          return new TooManyRequestException({
            message:
              TossCoreAPIHttpExceptionRecord[429][
                data?.code ? data.code : statusText
              ],
          });
        case 500:
          return new InternalServerErrorException({
            message:
              TossCoreAPIHttpExceptionRecord[500][
                data?.code ? data.code : statusText
              ],
          });
        default:
          return new InternalServerErrorException();
      }
    } catch (e) {
      console.log(e);
      return new InternalServerErrorException({
        message: 'Something was wrong in Toss Payment API Server.',
      });
    }
  }
}
