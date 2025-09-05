import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import {
  TOSS_PAYMENT_API_HOST,
  TOSS_PAYMENT_API_VERSION,
} from './constants/toss-payment-type-constants';
import { catchError, firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { TossClient } from '../../toss-client/toss-client';
import { PAYMENTS_REPOSITORY, TOSS } from '../../constants/ProvideConstants';
import { GetTossBillingKeyWithAuthKeyBodyDto } from '../../toss-client/dto/get-toss-billing-key-with-auth-key.dto';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { Equal, QueryRunner, Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import {
  RemoPaymentPlanChangeStatusEnum,
  RemoPaymentProgressStatusEnum,
  RemoPaymentProgressStatusType,
} from './constants/remo-payment-type-constants';
import {
  AcceptCardAutoBillingBodyDto,
  AcceptCardAutoBillingParamDto,
} from '../../toss-client/dto/accept-card-auto-billing.dto';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { PaymentsWithALLRelationSelect } from './constants/payments.relation-select';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { FindLatestPaymentFromTongPlaceParamDto } from './dto/find-payment.dto';
import { OrderSubscribePlanDto } from '../tong-places/dto/order-subscribe-plan.dto';
import { IOrderSubscribePlanHandler } from './infterface/order-subscribe-plan-handler.interface';
import { BadRequestResponse } from '../../baseResponse/badRequestResponse';
import { OrderSubscribePlanHandlerReturnType } from '../../types/order-subscribe-plan-handler-types';
import { OrderSubscribePlanHandlerResultCodeEnum } from './enum/order-subscribe-plan-handler.enum';

@Injectable()
export class PaymentsService {
  private readonly orderSubscribePlanHandlerMap: Readonly<
    Record<RemoPaymentProgressStatusType, IOrderSubscribePlanHandler>
  >;
  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    @Inject(PAYMENTS_REPOSITORY)
    private readonly paymentRepository: Repository<Payment>,
    @Inject(TOSS)
    private readonly tossClient: TossClient,
  ) {
    this.orderSubscribePlanHandlerMap = {
      READY: this.updateSubscribePlanWhenLatestPaymentProgressStateIsReady,
      'IN-PROGRESS':
        this
          .revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgress,
      'IN-PROGRESS-REFUND':
        this
          .revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgressRefund,
      CANCELED:
        this.upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled,
      FAILED:
        this
          .saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired,
      EXPIRED:
        this
          .saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired,
      REFUND: this.updateSubscribePlanWhenLatestPaymentProgressStateIsReady,
      DONE: this
        .upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone,
    } as const;
  }
  async create(createPaymentDto: CreatePaymentDto) {
    const secretKey = this.configService.get<string>(
      'TOSS_PAYMENTS_CLIENT_API_SECRET_KEY',
    );
    const encryptedSecretKey = TossClient.generateAuthorization(secretKey);
    const { status, statusText, data } = await firstValueFrom(
      this.httpService
        .post(
          `https://${TOSS_PAYMENT_API_HOST}/${TOSS_PAYMENT_API_VERSION}/payments/confirm`,
          createPaymentDto,
          {
            headers: {
              Authorization: encryptedSecretKey,
              'Content-Type': 'application/json',
            },
          },
        )
        .pipe(
          catchError((err) => {
            console.log(err.response);
            throw this.transformTossPaymentsConfirmErrorToHttpException(err);
          }),
        ),
    );
    return { status, statusText, data };
  }
  async orderSubscribePlan(
    params: OrderSubscribePlanDto,
    queryRunner?: QueryRunner,
  ): Promise<Payment> {
    /**
     * params.latestPayment 에 따라서 Payment 생성 혹은 NextPayment 업데이트를 수행한다.
     * latestPayment.remoPaymentProgressStatus 의 상태별 시나리오는 아래와 같다.
     * - READY: 아직 처리 안된 NextPayment 임. 그러므로 새로운 Payment 를 생성하지 않고
     * 해당 latestPayment 의 plan 을 업데이트 해준다.
     * - CANCELED: 취소된 Payment 로 다음 작업이 NextPayment 가 있는지 확인 후 없으면 NextPayment 생성. 있으면 NextPayment Ready 로 수정.
     * - FAILED: 현재 결제가 실패 했으므로 FAILED 된 Payment 와 동일한 Payment 를 NextPayment 로(기간도 동일)
     * 생성하고(Ready) 준비 상태로 생성된 Payment 의 NextPayment 로 Payment 생성.
     * - EXPIRED: 실패 후 재시도 횟수안에 실패하여서 만료 되었으므로 FAILED 와 마찬가지로 처리.
     * - DONE: 결제 완료된 상태이므로 NextPayment 가 있는지 확인 후 있으면 NextPayment update 없으면 NextPayment 생성.
     * - IN-PROGRESS: 이미 결제 처리중이므로 아무 작업도 하지 않고 응답으로 주문에 대한 처리 상태 코드 응답(처리중인 결제가 있으므로 다시 요청하라는 상태를 나타내는 코드로)
     * - IN-PROGRESS-REFUND: 환불처리중이므로 아무 작업도 하지 않고 응답으로 주문에 대한 처리 상태 코드 응답(환불 처리중인 결제가 있으므로 다시 요청하라는 상태를 나타내는 코드로)
     * - REFUND: 환불 완료된 결제로 새로운 Payment 를 생성.
     */
    if (queryRunner) {
      if (params.latestPayment) {
        const result = await this.orderSubscribePlanHandlerMap[
          params.latestPayment.remoPaymentProgressStatus
        ](params, queryRunner);
        return result.updatedPayment;
      }
      const payment = queryRunner.manager.create(Payment, {});
      payment.subscribePlan = params.subscribePlan;
      payment.subscriber = params.tongPlace;
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
      payment.remoPaymentPlanChangeStatus =
        this.getNextPendingPaymentPlanChangeState(params);
      const savedPayment = await queryRunner.manager.save<Payment>(payment);
      savedPayment.subscribePlan = params.subscribePlan;
      return savedPayment;
    }
    if (params.latestPayment) {
      const result = await this.orderSubscribePlanHandlerMap[
        params.latestPayment.remoPaymentProgressStatus
      ](params);
      return result.updatedPayment;
    }
    const payment = this.paymentRepository.create();
    payment.subscribePlan = params.subscribePlan;
    payment.subscriber = params.tongPlace;
    payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
    payment.remoPaymentPlanChangeStatus =
      this.getNextPendingPaymentPlanChangeState(params);
    const savedPayment = await payment.save();
    savedPayment.subscribePlan = params.subscribePlan;
    return savedPayment;
  }

  findOne(id: number) {
    return `This action returns a #${id} payment`;
  }

  update(id: number, updatePaymentDto: UpdatePaymentDto) {
    return `This action updates a #${id} payment`;
  }

  remove(id: number) {
    return `This action removes a #${id} payment`;
  }
  transformTossPaymentsConfirmErrorToHttpException(
    err: AxiosError,
  ): HttpException {
    const { response } = err;
    const { status, statusText, data } = response;
    switch (status) {
      case 400:
        return new BadRequestException({ statusText, data });
      case 401:
        return new ForbiddenException({ statusText, data });
      case 403:
        return new ForbiddenException({ statusText, data });
      case 404:
        return new NotFoundException({ statusText, data });
      case 500:
        return new InternalServerErrorException({ statusText, data });
      default:
        return new InternalServerErrorException({ statusText, data });
    }
  }
  transformTossPaymentsConfirmErrorWithCodeToHttpException(
    code: string,
    message: string,
  ): HttpException {
    const status = parseInt(code, 10);
    switch (status) {
      case 400:
        return new BadRequestException({ data: message });
      case 401:
        return new ForbiddenException({ data: message });
      case 403:
        return new ForbiddenException({ data: message });
      case 404:
        return new NotFoundException({ data: message });
      case 500:
        return new InternalServerErrorException({ data: message });
      default:
        return new InternalServerErrorException({ data: message });
    }
  }
  async requestBillingKey(dto: GetTossBillingKeyWithAuthKeyBodyDto) {
    return this.tossClient.getBillingKeyWithAuthKey(dto);
  }

  async acceptCardAutoBilling(
    payment: Payment,
    tongPlace: TongPlace,
    paymentMethod: PaymentMethod,
  ) {
    const params = new AcceptCardAutoBillingParamDto();
    params.billingKey = paymentMethod.billingKey;
    const body = new AcceptCardAutoBillingBodyDto();
    body.cardInstallmentPlan = 0;
    body.customerKey = tongPlace.uuid;
    body.orderId = payment.uuid;
    body.customerName = tongPlace.name;
    body.taxExemptionAmount = 0;
    body.taxFreeAmount = 0;
    body.amount = payment.subscribePlan.price;
    try {
      const response = await this.tossClient.acceptCardAutoBilling(
        params,
        body,
      );
      return response;
    } catch (e) {
      throw this.transformTossPaymentsConfirmErrorToHttpException(e);
    }
  }

  async findLatestPaymentFromTongPlace(
    params: FindLatestPaymentFromTongPlaceParamDto,
    queryRunner?: QueryRunner,
  ) {
    const findOptions: FindOneOptions<Payment> = {
      select: PaymentsWithALLRelationSelect,
      relations: {
        nextPayment: true,
        prevPayment: true,
        subscriber: true,
        subscribePlan: true,
      },
      order: {
        createdAt: 'DESC',
      },
    };
    if (params.withAllState)
      findOptions.where = { subscriber: Equal(params.tongPlaceUUID) };
    else {
      findOptions.where = {
        subscriber: Equal(params.tongPlaceUUID),
        remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.DONE,
      };
    }
    if (queryRunner) {
      const payment = await queryRunner.manager.findOne(Payment, findOptions);
      return payment;
    }
    const payment = await this.paymentRepository.findOne(findOptions);
    return payment;
  }
  getNextPendingPaymentPlanChangeState(params: OrderSubscribePlanDto) {
    const { tongPlace, subscribePlan, latestPayment } = params;
    if (latestPayment) {
      /**
       * 이전 결제 내역 있는 경우.
       */
      if (subscribePlan.price < latestPayment.subscribePlan.price) {
        return RemoPaymentPlanChangeStatusEnum['DOWN-GRADE'];
      } else if (subscribePlan.price > latestPayment.subscribePlan.price)
        return RemoPaymentPlanChangeStatusEnum['UP-GRADE'];
      return RemoPaymentPlanChangeStatusEnum.MAINTAIN;
    }
    /**
     * 이전 결제 없는 경우.
     */
    return RemoPaymentPlanChangeStatusEnum['UP-GRADE'];
  }

  /**
   * params.latestPayment 에 따라서 Payment 생성 혹은 NextPayment 업데이트를 수행한다.
   * latestPayment.remoPaymentProgressStatus 의 상태가 Ready 일 때 호출될 메서드.
   * - READY: 아직 처리 안된 NextPayment 임. 그러므로 새로운 Payment 를 생성하지 않고
   * 해당 latestPayment 의 plan 을 수정 해주고 업데이트 할 Payment Entity 반환 해준다.
   * @param params
   * @param queryRunner
   */
  async updateSubscribePlanWhenLatestPaymentProgressStateIsReady(
    params: OrderSubscribePlanDto,
    queryRunner?: QueryRunner,
  ): Promise<OrderSubscribePlanHandlerReturnType> {
    if (!params.latestPayment)
      throw new BadRequestException({
        message: `In updateSubscribePlanWhenLatestPaymentProgressStateIsReady. ${BadRequestResponse}`,
      });
    params.latestPayment.subscribePlan = params.subscribePlan;
    params.latestPayment.remoPaymentPlanChangeStatus =
      this.getNextPendingPaymentPlanChangeState(params);
    if (queryRunner) {
      await queryRunner.manager.update(
        Payment,
        { uuid: params.latestPayment },
        params.latestPayment,
      );
      return {
        isCreate: false,
        isUpdate: true,
        updatedPayment: params.latestPayment,
        resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      };
    }
    await this.paymentRepository.update(
      {
        uuid: params.latestPayment.uuid,
      },
      params.latestPayment,
    );
    return {
      isCreate: false,
      isUpdate: true,
      updatedPayment: params.latestPayment,
      resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
    };
  }
  /**
   * params.latestPayment 에 따라서 Payment 생성 혹은 NextPayment 업데이트를 수행한다.
   * latestPayment.remoPaymentProgressStatus 의 상태가 Canceled 일 때 호출될 메서드.
   * - CANCELED: 취소된 Payment 로 다음 작업이 NextPayment 가 있는지 확인 후 없으면 NextPayment 생성.
   * 있으면 NextPayment Ready 로 수정.
   * @param params
   * @param queryRunner
   */
  async upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled(
    params: OrderSubscribePlanDto,
    queryRunner?: QueryRunner,
  ): Promise<OrderSubscribePlanHandlerReturnType> {
    if (!params.latestPayment)
      throw new BadRequestException({
        message: `In upsertSubscribePlanWhenLatestPaymentProgressStateIsCanceled. ${BadRequestResponse}`,
      });

    if (queryRunner) {
      if (params.latestPayment.nextPayment) {
        const nextPayment = params.latestPayment.nextPayment;
        nextPayment.subscribePlan = params.subscribePlan;
        nextPayment.remoPaymentProgressStatus =
          RemoPaymentProgressStatusEnum.READY;
        params.latestPayment = nextPayment;
        nextPayment.remoPaymentPlanChangeStatus =
          this.getNextPendingPaymentPlanChangeState(params);
        await queryRunner.manager.update(
          Payment,
          { uuid: nextPayment.uuid },
          nextPayment,
        );
        return {
          isCreate: false,
          isUpdate: true,
          updatedPayment: nextPayment,
          resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
        };
      }
      const payment = queryRunner.manager.create(Payment, {});
      payment.subscribePlan = params.subscribePlan;
      payment.subscriber = params.tongPlace;
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
      payment.remoPaymentPlanChangeStatus =
        this.getNextPendingPaymentPlanChangeState(params);
      const createdPayment = await queryRunner.manager.save<Payment>(payment);
      createdPayment.subscribePlan = params.subscribePlan;
      return {
        isCreate: true,
        isUpdate: false,
        createdPayment,
        resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      };
    }
    if (params.latestPayment.nextPayment) {
      const nextPayment = params.latestPayment.nextPayment;
      nextPayment.subscribePlan = params.subscribePlan;
      nextPayment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum.READY;
      params.latestPayment = nextPayment;
      nextPayment.remoPaymentPlanChangeStatus =
        this.getNextPendingPaymentPlanChangeState(params);
      await this.paymentRepository.update(
        { uuid: nextPayment.uuid },
        nextPayment,
      );
      return {
        isCreate: false,
        isUpdate: true,
        updatedPayment: nextPayment,
        resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      };
    }
    const payment = this.paymentRepository.create({});
    payment.subscribePlan = params.subscribePlan;
    payment.subscriber = params.tongPlace;
    payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
    payment.remoPaymentPlanChangeStatus =
      this.getNextPendingPaymentPlanChangeState(params);
    const createdPayment = await payment.save();
    createdPayment.subscribePlan = params.subscribePlan;
    return {
      isCreate: true,
      isUpdate: false,
      createdPayment,
      resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
    };
  }
  /**
   * params.latestPayment 에 따라서 Payment 생성 혹은 NextPayment 업데이트를 수행한다.
   * latestPayment.remoPaymentProgressStatus 의 상태가 Failed 와 EXPIRED 일 때 호출될 메서드.
   * - FAILED: 현재 결제가 실패 했으므로 FAILED 된 Payment 는 EXPIRED 시키고 이와 동일한 Payment 를 NextPayment 로(기간도 동일)
   * - EXPIRED: 실패 후 재시도 횟수안에 실패하여서 만료 되었으므로 FAILED 와 마찬가지로 처리.
   * @param params
   * @param queryRunner
   */
  async saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired(
    params: OrderSubscribePlanDto,
    queryRunner?: QueryRunner,
  ): Promise<OrderSubscribePlanHandlerReturnType> {
    if (!params.latestPayment)
      throw new BadRequestException({
        message: `In saveNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsFailedAndExpired. ${BadRequestResponse}`,
      });

    if (queryRunner) {
      const payment = queryRunner.manager.create(Payment, {});
      payment.subscribePlan = params.subscribePlan;
      payment.subscriber = params.tongPlace;
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
      payment.remoPaymentPlanChangeStatus =
        this.getNextPendingPaymentPlanChangeState(params);
      payment.prevPayment = params.latestPayment;

      const createdPayment = await queryRunner.manager.save<Payment>(payment);
      params.latestPayment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum.EXPIRED;
      params.latestPayment.nextPayment = createdPayment;
      await queryRunner.manager.update(
        Payment,
        { uuid: params.latestPayment },
        params.latestPayment,
      );
      createdPayment.subscribePlan = params.subscribePlan;
      return {
        isCreate: true,
        isUpdate: true,
        createdPayment,
        updatedPayment: params.latestPayment,
        resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      };
    }
    const payment = this.paymentRepository.create({});
    payment.subscribePlan = params.subscribePlan;
    payment.subscriber = params.tongPlace;
    payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
    payment.remoPaymentPlanChangeStatus =
      this.getNextPendingPaymentPlanChangeState(params);
    payment.prevPayment = params.latestPayment;
    const createdPayment = await payment.save();
    params.latestPayment.remoPaymentProgressStatus =
      RemoPaymentProgressStatusEnum.EXPIRED;
    params.latestPayment.nextPayment = createdPayment;
    await this.paymentRepository.update(
      { uuid: params.latestPayment.uuid },
      params.latestPayment,
    );
    createdPayment.subscribePlan = params.subscribePlan;
    return {
      isCreate: true,
      isUpdate: true,
      createdPayment,
      updatedPayment: params.latestPayment,
      resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
    };
  }
  /**
   * params.latestPayment 에 따라서 Payment 생성 혹은 NextPayment 업데이트를 수행한다.
   * latestPayment.remoPaymentProgressStatus 의 상태가 DONE 일 때 호출될 메서드.
   * - DONE: 결제 완료된 상태이므로 NextPayment 가 있는지 확인 후 있으면 NextPayment update 없으면 NextPayment 생성.
   * @param params
   * @param queryRunner
   */
  async upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone(
    params: OrderSubscribePlanDto,
    queryRunner?: QueryRunner,
  ): Promise<OrderSubscribePlanHandlerReturnType> {
    if (!params.latestPayment)
      throw new BadRequestException({
        message: `In upsertNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsDone. ${BadRequestResponse}`,
      });

    if (queryRunner) {
      if (params.latestPayment.nextPayment) {
        const nextPayment = params.latestPayment.nextPayment;
        nextPayment.subscribePlan = params.subscribePlan;
        nextPayment.remoPaymentProgressStatus =
          RemoPaymentProgressStatusEnum.READY;
        params.latestPayment = nextPayment;
        nextPayment.remoPaymentPlanChangeStatus =
          this.getNextPendingPaymentPlanChangeState(params);
        await queryRunner.manager.update(
          Payment,
          { uuid: nextPayment.uuid },
          nextPayment,
        );
        return {
          isCreate: false,
          isUpdate: true,
          updatedPayment: nextPayment,
          resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
        };
      }
      const payment = queryRunner.manager.create(Payment, {});
      payment.subscribePlan = params.subscribePlan;
      payment.subscriber = params.tongPlace;
      payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
      payment.remoPaymentPlanChangeStatus =
        this.getNextPendingPaymentPlanChangeState(params);

      const createdPayment = await queryRunner.manager.save(payment);
      params.latestPayment.nextPayment = createdPayment;
      await queryRunner.manager.update(
        Payment,
        { uuid: params.latestPayment.uuid },
        params.latestPayment,
      );
      createdPayment.subscribePlan = params.subscribePlan;
      return {
        isCreate: true,
        isUpdate: true,
        createdPayment,
        updatedPayment: params.latestPayment,
        resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      };
    }
    if (params.latestPayment.nextPayment) {
      const nextPayment = params.latestPayment.nextPayment;
      nextPayment.subscribePlan = params.subscribePlan;
      nextPayment.remoPaymentProgressStatus =
        RemoPaymentProgressStatusEnum.READY;
      params.latestPayment = nextPayment;
      nextPayment.remoPaymentPlanChangeStatus =
        this.getNextPendingPaymentPlanChangeState(params);
      await this.paymentRepository.update(
        { uuid: nextPayment.uuid },
        nextPayment,
      );
      return {
        isCreate: false,
        isUpdate: true,
        updatedPayment: nextPayment,
        resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
      };
    }
    const payment = this.paymentRepository.create({});
    payment.subscribePlan = params.subscribePlan;
    payment.subscriber = params.tongPlace;
    payment.remoPaymentProgressStatus = RemoPaymentProgressStatusEnum.READY;
    payment.remoPaymentPlanChangeStatus =
      this.getNextPendingPaymentPlanChangeState(params);

    const createdPayment = await payment.save();
    params.latestPayment.nextPayment = createdPayment;
    await this.paymentRepository.update(
      { uuid: params.latestPayment.uuid },
      params.latestPayment,
    );
    createdPayment.subscribePlan = params.subscribePlan;
    return {
      isCreate: true,
      isUpdate: true,
      createdPayment,
      updatedPayment: params.latestPayment,
      resultCode: OrderSubscribePlanHandlerResultCodeEnum.SUCCESS,
    };
  }
  /**
   * params.latestPayment 에 따라서 Payment 생성 혹은 NextPayment 업데이트를 수행한다.
   * latestPayment.remoPaymentProgressStatus 의 상태가 IN-PROGRESS 일 때 호출될 메서드.
   * - IN-PROGRESS: 이미 결제 처리중이므로 아무 작업도 하지 않고 응답으로 주문에 대한 처리 상태 코드 응답(처리중인 결제가 있으므로 다시 요청하라는 상태를 나타내는 코드로)
   * @param params
   * @param queryRunner
   */
  async revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgress(
    params: OrderSubscribePlanDto,
    queryRunner?: QueryRunner,
  ): Promise<OrderSubscribePlanHandlerReturnType> {
    if (!params.latestPayment)
      throw new BadRequestException({
        message: `In revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgress. ${BadRequestResponse}`,
      });
    return {
      isCreate: false,
      isUpdate: false,
      resultCode: OrderSubscribePlanHandlerResultCodeEnum['IN-PROGRESS'],
    };
  }
  /**
   * params.latestPayment 에 따라서 Payment 생성 혹은 NextPayment 업데이트를 수행한다.
   * latestPayment.remoPaymentProgressStatus 의 상태가 IN-PROGRESS-REFUND 일 때 호출될 메서드.
   * - IN-PROGRESS-REFUND: 환불처리중이므로 아무 작업도 하지 않고 응답으로 주문에 대한 처리 상태 코드 응답(환불 처리중인 결제가 있으므로 다시 요청하라는 상태를 나타내는 코드로)
   * @param params
   * @param queryRunner
   */
  async revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgressRefund(
    params: OrderSubscribePlanDto,
    queryRunner?: QueryRunner,
  ): Promise<OrderSubscribePlanHandlerReturnType> {
    if (!params.latestPayment)
      throw new BadRequestException({
        message: `In revokeNextPaymentSubscribePlanWhenLatestPaymentProgressStateIsInProgressRefund. ${BadRequestResponse}`,
      });
    return {
      isCreate: false,
      isUpdate: false,
      resultCode: OrderSubscribePlanHandlerResultCodeEnum['IN-PROGRESS-REFUND'],
    };
  }
}
