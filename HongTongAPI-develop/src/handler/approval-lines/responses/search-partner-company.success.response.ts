import { PartnerCompanyDefaultSuccessResponse } from '../../partner-companies/responses/partner-company.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class SearchPartnerCompanyForCreateApprovalLineSuccessResponse {
  @ApiProperty({
    description:
      '검색된 현장과 연결되고 검색어에(이름) 맞는 협력사 리스트.(페이지 네이션된)',
    required: true,
    nullable: false,
    type: () => [PartnerCompanyDefaultSuccessResponse],
  })
  partnerCompanies: PartnerCompanyDefaultSuccessResponse[];
  @ApiProperty({
    description: '검색된 현장과 연결되고 검색어에(이름) 맞는 협력사 전체 갯수',
    required: true,
    nullable: false,
  })
  totalCount: number;
}
