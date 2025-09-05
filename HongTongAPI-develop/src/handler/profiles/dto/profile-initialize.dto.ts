import { ApiProperty } from '@nestjs/swagger';
import { GENDER_ENUM } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import ValidatorJS from 'validator';

export class ProfileInitializeDto {
  @ApiProperty({
    description: `전화번호`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
  @ApiProperty({
    description:
      "핸드폰 지역코드. one of ['am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW']",
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsLocaleMobile()
  locale: ValidatorJS.MobilePhoneLocale;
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
    description: `생일`,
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
  gender: GENDER_ENUM;
  @ApiProperty({
    description: `국적`,
    required: true,
    nullable: false,
  })
  @IsString()
  nationality: string;
  @ApiProperty({
    description: `신규 동의 링크로 가입하는 유저인지 여부`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  linkUser?: boolean;
}
