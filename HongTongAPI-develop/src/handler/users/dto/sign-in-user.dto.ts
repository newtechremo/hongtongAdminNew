import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { IsHongTongPassword } from '../../../utils/validators/passwordValidator';

export class SignInUserDto {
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
  @ApiProperty({
    description: `android device token`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  deviceToken?: string;
  @ApiProperty({
    description: `apple device token`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  appleDeviceToken?: string;
  @ApiProperty({
    description: `web device token`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  webDeviceToken?: string;
}
export class SignInBackOfficeAdminDto {
  @ApiProperty({
    description: `유저 전화번호 (ID)`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
  @ApiProperty({
    description: `유저 비밀번호 리모 프로젝트 관리자로부터 받은 비밀번호`,
    required: true,
    nullable: false,
  })
  @IsString()
  password: string;
  @ApiProperty({
    description: `android device token`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  deviceToken?: string;
  @ApiProperty({
    description: `apple device token`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  appleDeviceToken?: string;
  @ApiProperty({
    description: `web device token`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  webDeviceToken?: string;
}
