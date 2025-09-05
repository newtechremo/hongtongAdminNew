import {
  ATOMIC_QUOTA_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { AtomicQuota } from './entities/atomic-quota.entity';

export const atomicQuotaProvider = {
  provide: ATOMIC_QUOTA_REPOSITORY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(AtomicQuota),
  inject: [DATA_SOURCE],
};
