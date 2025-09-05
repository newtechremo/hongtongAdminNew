import { IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UserSignOutSuccessResponse {
  @ApiProperty({
    description: `사용자 접속 플랫폼 FCM 기기 토큰 삭제 성공`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isDeviceTokenRemoveSuccess: boolean;
  @ApiProperty({
    description: `사용자 접속 소켓에 대한 Platform 별(Room 에서 제외) 성송`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isConnectionRemoveSuccess: boolean;
}
