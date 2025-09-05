import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsDateString,
  IsNumber,
  Min,
  Max,
  IsTimeZone,
  IsUUID,
  IsBoolean,
} from 'class-validator';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { transformWrapper } from '../../../utils/transformWrapper';
import { IsBusinessRegistrationNumber } from '../../../utils/validators/is-business-registration-number.validator';
import { TONG_PLACE_CONTRACTOR } from '../enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../enum/tong-place-industry.enum';
import { TIME_ZONE } from '../enum/tong-place-time-zone';
import { TONG_PLACE_TYPE } from '../enum/tong-place-type.enum';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

export class UpdateTongPlaceDto {
  @ApiProperty({
    description: `현장 허용 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(PERMISSION_STATE)
  allowState?: PERMISSION_STATE;
  @ApiProperty({
    description: `현장 허용 상태 sorting용 컬럼${lineBreakFromMD}
    REQUESTED:0, ALLOWED:1, DISALLOWED:2`,
    required: false,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @IsOptional()
  @IsNumber()
  allowStateSorting?: number;
  @ApiProperty({
    description: `산업 구분${generateGFMTable([
      ['키', '설명'],
      [TONG_PLACE_INDUSTRY.INDUSTRY, '건설'],
      [TONG_PLACE_INDUSTRY.CONSTRUCTION, '산업'],
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(TONG_PLACE_INDUSTRY)
  @IsString()
  industryClassification?: TONG_PLACE_INDUSTRY;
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
    nullable: true,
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
    description: `현장 구분${generateGFMTable([
      ['키', '설명'],
      [TONG_PLACE_CONTRACTOR.INITIAL_CONTRACTOR, '최초 시공사'],
      [TONG_PLACE_CONTRACTOR.EXISTING_CONTRACTOR, '기존 시공사'],
      [TONG_PLACE_CONTRACTOR.NONE, '시공사 없음'],
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(TONG_PLACE_CONTRACTOR)
  @IsString()
  placeClassification?: TONG_PLACE_CONTRACTOR;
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
    description: `현장 D-U-N-S(Data Universal Numbering System) 번호. '-'없이 숫자만 입력한다.`,
    required: false,
    nullable: true,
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
    nullable: true,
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
    nullable: true,
  })
  @IsOptional()
  @IsString()
  workersCompensationClaimNumber?: string;
  @ApiProperty({
    description: `createTongPlaceTransactionUUID`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  createTongPlaceTransactionUUID?: string;
  @ApiProperty({
    description: `tongPlaceUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
