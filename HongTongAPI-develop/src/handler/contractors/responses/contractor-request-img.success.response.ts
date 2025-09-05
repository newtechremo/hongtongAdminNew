import { ContractorDefaultSuccessResponse } from './contractor.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class ContractorRequestSetBusinessRegisterNumberImgSuccessResponse extends ContractorDefaultSuccessResponse {
  @ApiProperty({
    description: `사업자 등록증 등록 요청된 이미지`,
    required: false,
    nullable: true,
  })
  requestBusinessRegisterNumberImg?: string;
}
