import {
  BaseTeamResponse,
  BaseVersioningParanoidResponse,
} from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { PartnerCompanyDefaultSuccessResponse } from '../../partner-companies/responses/partner-company.success.response';

export class PartnerCompanyTeamDefaultSuccessResponse extends BaseVersioningParanoidResponse {
  @ApiProperty({
    description: '해당 팀이 소속된 협력사 uuid 이거나 협력사일 수 있다.',
    required: false,
    nullable: false,
    type: () => PartnerCompanyDefaultSuccessResponse,
  })
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
  @ApiProperty({
    description: '해당 팀의 상세 정보.',
    required: false,
    nullable: false,
    type: () => BaseTeamResponse,
  })
  team: BaseTeamResponse;
}
