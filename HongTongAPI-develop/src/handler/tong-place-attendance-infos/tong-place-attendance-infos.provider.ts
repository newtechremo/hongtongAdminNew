import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TongPlaceAttendanceInfo } from './entities/tong-place-attendance-info.entity';

export const tongPlaceAttendanceInfosProvider = [
  {
    provide: TONG_PLACE_ATTENDANCE_INFOS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TongPlaceAttendanceInfo),
    inject: [DATA_SOURCE],
  },
];
