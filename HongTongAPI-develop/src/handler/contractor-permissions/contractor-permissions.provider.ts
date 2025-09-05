import { DataSource } from 'typeorm';
import {
  CONTRACTOR_PERMISSIONS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { ContractorPermission } from './entities/contractor-permission.entity';

export const contractorPermissionsProvider = [
  {
    provide: CONTRACTOR_PERMISSIONS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorPermission),
    inject: [DATA_SOURCE],
  },
];
