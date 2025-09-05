import { TongPlacePermissionDefaultSuccessResponse } from '../../tong-place-permissions/responses/tong-place-permission.success.response';
import { ApiProperty } from '@nestjs/swagger';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';

export class TongPlacePermissionManageDefaultSuccessResponse extends TongPlacePermissionDefaultSuccessResponse {
  // relation
  @ApiProperty({
    description: `직책/직종`,
    required: false,
    nullable: true,
    type: () => JobTitleDefaultSuccessResponse,
  })
  jobTitle: JobTitleDefaultSuccessResponse;
  @ApiProperty({
    description: `소속팀`,
    required: false,
    nullable: true,
    type: () => TeamDefaultSuccessResponse,
  })
  team: TeamDefaultSuccessResponse;
  @ApiProperty({
    description: '권한을 가질 유저',
    required: true,
    nullable: false,
    type: () => UserWithProfileSuccessResponse,
  })
  user: UserWithProfileSuccessResponse;
  @ApiProperty({
    description: '권한을 부여한 유저',
    required: true,
    nullable: true,
    type: () => UserWithProfileSuccessResponse,
  })
  provider: UserWithProfileSuccessResponse;
  @ApiProperty({
    description: `소속된 현장`,
    required: true,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
