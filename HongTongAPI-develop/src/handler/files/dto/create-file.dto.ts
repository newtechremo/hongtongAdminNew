import { ApiProperty } from '@nestjs/swagger';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { FILE_ENUM, FILE_SWAGGER, FileEnumType } from '../enum/file.enum';
import { AgreementTemplate } from '../../agreements/dto/agreement-template.dto';

export class CreateFileBodyDto {
  constructor(params?: {
    name: string;
    type: FileEnumType;
    url: string;
    thumbnail_url?: string;
    userUUID: string;
    agreementJson?: string;
  }) {
    if (params) {
      this.name = params.name;
      this.type = params.type;
      this.url = params.url;
      this.thumbnail_url = params.thumbnail_url;
      this.userUUID = params.userUUID;
      this.agreementJson = params.agreementJson;
    }
  }
  @ApiProperty({
    description: `파일 이름 (기초안전보건교육증 등 화면상 표시될 이름)`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `파일 타입 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(FILE_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
    enum: FILE_ENUM,
  })
  @IsString()
  @IsEnum(FILE_ENUM)
  type: FileEnumType;
  @ApiProperty({
    description: `파일 이미지 원본`,
    required: true,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  url: string;
  @ApiProperty({
    description: `파일 이미지 썸네일 (저화질)`,
    required: false,
    nullable: true,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  thumbnail_url?: string;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  userUUID: string;
  @ApiProperty({
    description: `동의항목 json. 기초안전보건교육증 등록에서는 필요없고, 현장 등록 서류에서만 필요하다.`,
    required: false,
    nullable: true,
    type: () => AgreementTemplate,
  })
  @IsOptional()
  @IsString()
  agreementJson?: string;
}

export class CreateFileDto {
  @ApiProperty({
    description: `파일 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `파일 타입 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(FILE_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
    enum: FILE_ENUM,
  })
  @IsString()
  @IsEnum(FILE_ENUM)
  type: FileEnumType;
  @ApiProperty({
    description: `파일 이미지 원본`,
    required: true,
    nullable: false,
  })
  @IsString()
  url: string;
  @ApiProperty({
    description: `파일 이미지 썸네일 (저화질)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  thumbnail_url?: string;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  userUUID: string;

  constructor(params?: {
    name: string;
    type: FileEnumType;
    url: string;
    thumbnail_url?: string;
    userUUID: string;
  }) {
    if (params) {
      this.name = params.name;
      this.type = params.type;
      this.url = params.url;
      this.thumbnail_url = params.thumbnail_url;
      this.userUUID = params.userUUID;
    }
  }
}

export class CreateFileShareDto extends CreateFileDto {
  @ApiProperty({
    description: `contractorPermissionProfileUUID`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorPermissionProfileUUID?: string;
  @ApiProperty({
    description: `partnerCompanyPermissionProfileUUID`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyPermissionProfileUUID?: string;
  @ApiProperty({
    description: `tongPlacePermissionProfileUUID`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  tongPlacePermissionProfileUUID?: string;
  @ApiProperty({
    description: `fileUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  fileUUID: string;

  constructor(params?: {
    name: string;
    type: FileEnumType;
    url: string;
    thumbnail_url?: string;
    userUUID: string;
    contractorPermissionProfileUUID?: string;
    partnerCompanyPermissionProfileUUID?: string;
    tongPlacePermissionProfileUUID?: string;
    fileUUID: string;
  }) {
    super(params);
    if (params) {
      this.contractorPermissionProfileUUID =
        params.contractorPermissionProfileUUID;
      this.partnerCompanyPermissionProfileUUID =
        params.partnerCompanyPermissionProfileUUID;
      this.tongPlacePermissionProfileUUID =
        params.tongPlacePermissionProfileUUID;
      this.fileUUID = params.fileUUID;
    }
  }
}
