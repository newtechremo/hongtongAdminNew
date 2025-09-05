import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RefreshAccessTokenBodyDTO {
  @ApiProperty({
    description: '리프레시 할 accessToken',
    required: true,
    nullable: false,
  })
  @IsString()
  accessToken: string;
  @ApiProperty({
    description: '리프레시 토큰',
    required: true,
    nullable: false,
  })
  @IsString()
  refreshToken: string;
}
