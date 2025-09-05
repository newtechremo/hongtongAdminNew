import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsString } from 'class-validator';

export class FindTongPlaceJobTitleDto {
  @ApiProperty({
    description: `tongPlaceJobTitleUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceJobTitleUUID: string;
}
