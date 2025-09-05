import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import {
  PAYMENT_QUEUE,
  PAYMENT_QUEUE_PREFIX,
} from '../../constants/QueueNameConstants';
import { Inject, NotFoundException } from '@nestjs/common';
import { Job, Queue, WorkerOptions } from 'bullmq';
import { Payment } from '../payments/entities/payment.entity';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { TossClient } from '../../toss-client/toss-client';
import {
  DATA_SOURCE,
  PAYMENT_METHOD_REPOSITORY,
  PAYMENTS_REPOSITORY,
  TOSS,
} from '../../constants/ProvideConstants';
import { RemoLogger } from '../../logger/RemoLogger';
import { DataSource, Repository } from 'typeorm';
import { executeQueryWithTransaction } from '../../utils/executeQueryWithTransaction';
import { getSerializedErrorHandler } from '../../utils/getSerializedErrorHandler';
import { NOT_FOUND_RESPONSE_MESSAGE } from '../../constants/ErrorDescriptionConstants';
import { RemoPaymentProgressStatusEnum } from '../payments/constants/remo-payment-type-constants';
import { PaymentsService } from '../payments/payments.service';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { PaymentMethodDefaultSelect } from '../payment-method/constants/payment-method.default-select';
import { TongPlace } from '../tong-places/entities/tong-place.entity';
import { AcceptTossCardAutoBillingResponse } from '../../toss-client/responses/accept-toss-card-auto-billing.response';
import { instanceToPlain } from 'class-transformer';
import { OrderSubscribePlanDto } from '../tong-places/dto/order-subscribe-plan.dto';
import { InjectPaymentQueue } from '../../decorators/inject-queue.decorator';

const workerOptions: WorkerOptions = {
  concurrency: 1000,
  prefix: PAYMENT_QUEUE_PREFIX,
} as any;
export type TPaymentJobData = {
  payment: Payment;
  tongPlace: TongPlace;
  paymentMethodUUID: string;
  isOnce: boolean;
};

@Processor(PAYMENT_QUEUE, workerOptions)
export class PaymentProcessor extends WorkerHost {
  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    @Inject(TOSS)
    private readonly tossClient: TossClient,
    private readonly logger: RemoLogger,
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @Inject(PAYMENTS_REPOSITORY)
    private paymentsRepository: Repository<Payment>,
    @Inject(PAYMENT_METHOD_REPOSITORY)
    private paymentMethodRepository: Repository<PaymentMethod>,
    private paymentsService: PaymentsService,
    @InjectPaymentQueue() private readonly queue: Queue,
  ) {
    super();
  }

  async process(
    job: Job<TPaymentJobData, TPaymentJobData, string>,
  ): Promise<any> {
    this.logger.log(`Processing ${job.id}`);
    const { payment, paymentMethodUUID, tongPlace, isOnce } = job.data;
    await job.updateProgress(0);
    const result = await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const [foundPayment, paymentMethod] = await Promise.all([
          queryRunner.manager.findOne(Payment, {
            where: {
              uuid: payment.uuid,
              remoPaymentProgressStatus:
                RemoPaymentProgressStatusEnum['IN-PROGRESS'],
            },
            relations: {
              prevPayment: true,
              nextPayment: true,
              subscribePlan: true,
            },
          }),
          queryRunner.manager.findOne(PaymentMethod, {
            select: PaymentMethodDefaultSelect,
            where: {
              uuid: paymentMethodUUID,
            },
          }),
        ]);
        await job.updateProgress(20);
        this.logger.log('before check found payment');
        if (!foundPayment)
          throw new NotFoundException({
            message: `${NOT_FOUND_RESPONSE_MESSAGE} ${payment.uuid} is not exist`,
          });
        this.logger.log('before check found paymentMethod');
        if (!paymentMethod)
          throw new NotFoundException({
            message: `${NOT_FOUND_RESPONSE_MESSAGE} ${paymentMethodUUID} is not exist`,
          });
        await job.updateProgress(30);
        this.logger.log('before update');
        foundPayment.remoPaymentProgressStatus =
          RemoPaymentProgressStatusEnum['IN-PROGRESS'];
        await queryRunner.manager.update(
          Payment,
          { uuid: foundPayment.uuid },
          foundPayment,
        );
        this.logger.log('after update');
        await job.updateProgress(40);
        const nodeEnv = this.configService.get('NODE_ENV');
        let response: AcceptTossCardAutoBillingResponse;
        if (nodeEnv === 'production') {
          response = await this.paymentsService.acceptCardAutoBilling(
            foundPayment,
            tongPlace,
            paymentMethod,
          );
        } else {
          response = {
            approvedAt: '',
            balanceAmount: 0,
            cancels: undefined,
            card: undefined,
            cashReceipt: undefined,
            cashReceipts: [],
            checkout: undefined,
            country: undefined,
            cultureExpense: false,
            currency: '',
            discount: undefined,
            easyPay: undefined,
            failure: undefined,
            giftCertificate: undefined,
            isPartialCancelable: false,
            lastTransactionKey: '',
            mId: '',
            method: undefined,
            mobilePhone: undefined,
            orderId: '',
            orderName: '',
            paymentKey: '',
            receipt: undefined,
            requestedAt: '',
            secret: '',
            suppliedAmount: 0,
            taxExemptionAmount: 0,
            taxFreeAmount: 0,
            totalAmount: 0,
            transfer: undefined,
            type: undefined,
            useEscrow: false,
            vat: 0,
            version: '',
            virtualAccount: undefined,
            status: RemoPaymentProgressStatusEnum.DONE,
          };
        }
        this.logger.log(
          `Processing ${job.id} toss accept card billing response ${response.status}`,
        );
        await job.updateProgress(50);
        if (response.status !== RemoPaymentProgressStatusEnum.DONE) {
          foundPayment.remoPaymentProgressStatus =
            RemoPaymentProgressStatusEnum.FAILED;

          await queryRunner.manager.update(
            Payment,
            { uuid: foundPayment.uuid },
            { remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.FAILED },
          );
        } else {
          foundPayment.remoPaymentProgressStatus =
            RemoPaymentProgressStatusEnum.DONE;

          await queryRunner.manager.update(
            Payment,
            { uuid: foundPayment.uuid },
            { remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.DONE },
          );
        }
        this.logger.log('after status update');
        await job.updateProgress(70);
        if (isOnce) {
          this.logger.log('is Once task');
          const result: TPaymentJobData = {
            payment: foundPayment,
            tongPlace,
            paymentMethodUUID,
            isOnce,
          };
          await job.updateProgress(100);
          return result;
        }
        /**
         * Payment 가 다음 페이먼트 작업이 필요한지 확인하고 다음 페이먼트를 생성하고 결제 요청해서 결제 성공하면 저장.
         */
        this.logger.log('before orderSubscribePlan');
        const orderSubscribePlanDto = new OrderSubscribePlanDto();
        orderSubscribePlanDto.tongPlace = tongPlace;
        orderSubscribePlanDto.subscribePlan = payment.subscribePlan;
        const nextPayment = await this.paymentsService.orderSubscribePlan(
          orderSubscribePlanDto,
          queryRunner,
        );
        this.logger.log('after orderSubscribePlan');
        await job.updateProgress(80);
        const nextJob: TPaymentJobData = {
          payment: nextPayment,
          tongPlace,
          paymentMethodUUID,
          isOnce,
        };
        foundPayment.nextPayment = nextPayment;
        this.logger.log('before update nextJob');
        await Promise.all([
          queryRunner.manager.update(
            Payment,
            { uuid: foundPayment.uuid },
            foundPayment,
          ),
          job.updateData(nextJob),
        ]);
        this.logger.log('after update nextJob');
        await job.updateProgress(90);
        /**
         * repeat 안쓰고 시리얼로 작동시킬 시 로직.
         */
        await this.queue.add(
          `${tongPlace.name}-${foundPayment.subscribePlan.name}`,
          nextJob,
          {
            jobId: nextPayment.uuid,
            delay: 1000 * 60,
            removeOnComplete: {
              age: 3600 * 24 * 365 * 3, // keep up to 3 year
              count: 1000, // keep up to 1000 jobs
            },
            removeOnFail: {
              age: 3600 * 24 * 365 * 3, // keep up to 3 year
              count: 1000,
            },
          },
        );
        this.logger.log('after add job to queue nextJob');
        await job.updateProgress(100);
        return nextJob;
      },
      getSerializedErrorHandler(this.logger),
    );
    return result;
  }

  @OnWorkerEvent('ready')
  async onReady() {
    this.logger.log(`Ready Worker`);
  }

  @OnWorkerEvent('resumed')
  async onResume() {
    this.logger.log(`Resume Worker`);
  }

  @OnWorkerEvent('stalled')
  async onStalled(jobId: string, prev: string) {
    this.logger.log(`Stalled jobId: ${jobId} prev: ${prev}`);
  }

  @OnWorkerEvent('active')
  async onActive(job: Job) {
    this.logger.log(`Active ${job.id}`);
    await job.updateProgress(0);
    await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const foundPayment = await queryRunner.manager.findOne(Payment, {
          where: {
            uuid: job.data.payment.uuid,
            remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.READY,
          },
          relations: {
            prevPayment: true,
            nextPayment: true,
          },
        });
        if (!foundPayment) return;
        this.logger.log(instanceToPlain(foundPayment));
        foundPayment.remoPaymentProgressStatus =
          RemoPaymentProgressStatusEnum['IN-PROGRESS'];
        await queryRunner.manager.update(
          Payment,
          { uuid: foundPayment.uuid },
          foundPayment,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @OnWorkerEvent('completed')
  async onCompleted(job: Job) {
    this.logger.log(`Completed ${job.id}`);
    await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const foundPayment = await queryRunner.manager.findOne(Payment, {
          where: {
            uuid: job.data.payment.uuid,
            remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.DONE,
          },
          relations: {
            prevPayment: true,
            nextPayment: true,
          },
        });
        if (!foundPayment) return;
        foundPayment.remoPaymentProgressStatus =
          RemoPaymentProgressStatusEnum.DONE;
        await queryRunner.manager.update(
          Payment,
          { uuid: foundPayment.uuid },
          foundPayment,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job) {
    this.logger.log(`Failed ${job.id}`);
    await executeQueryWithTransaction(
      this.dataSource,
      async (queryRunner) => {
        const foundPayment = await queryRunner.manager.findOne(Payment, {
          where: {
            uuid: job.data.payment.uuid,
            remoPaymentProgressStatus: RemoPaymentProgressStatusEnum.FAILED,
          },
          relations: {
            prevPayment: true,
            nextPayment: true,
          },
        });
        if (!foundPayment) return;
        foundPayment.remoPaymentProgressStatus =
          RemoPaymentProgressStatusEnum.FAILED;
        await queryRunner.manager.update(
          Payment,
          { uuid: foundPayment.uuid },
          foundPayment,
        );
      },
      getSerializedErrorHandler(this.logger),
    );
  }

  @OnWorkerEvent('paused')
  async onPause() {
    this.logger.log(`Paused Worker`);
  }

  @OnWorkerEvent('closing')
  async onClosing(msg: string) {
    this.logger.log(`Closing Worker msg: ${msg}`);
  }

  @OnWorkerEvent('closed')
  async onClosed() {
    this.logger.log(`Closed Worker`);
  }

  onApplicationShutdown(signal?: string): Promise<void> {
    this.logger.log(`onApplicationShutdown ${signal}`);
    return super.onApplicationShutdown(signal);
  }
}
