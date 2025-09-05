import { ApiProperty } from '@nestjs/swagger';
import { NationalHolliDayBaseResponse } from './national-holli-day.response';

export class GetNationalHolliDaysResponse {
  @ApiProperty({
    description: `조회된 모든 국가 공휴일 리스트`,
    required: true,
    nullable: false,
    type: () => Array<NationalHolliDayBaseResponse>,
  })
  nationalHolliDays: NationalHolliDayBaseResponse;
}
