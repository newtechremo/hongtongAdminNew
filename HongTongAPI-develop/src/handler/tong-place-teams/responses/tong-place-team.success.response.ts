import { BaseTeamResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';

export class TongPlaceTeamDefaultSuccessResponse extends BaseTeamResponse {
  @ApiProperty({
    description: '해당 팀이 소속된 현장 uuid 이거나 현장일 수 있다.',
    required: false,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
