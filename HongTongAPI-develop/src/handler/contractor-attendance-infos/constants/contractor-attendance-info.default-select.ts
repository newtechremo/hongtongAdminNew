import { FindOptionsSelect } from 'typeorm';
import { ContractorAttendanceInfo } from '../entities/contractor-attendance-info.entity';

export const ContractorAttendanceInfoDefaultSelect: FindOptionsSelect<ContractorAttendanceInfo> =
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
    contractorUUID: true,
    tongPlaceUUID: true,
  };
