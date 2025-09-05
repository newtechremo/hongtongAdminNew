import { FindOptionsSelect } from 'typeorm';
import { TeamAttendanceCount } from '../entities/team-attendance-count.entity';

export const TeamAttendanceCountDefaultSelect: FindOptionsSelect<TeamAttendanceCount> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    targetDay: true,
    counting: true,
  };
