import { IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTongPlaceJobTitleDto {
  @ApiProperty({
    description: `jobTitleUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  jobTitleUUID: string;
  @ApiProperty({
    description: `tongPlaceUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
