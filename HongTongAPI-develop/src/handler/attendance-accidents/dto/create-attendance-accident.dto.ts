import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsDateString, IsString, IsUUID } from 'class-validator';

export class CreateAttendanceAccidentDto {
  constructor(params?: {
    tongPlaceAttendanceUUID: string;
    accidentOccurTime: Date;
    accidentReason: string;
  }) {
    if (params) {
      this.tongPlaceAttendanceUUID = params.tongPlaceAttendanceUUID;
      this.accidentOccurTime = params.accidentOccurTime;
      this.accidentReason = params.accidentReason;
    }
  }
  @ApiProperty({
    description: `사고 등록할 출근의 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceAttendanceUUID: string;
  @ApiProperty({
    description: `사고 발생 시간`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  accidentOccurTime: Date;
  @ApiProperty({
    description: '사고 발생 사유',
    required: false,
    nullable: true,
  })
  @IsString()
  accidentReason: string;
}

export class CreateAttendanceAccidentBodyDto extends OmitType(
  CreateAttendanceAccidentDto,
  ['tongPlaceAttendanceUUID'],
) {}
