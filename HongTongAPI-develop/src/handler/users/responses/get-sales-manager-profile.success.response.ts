import { AdminProfileWithUserResponse } from '../../admin-profiles/responses/admin-profile.success.response';
import { ApiProperty } from '@nestjs/swagger';
import { ReferralCodeDefaultResponse } from '../../referral-codes/responses/referral-code.success.response';

export class GetSalesManagerDetailProfileSuccessResponse {
  @ApiProperty({
    description: '조회된 Sales Manager 프로필',
    required: true,
    nullable: false,
    type: () => AdminProfileWithUserResponse,
  })
  userProfile: AdminProfileWithUserResponse;

  @ApiProperty({
    description: '조회된 Sales Manager 추천코드',
    required: true,
    nullable: true,
    type: () => ReferralCodeDefaultResponse,
  })
  referralCode: ReferralCodeDefaultResponse | null;

  @ApiProperty({
    description: '조회된 Sales Manager 추천코드로 등록된 시공사 총 카운트',
    required: true,
    nullable: false,
  })
  registerContractorTotalCount: number;
  @ApiProperty({
    description: '조회된 Sales Manager 추천코드로 등록된 현장 총 카운트',
    required: true,
    nullable: false,
  })
  registerTongPlaceTotalCount: number;
}
