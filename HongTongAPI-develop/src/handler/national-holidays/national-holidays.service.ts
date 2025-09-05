import { Inject, Injectable } from '@nestjs/common';
import { GoogleHolliDaysMetaDataListType } from '../../constants/GoogleHolliDaysCalendarIDConstants';
import { ConfigService } from '@nestjs/config';
import {
  DataSource,
  FindManyOptions,
  MoreThanOrEqual,
  QueryRunner,
  Repository,
} from 'typeorm';
import { NationalHoliday } from './entities/national-holiday.entity';
import {
  DATA_SOURCE,
  NATIONAL_HOLLI_DAYS_META_DATA,
  NATIONAL_HOLLI_DAYS_REPOSITORY,
} from '../../constants/ProvideConstants';
import { RemoLogger } from '../../logger/RemoLogger';
import {
  GetNationalHolliDaysDto,
  GetNationalHolliDaysTimeZoneDto,
} from './dto/get-national-holiday.dto';
import { NationalHolliDaysSelect } from './constants/national-holiday.default-select';
import { google } from 'googleapis';
import {
  CreateNationalHolidayDto,
  FetchGoogleCalendarHolliDaysMetaDataItemType,
  FetchGoogleCalendarHolliDaysMetaDataType,
} from './dto/create-national-holiday.dto';
import moment from 'moment-timezone';

@Injectable()
export class NationalHolidaysService {
  constructor(
    @Inject(DATA_SOURCE)
    private dataSource: DataSource,
    @Inject(NATIONAL_HOLLI_DAYS_REPOSITORY)
    private readonly nationalHolidayRepository: Repository<NationalHoliday>,
    @Inject(NATIONAL_HOLLI_DAYS_META_DATA)
    private readonly googleHolliDayMetaDataList: GoogleHolliDaysMetaDataListType,
    private readonly configService: ConfigService,
    private readonly logger: RemoLogger,
  ) {}
  async fetchGoogleCalendarHolliDaysMetaData(): Promise<FetchGoogleCalendarHolliDaysMetaDataType> {
    const calendar = google.calendar('v3');
    const API_KEY = this.configService.get('GOOGLE_WEB_API_KEY');
    // List of calendar IDs for different countries
    const responses = await Promise.all(
      this.googleHolliDayMetaDataList.map((metaData) =>
        calendar.events.list({
          calendarId: metaData.calendarId,
          key: API_KEY,
          orderBy: 'startTime',
          singleEvents: true,
          timeMin: moment.tz(new Date(), 'utc').startOf('year').toISOString(), // Start from today
          timeMax: moment.tz(new Date(), 'utc').endOf('year').toISOString(), // Until the end of this year
        }),
      ),
    );
    const holliDays = responses.map((response, index) => {
      const metaData = this.googleHolliDayMetaDataList[index];
      const holidays = response.data.items.map(
        (event): FetchGoogleCalendarHolliDaysMetaDataItemType => ({
          name: event.summary,
          nationalName: metaData.nationalName,
          nationalCode: metaData.nationalCode,
          timeZoneLocale: metaData.timeZone,
          holyDayUTC0: moment
            .tz(new Date(event.start.date || event.start.dateTime), 'utc')
            .startOf('day')
            .toDate(),
          holyDayLocalUTC0: moment
            .tz(
              new Date(event.start.date || event.start.dateTime),
              metaData.timeZone,
            )
            .startOf('day')
            .toDate(),
        }),
      );
      return { metaData, holidays };
    });

    return holliDays;
  }
  async upsertNationalHolliDayEntities(
    holliDays: FetchGoogleCalendarHolliDaysMetaDataType,
    queryRunner?: QueryRunner,
  ): Promise<{ nationalHolliDays: Array<NationalHoliday> }> {
    if (queryRunner) {
      const nationalHolliDayEntities = queryRunner.manager.create(
        NationalHoliday,
        holliDays
          .map((fetchGoogleCalendarHolliDaysMetaDataItemType) =>
            fetchGoogleCalendarHolliDaysMetaDataItemType.holidays.map(
              (holliDay) => {
                return new CreateNationalHolidayDto(holliDay);
              },
            ),
          )
          .flat(),
      );
      const tasks = [nationalHolliDayEntities.splice(0, 50)];
      while (nationalHolliDayEntities.length) {
        tasks.push(nationalHolliDayEntities.splice(0, 50));
      }
      const nationalHolliDays = await Promise.all(
        tasks.map((task) => queryRunner.manager.save(NationalHoliday, task)),
      );
      return { nationalHolliDays: nationalHolliDays.flat() };
    }
    const nationalHolliDayEntities = this.nationalHolidayRepository.create(
      holliDays
        .map((fetchGoogleCalendarHolliDaysMetaDataItemType) =>
          fetchGoogleCalendarHolliDaysMetaDataItemType.holidays.map(
            (holliDay) => {
              return new CreateNationalHolidayDto(holliDay);
            },
          ),
        )
        .flat(),
    );
    const tasks = [nationalHolliDayEntities.splice(0, 50)];
    while (nationalHolliDayEntities.length) {
      tasks.push(nationalHolliDayEntities.splice(0, 50));
    }
    const nationalHolliDays = await Promise.all(
      tasks.map((task) => this.nationalHolidayRepository.save(task)),
    );

    return { nationalHolliDays: nationalHolliDays.flat() };
  }

  async getPublicHolidaysByYearAndCountry(
    paramsDto: GetNationalHolliDaysDto,
    queryRunner?: QueryRunner,
  ): Promise<{ nationalHolliDays: Array<NationalHoliday> }> {
    const findManyOptions: FindManyOptions<NationalHoliday> = {
      select: NationalHolliDaysSelect,
      where: {
        nationalCode: paramsDto.nationalCode,
        holyDayUTC0: MoreThanOrEqual(paramsDto.holyDayUTC0),
      },
      withDeleted: false,
    };
    if (queryRunner) {
      const nationalHolliDays = await queryRunner.manager.find(
        NationalHoliday,
        findManyOptions,
      );
      return { nationalHolliDays };
    }
    const nationalHolliDays = await this.nationalHolidayRepository.find(
      findManyOptions,
    );
    return { nationalHolliDays };
  }

  async getPublicHolidaysByTimeZone(
    paramsDto: GetNationalHolliDaysTimeZoneDto,
    queryRunner?: QueryRunner,
  ): Promise<{ nationalHolliDays: Array<NationalHoliday> }> {
    const findManyOptions: FindManyOptions<NationalHoliday> = {
      select: NationalHolliDaysSelect,
      where: {
        timeZoneLocale: paramsDto.timeZoneLocale,
      },
      withDeleted: false,
    };
    if (queryRunner) {
      const nationalHolliDays = await queryRunner.manager.find(
        NationalHoliday,
        findManyOptions,
      );
      return { nationalHolliDays };
    }
    const nationalHolliDays = await this.nationalHolidayRepository.find(
      findManyOptions,
    );
    return { nationalHolliDays };
  }
}
