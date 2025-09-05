import { ApiProperty, OmitType } from '@nestjs/swagger';
import { TRole } from '../../../guard/dto/role-guard.dto';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKeysFromEnum } from '../../../utils/EnumUtil';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { TongPlacePermissionProfileDefaultSuccessResponse } from '../../tong-place-permission-profiles/responses/tong-place-permission-profile.success.response';

export class TongPlacePermissionProfileWithRoleSuccessResponse extends OmitType(
  TongPlacePermissionProfileDefaultSuccessResponse,
  ['user', 'jobTitle', 'signature_thumbnail', 'profileImg_thumbnail', 'team'],
) {
  @ApiProperty({
    description: `유저 uuid`,
    required: true,
    nullable: false,
  })
  user: string;
  @ApiProperty({
    description: `참여 현장`,
    required: true,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: `유저가 참여 현장에 가지고 있는 Role 리스트${lineBreakFromMD}
    ${generateGFMTable([['value'], getKeysFromEnum(USER_TYPE)])}
    `,
    required: true,
    nullable: false,
    type: () => Array<TRole>,
  })
  roles: Array<TRole>;
}

export class FindOwnerParticipatedTongPlacePermissionListSuccessResponse {
  @ApiProperty({
    description: `유저의 참여 현장 리스트.`,
    required: true,
    nullable: false,
    type: () => [TongPlacePermissionProfileWithRoleSuccessResponse],
  })
  tongPlacePermissionProfiles: TongPlacePermissionProfileWithRoleSuccessResponse[];
  @ApiProperty({
    description: `참여 현장 전체 갯수.`,
    required: false,
    nullable: false,
  })
  totalCount?: number;
}
