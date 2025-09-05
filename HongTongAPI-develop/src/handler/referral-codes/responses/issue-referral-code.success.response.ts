import { ReferralCodeDefaultResponse } from './referral-code.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class IssueReferralCodeSuccessResponse {
  @ApiProperty({
    description: '생성한 추천코드',
    required: true,
    nullable: false,
    type: () => ReferralCodeDefaultResponse,
  })
  referralCode: ReferralCodeDefaultResponse;
}
