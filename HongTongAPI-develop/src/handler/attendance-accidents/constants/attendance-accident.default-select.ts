import { FindOptionsSelect } from 'typeorm';
import { AttendanceAccident } from '../entities/attendance-accident.entity';

export const AttendanceAccidentDefaultSelect: FindOptionsSelect<AttendanceAccident> =
  {
    id: true,
    uuid: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    tongPlaceUUID: true,
    attendanceDateLocal: true,
    attendanceDateUTC: true,
    accidentOccurTime: true,
    accidentMeasureTime: true,
    accidentReason: true,
    accidentMeasure: true,
  };
