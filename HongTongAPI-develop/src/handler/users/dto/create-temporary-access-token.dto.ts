import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateTemporaryAccessTokenDto {
  @ApiProperty({
    description: `유저 전화번호 (ID)`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
}
