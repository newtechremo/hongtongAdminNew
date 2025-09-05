import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { FileShareContractorPermissionProfile } from './entities/file-share-contractor-permission-profile.entity';

export const fileShareContractorPermissionProfilesProvider = [
  {
    provide: FILE_SHARE_CONTRACTOR_PERMISSION_PROFILES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(FileShareContractorPermissionProfile),
    inject: [DATA_SOURCE],
  },
];
