import { TIME_ZONE } from '../handler/tong-places/enum/tong-place-time-zone';

export type GoogleHolliDayMetaDataType = {
  nationalName: string;
  calendarId: string;
  nationalCode?: string | null;
  timeZone?: TIME_ZONE | null;
};
export type GoogleHolliDaysMetaDataListType = Array<GoogleHolliDayMetaDataType>;
