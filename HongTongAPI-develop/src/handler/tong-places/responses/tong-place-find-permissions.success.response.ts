import {
  TongPlacePermissionDefaultSuccessResponse,
  TongPlacePermissionSearchDefaultSuccessResponse,
} from '../../tong-place-permissions/responses/tong-place-permission.success.response';
import { ApiProperty } from '@nestjs/swagger';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { TongPlacePermissionProfileDefaultSuccessResponse } from '../../tong-place-permission-profiles/responses/tong-place-permission-profile.success.response';
import { TongPlaceDefaultSuccessResponse } from './tong-place.success.response';

export class TongPlaceFindOwnerAndCoOwnerSuccessResponse {
  @ApiProperty({
    description: `해당 현장의 페이지네이션된 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 리스트.`,
    required: true,
    nullable: false,
    type: () => [TongPlacePermissionDefaultSuccessResponse],
  })
  tongPlacePermissions: TongPlacePermissionDefaultSuccessResponse[];
  @ApiProperty({
    description: `해당 현장의 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}

export class TongPlaceSearchOwnerAndCoOwnerSuccessResponse {
  @ApiProperty({
    description: `해당 현장의 페이지네이션된 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 리스트.`,
    required: true,
    nullable: false,
    type: () => [TongPlacePermissionSearchDefaultSuccessResponse],
  })
  tongPlacePermissions: TongPlacePermissionSearchDefaultSuccessResponse[];
  @ApiProperty({
    description: `해당 현장의 ${USER_TYPE.OWNER}, ${USER_TYPE.CO_OWNER}, ${USER_TYPE.MANAGER} 권한 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}

export class SearchTongPlaceParticipatedUsersSuccessResponse {
  @ApiProperty({
    description: `해당 현장의 유저 검색 결과.(출근한적있는 현장 권판 프로필을 기반으로 검색됨)`,
    required: true,
    nullable: false,
    type: () => [TongPlacePermissionProfileDefaultSuccessResponse],
  })
  tongPlacePermissionProfiles: TongPlacePermissionProfileDefaultSuccessResponse[];
  @ApiProperty({
    description: `현장`,
    required: false,
    nullable: false,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: `해당 현장의 유저 검색 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}
