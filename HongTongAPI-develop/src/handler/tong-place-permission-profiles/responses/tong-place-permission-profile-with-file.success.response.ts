import { ApiProperty } from '@nestjs/swagger';
import { TongPlacePermissionProfileWithFileSuccessResponse } from './tong-place-permission-profile.success.response';

export class getWorkerTongPlacePermissionProfilesWithFileSuccessResponse {
  @ApiProperty({
    description: `유저별 현장 permission profile 리스트`,
    required: true,
    nullable: true,
    type: () => [TongPlacePermissionProfileWithFileSuccessResponse],
  })
  tongPlacePermissionProfile: TongPlacePermissionProfileWithFileSuccessResponse[];
  @ApiProperty({
    description: `count`,
    required: true,
    nullable: true,
  })
  count: number;
}
