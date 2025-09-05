import {
  DATA_SOURCE,
  TONG_PLACE_APPROVE_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { TongPlaceApproveEntity } from './entities/tong-place-approve.entity';

export const tongPlaceApproveProvider = {
  provide: TONG_PLACE_APPROVE_REPOSITORY,
  useFactory: (dataSource: DataSource) =>
    dataSource.getRepository(TongPlaceApproveEntity),
  inject: [DATA_SOURCE],
};
