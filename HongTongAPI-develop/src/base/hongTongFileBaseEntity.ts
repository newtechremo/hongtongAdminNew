import { ApiProperty } from '@nestjs/swagger';
import { Column } from 'typeorm';
import {
  NAME_LENGTH_CONSTANT,
  URL_LENGTH_CONSTANT,
} from '../constants/VarcharConstants';
import {
  FILE_SWAGGER,
  FILE_ENUM,
  FileEnumType,
} from '../handler/files/enum/file.enum';
import { getKenAndValueArrayFromEnum } from '../utils/EnumUtil';
import { generateGFMTable } from '../utils/MarkDownUtils';
import { RemoBaseWIthOutPKParanoidEntity } from './remoBaseEntity';

export interface IFileShare {
  userUUID: string;
  name: string;
  type: FileEnumType;
  url: string;
  thumbnail_url?: string;
}

export abstract class HongTongFileShareEntity
  extends RemoBaseWIthOutPKParanoidEntity
  implements IFileShare
{
  @ApiProperty({
    description: 'userUUID',
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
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
  @Column({ nullable: true })
  type: FileEnumType;
  @ApiProperty({
    description: `파일 이미지 원본`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  url: string;
  @ApiProperty({
    description: `파일 이미지 썸네일 (저화질)`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  thumbnail_url?: string;
}
