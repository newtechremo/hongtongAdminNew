import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TONG_PLACES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlace } from './entities/tong-place.entity';

export const tongPlacesProvider = [
  {
    provide: TONG_PLACES_REPOSITORY,
    useFactory: (dataSource: DataSource) => dataSource.getRepository(TongPlace),
    inject: [DATA_SOURCE],
  },
];
