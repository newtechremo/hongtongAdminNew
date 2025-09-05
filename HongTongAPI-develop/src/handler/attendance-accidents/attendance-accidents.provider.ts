import { DataSource } from 'typeorm';
import {
  ATTENDANCE_ACCIDENTS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { AttendanceAccident } from './entities/attendance-accident.entity';

export const attendanceAccidentsProvider = [
  {
    provide: ATTENDANCE_ACCIDENTS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(AttendanceAccident),
    inject: [DATA_SOURCE],
  },
];
