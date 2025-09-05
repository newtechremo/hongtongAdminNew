import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FindTongPlacePermissionParamsDto {
  @ApiProperty({
    description: 'Permission 찾을 TongPlace UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}
