import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class GetIsTodayAttendanceQueryDto {
  @ApiProperty({
    description: '현장 uuid',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}
export class GetIsTodayAttendanceDto {
  @ApiProperty({
    description: '대상 현장 UUID',
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: '대상 유저 UUID',
    required: true,
    nullable: false,
  })
  userUUID: string;
  constructor(params?: { tongPlaceUUID: string; userUUID: string }) {
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.userUUID = params.userUUID;
    }
  }
}
