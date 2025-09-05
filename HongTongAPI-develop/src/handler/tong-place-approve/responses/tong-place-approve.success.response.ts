import { ApiProperty } from '@nestjs/swagger';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';

export class TongPlaceApproveSuccessBaseResponse {
  @ApiProperty({
    description: '식별자',
    required: true,
    nullable: false,
  })
  id: string;
  @ApiProperty({
    description: '현장 uuid.',
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: '결재자 UUID',
    required: true,
    nullable: false,
  })
  singerUUID: string;
  @ApiProperty({
    description: '결재이면 true, 결재 취소 혹은 미결재면 false',
    required: true,
    nullable: false,
  })
  isApproved: boolean;
  @ApiProperty({
    description: '결재에 남기는 비고 내용 텍스트',
    required: false,
    nullable: true,
  })
  memo?: string | null;
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  updatedAt: Date;
}
export class TongPlaceApproveWithALlRelationSuccessItemResponse extends TongPlaceApproveSuccessBaseResponse {
  @ApiProperty({
    description: '현장정보',
    required: true,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: '결재자 정보',
    required: true,
    nullable: false,
    type: () => UserWithProfileSuccessResponse,
  })
  signer: UserWithProfileSuccessResponse;
}
export class TongPlaceApproveSignSuccessResponse {
  @ApiProperty({
    description: '현장 결재 정보',
    required: true,
    nullable: false,
    type: () => TongPlaceApproveSuccessBaseResponse,
  })
  approveData: TongPlaceApproveSuccessBaseResponse;
}
