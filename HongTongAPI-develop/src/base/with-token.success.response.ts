import { ApiProperty } from '@nestjs/swagger';
import { TongPlaceDefaultSuccessResponse } from '../handler/tong-places/responses/tong-place.success.response';
import { TeamDefaultSuccessResponse } from '../handler/teams/responses/team.success.response';

export class ChangeExistingContractorTongPlaceAllowStateWithTokenSuccessResponse extends TongPlaceDefaultSuccessResponse {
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

export class CreateTeamWithTokenSuccessResponse extends TeamDefaultSuccessResponse {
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
