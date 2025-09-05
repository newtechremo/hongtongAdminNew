import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
} from 'class-validator';
import { GENDER_ENUM } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import ValidatorJS from 'validator';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { USER_TYPE } from '../enum/user-type.enum';

export class CreateUserWithShortURL {
  @ApiProperty({
    description: `협력사, 시공사, 현장 구분. ${lineBreakFromMD}
    현장이 협력사나 시공사 소속이 아니라면 TONG_PLACE로 보내면 된다.${generateGFMTable(
      [['키', '값'], ...getKenAndValueArrayFromEnum(ATTENDANCE_COMPANY_TYPE)],
    )}`,
    required: true,
    nullable: false,
  })
  @IsEnum(ATTENDANCE_COMPANY_TYPE)
  @IsString()
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  @ApiProperty({
    description: `소속 회사. 단독 현장의 경우 현장명을 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsString()
  affiliatedCompany: string;
  @ApiProperty({
    description: `시공사 UUID(소속 회사가 시공사일 때 필요)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 UUID(소속 회사가 협력사일 때 필요)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `팀 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  teamUUID: string;
  @ApiProperty({
    description: `직책, 직종 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  jobTitleUUID: string;
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `신규 동의 링크 전송을 한 유저의 UUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  providerUUID: string;
  @ApiProperty({
    description: `신규 등록 유저 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `신규 등록 유저 생년월일`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  birthDay: Date;
  @ApiProperty({
    description:
      "핸드폰 지역코드. one of ['am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW']",
    required: true,
    nullable: false,
  })
  @IsLocaleMobile()
  locale: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `신규 등록 유저 전화번호 (ID)`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
  @ApiProperty({
    description: `신규 등록 유저 비밀번호. 서버에서 랜덤으로 생성되므로 프론트에서 보내줄 필요 없다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  password?: string;
  @ApiProperty({
    description: `신규 등록 유저 성별 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(GENDER_ENUM),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(GENDER_ENUM)
  @IsString()
  gender: GENDER_ENUM;
  @ApiProperty({
    description: `신규 등록 유저 국적`,
    required: true,
    nullable: false,
  })
  @IsString()
  nationality: string;
  @ApiProperty({
    description: `당일 출근 승인 / 추후 출근 여부${lineBreakFromMD}
    당일 출근 승인이면 true, 추후 출근이면 false로 보내면 된다.`,
    required: true,
    nullable: false,
  })
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  attendanceApproved: boolean;
  @ApiProperty({
    description: `신규 등록 유저 권한.${USER_TYPE.CO_OWNER} or ${USER_TYPE.COMMON_MEMBER} 세팅 가능.`,
    required: true,
    nullable: false,
    enum: [USER_TYPE.CO_OWNER, USER_TYPE.COMMON_MEMBER],
  })
  @IsIn([USER_TYPE.CO_OWNER, USER_TYPE.COMMON_MEMBER])
  @IsString()
  role: USER_TYPE.CO_OWNER | USER_TYPE.COMMON_MEMBER;
  @ApiProperty({
    description: `osType`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  osType?: string;
  @ApiProperty({
    description: `temporaryAccessToken`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  temporaryAccessToken?: string;

  constructor(params?: {
    affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
    affiliatedCompany: string;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    teamUUID: string;
    jobTitleUUID: string;
    tongPlaceUUID: string;
    providerUUID: string;
    name: string;
    birthDay: Date;
    locale: ValidatorJS.MobilePhoneLocale;
    phone: string;
    password?: string;
    gender: GENDER_ENUM;
    nationality: string;
    attendanceApproved: boolean;
    role: USER_TYPE.CO_OWNER | USER_TYPE.COMMON_MEMBER;
    osType?: string;
    temporaryAccessToken?: string;
  }) {
    if (params) {
      this.affiliatedCompanyType = params.affiliatedCompanyType;
      this.affiliatedCompany = params.affiliatedCompany;
      this.contractorUUID = params.contractorUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      this.teamUUID = params.teamUUID;
      this.jobTitleUUID = params.jobTitleUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.providerUUID = params.providerUUID;
      this.name = params.name;
      this.birthDay = params.birthDay;
      this.locale = params.locale;
      this.phone = params.phone;
      this.password = params.password;
      this.gender = params.gender;
      this.nationality = params.nationality;
      this.attendanceApproved = params.attendanceApproved;
      this.role = params.role;
      this.osType = params.osType;
      this.temporaryAccessToken = params.temporaryAccessToken;
    }
  }
}

export class CreateShortUrlBodyDto {
  @ApiProperty({
    description: 'Short URL 생성하길 바라는 목적지 url',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUrl()
  url: string;

  constructor(params?: { url?: string }) {
    if (params) {
      this.url = params.url;
    }
  }
}

export class CreateUserWithShortURLQuery {
  constructor(params?: { data: string }) {
    if (params) {
      this.data = params.data;
    }
  }
  @ApiProperty({
    description: `암호화된 신규 유저 정보`,
    required: true,
    nullable: false,
  })
  @IsString()
  data: string;
}
