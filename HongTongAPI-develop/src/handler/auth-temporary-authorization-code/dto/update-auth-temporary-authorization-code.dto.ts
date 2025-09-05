import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class UpdateAuthTemporaryAuthorizationCodeDto {
  @ApiProperty({
    description: `인증할 임시 인증 코드 받은 전화번호.${lineBreakFromMD}
    인증코드를 모바일 요청으로 받았을 때 입력하며 이메일은 입력하지 않는다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  phone?: string;
  @ApiProperty({
    description: `인증할 임시 인증 코드 받은 이메일.${lineBreakFromMD}
    인증코드를 이메일 요청으로 받았을 때 입력하며 핸드폰 번호는 입력하지 않는다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  email?: string;
  @ApiProperty({
    description: `인증할 임시 인증 코드`,
    required: true,
    nullable: false,
  })
  @IsString()
  code: string;
}
