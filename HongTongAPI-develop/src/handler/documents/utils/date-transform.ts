import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import * as moment from 'moment-timezone';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { CreateSafetyEducationEducationTimeItemDto } from '../../safety-educations/dto/create-safety-education.dto';
import { isDateString } from 'class-validator';

export const dateTransformToTongPlaceTimeZoneStartOf = (
  toTongPlace: TongPlace,
  srcDate: Date,
  from: TIME_ZONE,
): Date => {
  const utcDate = moment.tz(srcDate, from).utc(true).format('YYYY-MM-DD');
  return moment.tz(utcDate, toTongPlace.timeZoneLocale).startOf('day').toDate();
};
export const dateTransformToTongPlaceTimeZoneEndOf = (
  toTongPlace: TongPlace,
  srcDate: Date,
  from: TIME_ZONE,
): Date => {
  const utcDate = moment.tz(srcDate, from).utc(true).format('YYYY-MM-DD');
  return moment.tz(utcDate, toTongPlace.timeZoneLocale).endOf('day').toDate();
};
export const dateTransformToTimeZoneStartOf = (
  to: TIME_ZONE,
  srcDate: Date,
  from: TIME_ZONE,
): Date => {
  const utcDate = moment.tz(srcDate, from).utc(true).format('YYYY-MM-DD');
  return moment.tz(utcDate, to).startOf('day').toDate();
};

export const getTransformToTimezoneEducationTimeNotKeepLocalTimeCallbackFunction =
  (timeZone: TIME_ZONE) => {
    return (educationTimeDto: CreateSafetyEducationEducationTimeItemDto) => {
      educationTimeDto.startedAt = isDateString(educationTimeDto.startedAt)
        ? moment
            .tz(new Date(educationTimeDto.startedAt), timeZone)
            .utc(false)
            .toDate()
        : moment.tz(educationTimeDto.startedAt, timeZone).utc(false).toDate();
      educationTimeDto.endedAt = isDateString(educationTimeDto.endedAt)
        ? moment
            .tz(new Date(educationTimeDto.endedAt), timeZone)
            .utc(false)
            .toDate()
        : moment.tz(educationTimeDto.endedAt, timeZone).utc(false).toDate();
      return educationTimeDto;
    };
  };
