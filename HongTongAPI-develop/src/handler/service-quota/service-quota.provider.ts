import {
  DATA_SOURCE,
  SERVICE_QUOTA_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { ServiceQuota } from './entities/service-quota.entity';

export const serviceQuotaProvider = {
  provide: SERVICE_QUOTA_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(ServiceQuota),
  inject: [DATA_SOURCE],
};
