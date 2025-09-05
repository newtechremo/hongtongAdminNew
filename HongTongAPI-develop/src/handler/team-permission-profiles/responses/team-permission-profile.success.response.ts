import { BasePermissionProfileResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { UserDefaultSuccessResponse } from '../../users/responses/user.success.response';

export class TeamPermissionProfileDefaultSuccessResponse extends BasePermissionProfileResponse {
  // relation
  @ApiProperty({
    description: '권한프로필의 유저',
    required: true,
    nullable: false,
    type: () => UserDefaultSuccessResponse,
  })
  user: UserDefaultSuccessResponse;
  @ApiProperty({
    description: '소속된 팀',
    required: true,
    nullable: false,
    type: () => TeamDefaultSuccessResponse,
  })
  team: TeamDefaultSuccessResponse;
}
