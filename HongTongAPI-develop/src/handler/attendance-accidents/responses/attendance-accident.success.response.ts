import { ApiProperty } from '@nestjs/swagger';
import { BaseResponse } from '../../../base/responseBaseClass';

export class AttendanceAccidentDefaultSuccessResponse extends BaseResponse {
  @ApiProperty({
    description: '검색 필터용 tongPlaceUUID',
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `timeZoneLocale을 받아 변환하여 저장해야한다.`,
    required: true,
    nullable: false,
  })
  attendanceDateLocal: string;
  @ApiProperty({
    description: `출근 시간 (UTC-0) (검색용 필드)`,
    required: true,
    nullable: false,
  })
  attendanceDateUTC: string;
  @ApiProperty({
    description: `사고 발생 시간`,
    required: false,
    nullable: true,
  })
  accidentOccurTime: Date;
  @ApiProperty({
    description: `사고 조치 시간`,
    required: false,
    nullable: true,
  })
  accidentMeasureTime: Date;
  @ApiProperty({
    description: '사고 발생 사유',
    required: false,
    nullable: true,
  })
  accidentReason: string;
  @ApiProperty({
    description: '조치 내역',
    required: false,
    nullable: true,
  })
  accidentMeasure: string;
}
