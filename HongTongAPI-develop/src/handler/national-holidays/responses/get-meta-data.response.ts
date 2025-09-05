import { FetchGoogleCalendarHolliDaysMetaDataResponse } from './fetch-google-calendar-holli-days-meta-data-Item.response';
import { ApiProperty } from '@nestjs/swagger';

export class GetMetaDataResponse {
  @ApiProperty({
    description: `조회된 모든 국가 공휴일과 해당 국가 캘린더 metadata 리스트`,
    required: true,
    nullable: false,
    type: () => FetchGoogleCalendarHolliDaysMetaDataResponse,
  })
  nationalHolliDaysWithMetaData: FetchGoogleCalendarHolliDaysMetaDataResponse;
}
