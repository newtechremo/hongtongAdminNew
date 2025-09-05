import { ApiProperty } from '@nestjs/swagger';
import {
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
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from '../../documents/dto/update-document.dto';
import { PartnerCompanyDocument } from '../schemas/partner-company.schema';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';

export class CreatePartnerCompanyBodyDto {
  @ApiProperty({
    description: `협력사 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `협력사 주소`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  address?: string;
  @ApiProperty({
    description: `협력사 주소 상세`,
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
    description: `협력사 이메일`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsEmail()
  @IsString()
  email?: string;
  @ApiProperty({
    description: `협력사 연락처. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  tel?: string;
  @ApiProperty({
    description: `협력사 핸드폰. '-'없이 숫자만 입력한다.`,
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
    description: `협력사 사업자 등록 번호 '-'없이 숫자만 입력한다.`,
    required: true,
    nullable: false,
  })
  @IsBusinessRegistrationNumber()
  @IsString()
  businessRegisterNumber: string;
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
  timeZoneLocale?: TIME_ZONE;
  @ApiProperty({
    description: `협력사 로고 이미지`,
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
  @ApiProperty({
    description: `시공사 uuid. 연결할 시공사가 있을 때 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `현장 uuid. 협력사는 무조건 현장에 연결되어야 하므로 필수.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class CreatePartnerCompanyDto {
  @ApiProperty({
    description: `body params`,
    required: true,
    nullable: false,
    type: () => CreatePartnerCompanyBodyDto,
  })
  @ValidateNested()
  body: CreatePartnerCompanyBodyDto;
  @ApiProperty({
    description: `ownerUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  ownerUUID: string;
}

export class CreatePartnerCompanyDocumentDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<PartnerCompanyDocument> {
  @ApiProperty({
    required: true,
    nullable: false,
  })
  @IsUUID()
  uuid: string;
  @ApiProperty({
    description: `협력사 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `협력사 위치 정보(2d sphere, [longitude, latitude] pair)`,
    required: true,
    nullable: false,
  })
  partnerCompanyCoordinated: any; // Represents a [longitude, latitude] pair
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      uuid: string;
      name: string;
      partnerCompanyCoordinated: any;
    },
  ) {
    super(props);
    if (props) {
      this.uuid = props.uuid;
      this.name = props.name;
      this.partnerCompanyCoordinated = props.partnerCompanyCoordinated;
    }
  }
}
