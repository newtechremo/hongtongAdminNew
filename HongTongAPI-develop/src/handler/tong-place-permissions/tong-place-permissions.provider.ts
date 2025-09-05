import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TONG_PLACE_PERMISSIONS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlacePermission } from './entities/tong-place-permission.entity';

export const tongPlacePermissionsProvider = [
  {
    provide: TONG_PLACE_PERMISSIONS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlacePermission),
    inject: [DATA_SOURCE],
  },
];
