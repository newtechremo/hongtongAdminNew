import { ApiProperty } from '@nestjs/swagger';
import { UserDefaultSuccessResponse } from '../../users/responses/user.success.response';
import { ContractorDefaultSuccessResponse } from './contractor.success.response';

export class SearchContractorForBackOfficeAdminItemSuccessResponse extends ContractorDefaultSuccessResponse {
  @ApiProperty({
    description: '오너 정보',
    required: true,
    nullable: false,
    type: () => UserDefaultSuccessResponse,
  })
  owner: UserDefaultSuccessResponse;
}

export class SearchContractorForBackOfficeSuccessResponse {
  @ApiProperty({
    description: `검색된 시공사 리스트`,
    required: true,
    nullable: false,
    type: () => [SearchContractorForBackOfficeAdminItemSuccessResponse],
  })
  contractorList: SearchContractorForBackOfficeAdminItemSuccessResponse[];
  @ApiProperty({
    description: `검색조건에 맞는 총 갯수`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}
