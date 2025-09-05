import { FindOptionsSelect } from 'typeorm';
import { TeamAttendance } from '../entities/team-attendance.entity';
import { UserDefaultSelect } from '../../users/constants/user.default-select';

export const TeamAttendanceDefaultSelect: FindOptionsSelect<TeamAttendance> = {
  uuid: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  attendanceDateLocal: true,
  attendanceTime: true,
  attendanceDateUTC: true,
  leaveWorkTime: true,
  leaveWorkDateUTC: true,
  affiliatedCompany: true,
  note: true,
  attendanceApproved: true,
  isFirstAttendance: true,
  role: true,
};

export const TeamAttendanceWithPKSelect: FindOptionsSelect<TeamAttendance> = {
  ...TeamAttendanceDefaultSelect,
  user: true,
  team: true,
  tongPlace: true,
};
