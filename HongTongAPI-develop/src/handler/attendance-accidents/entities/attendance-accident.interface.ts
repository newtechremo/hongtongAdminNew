export interface IAttendanceAccident {
  tongPlaceUUID: string;
  attendanceDateLocal: Date;
  attendanceDateUTC: Date;
  accidentOccurTime: Date;
  accidentMeasureTime: Date;
  accidentReason: string;
  accidentMeasure: string;
}
