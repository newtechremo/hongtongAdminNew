import { ApiProperty } from '@nestjs/swagger';

export class SafetyEducationMetaDataBaseResponse {
  @ApiProperty({
    description: '안전교육 교육 구분 및 내용 템플릿 데이터 uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description:
      '안전교육 교육 구분 및 내용 템플릿 데이터 정렬순서 인덱스(제목 번호로 사용)',
    required: true,
    nullable: false,
  })
  sortingIndex: number;
  @ApiProperty({
    description: '특별 교육 데이터 여부 true 면 특별교육',
    required: true,
    nullable: false,
  })
  isSpecial: boolean;
  @ApiProperty({
    description: '제목',
    required: true,
    nullable: false,
  })
  title: string;
  @ApiProperty({
    description: '내용',
    required: true,
    nullable: false,
  })
  content: string;
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: '삭제일',
    required: false,
    nullable: true,
  })
  deletedAt: Date;
}

export class FindSafetyEducationMetaDataSuccessResponse {
  @ApiProperty({
    description: '특별 교육 데이터',
    required: true,
    nullable: false,
    type: () => SafetyEducationMetaDataBaseResponse,
  })
  specialSafetyEducationMetaData: SafetyEducationMetaDataBaseResponse;
  @ApiProperty({
    description: '일반 교육 데이터 리스트',
    required: true,
    nullable: false,
    type: () => [SafetyEducationMetaDataBaseResponse],
  })
  normalSafetyEducationMetaData: SafetyEducationMetaDataBaseResponse[];
}
