import { ApiProperty } from '@nestjs/swagger';
import { SafetyEducationSuccessBaseResponse } from './create-safety-education.success.response';
import {
  RiskAssessmentConfirmedListBaseResponse,
  RiskAssessmentUnConfirmedListBaseResponse,
} from '../../documents/responses/confirm-assessment-document.success.response';

export class CheckUnCheckConfirmDataBaseResponse {
  @ApiProperty({
    description: '확인 or 참여자 수.',
    required: true,
    nullable: false,
  })
  confirmCount: number;
  @ApiProperty({
    description: '미확인 or 미참여자 수.',
    required: true,
    nullable: false,
  })
  unConfirmCount: number;
}

export class FindSafetyEducationSuccessBaseResponse extends SafetyEducationSuccessBaseResponse {
  @ApiProperty({
    description: '확인 및 미확인 유저 수 데이터',
    required: true,
    nullable: false,
    type: () => CheckUnCheckConfirmDataBaseResponse,
  })
  documentConfirmData: CheckUnCheckConfirmDataBaseResponse;
}

export class FindSafetyEducationDocumentsSuccessResponse {
  @ApiProperty({
    description: '안전교육 리스트.',
    required: true,
    nullable: false,
    type: () => [FindSafetyEducationSuccessBaseResponse],
  })
  documents: FindSafetyEducationSuccessBaseResponse[];

  @ApiProperty({
    description: '문서 총 갯수.',
    required: false,
    nullable: false,
  })
  totalCount: number;
}

export class FindOneSafetyEducationDocumentSuccessResponse {
  @ApiProperty({
    description: '안전교육 문서.',
    required: true,
    nullable: false,
    type: () => SafetyEducationSuccessBaseResponse,
  })
  document: SafetyEducationSuccessBaseResponse;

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
