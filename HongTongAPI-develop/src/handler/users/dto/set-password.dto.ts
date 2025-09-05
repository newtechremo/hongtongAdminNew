import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { IsHongTongPassword } from '../../../utils/validators/passwordValidator';

export class SetPasswordDto {
  @ApiProperty({
    description: `유저 전화번호 (ID)`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
  @ApiProperty({
    description: `유저 비밀번호 (숫자 6자리 string 또는 최소8자 strong password(소문자, 숫자, 특수문자 각 1개 이상 포함))`,
    required: true,
    nullable: false,
  })
  @IsHongTongPassword()
  password: string;
}
