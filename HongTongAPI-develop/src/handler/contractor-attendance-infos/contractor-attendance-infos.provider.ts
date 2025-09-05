import { DataSource } from 'typeorm';
import {
  CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { ContractorAttendanceInfo } from './entities/contractor-attendance-info.entity';

export const contractorAttendanceInfosProvider = [
  {
    provide: CONTRACTOR_ATTENDANCE_INFOS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(ContractorAttendanceInfo),
    inject: [DATA_SOURCE],
  },
];
