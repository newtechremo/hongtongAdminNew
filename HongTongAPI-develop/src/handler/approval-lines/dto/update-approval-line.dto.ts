import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString, IsUUID } from 'class-validator';

export class UpdatePinStateApprovalLineDto {
  constructor(params?: {
    approvalLineUUID: string;
    tongPlaceUUID: string;
    pinState: boolean;
  }) {
    if (params) {
      this.approvalLineUUID = params.approvalLineUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.pinState = params.pinState;
    }
  }
  @ApiProperty({
    description: `결재 라인 uuid`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  approvalLineUUID: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `결재 라인 고정 여부`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  pinState: boolean;
}
