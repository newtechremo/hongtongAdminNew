import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString } from 'class-validator';

export class TermsOfServiceAgreementDto {
  @ApiProperty({
    description: `유저 전화번호 (ID)`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
  @ApiProperty({
    description: `서비스 이용약관 동의 여부`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  service: boolean;
  @ApiProperty({
    description: `개인정보 처리 방침 동의 여부`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  privacy: boolean;
  @ApiProperty({
    description: `위치기반 서비스 이용약관 동의 여부`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  location: boolean;
}
