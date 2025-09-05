import { ApiProperty } from '@nestjs/swagger';
import { IsDateString } from 'class-validator';

export class FindAttendanceCountSumDto {
  constructor(params?: { startDate: Date; endDate: Date }) {
    if (params) {
      this.startDate = params.startDate;
      this.endDate = params.endDate;
    }
  }
  @ApiProperty({
    description: `조회 시작 날짜 (UTC-0)`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  startDate: Date;
  @ApiProperty({
    description: `조회 마지막 날짜 (UTC-0)`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  endDate: Date;
}
