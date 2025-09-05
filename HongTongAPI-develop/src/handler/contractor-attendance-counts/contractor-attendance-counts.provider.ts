import { DataSource } from 'typeorm';
import {
  CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { ContractorAttendanceCount } from './entities/contractor-attendance-count.entity';

export const contractorAttendanceCountsProvider = [
  {
    provide: CONTRACTOR_ATTENDANCE_COUNTS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorAttendanceCount),
    inject: [DATA_SOURCE],
  },
];
