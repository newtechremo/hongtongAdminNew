import { TeamPermissionProfileDefaultSuccessResponse } from '../../team-permission-profiles/responses/team-permission-profile.success.response';
import { ApiProperty } from '@nestjs/swagger';
import { ContractorTeamDefaultSuccessResponse } from '../../contractor-teams/responses/contractor-team.success.response';
import { PartnerCompanyTeamDefaultSuccessResponse } from '../../partner-company-teams/responses/partner-company-team.success.response';
import { TongPlaceTeamDefaultSuccessResponse } from '../../tong-place-teams/responses/tong-place-team.success.response';

export class UpdateTeamInfoSuccessPermissionProfileDefaultResponse {
  @ApiProperty({
    description: '수정된 팀 퍼미션 프로필.',
    required: true,
    nullable: false,
    type: () => TeamPermissionProfileDefaultSuccessResponse,
  })
  teamPermissionProfile: TeamPermissionProfileDefaultSuccessResponse;
}

export class UpdateContractorTeamInfoSuccessDefaultResponse extends UpdateTeamInfoSuccessPermissionProfileDefaultResponse {
  @ApiProperty({
    description: '수정된 시공사 팀',
    required: true,
    nullable: false,
    type: () => ContractorTeamDefaultSuccessResponse,
  })
  team: ContractorTeamDefaultSuccessResponse;
}

export class UpdatePartnerCompanyTeamInfoSuccessDefaultResponse extends UpdateTeamInfoSuccessPermissionProfileDefaultResponse {
  @ApiProperty({
    description: '수정된 협력사 팀',
    required: true,
    nullable: false,
    type: () => PartnerCompanyTeamDefaultSuccessResponse,
  })
  team: PartnerCompanyTeamDefaultSuccessResponse;
}

export class UpdateTongPlaceTeamInfoSuccessDefaultResponse extends UpdateTeamInfoSuccessPermissionProfileDefaultResponse {
  @ApiProperty({
    description: '수정된 현장 팀',
    required: true,
    nullable: false,
    type: () => TongPlaceTeamDefaultSuccessResponse,
  })
  team: TongPlaceTeamDefaultSuccessResponse;
}
