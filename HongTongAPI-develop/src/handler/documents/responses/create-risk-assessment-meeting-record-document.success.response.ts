import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';
import { SimpleTextSuccessBaseResponse } from './create-simple-text.success.response';
import { DefaultFileDefaultSuccessResponse } from '../../files/responses/file.success.response';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { FirstRiskAssessmentDocument } from '../schemas/first-risk-assessment-document.schema';
import { OccasionalRiskAssessmentDocument } from '../schemas/occasional-risk-assessment-document.schema';
import { RegularRiskAssessmentDocument } from '../schemas/regular-risk-assessment-document.schema';
import { TBMDocumentSchema } from '../schemas/tbm-document.schema';
import { RiskAssessmentMeetingRecordDocumentSchema } from '../schemas/risk-assessment-meeting-record.schema';
import {
  ContractorDocumentBaseResponse,
  PartnerCompanyDocumentBaseResponse,
  TongPlaceDocumentBaseResponse,
} from './create-first-assessment-document.success.response';

export class RiskAssessmentMeetingRecordDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: '단독 현장 여부. true 면 단독현장.',
    required: true,
    nullable: false,
  })
  isSingleTongPlaceDocument: boolean;
  @ApiProperty({
    description: '문서가 작성된 시공사 단독 현장인 경우 없다.',
    required: false,
    nullable: false,
    type: () => ContractorDocumentBaseResponse,
  })
  contractor?: ContractorDocumentBaseResponse;
  @ApiProperty({
    description: '문서가 작성된 협력사. 협력사의 문서인 경우에만 세팅된다.',
    required: false,
    nullable: false,
    type: () => PartnerCompanyDocumentBaseResponse,
  })
  partnerCompany?: PartnerCompanyDocumentBaseResponse;
  @ApiProperty({
    description: '문서가 작성된 현장',
    required: true,
    nullable: false,
    type: () => TongPlaceDocumentBaseResponse,
  })
  tongPlace: TongPlaceDocumentBaseResponse;
  @ApiProperty({
    description: `문서의 종류.${lineBreakFromMD}
    - 최초 위험성 평가문서 = ${FirstRiskAssessmentDocument.getCollectionName()}${lineBreakFromMD}
    - 수시 위험성 평가문서 = ${OccasionalRiskAssessmentDocument.getCollectionName()}${lineBreakFromMD}
    - 정기 위험성 평가문서 = ${RegularRiskAssessmentDocument.getCollectionName()}${lineBreakFromMD}
    - TBM 위험성 평가문서 = ${TBMDocumentSchema.getCollectionName()}${lineBreakFromMD}
    - 위험성 평가 회의록 문서 = ${RiskAssessmentMeetingRecordDocumentSchema.getCollectionName()}`,
    required: true,
    nullable: false,
  })
  kind: string;
  @ApiProperty({
    description: `회의 장소 이름 텍스트.`,
    required: true,
    nullable: false,
  })
  meetingPlaceName: string;
  @ApiProperty({
    description: `회의 내용 텍스트.`,
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: `비고 리스트.`,
    required: false,
    nullable: false,
    type: () => [SimpleTextSuccessBaseResponse],
  })
  notes?: Array<SimpleTextSuccessBaseResponse>;
  @ApiProperty({
    description: `회의 파일 리스트.${RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH} 개 제한.`,
    required: true,
    nullable: false,
    type: () => [DefaultFileDefaultSuccessResponse],
  })
  files: Array<DefaultFileDefaultSuccessResponse>;
  @ApiProperty({
    description: `위험성평가 회의록 회의일. Default 는 작성 시점.`,
    required: true,
    nullable: false,
  })
  meetingDay: Date;
  @ApiProperty({
    description:
      '문서의 작업기간중 시작 시간(위험성평가 회의록은 무시하고 meetingDay 확인)',
    required: false,
    nullable: false,
  })
  startedAt: Date;
  @ApiProperty({
    description:
      '문서의 작업기간중 종료 시간(위험성평가 회의록은 무시하고 meetingDay 확인)',
    required: false,
    nullable: false,
  })
  endedAt: Date;
  @ApiProperty({
    description: '결제자들 결제 상태(모두 결제했으면 결제 true)',
    required: true,
    nullable: false,
  })
  isApproved: boolean;
}
export class CreateRiskAssessmentMeetingRecordDocumentSuccessResponse {
  @ApiProperty({
    description: `생성된 위험성평가 회의록`,
    required: true,
    nullable: false,
    type: () => RiskAssessmentMeetingRecordDocumentBaseResponse,
  })
  riskAssessmentMeetingRecordDocument: RiskAssessmentMeetingRecordDocumentBaseResponse;
}
