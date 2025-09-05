import { AdminProfileWithUserResponse } from '../../admin-profiles/responses/admin-profile.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSalesManagerDetailProfileSuccessResponse {
  @ApiProperty({
    description: '수정된 Sales Manager 프로필',
    required: true,
    nullable: true,
    type: () => AdminProfileWithUserResponse,
  })
  userProfile: AdminProfileWithUserResponse | null;
}
