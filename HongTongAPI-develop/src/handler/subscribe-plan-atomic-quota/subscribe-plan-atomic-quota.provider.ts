import {
  DATA_SOURCE,
  SUBSCRIBE_PLAN_ATOMIC_QUOTA_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { SubscribePlanAtomicQuota } from './entities/subscribe-plan-atomic-quota.entity';

export const subscribePlanAtomicQuotaProvider = {
  provide: SUBSCRIBE_PLAN_ATOMIC_QUOTA_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(SubscribePlanAtomicQuota),
  inject: [DATA_SOURCE],
};
