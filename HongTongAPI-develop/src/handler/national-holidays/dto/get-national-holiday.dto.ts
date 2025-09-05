import ValidatorJS from 'validator';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink } from '../../../utils/MarkDownUtils';
import {
  IsArray,
  IsDate,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsTimeZone,
  ValidateNested,
} from 'class-validator';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { Type } from 'class-transformer';
import { NationalHoliday } from '../entities/national-holiday.entity';

export class GetNationalHolidayNationalParamsDto {
  @ApiProperty({
    description: `PK. ${generateLink(
      '언어코드',
      'https://ko.wikipedia.org/wiki/ISO_639-1_%EC%BD%94%EB%93%9C_%EB%AA%A9%EB%A1%9D',
    )}-${generateLink(
      '국가코드',
      'https://localizely.com/iso-3166-1-alpha-2-list/',
    )} 로 이루어진 MobilePhoneLocale.`,
    required: true,
    nullable: false,
  })
  @IsLocaleMobile()
  nationalCode: ValidatorJS.MobilePhoneLocale;
}
export class GetNationalHolidayQueryDto {
  @ApiProperty({
    description: `PK. ${generateLink(
      '언어코드',
      'https://ko.wikipedia.org/wiki/ISO_639-1_%EC%BD%94%EB%93%9C_%EB%AA%A9%EB%A1%9D',
    )}-${generateLink(
      '국가코드',
      'https://localizely.com/iso-3166-1-alpha-2-list/',
    )} 로 이루어진 MobilePhoneLocale.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  startOfYearDate?: string;
}
export class GetNationalHolliDaysDto {
  @ApiProperty({
    description: `PK. ${generateLink(
      '언어코드',
      'https://ko.wikipedia.org/wiki/ISO_639-1_%EC%BD%94%EB%93%9C_%EB%AA%A9%EB%A1%9D',
    )}-${generateLink(
      '국가코드',
      'https://localizely.com/iso-3166-1-alpha-2-list/',
    )} 로 이루어진 MobilePhoneLocale.`,
    required: true,
    nullable: false,
  })
  @IsLocaleMobile()
  nationalCode: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `조회할 년도의 시작 date utc0 문자열.(타임존 미적용된)`,
    required: true,
    nullable: false,
  })
  @IsDate()
  holyDayUTC0: Date;
  constructor(params?: {
    nationalCode: ValidatorJS.MobilePhoneLocale;
    holyDayUTC0?: Date;
  }) {
    if (params) {
      this.nationalCode = params.nationalCode;
      this.holyDayUTC0 = params.holyDayUTC0;
    }
  }
}

export class GetNationalHolliDaysTimeZoneDto {
  @ApiProperty({
    description: `TimeZoneLocale 국가코드`,
    required: true,
    nullable: false,
    type: () => TIME_ZONE,
  })
  @IsTimeZone()
  @IsString()
  @IsEnum(TIME_ZONE)
  timeZoneLocale: TIME_ZONE;
  constructor(params?: { timeZoneLocale: TIME_ZONE }) {
    if (params) {
      this.timeZoneLocale = params.timeZoneLocale;
    }
  }
}

export class NationalHolidayListDto {
  @Type(() => NationalHoliday)
  @IsArray()
  @ValidateNested({ each: true })
  nationalHolliDays: NationalHoliday[];
}
