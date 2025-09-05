import { ApiProperty } from '@nestjs/swagger';
import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { GENDER_ENUM } from '../../../settings/QuotaManager';
import { FileDefaultSuccessResponse } from '../../files/responses/file.success.response';
import {
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  EMERGENCY_CONTACT_RELATION_ENUM,
  ONE_TIME_ALCOHOL_DRINK_ENUM,
  WEEKLY_DRINKING_ENUM,
} from '../enum/profile.enum';
import { UserDefaultSuccessResponse } from '../../users/responses/user.success.response';

export class ProfileDefaultSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `전화번호`,
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description: `locale`,
    required: true,
    nullable: true,
  })
  locale: string;
  @ApiProperty({
    description: `이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `생일`,
    required: true,
    nullable: false,
  })
  birthDay: Date;
  @ApiProperty({
    description: `성별`,
    required: true,
    nullable: false,
  })
  gender: GENDER_ENUM;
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
    description: `비상연락처 성별`,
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
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM;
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
  bloodType: BLOOD_TYPE_ENUM;
  @ApiProperty({
    description: `하루 흡연량`,
    required: false,
    nullable: true,
  })
  dailySmoking?: DAILY_SMOKING_ENUM;
  @ApiProperty({
    description: `1주일 음주횟수`,
    required: false,
    nullable: true,
  })
  weeklyDrinking?: WEEKLY_DRINKING_ENUM;
  @ApiProperty({
    description: `음주 1회 섭취량`,
    required: false,
    nullable: true,
  })
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM;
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
    nullable: false,
  })
  signature?: string;
  @ApiProperty({
    description: `전자서명 썸네일 (저화질)`,
    required: false,
    nullable: false,
  })
  signature_thumbnail?: string;
}

export class UpdateProfileSuccessResponse extends ProfileDefaultSuccessResponse {
  @ApiProperty({
    description: `유저 파일 리스트`,
    required: false,
    nullable: false,
    type: () => [FileDefaultSuccessResponse],
  })
  fileList: FileDefaultSuccessResponse[];
}
export class ProfileWithOwnerSuccessResponse extends ProfileDefaultSuccessResponse {
  @ApiProperty({
    description: `프로필의 소유자(유저)`,
    required: true,
    nullable: false,
    type: () => UserDefaultSuccessResponse,
  })
  owner: UserDefaultSuccessResponse;
}
