import { ApiProperty } from '@nestjs/swagger';
import { Column } from 'typeorm';
import { BaseResponseWithOutPKParanoid } from '../../../base/responseBaseClass';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import {
  FILE_SWAGGER,
  FILE_ENUM,
  FileEnumType,
} from '../../files/enum/file.enum';

export class FileShareTongPlacePermissionProfileDefaultSuccessResponse extends BaseResponseWithOutPKParanoid {
  @ApiProperty({
    description: 'userUUID',
    required: true,
    nullable: false,
  })
  userUUID: string;
  @ApiProperty({
    description: `파일 이름`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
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
  type: FileEnumType;
  @ApiProperty({
    description: `파일 이미지 원본`,
    required: true,
    nullable: false,
  })
  url: string;
  @ApiProperty({
    description: `파일 이미지 썸네일 (저화질)`,
    required: false,
    nullable: true,
  })
  thumbnail_url?: string;
}

export class FileShareTongPlacePermissionProfileWithPKSuccessResponse extends FileShareTongPlacePermissionProfileDefaultSuccessResponse {
  @ApiProperty({
    description: 'fileUUID',
    required: true,
    nullable: false,
  })
  fileUUID: string;
  @ApiProperty({
    description: 'tongPlacePermissionProfileUUID',
    required: true,
    nullable: false,
  })
  tongPlacePermissionProfileUUID: string;
}
