import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TONG_PLACE_JOB_TITLES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlaceJobTitle } from './entities/tong-place-job-title.entity';

export const tongPlaceJobTitlesProvider = [
  {
    provide: TONG_PLACE_JOB_TITLES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlaceJobTitle),
    inject: [DATA_SOURCE],
  },
];
