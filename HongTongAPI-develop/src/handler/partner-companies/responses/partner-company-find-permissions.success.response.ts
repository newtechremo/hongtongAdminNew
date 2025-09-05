import { ApiProperty } from '@nestjs/swagger';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import {
  PartnerCompanyPermissionDefaultSuccessResponse,
  PartnerCompanySearchPermissionDefaultSuccessResponse,
} from '../../partner-company-permissions/responses/partner-company-manage-permissions.success.response';
import { TongPlacePermissionProfileDefaultSuccessResponse } from '../../tong-place-permission-profiles/responses/tong-place-permission-profile.success.response';
import { PartnerCompanyDefaultSuccessResponse } from './partner-company.success.response';
import { PartnerCompanyTeamDefaultSuccessResponse } from '../../partner-company-teams/responses/partner-company-team.success.response';

export class PartnerCompanyFindOwnerAndCoOwnerSuccessResponse {
  @ApiProperty({
    description: `해당 협력사의 페이지네이션된 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 리스트.`,
    required: true,
    nullable: false,
    type: () => [PartnerCompanyPermissionDefaultSuccessResponse],
  })
  partnerCompanyPermissions: PartnerCompanyPermissionDefaultSuccessResponse[];
  @ApiProperty({
    description: `해당 협력사의 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}

export class PartnerCompanySearchOwnerAndCoOwnerSuccessResponse {
  @ApiProperty({
    description: `해당 협력사의 페이지네이션된 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 리스트.`,
    required: true,
    nullable: false,
    type: () => [PartnerCompanySearchPermissionDefaultSuccessResponse],
  })
  partnerCompanyPermissions: PartnerCompanySearchPermissionDefaultSuccessResponse[];
  @ApiProperty({
    description: `해당 협력사의 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}

export class PartnerCompanyFindOneOwnerAndCoOwnerSuccessResponse {
  @ApiProperty({
    description: `해당 협력사의 해당유저의 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 단건.`,
    required: true,
    nullable: false,
    type: () => PartnerCompanySearchPermissionDefaultSuccessResponse,
  })
  partnerCompanyPermission: PartnerCompanySearchPermissionDefaultSuccessResponse;
}

export class SearchPartnerCompanyParticipatedUsersSuccessResponse {
  @ApiProperty({
    description: `해당 협력사의 유저 검색 결과.(출근한적있는 현장 권판 프로필을 기반으로 검색됨)`,
    required: true,
    nullable: false,
    type: () => [TongPlacePermissionProfileDefaultSuccessResponse],
  })
  tongPlacePermissionProfiles: TongPlacePermissionProfileDefaultSuccessResponse[];
  @ApiProperty({
    description: `협력사`,
    required: false,
    nullable: false,
  })
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
  @ApiProperty({
    description: `해당 협력사의 유저 검색 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}

export class GetPartnerCompanyWithTongPlaceUUIDWithContractorUUIDSuccessResponse extends PartnerCompanyDefaultSuccessResponse {
  @ApiProperty({
    description: '협력사가 소속된 협력사 팀 리스트.',
    required: true,
    nullable: false,
    type: () => [PartnerCompanyTeamDefaultSuccessResponse],
  })
  partnerCompanyTeamList: PartnerCompanyTeamDefaultSuccessResponse[];
}
