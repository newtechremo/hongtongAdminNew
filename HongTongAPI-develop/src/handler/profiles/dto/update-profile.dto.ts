import { ApiProperty } from '@nestjs/swagger';
import { GENDER_ENUM } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { CreateAccountDto } from '../../users/dto/create-account.dto';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import ValidatorJS from 'validator';
import {
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  EMERGENCY_CONTACT_RELATION_ENUM,
  ONE_TIME_ALCOHOL_DRINK_ENUM,
  WEEKLY_DRINKING_ENUM,
} from '../enum/profile.enum';

export class UpdateProfileDto {
  @ApiProperty({
    description: `이름`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  name?: string;
  @ApiProperty({
    description: `생일`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  birthDay?: Date;
  @ApiProperty({
    description: `유저 성별 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(GENDER_ENUM),
    ])}`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(GENDER_ENUM)
  gender?: GENDER_ENUM;
  @ApiProperty({
    description: `국적`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  nationality?: string;
  @ApiProperty({
    description: `주소`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  address?: string;
  @ApiProperty({
    description: `주소 상세`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  addressDetail?: string;
  @ApiProperty({
    description: `대표 업종`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  representativeIndustry?: string;
  @ApiProperty({
    description: `경력`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  career?: number;
  @ApiProperty({
    description: `비상연락처 이름`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  emergencyContactName?: string;
  @ApiProperty({
    description: `비상연락처 성별 ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(GENDER_ENUM),
    ])}`,
    required: false,
    nullable: true,
    enum: GENDER_ENUM,
  })
  @IsOptional()
  @IsEnum(GENDER_ENUM)
  emergencyContactGender?: GENDER_ENUM;
  @ApiProperty({
    description: `비상연락처 관계${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(EMERGENCY_CONTACT_RELATION_ENUM),
    ])}`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsEnum(EMERGENCY_CONTACT_RELATION_ENUM)
  @IsNumber()
  emergencyContactRelation?: number;
  @ApiProperty({
    description: `비상연락처`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  emergencyContactPhone?: string;
  @ApiProperty({
    description:
      "비상연락처 핸드폰 지역코드. one of ['am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW']",
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsLocaleMobile()
  emergencyContactLocale?: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `혈액형${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(BLOOD_TYPE_ENUM),
    ])}`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsEnum(BLOOD_TYPE_ENUM)
  @IsNumber()
  bloodType?: number;
  @ApiProperty({
    description: `하루 흡연량${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(DAILY_SMOKING_ENUM),
    ])}`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsEnum(DAILY_SMOKING_ENUM)
  @IsNumber()
  dailySmoking?: number;
  @ApiProperty({
    description: `1주일 음주횟수${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(WEEKLY_DRINKING_ENUM),
    ])}`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsEnum(WEEKLY_DRINKING_ENUM)
  @IsNumber()
  weeklyDrinking?: number;
  @ApiProperty({
    description: `음주 1회 섭취량${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(ONE_TIME_ALCOHOL_DRINK_ENUM),
    ])}`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsEnum(ONE_TIME_ALCOHOL_DRINK_ENUM)
  @IsNumber()
  oneTimeAlcoholDrink?: number;
  @ApiProperty({
    description: `경력사항 공개 여부`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  careerDisclosureStatus?: boolean;
  @ApiProperty({
    description: `최고혈압`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  highestBloodPressure?: number;
  @ApiProperty({
    description: `최저혈압`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  lowestBloodPressure?: number;
  @ApiProperty({
    description: `기저질환 여부`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  underlyingDiseases?: boolean;
  @ApiProperty({
    description: `프로필 이미지 원본`,
    required: false,
    nullable: true,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  profileImg?: string;
  @ApiProperty({
    description: `프로필 이미지 썸네일 (저화질)`,
    required: false,
    nullable: true,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  profileImg_thumbnail?: string;
  @ApiProperty({
    description: `전자서명 원본`,
    required: false,
    nullable: true,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  signature?: string;
  @ApiProperty({
    description: `전자서명 썸네일 (저화질)`,
    required: false,
    nullable: true,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  signature_thumbnail?: string;
  @ApiProperty({
    description: `수정 될 프로필 전화번호.(수정할 경우만 세팅해서 보내도록 한다.)${lineBreakFromMD}
      Profile 과 permission Profile 의 전화번호가 수정되고 계정 전화번호 수정은 안된다.`,
    required: false,
    nullable: false,
    type: () => CreateAccountDto,
  })
  @IsOptional()
  @ValidateNested()
  phone?: CreateAccountDto;
  @ApiProperty({
    description: `기타 서류`,
    required: false,
    nullable: true,
    type: 'array',
    items: {
      type: 'file',
      format: 'binary',
    },
  })
  @IsOptional()
  otherFiles?: string[];
  @ApiProperty({
    description: `기타 서류 썸네일`,
    required: false,
    nullable: true,
    type: 'array',
    items: {
      type: 'file',
      format: 'binary',
    },
  })
  @IsOptional()
  otherFile_thumbnails?: string[];
  @ApiProperty({
    description: `삭제할 파일 UUID 리스트`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(({ value }) => value.split(','))
  @IsArray()
  deleteFileUUIDList?: string[];
}
