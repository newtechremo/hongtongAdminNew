import { ApiProperty } from '@nestjs/swagger';
import {
  BaseParanoidResponse,
  MongoDBModelBaseResponse,
} from '../../../base/responseBaseClass';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { FILE_ENUM, FILE_SWAGGER, FileEnumType } from '../enum/file.enum';

export class FileDefaultSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `파일 이름`,
    required: true,
    nullable: false,
  })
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
export class DefaultFileDefaultSuccessResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `파일 원본이름.`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `파일 URL(s3 or cloudfront)`,
    required: true,
    nullable: false,
  })
  url: string;
  @ApiProperty({
    description: `파일 Size(Bytes). 속성 추가 전에 처리된 파일들은 없거나 0이다.`,
    required: false,
    nullable: false,
  })
  sizeInBytes?: number;
  @ApiProperty({
    description: `파일 생성일`,
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: `파일 수정일`,
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: `파일 삭제일`,
    required: true,
    nullable: false,
  })
  deletedAt?: Date;
}
