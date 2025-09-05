import { PartnerCompanyDefaultSuccessResponse } from './partner-company.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class PartnerCompanyRemoveSuccessResponse {
  @ApiProperty({
    description: '삭제된(Soft removed. deletedAt set) 협력사. ',
    required: true,
    nullable: true,
  })
  softRemovedPartnerCompany: PartnerCompanyDefaultSuccessResponse;
}
