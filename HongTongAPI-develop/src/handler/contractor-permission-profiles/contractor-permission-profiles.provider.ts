import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { ContractorPermissionProfile } from './entities/contractor-permission-profile.entity';

export const contractorPermissionProfilesProvider = [
  {
    provide: CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorPermissionProfile),
    inject: [DATA_SOURCE],
  },
];
