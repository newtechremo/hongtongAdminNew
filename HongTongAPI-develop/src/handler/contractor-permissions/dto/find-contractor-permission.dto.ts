import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FindContractorPermissionParamsDto {
  @ApiProperty({
    description: 'Permission 찾을 Contractor UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}
