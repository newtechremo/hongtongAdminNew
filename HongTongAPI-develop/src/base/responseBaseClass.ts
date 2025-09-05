import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable } from '../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../utils/EnumUtil';
import { GENDER_ENUM, PERMISSION_STATE } from '../settings/QuotaManager';
import { TIME_ZONE } from '../handler/tong-places/enum/tong-place-time-zone';

export class BaseResponse {
  @ApiProperty({
    description: 'id',
    required: true,
    nullable: false,
  })
  id: number;
  @ApiProperty({
    description: 'uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  updatedAt: Date;
}

export class BaseParanoidResponse extends BaseResponse {
  @ApiProperty({
    description: '삭제일',
    required: false,
    nullable: true,
  })
  deletedAt: Date;
}

export class BaseResponseWithOutPK {
  @ApiProperty({
    description: 'uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  updatedAt: Date;
}

export class BaseResponseWithOutPKParanoid extends BaseResponseWithOutPK {
  @ApiProperty({
    description: '삭제일',
    required: false,
    nullable: true,
  })
  deletedAt: Date;
}

export class BaseResponseVersioning {
  @ApiProperty({
    description: 'id',
    required: true,
    nullable: false,
  })
  id: number;
  @ApiProperty({
    description: 'uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  version: number;
}

export class BaseVersioningParanoidResponse extends BaseResponseVersioning {
  @ApiProperty({
    description: '삭제일',
    required: false,
    nullable: true,
  })
  deletedAt: Date;
}

export class BasePermissionProfileResponse extends BaseResponseWithOutPKParanoid {
  @ApiProperty({
    description: `권한 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  state: PERMISSION_STATE;
  @ApiProperty({
    description: '소속',
    required: false,
    nullable: true,
  })
  affiliation?: string;
  @ApiProperty({
    description: `전화번호`,
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description: `locale`,
    required: true,
    nullable: false,
  })
  locale: string;
  @ApiProperty({
    description: `이름`,
    required: false,
    nullable: true,
  })
  name?: string;
  @ApiProperty({
    description: `생일`,
    required: false,
    nullable: true,
  })
  birthDay?: Date;
  @ApiProperty({
    description: `유저 성별 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(GENDER_ENUM),
    ])}`,
    required: false,
    nullable: true,
    enum: GENDER_ENUM,
  })
  gender?: GENDER_ENUM;
  @ApiProperty({
    description: `국적`,
    required: false,
    nullable: true,
  })
  nationality?: string;
  @ApiProperty({
    description: `주소`,
    required: false,
    nullable: true,
  })
  address?: string;
  @ApiProperty({
    description: `주소 상세`,
    required: false,
    nullable: true,
  })
  addressDetail?: string;
  @ApiProperty({
    description: `대표 업종`,
    required: false,
    nullable: true,
  })
  representativeIndustry?: string;
  @ApiProperty({
    description: `경력`,
    required: false,
    nullable: true,
  })
  career?: number;
  @ApiProperty({
    description: `비상연락처 이름`,
    required: false,
    nullable: true,
  })
  emergencyContactName?: string;
  @ApiProperty({
    description: `비상연락처 성별 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(GENDER_ENUM),
    ])}`,
    required: false,
    nullable: true,
    enum: GENDER_ENUM,
  })
  emergencyContactGender?: GENDER_ENUM;
  @ApiProperty({
    description: `비상연락처 관계`,
    required: false,
    nullable: true,
  })
  emergencyContactRelation?: string;
  @ApiProperty({
    description: `비상연락처`,
    required: false,
    nullable: true,
  })
  emergencyContactPhone?: string;
  @ApiProperty({
    description: `비상연락처 locale`,
    required: false,
    nullable: true,
  })
  emergencyContactLocale?: string;
  @ApiProperty({
    description: `혈액형`,
    required: false,
    nullable: true,
  })
  bloodType?: string;
  @ApiProperty({
    description: `하루 흡연량`,
    required: false,
    nullable: true,
  })
  dailySmoking?: string;
  @ApiProperty({
    description: `1주일 음주횟수`,
    required: false,
    nullable: true,
  })
  weeklyDrinking?: string;
  @ApiProperty({
    description: `음주 1회 섭취량`,
    required: false,
    nullable: true,
  })
  oneTimeAlcoholDrink?: string;
  @ApiProperty({
    description: `경력사항 공개 여부`,
    required: false,
    nullable: true,
  })
  careerDisclosureStatus?: boolean;
  @ApiProperty({
    description: `최고혈압`,
    required: false,
    nullable: true,
  })
  highestBloodPressure?: number;
  @ApiProperty({
    description: `최저혈압`,
    required: false,
    nullable: true,
  })
  lowestBloodPressure?: number;
  @ApiProperty({
    description: `기저질환 여부`,
    required: false,
    nullable: true,
  })
  underlyingDiseases?: boolean;
  @ApiProperty({
    description: `프로필 이미지 원본`,
    required: false,
    nullable: true,
  })
  profileImg?: string;
  @ApiProperty({
    description: `프로필 이미지 썸네일 (저화질)`,
    required: false,
    nullable: true,
  })
  profileImg_thumbnail?: string;
  @ApiProperty({
    description: `전자서명 원본`,
    required: false,
    nullable: true,
  })
  signature?: string;
  @ApiProperty({
    description: `전자서명 썸네일 (저화질)`,
    required: false,
    nullable: true,
  })
  signature_thumbnail?: string;
}

export class BaseTeamResponse extends BaseVersioningParanoidResponse {
  @ApiProperty({
    description: `팀 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `기본 job title 여부`,
    required: true,
    nullable: false,
  })
  default: boolean;
  @ApiProperty({
    description: `기본 job title 생성에 사용되는 템플릿 데이터인지 여부`,
    required: true,
    nullable: false,
  })
  isTemplate: boolean;
  @ApiProperty({
    description: `팀 주소`,
    required: false,
    nullable: true,
  })
  address?: string;
  @ApiProperty({
    description: `팀 주소 상세`,
    required: false,
    nullable: true,
  })
  addressDetail?: string;
  @ApiProperty({
    description: `주소 경도`,
    required: false,
    nullable: true,
  })
  longitude?: number;
  @ApiProperty({
    description: `주소 위도`,
    required: false,
    nullable: true,
  })
  latitude?: number;
  @ApiProperty({
    description: `팀 이메일`,
    required: false,
    nullable: true,
  })
  email?: string;
  @ApiProperty({
    description: `팀 연락처`,
    required: false,
    nullable: true,
  })
  tel?: string;
  @ApiProperty({
    description: `팀 핸드폰`,
    required: false,
    nullable: true,
  })
  phone?: string;
  @ApiProperty({
    description: `팀 사업자 등록 번호`,
    required: false,
    nullable: true,
  })
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `D-U-N-S(Data Universal Numbering System) 번호`,
    required: false,
    nullable: true,
  })
  dunsNumber?: string;
  @ApiProperty({
    description: `time zone locale`,
    required: true,
    nullable: false,
  })
  timeZoneLocale: TIME_ZONE;
  @ApiProperty({
    description: `로고 이미지`,
    required: false,
    nullable: true,
  })
  logoImg?: string;
  @ApiProperty({
    description: `사업자 등록증 이미지`,
    required: false,
    nullable: true,
  })
  businessRegisterNumberImg?: string;
}

export class MongoDBModelBaseResponse {
  @ApiProperty({
    description: '_id(Bson 타입 도큐먼트 식별자)',
    required: true,
    nullable: false,
  })
  _id: string;
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  updatedAt: Date;
}
