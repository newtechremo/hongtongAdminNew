import { FindOptionsSelect } from 'typeorm';
import { FcmTransactionEntity } from '../entities/fcm-transaction.entity';

export const FcmTransactionDefaultSelect: FindOptionsSelect<FcmTransactionEntity> =
  {
    uuid: true,
    messages: true,
    isRetryTransaction: true,
    createdAt: true,
    updatedAt: true,
  };

export const FCMTransactionGetOneForRetryDefaultSelect: FindOptionsSelect<FcmTransactionEntity> =
  {
    uuid: true,
    messages: true,
    isRetryTransaction: true,
  };
