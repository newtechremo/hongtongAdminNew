import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import ValidatorJS from 'validator';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class FetchGoogleCalendarHolliDaysMetaDataItemResponse {
  @ApiProperty({
    description: `공휴일 이름. pre-defined 캘린더를 ko(한국어) 기준으로 조회하므로${lineBreakFromMD}
        한국어로 표현 가능한 공휴일 이름은 한국어로 표시 그 이외에는 영어로 표시됨.`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `해당 국가의 이름.`,
    required: true,
    nullable: false,
  })
  nationalName: string;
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
  nationalCode: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `휴일에 반영된 ${generateLink(
      'TimeZone',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )}`,
    required: true,
    nullable: false,
  })
  timeZoneLocale: TIME_ZONE;
  @ApiProperty({
    description: `해당 휴일의 일자 시작 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  holyDayUTC0: Date;
  @ApiProperty({
    description: `해당 국가의 ${generateLink(
      'TimeZone',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )} 반영된 해당 휴일의 일자 시작 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  holyDayLocalUTC0: Date;
}
export class GoogleHolliDayMetaDataTypeResponse {
  @ApiProperty({
    description: `해당 국가의 이름.`,
    required: true,
    nullable: false,
  })
  nationalName: string;
  @ApiProperty({
    description: `predefine 된 구글 캘린더 국가별 공휴일 캘린더 ID`,
    required: true,
    nullable: false,
  })
  calendarId: string;
  @ApiProperty({
    description: `PK. ${generateLink(
      '언어코드',
      'https://ko.wikipedia.org/wiki/ISO_639-1_%EC%BD%94%EB%93%9C_%EB%AA%A9%EB%A1%9D',
    )}-${generateLink(
      '국가코드',
      'https://localizely.com/iso-3166-1-alpha-2-list/',
    )} 로 이루어진 MobilePhoneLocale.`,
    required: false,
    nullable: true,
  })
  nationalCode?: string | null;
  @ApiProperty({
    description: `휴일에 반영된 ${generateLink(
      'TimeZone',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )}`,
    required: false,
    nullable: true,
  })
  timeZone?: TIME_ZONE | null;
}
export class FetchGoogleCalendarHolliDaysMetaDataResponse {
  @ApiProperty({
    description: `조회에 사용한 predefined 캘린더와 해당 국가 타임존등 meta-data`,
    required: true,
    nullable: false,
    type: () => GoogleHolliDayMetaDataTypeResponse,
  })
  metaData: GoogleHolliDayMetaDataTypeResponse;
  @ApiProperty({
    description: `metaData 로 조회하고 변환한 metaData 의 국가에 해당하는 공휴일`,
    required: true,
    nullable: false,
    type: () => Array<FetchGoogleCalendarHolliDaysMetaDataItemResponse>,
  })
  holidays: Array<FetchGoogleCalendarHolliDaysMetaDataItemResponse>;
}
