import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import ValidatorJS from 'validator';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import { IsHongTongPassword } from '../../../utils/validators/passwordValidator';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';

export class CreateAccountDto {
  @ApiProperty({
    description:
      "핸드폰 지역코드. one of ['am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW']",
    required: true,
    nullable: false,
  })
  @IsLocaleMobile()
  locale: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `유저 전화번호 (ID) '-'없이 숫자만 입력한다.`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
}
export class CreateBackOfficeAdminAccountDto extends CreateAccountDto {
  @ApiProperty({
    description: `관리자 계정 생성용 암호키.`,
    required: true,
    nullable: false,
  })
  @IsString()
  adminSecretKey: string;
}
export class CreateBackOfficeSalesManagerAccountDto extends CreateAccountDto {
  @ApiProperty({
    description: `세일즈 매니저 계정 비밀번호`,
    required: true,
    nullable: false,
  })
  @IsHongTongPassword()
  @IsString()
  password: string;
  @ApiProperty({
    description: `email`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  email?: string | null;
  @ApiProperty({
    description: `이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `주소`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  address?: string | null;
  @ApiProperty({
    description: `주소 상세`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  addressDetail?: string | null;
  @ApiProperty({
    description: `국적`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  nationality?: string | null;
  @ApiProperty({
    description: `세일즈 매니저 회사 이름`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  salesPartnerCompanyName?: string | null;
  @ApiProperty({
    description: `대표 업종`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  representativeIndustry?: string | null;
}
