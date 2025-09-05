import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class FindApprovalItemDto {
  constructor(params?: { approvalItemUUID: string }) {
    if (params) {
      this.approvalItemUUID = params.approvalItemUUID;
    }
  }
  @ApiProperty({
    description: `uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  approvalItemUUID: string;
}
