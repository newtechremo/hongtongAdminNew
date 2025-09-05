import {
  ATTENDANCE_ACCIDENT_RESPONDER,
  ATTENDANCE_ACCIDENT_SWAGGER,
  AttendanceAccidentResponder,
} from './../enum/attendance-accident-responder.enum';
import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsString, IsUUID } from 'class-validator';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

export class UpdateAttendanceAccidentDto {
  constructor(params?: {
    tongPlaceAttendanceUUID: string;
    accidentMeasureTime: Date;
    accidentMeasure: string;
  }) {
    if (params) {
      this.tongPlaceAttendanceUUID = params.tongPlaceAttendanceUUID;
      this.accidentMeasureTime = params.accidentMeasureTime;
      this.accidentMeasure = params.accidentMeasure;
    }
  }
  @ApiProperty({
    description: `사고등록과 연결 되어있는 tong place attendance UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceAttendanceUUID: string;
  @ApiProperty({
    description: `사고 조치 시간`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  accidentMeasureTime: Date;
  @ApiProperty({
    description: '사고 조치 내용',
    required: true,
    nullable: false,
  })
  @IsString()
  accidentMeasure: string;
}

export class UpdateAttendanceAccidentResponderInfoDto {
  @ApiProperty({
    description: `관리자 소속 ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(ATTENDANCE_ACCIDENT_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(ATTENDANCE_ACCIDENT_RESPONDER)
  @IsString()
  resource: AttendanceAccidentResponder;
  @ApiProperty({
    description: `관리자 소속 UUID${lineBreakFromMD}
    시공사 관리자라면 시공사UUID, 협력사 관리자는 협력사 UUID, 현장 관리자는 현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  resourceUUID: string;
}
