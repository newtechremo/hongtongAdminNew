import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import ValidatorJS from 'validator';
import { GENDER_ENUM } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

export class CreateSignUpUserRegisterTaskParamsDto {
  @ApiProperty({
    description: '현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class CreateSignUpUserRegisterTaskItemDto {
  @ApiProperty({
    description: `팀 UUID.${lineBreakFromMD}
    등록하기에서 소속회사를 협력사로 선택한 경우 검색 후 선택된 협력사의 team UUID${lineBreakFromMD}
    등록하기에서 소속회사를 시공사로 선택한 경우 검색 후 선택된 시공사의 team UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  teamUUID: string;

  @ApiProperty({
    description: `직책직종 UUID.${lineBreakFromMD}
    등록하기에서 소속회사를 협력사로 선택한 경우 검색 후 선택된 협력사의 jobTitle UUID${lineBreakFromMD}
    등록하기에서 소속회사를 시공사로 선택한 경우 검색 후 선택된 시공사의 jobTitle UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  jobTitleUUID: string;
  @ApiProperty({
    description: `근로자의 이름.${lineBreakFromMD}
    ${NAME_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description:
      "핸드폰 형식 지역코드. one of ['am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW']",
    required: true,
    nullable: false,
  })
  @IsLocaleMobile()
  locale: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description:
      '가입 문자 전송 및 아이디로 사용될 전화번호. 01011112222 형식. (모바일 인증)',
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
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
    description: `당일 출근 승인여부.${lineBreakFromMD}
    - true : 당일 출근 승인.
    - false: 추후 출근`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isToDayAttendance: boolean;
  @ApiProperty({
    description: `국적`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  nationality?: string;
  @ApiProperty({
    description: `근로자의 생년월일.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  birthDay?: Date;
}

export class CreateSignUpUserRegisterTaskBodyDto {
  @ApiProperty({
    description: `단일 등록(신규 동의 링크 전송) 인지 여러명 등록인지 나타내는 값.${lineBreakFromMD}
    
    - true : 단일 등록(신규 가입 동의 링크전송)
    - false: 복수명 등록`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isSingleTask: boolean;
  @ApiProperty({
    description: `협력사 UUID.${lineBreakFromMD}
    등록하기에서 소속회사를 협력사로 선택한 경우 검색 후 선택된 협력사의 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  partnerCompanyUUID: string;

  @ApiProperty({
    description: `시공사 UUID.${lineBreakFromMD}
    등록하기에서 소속회사를 시공사로 선택한 경우 검색 후 선택된 시공사의 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `등록 작업 파라미터 리스트.${lineBreakFromMD}
    
    isSingleTask 값에 따라 하나만 처리 되거나 리스트 처리.
    
    - isSingleTask = true : 단일 등록(신규 가입 동의 링크전송) 으로 맨처음 파라미터만 처리됨.
    - isSingleTask = false: 복수명 등록으로 리스트 모두 처리됨`,
    required: true,
    nullable: false,
    type: () => [CreateSignUpUserRegisterTaskItemDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  tasks: CreateSignUpUserRegisterTaskItemDto[];
}
