import { IsDefined, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AuthorizationHeaderDTO {
  @IsDefined({ message: 'Authorization must be present in the header' })
  @IsString()
  @ApiProperty({ description: '액세스 토큰' })
  authorization: string;
}
export class RefreshMemberAccessTokenFromKioskBodyDTO {
  @IsString()
  @ApiProperty({
    description: '리프레시 할 accessToken',
    required: true,
    nullable: false,
  })
  accessToken: string;
  @IsString()
  @ApiProperty({ description: '리프레시 토큰' })
  refreshToken: string;
}

export class IgnoreKeyHeaderDTO {
  @IsDefined({ message: 'guard-ignore-key must be present in the header' })
  @IsString()
  @ApiProperty({ description: '내부 데이터 작업용 키' })
  authorization: string;
}
export class SalesManagerAccessTokenHeaderDTO {
  @IsDefined({ message: 'Authorization must be present in the header' })
  @IsString()
  @ApiProperty({ description: '세일즈 파트너 액세스 토큰' })
  authorization: string;
}
export class AdminAccessTokenHeaderDTO {
  @IsDefined({ message: 'Authorization must be present in the header' })
  @IsString()
  @ApiProperty({ description: '리모 백오피스 관리자 액세스 토큰' })
  authorization: string;
}
