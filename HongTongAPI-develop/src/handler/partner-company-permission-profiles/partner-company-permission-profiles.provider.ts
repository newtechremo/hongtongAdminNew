import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { PartnerCompanyPermissionProfile } from './entities/partner-company-permission-profile.entity';

export const partnerCompanyPermissionProfilesProvider = [
  {
    provide: PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(PartnerCompanyPermissionProfile),
    inject: [DATA_SOURCE],
  },
];
