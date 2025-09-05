import { FindOptionsSelect } from 'typeorm';
import { NationalHoliday } from '../entities/national-holiday.entity';

export const NationalHolliDayDefaultSelect: FindOptionsSelect<NationalHoliday> =
  {
    uuid: true,
    holyDayUTC0: true,
    holyDayLocalUTC0: true,
    name: true,
    nationalCode: true,
    nationalName: true,
    timeZoneLocale: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const NationalHolliDaysSelect: FindOptionsSelect<NationalHoliday> = {
  uuid: true,
  holyDayUTC0: true,
  holyDayLocalUTC0: true,
  name: true,
  nationalCode: true,
  nationalName: true,
  timeZoneLocale: true,
  deletedAt: true,
};
