import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';

export class SimpleTextSuccessBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: '작성자 User.uuid',
    required: true,
    nullable: false,
  })
  authorUUID: string;
  @ApiProperty({
    description: '내용',
    required: true,
    nullable: false,
  })
  text: string;
}

export class AChaAccidentDocumentBaseResponse extends SimpleTextSuccessBaseResponse {
  @ApiProperty({
    description: '아차사고 내용.',
    required: true,
    nullable: false,
  })
  text: string;
}

export class CircuitAcceptablePointBaseResponse extends SimpleTextSuccessBaseResponse {
  @ApiProperty({
    description: '순회 점검 사항 내용.',
    required: true,
    nullable: false,
  })
  text: string;
}

export class OptionalInformationBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: '아차사고 리스트',
    required: false,
    nullable: false,
  })
  aChaAccidents?: AChaAccidentDocumentBaseResponse[];
  @ApiProperty({
    description: '순회점검사항 리스트',
    required: false,
    nullable: false,
  })
  circuitAcceptablePoints?: CircuitAcceptablePointBaseResponse[];
}

export class NoteDocumentBaseResponse extends SimpleTextSuccessBaseResponse {
  @ApiProperty({
    description: '안전교육 비고 내용',
    required: true,
    nullable: false,
  })
  text: string;
}
