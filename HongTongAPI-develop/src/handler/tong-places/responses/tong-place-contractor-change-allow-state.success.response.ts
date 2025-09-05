import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { TongPlaceDefaultSuccessResponse } from './tong-place.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class TongPlaceContractorChangeAllowStateSuccessResponse {
  @ApiProperty({
    description: '허용 상태 변경된 시공사',
    required: false,
    nullable: false,
  })
  contractor?: ContractorDefaultSuccessResponse;
  @ApiProperty({
    description: '허용 상태 변경된 현장',
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
export class TongPlaceContractorChangeOperationStateSuccessResponse {
  @ApiProperty({
    description: '공사기간 종료일 및 운영 상태 변경된 현장',
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
