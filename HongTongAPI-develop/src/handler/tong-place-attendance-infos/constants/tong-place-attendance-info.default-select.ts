import { FindOptionsSelect } from 'typeorm';
import { TongPlaceAttendanceInfo } from '../entities/tong-place-attendance-info.entity';

export const TongPlaceAttendanceInfoDefaultSelect: FindOptionsSelect<TongPlaceAttendanceInfo> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    firstAttendanceTime: true,
    lastAttendanceTime: true,
    affiliatedCompany: true,
    affiliatedCompanyType: true,
    attendanceApproved: true,
    isFirstAttendance: true,
    role: true,
    contractorUUID: true,
    partnerCompanyUUID: true,
    contractorRole: true,
    partnerCompanyRole: true,
    userUUID: true,
    tongPlaceUUID: true,
  };
