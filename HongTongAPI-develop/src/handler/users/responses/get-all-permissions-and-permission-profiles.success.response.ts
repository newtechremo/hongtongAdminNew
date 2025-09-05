import { USER_TYPE } from '../enum/user-type.enum';
import { GENDER_ENUM } from '../../../settings/QuotaManager';
import { ApiProperty } from '@nestjs/swagger';

export class GetAllMergedPermissionsAndPermissionProfileItemResponse {
  @ApiProperty({
    description: `권한 종류(ContractorPermission,PartnerCompanyPermission,TongPlacePermission)`,
    required: true,
    nullable: false,
  })
  permissionType:
    | 'ContractorPermission'
    | 'PartnerCompanyPermission'
    | 'TongPlacePermission';
  @ApiProperty({
    description: `권한의 식별자`,
    required: true,
    nullable: false,
  })
  permissionUUID: string;
  @ApiProperty({
    description: `권한 소유자의 식별자`,
    required: true,
    nullable: false,
  })
  userUUID: string;
  @ApiProperty({
    description: `권한 role`,
    required: true,
    nullable: false,
  })
  role: keyof typeof USER_TYPE;
  @ApiProperty({
    description: `권한 허용 상태 여부.`,
    required: true,
    nullable: false,
  })
  state: string;
  @ApiProperty({
    description: `권한과 권한 프로필이 연결된 조직 리소스의 식별자(시공사,협력사,현장 의 식별자중 하나)`,
    required: true,
    nullable: false,
  })
  permissionResourceUUID: string;
  @ApiProperty({
    description: `권한 프로필 종류(ContractorPermissionProfile,PartnerCompanyPermissionProfile,TongPlacePermissionProfile)`,
    required: true,
    nullable: false,
  })
  permissionProfileType:
    | 'ContractorPermissionProfile'
    | 'PartnerCompanyPermissionProfile'
    | 'TongPlacePermissionProfile';
  @ApiProperty({
    description: `권한 프로필의 식별자`,
    required: true,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필에 세팅된 이름`,
    required: true,
    nullable: true,
  })
  name: string;
  @ApiProperty({
    description: `권한 프로필에 세팅된 생년월일`,
    required: true,
    nullable: true,
  })
  birthDay: Date;
  @ApiProperty({
    description: `권한 프로필에 세팅된 성별`,
    required: true,
    nullable: true,
  })
  gender: keyof typeof GENDER_ENUM;
  @ApiProperty({
    description: `권한 프로필에 세팅된 전화번호`,
    required: true,
    nullable: true,
  })
  phone: string;
  @ApiProperty({
    description: `권한 프로필에 세팅된 소속사`,
    required: true,
    nullable: true,
  })
  affiliation: string;
  @ApiProperty({
    description: `현장 권한인 경우에(permissionType === TongPlacePermission) 현장이름`,
    required: true,
    nullable: true,
  })
  tongPlaceName?: string | null;
}
export class GetAllMergedPermissionsAndPermissionProfilesSuccessResponse {
  @ApiProperty({
    description: `유저의 검색된 모든 권한(권한프로필 내용 병합한)`,
    required: true,
    nullable: false,
    type: () => [GetAllMergedPermissionsAndPermissionProfileItemResponse],
  })
  list: GetAllMergedPermissionsAndPermissionProfileItemResponse[];
}
