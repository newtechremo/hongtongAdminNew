import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { CheckUnCheckConfirmDataBaseResponse } from '../../safety-educations/responses/find-safety-education.success.response';
import { CreateRiskAssessmentMeetingRecordDocumentSuccessResponse } from './create-risk-assessment-meeting-record-document.success.response';

export class FindRiskAssessmentMeetingRecordDocumentSuccessBaseResponse extends CreateRiskAssessmentMeetingRecordDocumentSuccessResponse {
  @ApiProperty({
    description: '확인 및 미확인 유저 수 데이터',
    required: true,
    nullable: false,
    type: () => CheckUnCheckConfirmDataBaseResponse,
  })
  documentConfirmData: CheckUnCheckConfirmDataBaseResponse;
}

export class FindRiskAssessmentMeetingRecordDocumentsSuccessResponse {
  @ApiProperty({
    description: '위험성평가 회의록 문서 리스트.',
    required: true,
    nullable: false,
    anyOf: [
      {
        $ref: getSchemaPath(
          'FindRiskAssessmentMeetingRecordDocumentSuccessBaseResponse',
        ),
      },
    ],
  })
  documents: FindRiskAssessmentMeetingRecordDocumentSuccessBaseResponse[];

  @ApiProperty({
    description: '문서 총 갯수.',
    required: false,
    nullable: false,
  })
  totalCount: number;
}
