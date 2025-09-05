import { FindOptionsSelect } from 'typeorm';
import { ContractorAttendanceCount } from '../entities/contractor-attendance-count.entity';

export const ContractorAttendanceCountDefaultSelect: FindOptionsSelect<ContractorAttendanceCount> =
  {
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    targetDay: true,
    targetDayUTC: true,
    counting: true,
    administratorCounting: true,
    commonMemberCounting: true,
    firstAttendanceAdministratorCounting: true,
    firstAttendanceCommonMemberCounting: true,
    elderlyAdministratorCounting: true,
    elderlyCommonMemberCounting: true,
    leaveWorkCounting: true,
    leaveWorkAdministratorCounting: true,
    leaveWorkCommonMemberCounting: true,
    leaveWorkAdministratorAccidentCounting: true,
    leaveWorkCommonMemberAccidentCounting: true,
  };

export const ContractorAttendanceCountWithPK: FindOptionsSelect<ContractorAttendanceCount> =
  {
    ...ContractorAttendanceCountDefaultSelect,
    contractor: true,
    tongPlace: true,
  };
