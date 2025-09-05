import { DataSource } from 'typeorm';
import {
  TEAM_ATTENDANCES_REPOSITORY,
  DATA_SOURCE,
} from '../../constants/ProvideConstants';
import { TeamAttendance } from './entities/team-attendance.entity';

export const teamAttendancesProvider = [
  {
    provide: TEAM_ATTENDANCES_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TeamAttendance),
    inject: [DATA_SOURCE],
  },
];
