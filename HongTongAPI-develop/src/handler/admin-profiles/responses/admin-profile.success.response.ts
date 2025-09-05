import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import ValidatorJS from 'validator';
import { UserDefaultSuccessResponse } from '../../users/responses/user.success.response';
import { ReferralCodeDefaultResponse } from '../../referral-codes/responses/referral-code.success.response';

export class AdminProfileDefaultResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: '루트 관리자 프로필 여부 true 면 루트 관리자.',
    required: true,
    nullable: false,
  })
  isAdmin: boolean;
  @ApiProperty({
    description: '세일즈 매니저 프로필 여부 true 면 세일즈 매니저.',
    required: true,
    nullable: false,
  })
  isSalesManger: boolean;
  @ApiProperty({
    description: `전화번호`,
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description: `유저 locale`,
    required: false,
    nullable: false,
  })
  locale: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `email`,
    required: true,
    nullable: false,
  })
  email: string | null;
  @ApiProperty({
    description: `주소`,
    required: false,
    nullable: true,
  })
  address?: string | null;
  @ApiProperty({
    description: `주소 상세`,
    required: false,
    nullable: true,
  })
  addressDetail?: string | null;
  @ApiProperty({
    description: `세일즈 파트너 회사 이름. 루트 관리자면 없다.`,
    required: false,
    nullable: true,
  })
  salesPartnerCompanyName?: string | null;

  @ApiProperty({
    description: `이름`,
    required: false,
    nullable: true,
  })
  name?: string | null;
  @ApiProperty({
    description: `국적`,
    required: false,
    nullable: true,
  })
  nationality?: string | null;
  @ApiProperty({
    description: `대표 업종`,
    required: false,
    nullable: true,
  })
  representativeIndustry?: string | null;
  @ApiProperty({
    description: `관리자 혹은 세일즈 매니저 계정의 사용 중지 여부. true 면 사용중지 됨. 기본 값은 false`,
    required: true,
    nullable: false,
  })
  isBlock: boolean;

  @ApiProperty({
    description: `프로필 소유 계정 UUID(FK)`,
    required: false,
    nullable: true,
  })
  userUUID: string | null;
}
export class AdminProfileWithUserResponse extends AdminProfileDefaultResponse {
  @ApiProperty({
    description: `프로필 소유 계정 UUID(FK)`,
    required: false,
    nullable: true,
    type: () => UserDefaultSuccessResponse,
  })
  owner?: UserDefaultSuccessResponse | null;
  @ApiProperty({
    description: `프로필 소유 계정에 등록된 추천코드 데이터.`,
    required: false,
    nullable: true,
    type: () => ReferralCodeDefaultResponse,
  })
  referralCode?: ReferralCodeDefaultResponse;
}
