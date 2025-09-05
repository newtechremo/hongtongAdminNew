import { TongPlacePermissionDefaultSuccessResponse } from './tong-place-permission.success.response';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class UnionTongPlacePermissionsSuccessResponse extends OmitType(
  TongPlacePermissionDefaultSuccessResponse,
  ['role'],
) {
  @ApiProperty({
    description: `해당 현장에 유저가 가지고 있는 role 리스트`,
    required: true,
    nullable: false,
  })
  roles: Array<USER_TYPE>;
}
