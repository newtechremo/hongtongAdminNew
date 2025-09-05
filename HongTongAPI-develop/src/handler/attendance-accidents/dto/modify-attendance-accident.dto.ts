import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsString, IsDateString, IsOptional } from 'class-validator';

export class ModifyAttendanceAccidentDto {
  constructor(params?: {
    attendanceAccidentUUID: string;
    accidentOccurTime?: Date;
    accidentMeasureTime?: Date;
    accidentReason?: string;
    accidentMeasure?: string;
  }) {
    if (params) {
      this.attendanceAccidentUUID = params.attendanceAccidentUUID;
      this.accidentOccurTime = params.accidentOccurTime;
      this.accidentMeasureTime = params.accidentMeasureTime;
      this.accidentReason = params.accidentReason;
      this.accidentMeasure = params.accidentMeasure;
    }
  }
  @ApiProperty({
    description: `사고 uuid (출근 uuid 아님!)`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  attendanceAccidentUUID: string;
  @ApiProperty({
    description: `사고 발생 시간`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  accidentOccurTime?: Date;
  @ApiProperty({
    description: `사고 조치 시간`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  accidentMeasureTime?: Date;
  @ApiProperty({
    description: '사고 발생 사유',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  accidentReason?: string;
  @ApiProperty({
    description: '사고 조치 내용',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  accidentMeasure?: string;
}
