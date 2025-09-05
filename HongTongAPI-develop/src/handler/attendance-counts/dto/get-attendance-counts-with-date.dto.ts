import { ApiProperty } from '@nestjs/swagger';
import { IsDateString } from 'class-validator';
import { PageNation } from '../../../base/pageNation';

export class GetAttendanceCountsWithRangeDto extends PageNation {
  @ApiProperty({
    description: `attendance count를 조회할 시작 날짜 (UTC-0)`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  startDate: Date;
  @ApiProperty({
    description: `attendance count를 조회할 종료 날짜 (UTC-0)`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  endDate: Date;
}
