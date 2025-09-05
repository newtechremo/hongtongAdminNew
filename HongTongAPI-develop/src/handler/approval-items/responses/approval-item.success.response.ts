import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseWithOutPKParanoid } from './../../../base/responseBaseClass';
import { ProfileDefaultSuccessResponse } from '../../profiles/responses/profile.success.response';
export class ApprovalItemDefaultSuccessResponse extends BaseResponseWithOutPKParanoid {
  @ApiProperty({
    description: `결재 라인 정렬 순서`,
    required: true,
    nullable: false,
  })
  sequenceNo: number;
  @ApiProperty({
    description: `결재 라인 직책`,
    required: true,
    nullable: false,
  })
  approvalItemPosition: string;
  @ApiProperty({
    description: `근로자 대표 여부`,
    required: true,
    nullable: false,
  })
  workersRepresentationStatus: boolean;
  @ApiProperty({
    description: `연결된 결재 라인`,
    required: true,
    nullable: false,
  })
  approvalLine: string;
  @ApiProperty({
    description: `프로필`,
    required: true,
    nullable: false,
    type: () => ProfileDefaultSuccessResponse,
  })
  profile: ProfileDefaultSuccessResponse;
}
