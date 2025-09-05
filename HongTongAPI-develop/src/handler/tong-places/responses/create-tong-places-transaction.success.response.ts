import { ApiProperty } from '@nestjs/swagger';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { CreateTongPlacesTransactionDefaultSuccessResponse } from '../../create-tong-places-transaction/responses/create-tong-places-transaction.success.response';

export class CreateTongPlaceTransactionsInTongPlaceControllerSuccessResponse {
  @ApiProperty({
    description: `시공사`,
    required: true,
    nullable: false,
  })
  existOrCreatedContractor: ContractorDefaultSuccessResponse;
  @ApiProperty({
    description: `현장 생성 요청 파라미터 저장 내용`,
    required: true,
    nullable: false,
  })
  createTongPlacesTransaction: CreateTongPlacesTransactionDefaultSuccessResponse;
}
