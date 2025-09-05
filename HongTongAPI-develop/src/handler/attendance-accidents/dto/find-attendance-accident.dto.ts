import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsString } from 'class-validator';

export class FindAttendanceAccidentWithAttendanceUUIDDto {
  constructor(params?: { tongPlaceAttendanceUUID: string }) {
    if (params) {
      this.tongPlaceAttendanceUUID = params.tongPlaceAttendanceUUID;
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
}
