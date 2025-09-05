import { ApiProperty } from '@nestjs/swagger';
import { TeamDefaultSuccessResponse } from './team.success.response';

export class SearchResourceTeamSuccessResponse {
  @ApiProperty({
    description: `검색된 시공사 팀`,
    required: true,
    nullable: false,
    type: () => [TeamDefaultSuccessResponse],
  })
  team: TeamDefaultSuccessResponse[];
  @ApiProperty({
    description: `count`,
    required: true,
    nullable: false,
  })
  count: number;
}
