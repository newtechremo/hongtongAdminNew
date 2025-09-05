import { FindOptionsSelect } from 'typeorm';
import { PartnerCompanyAttendanceInfo } from '../entities/partner-company-attendance-info.entity';

export const PartnerCompanyAttendanceInfoDefaultSelect: FindOptionsSelect<PartnerCompanyAttendanceInfo> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    firstAttendanceTime: true,
    lastAttendanceTime: true,
    affiliatedCompany: true,
    attendanceApproved: true,
    isFirstAttendance: true,
    role: true,
    userUUID: true,
    partnerCompanyUUID: true,
    tongPlaceUUID: true,
  };
