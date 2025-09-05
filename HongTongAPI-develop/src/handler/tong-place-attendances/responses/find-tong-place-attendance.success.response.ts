import { ApiProperty } from '@nestjs/swagger';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';

export class FindTongPlaceWithContractor {
  @ApiProperty({
    description: `현장 정보`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: `시공사 정보`,
    required: true,
    nullable: true,
  })
  contractor: ContractorDefaultSuccessResponse;
}
