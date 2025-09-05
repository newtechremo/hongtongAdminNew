import { ApiProperty } from '@nestjs/swagger';

export class DeleteReferralCodeSuccessResponse {
  @ApiProperty({
    description:
      '삭제 성공 여부. 성공이면 true. 삭제 대상을 못 찾았거나 실패한 경우는 false',
    required: true,
    nullable: false,
  })
  isSuccess: boolean;
}
