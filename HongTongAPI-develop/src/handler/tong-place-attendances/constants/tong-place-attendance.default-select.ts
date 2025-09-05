import { FindOptionsSelect } from 'typeorm';
import { TongPlaceAttendance } from '../entities/tong-place-attendance.entity';

export const TongPlaceAttendanceDefaultSelect: FindOptionsSelect<TongPlaceAttendance> =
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
    affiliatedCompanyType: true,
    contractorUUID: true,
    partnerCompanyUUID: true,
    contractorRole: true,
    partnerCompanyRole: true,
    timeZone: true,
  };

export const TongPlaceAttendanceWithPKSelect: FindOptionsSelect<TongPlaceAttendance> =
  {
    ...TongPlaceAttendanceDefaultSelect,
    user: true,
    tongPlace: true,
  };
