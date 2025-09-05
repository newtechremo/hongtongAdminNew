import { ApiProperty } from '@nestjs/swagger';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { ContractorDefaultSuccessResponse } from './contractor.success.response';

export class OwnerNameAndJobTitle {
  @ApiProperty({
    description: 'owner 이름',
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: 'owner 연락처',
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description: 'owner의 job title',
    required: true,
    nullable: false,
    type: () => JobTitleDefaultSuccessResponse,
  })
  jobTitle: JobTitleDefaultSuccessResponse;
}

export class TongPlaceWithOwnerInfo extends TongPlaceDefaultSuccessResponse {
  @ApiProperty({
    description: '현장 owner',
    required: true,
    nullable: false,
    type: () => OwnerNameAndJobTitle,
  })
  owner: OwnerNameAndJobTitle;
}

export class SearchContractorTongPlaceSuccessResponse {
  @ApiProperty({
    description: `contractor`,
    required: true,
    nullable: false,
  })
  contractor: ContractorDefaultSuccessResponse;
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
