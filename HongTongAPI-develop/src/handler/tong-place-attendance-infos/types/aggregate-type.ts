import { TongPlaceAttendanceInfo } from '../entities/tong-place-attendance-info.entity';

export type TongPlaceAttendanceInfoWithAttendanceCountType =
  TongPlaceAttendanceInfo & { attendanceCount: number };
