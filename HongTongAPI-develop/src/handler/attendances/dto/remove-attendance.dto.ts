import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class RemoveAttendanceDto {
  constructor(params?: {
    tongPlaceAttendanceUUID: string;
    tongPlaceUUID: string;
  }) {
    if (params) {
      this.tongPlaceAttendanceUUID = params.tongPlaceAttendanceUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
  @ApiProperty({
    description: `삭제할 출근의 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceAttendanceUUID: string;
  @ApiProperty({
    description: `현장 UUID(Role Guard판별시 필요)`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
