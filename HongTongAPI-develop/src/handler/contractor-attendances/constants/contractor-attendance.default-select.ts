import { FindOptionsSelect } from 'typeorm';
import { ContractorAttendance } from '../entities/contractor-attendance.entity';

export const ContractorAttendanceDefaultSelect: FindOptionsSelect<ContractorAttendance> =
  {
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
    timeZone: true,
  };

export const ContractorAttendanceWithPKSelect: FindOptionsSelect<ContractorAttendance> =
  {
    ...ContractorAttendanceDefaultSelect,
    user: true,
    contractor: true,
    tongPlace: true,
  };
