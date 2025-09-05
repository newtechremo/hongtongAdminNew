import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TONG_PLACE_ATTENDANCES_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlaceAttendance } from './entities/tong-place-attendance.entity';

export const tongPlaceAttendancesProvider = [
  {
    provide: TONG_PLACE_ATTENDANCES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlaceAttendance),
    inject: [DATA_SOURCE],
  },
];
