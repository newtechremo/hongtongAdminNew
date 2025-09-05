import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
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
import { TONG_PLACE_INDUSTRY } from '../enum/tong-place-industry.enum';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { TONG_PLACE_CONTRACTOR } from '../enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../enum/tong-place-type.enum';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { TIME_ZONE } from '../enum/tong-place-time-zone';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { IsBusinessRegistrationNumber } from '../../../utils/validators/is-business-registration-number.validator';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import ValidatorJS from 'validator';
import {
  REFERRAL_CODE_MAX_LENGTH,
  REFERRAL_CODE_MIN_LENGTH,
} from '../../referral-codes/constants/referral-code-constranints';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from '../../documents/dto/update-document.dto';
import { TongPlaceDocument } from '../schemas/tongPlace.schema';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';

export class CreateTongPlaceBodyDto {
  @ApiProperty({
    description: `산업 구분${generateGFMTable([
      ['키', '설명'],
      [TONG_PLACE_INDUSTRY.INDUSTRY, '건설'],
      [TONG_PLACE_INDUSTRY.CONSTRUCTION, '산업'],
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(TONG_PLACE_INDUSTRY)
  @IsString()
  industryClassification: TONG_PLACE_INDUSTRY;
  @ApiProperty({
    description: `현장 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `현장 사진`,
    required: false,
    nullable: true,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  // @IsString()
  placeImg?: any;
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
  // @IsString()
  businessRegisterNumberImg?: any;
  @ApiProperty({
    description: `현장 구분${generateGFMTable([
      ['키', '설명'],
      [TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR, '최초 시공사'],
      [TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR, '기존 시공사'],
      [TONG_PLACE_CONTRACTOR.NONE, '시공사 없음'],
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(TONG_PLACE_CONTRACTOR)
  @IsString()
  placeClassification: TONG_PLACE_CONTRACTOR;
  @ApiProperty({
    description: `시공사 이름`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  contractorName?: string;
  @ApiProperty({
    description: `단독현장 소속명`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  affiliatedCompany?: string;
  @ApiProperty({
    description: `시공사 사업자 등록 번호. '-'없이 숫자만 입력한다. (10자리)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsBusinessRegistrationNumber()
  @IsString()
  contractorBusinessRegisterNumber?: string;
  @ApiProperty({
    description: `현장 사업자 등록 번호. '-'없이 숫자만 입력한다. (10자리)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsBusinessRegistrationNumber()
  @IsString()
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `시공사 D-U-N-S(Data Universal Numbering System) 번호. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  contractorDunsNumber?: string;
  @ApiProperty({
    description: `현장 D-U-N-S(Data Universal Numbering System) 번호. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  dunsNumber?: string;
  @ApiProperty({
    description: `공사 시작 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  constructionStartDate: Date;
  @ApiProperty({
    description: `공사 종료 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  constructionEndDate: Date;
  @ApiProperty({
    description: `현장 주소`,
    required: true,
    nullable: false,
  })
  @IsString()
  address: string;
  @ApiProperty({
    description: `현장 주소 상세`,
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
    description: `현장 전화번호, 팩스번호`,
    required: true,
    nullable: false,
  })
  @IsString()
  tongPlaceNumber: string;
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
    description: `현장 공사 종류${generateGFMTable([
      ['키', '설명'],
      [TONG_PLACE_TYPE.ARCHITECTURE, '건축'],
      [TONG_PLACE_TYPE.CIVIL_ENGINEERING, '토목'],
      [TONG_PLACE_TYPE.PLANT, '플랜트'],
      [TONG_PLACE_TYPE.ETC, '기타'],
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(TONG_PLACE_TYPE)
  @IsString()
  constructionType: TONG_PLACE_TYPE;
  @ApiProperty({
    description: `공사 금액 (백만원)`,
    required: true,
    nullable: false,
  })
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsNumber()
  constructionAmount: number;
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
    description: `산재 개시 번호`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  workersCompensationClaimNumber?: string;

  @ApiProperty({
    description: `추천 코드(SalesManager 의 ReferralCode) 등록시 등록할 ReferralCode 의 code 값. 없으면 추천코드 미등록 현장임.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @MinLength(REFERRAL_CODE_MIN_LENGTH)
  @MaxLength(REFERRAL_CODE_MAX_LENGTH)
  @IsString()
  referralCode?: string;
}

export class CreateTongPlaceDto {
  @ApiProperty({
    description: `body params`,
    required: true,
    nullable: false,
    type: () => CreateTongPlaceBodyDto,
  })
  @ValidateNested()
  body: CreateTongPlaceBodyDto;
  @ApiProperty({
    description: `ownerUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  ownerUUID: string;
}
export class CreateTongPlaceDocumentDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<TongPlaceDocument> {
  @ApiProperty({
    required: true,
    nullable: false,
  })
  @IsUUID()
  uuid: string;
  @ApiProperty({
    description: `현장 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `현장 위치 정보(2d sphere, [longitude, latitude] pair)`,
    required: true,
    nullable: false,
  })
  tongPlaceCoordinated: any; // Represents a [longitude, latitude] pair
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      uuid: string;
      name: string;
      tongPlaceCoordinated: any;
    },
  ) {
    super(props);
    if (props) {
      this.uuid = props.uuid;
      this.name = props.name;
      this.tongPlaceCoordinated = props.tongPlaceCoordinated;
    }
  }
}
