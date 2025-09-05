import { ConfigService } from '@nestjs/config';
import { NationalHolidaysService } from '../handler/national-holidays/national-holidays.service';
import { nationalHolidaysMetaDataProvider } from '../handler/national-holidays/national-holidays.provider';

export const nationalHolliDaysProviders = [
  nationalHolidaysMetaDataProvider,
  ConfigService,
  NationalHolidaysService,
];
