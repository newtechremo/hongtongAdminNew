import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class FindAgreementDto {
  constructor(params?: { fileUUID?: string }) {
    if (params) {
      this.fileUUID = params.fileUUID;
    }
  }
  @ApiProperty({
    description: 'fileUUID',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  fileUUID?: string;
}
