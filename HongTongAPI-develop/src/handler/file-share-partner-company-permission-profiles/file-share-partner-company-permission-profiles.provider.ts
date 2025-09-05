import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { FileSharePartnerCompanyPermissionProfile } from './entities/file-share-partner-company-permission-profile.entity';

export const fileSharePartnerCompanyPermissionProfilesProvider = [
  {
    provide: FILE_SHARE_PARTNER_COMPANY_PERMISSION_PROFILES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(FileSharePartnerCompanyPermissionProfile),
    inject: [DATA_SOURCE],
  },
];
