import {
  DATA_SOURCE,
  PAYMENTS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { Payment } from './entities/payment.entity';

export const paymentsProvider = {
  provide: PAYMENTS_REPOSITORY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(Payment),
  inject: [DATA_SOURCE],
};
