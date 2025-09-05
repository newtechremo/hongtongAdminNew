import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { FileShareTongPlacePermissionProfile } from './entities/file-share-tong-place-permission-profile.entity';

export const fileShareTongPlacePermissionProfilesProvider = [
  {
    provide: FILE_SHARE_TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(FileShareTongPlacePermissionProfile),
    inject: [DATA_SOURCE],
  },
];
