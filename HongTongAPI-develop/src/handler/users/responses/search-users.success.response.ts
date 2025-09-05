import { ProfileWithOwnerSuccessResponse } from '../../profiles/responses/profile.success.response';
import { ApiProperty } from '@nestjs/swagger';
import { AdminProfileWithUserResponse } from '../../admin-profiles/responses/admin-profile.success.response';

export class SearchUsersSuccessResponse {
  @ApiProperty({
    description: `키워드에 해당하는(이름, 전화번호에) 검색결과 리스트.(Profile 임)`,
    required: true,
    nullable: false,
    type: () => [ProfileWithOwnerSuccessResponse],
  })
  userProfiles: ProfileWithOwnerSuccessResponse[];
  @ApiProperty({
    description: `총 갯수.`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}
export class SearchSalesManagersSuccessResponse {
  @ApiProperty({
    description: `키워드에 해당하는(이름, 전화번호에) 검색결과 리스트.(Admin Profile 임)`,
    required: true,
    nullable: false,
    type: () => [AdminProfileWithUserResponse],
  })
  userProfiles: AdminProfileWithUserResponse[];
  @ApiProperty({
    description: `총 갯수.`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}
