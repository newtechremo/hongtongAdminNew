import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import { FileEnumType } from '../enum/file.enum';

export class FindFileDto {
  constructor(params?: {
    fileUUID?: string;
    userUUID?: string;
    type?: FileEnumType;
  }) {
    if (params) {
      this.fileUUID = params.fileUUID;
      this.userUUID = params.userUUID;
      this.type = params.type;
    }
  }
  @ApiProperty({
    description: `파일 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  fileUUID?: string;
  @ApiProperty({
    description: `user uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  userUUID?: string;
  @ApiProperty({
    description: `파일 타입`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  type?: FileEnumType;
}

export class FindFileShareDto extends FindFileDto {
  constructor(params?: {
    fileUUID?: string;
    userUUID?: string;
    type?: FileEnumType;
    contractorPermissionProfileUUID?: string;
    partnerCompanyPermissionProfileUUID?: string;
    tongPlacePermissionProfileUUID?: string;
  }) {
    super(params);
    if (params) {
      this.contractorPermissionProfileUUID =
        params.contractorPermissionProfileUUID;
      this.partnerCompanyPermissionProfileUUID =
        params.partnerCompanyPermissionProfileUUID;
      this.tongPlacePermissionProfileUUID =
        params.tongPlacePermissionProfileUUID;
    }
  }
  @ApiProperty({
    description: `contractorPermissionProfileUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorPermissionProfileUUID?: string;
  @ApiProperty({
    description: `partnerCompanyPermissionProfileUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyPermissionProfileUUID?: string;
  @ApiProperty({
    description: `tongPlacePermissionProfileUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  tongPlacePermissionProfileUUID?: string;
}
