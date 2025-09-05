import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsString } from 'class-validator';

export class FindContractorJobTitleDto {
  @ApiProperty({
    description: `contractorJobTitleUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorJobTitleUUID: string;
}
