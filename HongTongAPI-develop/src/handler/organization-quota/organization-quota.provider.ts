import {
  DATA_SOURCE,
  ORGANIZATION_QUOTA_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { OrganizationQuota } from './entities/organization-quota.entity';

export const organizationQuotaProvider = {
  provide: ORGANIZATION_QUOTA_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(OrganizationQuota),
  inject: [DATA_SOURCE],
};
