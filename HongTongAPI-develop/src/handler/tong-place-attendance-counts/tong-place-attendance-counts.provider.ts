import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlaceAttendanceCount } from './entities/tong-place-attendance-count.entity';

export const tongPlaceAttendanceCountsProvider = [
  {
    provide: TONG_PLACE_ATTENDANCE_COUNTS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlaceAttendanceCount),
    inject: [DATA_SOURCE],
  },
];
