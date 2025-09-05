import { PartnerCompanyDefaultSuccessResponse } from './partner-company.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class PartnerCompanyUpdateSuccessResponse {
  @ApiProperty({
    description: `수정된 협력사.`,
    required: true,
    nullable: false,
    type: () => PartnerCompanyDefaultSuccessResponse,
  })
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
}
