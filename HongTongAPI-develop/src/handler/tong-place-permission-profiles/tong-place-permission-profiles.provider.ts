import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlacePermissionProfile } from './entities/tong-place-permission-profile.entity';

export const tongPlacePermissionProfilesProvider = [
  {
    provide: TONG_PLACE_PERMISSION_PROFILES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlacePermissionProfile),
    inject: [DATA_SOURCE],
  },
];
