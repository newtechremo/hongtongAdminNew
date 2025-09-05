import { ApiProperty } from '@nestjs/swagger';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import {
  ContractorPermissionDefaultSuccessResponse,
  ContractorSearchPermissionDefaultSuccessResponse,
} from '../../contractor-permissions/responses/contractor-manage-permissions.success.response';
import { TongPlacePermissionProfileDefaultSuccessResponse } from '../../tong-place-permission-profiles/responses/tong-place-permission-profile.success.response';
import { ContractorDefaultSuccessResponse } from './contractor.success.response';

export class ConTractorFindOwnerAndCoOwnerSuccessResponse {
  @ApiProperty({
    description: `해당 시공사의 페이지네이션된 ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 리스트.`,
    required: true,
    nullable: false,
    type: () => [ContractorPermissionDefaultSuccessResponse],
  })
  contractorPermissions: ContractorPermissionDefaultSuccessResponse[];
  @ApiProperty({
    description: `해당 시공사의 페이지네이션된 ${USER_TYPE.OWNER} 권한 리스트.`,
    required: true,
    nullable: false,
    type: () => [ContractorPermissionDefaultSuccessResponse],
  })
  ownerPermissions: ContractorPermissionDefaultSuccessResponse[];
  @ApiProperty({
    description: `해당 시공사의 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}

export class ConTractorSearchOwnerAndCoOwnerSuccessResponse {
  @ApiProperty({
    description: `해당 시공사의 페이지네이션된 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 리스트.`,
    required: true,
    nullable: false,
    type: () => [ContractorSearchPermissionDefaultSuccessResponse],
  })
  contractorPermissions: ContractorSearchPermissionDefaultSuccessResponse[];
  @ApiProperty({
    description: `해당 시공사의 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}

export class ConTractorFindOneOwnerAndCoOwnerSuccessResponse {
  @ApiProperty({
    description: `해당 시공사의 해당유저의 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 단건.`,
    required: true,
    nullable: false,
    type: () => ContractorPermissionDefaultSuccessResponse,
  })
  contractorPermission: ContractorPermissionDefaultSuccessResponse;
}

export class SearchContractorParticipatedUsersSuccessResponse {
  @ApiProperty({
    description: `해당 시공사의 유저 검색 결과.(출근한적있는 현장 권판 프로필을 기반으로 검색됨)`,
    required: true,
    nullable: false,
    type: () => [TongPlacePermissionProfileDefaultSuccessResponse],
  })
  tongPlacePermissionProfiles: TongPlacePermissionProfileDefaultSuccessResponse[];
  @ApiProperty({
    description: `시공사`,
    required: false,
    nullable: false,
  })
  contractor: ContractorDefaultSuccessResponse;
  @ApiProperty({
    description: `해당 시공사의 유저 검색 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}
