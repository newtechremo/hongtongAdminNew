import { ApiProperty } from '@nestjs/swagger';
import { PartnerCompanyDefaultSuccessResponse } from './partner-company.success.response';
import { TongPlaceWithOwnerInfo } from '../../contractors/responses/search-contractor-tong-place.success.response';

export class SearchPartnerCompanyTongPlaceSuccessResponse {
  @ApiProperty({
    description: `partnerCompany`,
    required: true,
    nullable: false,
  })
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
  @ApiProperty({
    description: `tong place list`,
    required: true,
    nullable: false,
    type: () => [TongPlaceWithOwnerInfo],
  })
  tongPlace: TongPlaceWithOwnerInfo;
  @ApiProperty({
    description: `count`,
    required: true,
    nullable: false,
  })
  count: number;
}
