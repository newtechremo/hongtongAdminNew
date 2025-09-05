import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsTimeZone,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { IsBusinessRegistrationNumber } from '../../../utils/validators/is-business-registration-number.validator';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import ValidatorJS from 'validator';

export class CreateTeamBodyDto {
  constructor(params?: {
    name: string;
    default?: boolean;
    isTemplate?: boolean;
    address?: string;
    addressDetail?: string;
    longitude?: number;
    latitude?: number;
    email?: string;
    tel?: string;
    phone?: string;
    locale?: ValidatorJS.MobilePhoneLocale;
    businessRegisterNumber?: string;
    dunsNumber?: string;
    timeZoneLocale?: TIME_ZONE;
    logoImg?: string;
    businessRegisterNumberImg?: string;
  }) {
    if (params) {
      this.name = params.name;
      this.default = params.default;
      this.isTemplate = params.isTemplate;
      this.address = params.address;
      this.addressDetail = params.addressDetail;
      this.longitude = params.longitude;
      this.latitude = params.latitude;
      this.email = params.email;
      this.tel = params.tel;
      this.phone = params.phone;
      this.locale = params.locale;
      this.businessRegisterNumber = params.businessRegisterNumber;
      this.dunsNumber = params.dunsNumber;
      this.timeZoneLocale = params.timeZoneLocale;
      this.logoImg = params.logoImg;
      this.businessRegisterNumberImg = params.businessRegisterNumberImg;
    }
  }
  @ApiProperty({
    description: `팀 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `기본 team 여부`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  default?: boolean;
  @ApiProperty({
    description: `기본 team 생성에 사용되는 템플릿 데이터인지 여부`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  isTemplate?: boolean;
  @ApiProperty({
    description: `팀 주소`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  address?: string;
  @ApiProperty({
    description: `팀 주소 상세`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  addressDetail?: string;
  @ApiProperty({
    description: `주소 경도`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
  @ApiProperty({
    description: `주소 위도`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;
  @ApiProperty({
    description: `팀 이메일`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsEmail()
  @IsString()
  email?: string;
  @ApiProperty({
    description: `팀 연락처. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  tel?: string;
  @ApiProperty({
    description: `팀 핸드폰. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  phone?: string;
  @ApiProperty({
    description:
      "핸드폰 지역코드. one of ['am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW']",
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsLocaleMobile()
  locale?: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `팀 사업자 등록 번호 '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsBusinessRegistrationNumber()
  @IsString()
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `D-U-N-S(Data Universal Numbering System) 번호 '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  dunsNumber?: string;
  @ApiProperty({
    description: `Intl, IANA 에서 지원하는 time zone. default 값은 'Asia/Seoul'이다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsTimeZone()
  @IsString()
  @IsEnum(TIME_ZONE)
  timeZoneLocale: TIME_ZONE;
  @ApiProperty({
    description: `팀 로고 이미지`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  @IsString()
  logoImg?: string;
  @ApiProperty({
    description: `사업자 등록증 이미지`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  @IsString()
  businessRegisterNumberImg?: string;
}

export class CreateTeamDto {
  @ApiProperty({
    description: `body params`,
    required: true,
    nullable: false,
    type: () => CreateTeamBodyDto,
  })
  @ValidateNested()
  body: CreateTeamBodyDto;
  @ApiProperty({
    description: `ownerUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  ownerUUID: string;
}
