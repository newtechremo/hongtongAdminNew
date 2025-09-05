import { ApiProperty } from '@nestjs/swagger';
import ValidatorJS from 'validator';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { GENDER_ENUM } from '../../../settings/QuotaManager';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import { IsHongTongPassword } from '../../../utils/validators/passwordValidator';

export class SignUpUserDto {
  @ApiProperty({
    description:
      "핸드폰 지역코드. one of ['am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW']",
    required: true,
    nullable: false,
  })
  @IsLocaleMobile()
  locale: ValidatorJS.MobilePhoneLocale;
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
    description: `유저 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `유저 생년월일`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  birthDay: Date;
  @ApiProperty({
    description: `유저 성별 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(GENDER_ENUM),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(GENDER_ENUM)
  @IsString()
  gender: string;
  @ApiProperty({
    description: `유저 국적`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  nationality: string;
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
  // @ApiProperty({
  //   description: `전자서명`,
  //   required: true,
  //   nullable: false,
  // })
  // @IsString()
  // signature: string;
}
