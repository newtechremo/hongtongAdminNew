import { Column, Entity } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { IDocument } from './document.interface';
import {
  DOCUMENT_TYPE_SWAGGER,
  DocumentTypeEnumType,
} from '../enum/document-type.enum';
import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

@Entity()
export class Document extends RemoBaseParanoidEntity implements IDocument {
  @ApiProperty({
    description: `문서 타입 (최초, 정기, 수시, 상시 등)${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(DOCUMENT_TYPE_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  type: DocumentTypeEnumType;
}
