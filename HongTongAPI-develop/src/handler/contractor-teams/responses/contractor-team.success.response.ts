import { BaseTeamResponse } from '../../../base/responseBaseClass';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class ContractorTeamDefaultSuccessResponse extends BaseTeamResponse {
  @ApiProperty({
    description: '해당팀이 소속된 시공사 uuid 이거나 시공사일 수 있다.',
    required: false,
    nullable: false,
    type: () => ContractorDefaultSuccessResponse,
  })
  contractor: ContractorDefaultSuccessResponse;
}
