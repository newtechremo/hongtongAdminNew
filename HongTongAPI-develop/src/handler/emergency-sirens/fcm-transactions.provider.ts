import {
  DATA_SOURCE,
  FCM_TRANSACTIONS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { FcmTransactionEntity } from './entities/fcm-transaction.entity';

export const fcmTransactionsProvider = {
  provide: FCM_TRANSACTIONS_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(FcmTransactionEntity),
  inject: [DATA_SOURCE],
};
