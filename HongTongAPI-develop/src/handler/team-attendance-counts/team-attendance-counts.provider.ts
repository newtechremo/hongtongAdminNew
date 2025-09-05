import { DataSource } from 'typeorm';
import {
  DATA_SOURCE,
  TEAM_ATTENDANCE_COUNTS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { TeamAttendanceCount } from './entities/team-attendance-count.entity';

export const teamAttendanceCountsProvider = [
  {
    provide: TEAM_ATTENDANCE_COUNTS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(TeamAttendanceCount),
    inject: [DATA_SOURCE],
  },
];
