import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { TossClient } from '../../toss-client/toss-client';
import { PaymentProcessor } from './payment.processor';
import {
  DATA_SOURCE,
  PAYMENT_METHOD_REPOSITORY,
  PAYMENTS_REPOSITORY,
  TOSS,
} from '../../constants/ProvideConstants';
import {
  BULL_QUEUE,
  PAYMENT_PROCESSOR,
} from '../../constants/QueueNameConstants';
import { RemoLogger } from '../../logger/RemoLogger';
import { Logger } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { PaymentsService } from '../payments/payments.service';
import { Payment } from '../payments/entities/payment.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { Queue } from 'bullmq';

export const paymentProcessorProvide = {
  provide: PAYMENT_PROCESSOR,
  useFactory: (
    configService: ConfigService,
    httpService: HttpService,
    tossClient: TossClient,
    dataSource: DataSource,
    paymentsRepository: Repository<Payment>,
    paymentMethodRepository: Repository<PaymentMethod>,
    paymentService: PaymentsService,
    paymentQueue: Queue,
  ) => {
    return new PaymentProcessor(
      configService,
      httpService,
      tossClient,
      new RemoLogger(new Logger(PaymentProcessor.name)),
      dataSource,
      paymentsRepository,
      paymentMethodRepository,
      paymentService,
      paymentQueue,
    );
  },
  inject: [
    ConfigService,
    HttpService,
    TOSS,
    DATA_SOURCE,
    PAYMENTS_REPOSITORY,
    PAYMENT_METHOD_REPOSITORY,
    PaymentsService,
    BULL_QUEUE,
  ],
};
