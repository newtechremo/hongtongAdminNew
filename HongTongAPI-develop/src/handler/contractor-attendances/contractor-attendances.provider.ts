import { DataSource } from 'typeorm';
import {
  CONTRACTOR_ATTENDANCES_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { ContractorAttendance } from './entities/contractor-attendance.entity';

export const contractorAttendancesProvider = [
  {
    provide: CONTRACTOR_ATTENDANCES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorAttendance),
    inject: [DATA_SOURCE],
  },
];
