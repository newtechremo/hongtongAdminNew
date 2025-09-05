import { DataSource } from 'typeorm';
import {
  PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { PartnerCompanyPermission } from './entities/partner-company-permission.entity';

export const partnerCompanyPermissionsProvider = [
  {
    provide: PARTNER_COMPANY_PERMISSIONS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(PartnerCompanyPermission),
    inject: [DATA_SOURCE],
  },
];
