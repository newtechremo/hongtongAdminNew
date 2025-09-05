import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class SignatureInitializeDto {
  @ApiProperty({
    description: `전화번호`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
  @ApiProperty({
    description: `전자서명 원본`,
    required: true,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  signature: string;
  @ApiProperty({
    description: `전자서명 썸네일 (저화질)`,
    required: true,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  signature_thumbnail: string;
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
