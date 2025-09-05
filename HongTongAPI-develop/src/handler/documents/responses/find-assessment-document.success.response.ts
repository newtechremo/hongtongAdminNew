import {
  AssessmentDocumentBaseResponse,
  CreateFirstAssessmentDocumentSuccessResponse,
  CreateOccasionalFrequencyAssessmentDocumentSuccessResponse,
  CreateOccasionalLevelAssessmentDocumentSuccessResponse,
} from './create-first-assessment-document.success.response';
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  RiskAssessmentConfirmedListBaseResponse,
  RiskAssessmentUnConfirmedListBaseResponse,
} from './confirm-assessment-document.success.response';
import { CheckUnCheckConfirmDataBaseResponse } from '../../safety-educations/responses/find-safety-education.success.response';
import { WorkPlanDocumentBaseResponse } from './create-work-plan-document.success.response';

export class FindFirstAssessmentDocumentBaseResponse extends CreateFirstAssessmentDocumentSuccessResponse {
  @ApiProperty({
    description: '확인 및 미확인 유저 수 데이터',
    required: true,
    nullable: false,
    type: () => CheckUnCheckConfirmDataBaseResponse,
  })
  documentConfirmData: CheckUnCheckConfirmDataBaseResponse;
}

export class FindOccasionalLevelAssessmentDocumentBaseResponse extends CreateOccasionalLevelAssessmentDocumentSuccessResponse {
  @ApiProperty({
    description: '확인 및 미확인 유저 수 데이터',
    required: true,
    nullable: false,
    type: () => CheckUnCheckConfirmDataBaseResponse,
  })
  documentConfirmData: CheckUnCheckConfirmDataBaseResponse;
}

export class FindOccasionalFrequencyAssessmentDocumentBaseResponse extends CreateOccasionalFrequencyAssessmentDocumentSuccessResponse {
  @ApiProperty({
    description: '확인 및 미확인 유저 수 데이터',
    required: true,
    nullable: false,
    type: () => CheckUnCheckConfirmDataBaseResponse,
  })
  documentConfirmData: CheckUnCheckConfirmDataBaseResponse;
}

export class FindAssessmentDocumentsSuccessResponse {
  @ApiProperty({
    description: '문서 리스트.',
    required: true,
    nullable: false,
    anyOf: [
      {
        $ref: getSchemaPath('FindFirstAssessmentDocumentBaseResponse'),
      },
      {
        $ref: getSchemaPath(
          'FindOccasionalLevelAssessmentDocumentBaseResponse',
        ),
      },
      {
        $ref: getSchemaPath(
          'FindOccasionalFrequencyAssessmentDocumentBaseResponse',
        ),
      },
    ],
  })
  documents: AssessmentDocumentBaseResponse[];

  @ApiProperty({
    description: '문서 총 갯수.',
    required: false,
    nullable: false,
  })
  totalCount: number;
}

export class FindOneDetailAssessmentDocumentsSuccessResponse {
  @ApiProperty({
    description: '문서.',
    required: true,
    nullable: false,
    oneOf: [
      {
        $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
      },
      {
        $ref: getSchemaPath(
          'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
        ),
      },
      {
        $ref: getSchemaPath(
          'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
        ),
      },
      {
        $ref: getSchemaPath('WorkPlanDocumentBaseResponse'),
      },
      {
        $ref: getSchemaPath('RiskAssessmentMeetingRecordDocumentBaseResponse'),
      },
    ],
  })
  document: AssessmentDocumentBaseResponse;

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
export class FindEndedAssessmentDocumentConfirmAndUnConfirmWithRangeParamsResponse {
  @ApiProperty({
    description: '문서.',
    required: true,
    nullable: false,
    oneOf: [
      {
        $ref: getSchemaPath('CreateFirstAssessmentDocumentSuccessResponse'),
      },
      {
        $ref: getSchemaPath(
          'CreateOccasionalLevelAssessmentDocumentSuccessResponse',
        ),
      },
      {
        $ref: getSchemaPath(
          'CreateOccasionalFrequencyAssessmentDocumentSuccessResponse',
        ),
      },
    ],
  })
  document: AssessmentDocumentBaseResponse;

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
