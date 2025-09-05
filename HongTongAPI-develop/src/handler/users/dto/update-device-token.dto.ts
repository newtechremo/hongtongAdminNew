import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateDeviceTokenDto {
  @ApiProperty({
    description: `userUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  userUUID?: string;
  @ApiProperty({
    description: `유저 전화번호 (ID)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  phone?: string;
  @ApiProperty({
    description: `android device token`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  deviceToken?: string;
  @ApiProperty({
    description: `apple device token`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  appleDeviceToken?: string;
  @ApiProperty({
    description: `web device token`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  webDeviceToken?: string;
}
