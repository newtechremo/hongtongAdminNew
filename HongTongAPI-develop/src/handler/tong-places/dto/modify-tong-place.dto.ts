import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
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
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { TONG_PLACE_TYPE } from '../enum/tong-place-type.enum';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { TIME_ZONE } from '../enum/tong-place-time-zone';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { IsBusinessRegistrationNumber } from '../../../utils/validators/is-business-registration-number.validator';
import { CreateTongPlaceBodyDto } from './create-tong-place.dto';
import { TongPlace } from '../entities/tong-place.entity';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import ValidatorJS from 'validator';

export class ModifyJobTitleDto {
  @ApiProperty({
    description: `운영관리자 직책 직종 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  jobTitleUUID?: string;

  @ApiProperty({
    description: `직책 직종이 속한 리소스 타입. Contractor, TongPlace`,
    required: false,
    nullable: false,
    enum: ['Contractor', 'TongPlace'],
  })
  @IsOptional()
  @IsIn(['Contractor', 'TongPlace'])
  jobTitleType?: 'Contractor' | 'TongPlace';
}
export class ModifyOwnerBodyDto {
  @ApiProperty({
    description: `운영관리자 이름`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name?: string;
  @ApiProperty({
    description: `운영관리자 직책 직종 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @ValidateNested()
  jobTitle?: ModifyJobTitleDto;
  @ApiProperty({
    description: `운영관리자 직책 직종 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  phone?: string;
}
export class ModifyTongPlaceBodyDto extends OmitType(
  PartialType(CreateTongPlaceBodyDto),
  ['industryClassification', 'placeClassification'],
) {
  @ApiProperty({
    description: `현장 이름`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name?: string;
  @ApiProperty({
    description: `현장 사진`,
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
  placeImg?: string;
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
  @ApiProperty({
    description: `시공사 이름`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  contractorName?: string;
  @ApiProperty({
    description: `시공사 사업자 등록 번호. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBusinessRegistrationNumber()
  @IsString()
  contractorBusinessRegisterNumber?: string;
  @ApiProperty({
    description: `현장 사업자 등록 번호. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBusinessRegistrationNumber()
  @IsString()
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `시공사 D-U-N-S(Data Universal Numbering System) 번호. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  contractorDunsNumber?: string;
  @ApiProperty({
    description: `현장 D-U-N-S(Data Universal Numbering System) 번호. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  dunsNumber?: string;
  @ApiProperty({
    description: `공사 시작 날짜`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  constructionStartDate?: Date;
  @ApiProperty({
    description: `공사 종료 날짜`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  constructionEndDate?: Date;
  @ApiProperty({
    description: `현장 주소`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  address?: string;
  @ApiProperty({
    description: `현장 주소 상세`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  addressDetail?: string;
  @ApiProperty({
    description: `주소 경도`,
    required: false,
    nullable: false,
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
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;
  @ApiProperty({
    description: `현장 전화번호, 팩스번호`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  tongPlaceNumber?: string;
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
    description: `현장 공사 종류${generateGFMTable([
      ['키', '설명'],
      [TONG_PLACE_TYPE.ARCHITECTURE, '건축'],
      [TONG_PLACE_TYPE.CIVIL_ENGINEERING, '토목'],
      [TONG_PLACE_TYPE.PLANT, '플랜트'],
      [TONG_PLACE_TYPE.ETC, '기타'],
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(TONG_PLACE_TYPE)
  @IsString()
  constructionType?: TONG_PLACE_TYPE;
  @ApiProperty({
    description: `공사 금액 (백만원)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  constructionAmount?: number;
  @ApiProperty({
    description: `Intl, IANA 에서 지원하는 time zone. default 값은 'Asia/Seoul'이다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsTimeZone()
  @IsString()
  @IsEnum(TIME_ZONE)
  timeZoneLocale?: TIME_ZONE;
  @ApiProperty({
    description: `시스템 퇴근 사용 여부`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  useSystemLeave?: boolean;
  @ApiProperty({
    description: `산재 개시 번호`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  workersCompensationClaimNumber?: string;

  @ApiProperty({
    description: `현장 중단상태로 변경 여부. true 면 중단상태로 변경.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  stop?: boolean;

  @ApiProperty({
    description: `현장 이미지 제거 여부. true 면 삭제됨.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  deleteImage?: boolean;
  @ApiProperty({
    description: `사업자 등록증 이미지 제거 여부. true 면 삭제됨.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  deleteBusinessRegisterNumberImg?: boolean;
  @IsOptional()
  @ValidateNested()
  contractorOwnerInfo?: ModifyOwnerBodyDto;
  @IsOptional()
  @ValidateNested()
  tongPlaceOwnerInfo?: ModifyOwnerBodyDto;
}

export class ModifyTongPlaceDto {
  @ApiProperty({
    description: `body params`,
    required: true,
    nullable: false,
    type: () => ModifyTongPlaceBodyDto,
  })
  @ValidateNested()
  body: ModifyTongPlaceBodyDto;
  @ApiProperty({
    description: `ownerUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  ownerUUID: string;
  @ValidateNested()
  tongPlace: TongPlace;
}
