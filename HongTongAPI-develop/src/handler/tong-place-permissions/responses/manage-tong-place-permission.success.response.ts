import { ApiProperty } from '@nestjs/swagger';
import { ProfileDefaultSuccessResponse } from '../../profiles/responses/profile.success.response';
import { TongPlacePermissionManageDefaultSuccessResponse } from './tong-place-manage-permissions.success.response';
import { TongPlacePermissionProfileDefaultSuccessResponse } from '../../tong-place-permission-profiles/responses/tong-place-permission-profile.success.response';

export class TongPlaceManagePermissionsSuccessResponse {
  @ApiProperty({
    description: `유저의 수정된 Profile`,
    required: false,
    nullable: false,
    type: () => ProfileDefaultSuccessResponse,
  })
  profile?: ProfileDefaultSuccessResponse;
  @ApiProperty({
    description: `유저의 수정된 현장 Owner, Co Owner, Manager 의 현장 권한.`,
    required: true,
    nullable: false,
    type: () => TongPlacePermissionManageDefaultSuccessResponse,
  })
  tongPlacePermission: TongPlacePermissionManageDefaultSuccessResponse;
  @ApiProperty({
    description: `유저의 수정된 현장 Owner, Co Owner, Manager 의 현장 권한 프로필.`,
    required: true,
    nullable: false,
    type: () => TongPlacePermissionProfileDefaultSuccessResponse,
  })
  tongPlacePermissionProfile: TongPlacePermissionProfileDefaultSuccessResponse;
  @ApiProperty({
    description: '출근 통계에 포함, 미포함 여부(Viewer Role 세팅).',
    required: false,
    nullable: false,
  })
  isIncludeAttendanceAggregation?: boolean;

  @ApiProperty({
    description: '로그인 한 유저의 새로운 accessToken',
    required: true,
    nullable: false,
  })
  accessToken: string;
  @ApiProperty({
    description: '로그인 한 유저의 새로운 refreshToken',
    required: true,
    nullable: false,
  })
  refreshToken: string;
}
