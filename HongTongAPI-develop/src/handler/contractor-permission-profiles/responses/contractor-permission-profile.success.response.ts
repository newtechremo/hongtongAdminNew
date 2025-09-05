import { BasePermissionProfileResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';

export class ContractorPermissionProfileDefaultSuccessResponse extends BasePermissionProfileResponse {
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
    description: `소속된 시공사`,
    required: true,
    nullable: false,
    type: () => ContractorDefaultSuccessResponse,
  })
  contractor: ContractorDefaultSuccessResponse;
}
