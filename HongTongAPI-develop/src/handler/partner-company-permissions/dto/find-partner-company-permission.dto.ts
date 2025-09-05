import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FindPartnerCompanyPermissionParamsDto {
  @ApiProperty({
    description: 'Permission 찾을 PartnerCompany UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}
