import { TongPlaceDefaultSuccessResponse } from './tong-place.success.response';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class TongPlaceWithOwnerSuccessResponse extends TongPlaceDefaultSuccessResponse {
  @ApiProperty({
    description: '현장 owner 정보.',
    required: true,
    nullable: false,
    type: () => UserWithProfileSuccessResponse,
  })
  owner: UserWithProfileSuccessResponse;
}
