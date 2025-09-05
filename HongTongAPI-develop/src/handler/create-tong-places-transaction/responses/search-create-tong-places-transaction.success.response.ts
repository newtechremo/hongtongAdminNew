import { ApiProperty } from '@nestjs/swagger';
import { CreateTongPlacesTransactionDefaultSuccessResponse } from '../../create-tong-places-transaction/responses/create-tong-places-transaction.success.response';
import { ProfileDefaultSuccessResponse } from '../../profiles/responses/profile.success.response';
import { SearchContractorForBackOfficeAdminItemSuccessResponse } from '../../contractors/responses/contractor-find-for-back-office.success.response';
import { ContractorWithOwnerProfileSuccessResponse } from '../../contractors/responses/contractor.success.response';

export class CreateTongPlacesTransactionWithRequesterProfileSuccessResponse extends CreateTongPlacesTransactionDefaultSuccessResponse {
  @ApiProperty({
    description: `현장 생성 트렌젝션 (with requester profile)`,
    required: true,
    nullable: false,
    type: () => ProfileDefaultSuccessResponse,
  })
  requesterProfile: ProfileDefaultSuccessResponse;
}
export class SearchCreateTongPlaceTransactionsSuccessResponse {
  @ApiProperty({
    description: `현장 생성 트렌젝션`,
    required: true,
    nullable: false,
    type: () => [
      CreateTongPlacesTransactionWithRequesterProfileSuccessResponse,
    ],
  })
  createTongPlaceTransactions: CreateTongPlacesTransactionWithRequesterProfileSuccessResponse[];
  @ApiProperty({
    description: `총 카운트`,
    required: true,
    nullable: false,
  })
  count: number;
}

export class SearchUserCreateTongPlaceTransactionsSuccessResponse extends CreateTongPlacesTransactionDefaultSuccessResponse {
  @ApiProperty({
    description: `시공사, 시공사 오너 정보`,
    required: true,
    nullable: false,
  })
  contractor: ContractorWithOwnerProfileSuccessResponse;
}
