import { NationalHolliDayBaseResponse } from './national-holli-day.response';
import { ApiProperty } from '@nestjs/swagger';

export class UpsertMetaDataResponse {
  @ApiProperty({
    description: `업서트된 모든 국가 공휴일 리스트`,
    required: true,
    nullable: false,
    type: () => Array<NationalHolliDayBaseResponse>,
  })
  nationalHolliDays: NationalHolliDayBaseResponse;
}
