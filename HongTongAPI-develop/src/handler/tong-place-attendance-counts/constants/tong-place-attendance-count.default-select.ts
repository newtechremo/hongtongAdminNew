import { FindOptionsSelect } from 'typeorm';
import { TongPlaceAttendanceCount } from '../entities/tong-place-attendance-count.entity';

export const TongPlaceAttendanceCountDefaultSelect: FindOptionsSelect<TongPlaceAttendanceCount> =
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

export const TongPlaceAttendanceCountWithPK: FindOptionsSelect<TongPlaceAttendanceCount> =
  {
    ...TongPlaceAttendanceCountDefaultSelect,
    tongPlace: true,
  };
