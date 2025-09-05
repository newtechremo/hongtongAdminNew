import {
  DATA_SOURCE,
  NATIONAL_HOLLI_DAYS_META_DATA,
  NATIONAL_HOLLI_DAYS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { DataSource } from 'typeorm';
import { NationalHoliday } from './entities/national-holiday.entity';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as util from 'util';
import * as path from 'path';
import {
  GoogleHolliDayMetaDataType,
  GoogleHolliDaysMetaDataListType,
} from '../../constants/GoogleHolliDaysCalendarIDConstants';

const readFile = util.promisify(fs.readFile);
export const nationalHolidaysProvider = [
  {
    provide: NATIONAL_HOLLI_DAYS_REPOSITORY,
    useFactory: (dataSource: DataSource) =>
      dataSource.getRepository(NationalHoliday),
    inject: [DATA_SOURCE],
  },
];
export const nationalHolidaysMetaDataProvider = {
  provide: NATIONAL_HOLLI_DAYS_META_DATA,
  useFactory: async (
    configService: ConfigService,
  ): Promise<ReadonlyArray<GoogleHolliDayMetaDataType>> => {
    const metaDataBuffer = await readFile(
      path.join(
        process.cwd(),
        configService.get('GOOGLE_CALENDAR_META_DATA_PATH'),
      ),
    );
    return Object.freeze(
      JSON.parse(metaDataBuffer.toString()) as GoogleHolliDaysMetaDataListType,
    );
  },
  inject: [ConfigService],
};
