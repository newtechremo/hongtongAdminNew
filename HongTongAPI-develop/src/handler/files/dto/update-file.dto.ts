import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { FileEnumType, FILE_SWAGGER, FILE_ENUM } from '../enum/file.enum';

export class UpdateFileDto {
  constructor(params?: {
    name?: string;
    // type?: FileEnumType;
    // url?: string;
    // thumbnail_url?: string;
    profileUUID?: string;
    tongPlacePermissionProfileUUID?: string;
  }) {
    if (params) {
      this.name = params.name;
      // this.type = params.type;
      // this.url = params.url;
      // this.thumbnail_url = params.thumbnail_url;
      this.profileUUID = params.profileUUID;
      this.tongPlacePermissionProfileUUID =
        params.tongPlacePermissionProfileUUID;
    }
  }
  @ApiProperty({
    description: `파일 이름 (기초안전보건교육증 등 화면상 표시될 이름)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  name?: string;
  // @ApiProperty({
  //   description: `파일 타입 ${generateGFMTable([
  //     ['키', '설명 '],
  //     ...getKenAndValueArrayFromEnum(FILE_SWAGGER),
  //   ])}`,
  //   required: false,
  //   nullable: false,
  //   enum: FILE_ENUM,
  // })
  // @IsOptional()
  // @IsString()
  // @IsEnum(FILE_ENUM)
  // type?: FileEnumType;
  // @ApiProperty({
  //   description: `파일 이미지 원본`,
  //   required: false,
  //   nullable: false,
  //   type: 'file',
  //   items: {
  //     type: 'string',
  //     format: 'binary',
  //   },
  // })
  // @IsOptional()
  // url: string;
  // @ApiProperty({
  //   description: `파일 이미지 썸네일 (저화질)`,
  //   required: false,
  //   nullable: false,
  //   type: 'file',
  //   items: {
  //     type: 'string',
  //     format: 'binary',
  //   },
  // })
  // @IsOptional()
  // thumbnail_url?: string;
  @ApiProperty({
    description: `기본 프로필 UUID, return으로 기본 프로필이 필요할 때 입력한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  profileUUID?: string;
  @ApiProperty({
    description: `현장 프로필 UUID, return으로 현장 프로필이 필요할 때 입력한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  tongPlacePermissionProfileUUID?: string;
}
