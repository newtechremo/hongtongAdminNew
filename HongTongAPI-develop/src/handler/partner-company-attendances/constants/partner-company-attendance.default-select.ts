import { FindOptionsSelect } from 'typeorm';
import { PartnerCompanyAttendance } from '../entities/partner-company-attendance.entity';

export const PartnerCompanyAttendanceDefaultSelect: FindOptionsSelect<PartnerCompanyAttendance> =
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

export const PartnerCompanyAttendanceWithPKSelect: FindOptionsSelect<PartnerCompanyAttendance> =
  {
    ...PartnerCompanyAttendanceDefaultSelect,
    user: true,
    partnerCompany: true,
    tongPlace: true,
  };
