import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { CreateTBMDefaultDocumentSuccessResponse } from './create-tbm-document.success.response';
import {
  RiskAssessmentConfirmedListBaseResponse,
  RiskAssessmentUnConfirmedListBaseResponse,
} from './confirm-assessment-document.success.response';
import { CheckUnCheckConfirmDataBaseResponse } from '../../safety-educations/responses/find-safety-education.success.response';

export class FindTBMDocumentSuccessBaseResponse extends CreateTBMDefaultDocumentSuccessResponse {
  @ApiProperty({
    description: '확인 및 미확인 유저 수 데이터',
    required: true,
    nullable: false,
    type: () => CheckUnCheckConfirmDataBaseResponse,
  })
  documentConfirmData: CheckUnCheckConfirmDataBaseResponse;
}

export class FindTBMDocumentsSuccessResponse {
  @ApiProperty({
    description: 'TBM 문서 리스트.',
    required: true,
    nullable: false,
    anyOf: [
      {
        $ref: getSchemaPath('FindTBMDocumentSuccessBaseResponse'),
      },
    ],
  })
  documents: FindTBMDocumentSuccessBaseResponse[];

  @ApiProperty({
    description: '문서 총 갯수.',
    required: false,
    nullable: false,
  })
  totalCount: number;
}

export class FindOneDetailTBMDocumentsSuccessResponse {
  @ApiProperty({
    description: '문서.',
    required: true,
    nullable: false,
    oneOf: [
      {
        $ref: getSchemaPath('CreateTBMDefaultDocumentSuccessResponse'),
      },
    ],
  })
  document: CreateTBMDefaultDocumentSuccessResponse;
  @ApiProperty({
    description:
      '조회시점 해당 문서의 확인자 목록. 사용자들이 출근한게 승인 될 때 만들어지기 때문에 없을 수 있다.',
    required: false,
    nullable: false,
    type: () => RiskAssessmentConfirmedListBaseResponse,
  })
  riskAssessmentConfirmedList?: RiskAssessmentConfirmedListBaseResponse;
  @ApiProperty({
    description:
      '조회시점 해당 문서의 미확인자 목록. 사용자들이 출근한게 승인 될 때 만들어지기 때문에 없을 수 있다.',
    required: false,
    nullable: false,
    type: () => RiskAssessmentUnConfirmedListBaseResponse,
  })
  riskAssessmentUnConfirmedList?: RiskAssessmentUnConfirmedListBaseResponse;
}
