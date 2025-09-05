import {
  DATA_SOURCE,
  PAYMENT_METHOD_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { PaymentMethod } from './entities/payment-method.entity';

export const paymentMethodProvider = {
  provide: PAYMENT_METHOD_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(PaymentMethod),
  inject: [DATA_SOURCE],
};
