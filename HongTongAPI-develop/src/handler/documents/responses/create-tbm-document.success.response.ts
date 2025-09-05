import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import {
  FirstRiskAssessmentDocument,
  TBMRiskLevelMode,
} from '../schemas/first-risk-assessment-document.schema';
import {
  ContractorDocumentBaseResponse,
  PartnerCompanyDocumentBaseResponse,
  TongPlaceDocumentBaseResponse,
} from './create-first-assessment-document.success.response';
import { TBMDocumentSchema } from '../schemas/tbm-document.schema';
import { RegularRiskAssessmentDocument } from '../schemas/regular-risk-assessment-document.schema';
import { OccasionalRiskAssessmentDocument } from '../schemas/occasional-risk-assessment-document.schema';
import {
  TBM_ETC_DESCRIPTION_MAX_LENGTH,
  TBM_IMAGES_LIST_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { AChaAccidentDocumentBaseResponse } from './create-simple-text.success.response';

export class NoteDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `작성자 User uuid`,
    required: true,
    nullable: false,
  })
  authorUUID: string;
  @ApiProperty({
    description: `내용 텍스트.최소 1자 최대 ${DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  text: string;
  @ApiProperty({
    description: `생성일`,
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: `수정일`,
    required: true,
    nullable: false,
  })
  updatedAt: Date;
}

export class CreateTbmDocumentSuccessBaseResponse extends MongoDBModelBaseResponse {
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
    - 최초 위험성 평가문서 = ${FirstRiskAssessmentDocument.getCollectionName()}
    - 수시 위험성 평가문서 = ${OccasionalRiskAssessmentDocument.getCollectionName()}
    - 정기 위험성 평가문서 = ${RegularRiskAssessmentDocument.getCollectionName()}
    - TBM 위험성 평가문서 = ${TBMDocumentSchema.getCollectionName()}`,
    required: true,
    nullable: false,
  })
  kind: string;
  @ApiProperty({
    description: `TBM 종류(위험성평가 안불러온거 혹은 불러온거에 따라) 위험성평가 종류. 상중하 인지 빈도강도인지 모드.${lineBreakFromMD}
    - ${TBMRiskLevelMode.RiskLevel} = 상중하
    - ${TBMRiskLevelMode.Frequency} = 빈도강도
    - ${TBMRiskLevelMode.RiskAssessmentRegister} = 위험성평가 등록부
    - ${TBMRiskLevelMode.Default} = 위험성평가 안불러오고 그냥 작성.`,
    required: true,
    nullable: false,
  })
  riskLevelMode: TBMRiskLevelMode;
  @ApiProperty({
    description: `TBM 작성일. Default 는 작성 시점.`,
    required: true,
    nullable: false,
  })
  workingDay: Date;
  @ApiProperty({
    description: '문서의 작업기간중 시작 시간(TBM 은 무시하고 workingDay 확인)',
    required: false,
    nullable: false,
  })
  startedAt: Date;
  @ApiProperty({
    description: '문서의 작업기간중 종료 시간(TBM 은 무시하고 workingDay 확인)',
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
  @ApiProperty({
    description: `삭제 여부`,
    required: false,
    nullable: false,
  })
  deletedAt?: Date;
}

export class CreateTBMDefaultDocumentSuccessResponse extends CreateTbmDocumentSuccessBaseResponse {
  @ApiProperty({
    description: `TBM 작업 내용`,
    required: false,
    nullable: false,
  })
  taskDescription?: string;
  @ApiProperty({
    description: `TBM 위험요인`,
    required: false,
    nullable: false,
  })
  riskFactor?: string;
  @ApiProperty({
    description: `TBM 안전 대책`,
    required: false,
    nullable: false,
  })
  safetyMeasure?: string;
  @ApiProperty({
    description: `TBM 비고 리스트.`,
    required: false,
    nullable: false,
    type: () => [NoteDocumentBaseResponse],
  })
  notes?: Array<NoteDocumentBaseResponse>;
  @ApiProperty({
    description: `TBM 아차사고 리스트. ${lineBreakFromMD}
    위험성평가 불러오기한경우는 위험성평가 문서의 optionalInformation 에 있는 아차사고가 들어감.${lineBreakFromMD}
    그 외에는 만들기에서 아차사고 사용 선택 후 입력한 내용들이 들어감.`,
    required: false,
    nullable: false,
    type: () => [AChaAccidentDocumentBaseResponse],
  })
  aChaAccidents?: Array<AChaAccidentDocumentBaseResponse>;
  @ApiProperty({
    description: `TBM 사진 URL 리스트. 최대 ${TBM_IMAGES_LIST_LENGTH}개`,
    required: false,
    nullable: false,
  })
  tbmImages?: Array<string>;
  @ApiProperty({
    description: `TBM 기타 내용. ${TBM_ETC_DESCRIPTION_MAX_LENGTH} 자 제한${lineBreakFromMD}
    제103조(안전교육) ① 법 제64조제1항제2호 또는 제3호에 따른 분야별 안전관리책임자 또는 안전관리담당자는 법 제65조에 따른 안전교육을 당일 공사작업자를 대상으로 매일 공사 착수 전에 실시하여야 한다.${lineBreakFromMD}
② 제1항에 따른 안전교육은 당일 작업의 공법 이해, 시공상세도면에 따른 세부 시공순서 및 시공기술상의 주의사항 등을 포함하여야 한다.${lineBreakFromMD}
③ 건설사업자와 주택건설등록업자는 제1항에 따른 안전교육 내용을 기록ㆍ관리해야 하며, 공사 준공 후 발주청에 관계 서류와 함께 제출해야 한다.${lineBreakFromMD}
개정 2020. 1. 7.${lineBreakFromMD}
 제103조의2(일요일 건설공사 시행 제한의 예외) 법 제65조의2 본문에서 “긴급 보수ㆍ보강 공사 등 대통령령으로 정하는 경우”란 다음 각 호의 어느 하나에 해당하는 경우를 말한다.${lineBreakFromMD}
1. 사고ㆍ재해의 복구 및 예방과 안전 확보를 위하여 긴급 보수ㆍ보강 공사가 필요한 경우${lineBreakFromMD}
2. 날씨ㆍ감염병 등 환경조건에 따라 작업일수가 부족하여 추가 작업이 필요한 경우${lineBreakFromMD}
3. 교통ㆍ환경 등의 문제로 평일 공사 시행이 어려운 경우${lineBreakFromMD}
4. 공법ㆍ공사의 특성상 연속적인 시공이 필요한 경우${lineBreakFromMD}
5. 민원, 소송, 보상 문제 등 건설사업자의 귀책사유가 아닌 외부 요인으로 인하여 공정이 지연된 경우${lineBreakFromMD}
6. 도서ㆍ산간벽지 등 낙후지역의 10일 미만의 단기공사로서 짧은 시일 내에 공사를 마칠 필요성이 크다고 인정되는 경우${lineBreakFromMD}
본조신설 2020. 12. 8${lineBreakFromMD}
`,
    required: false,
    nullable: false,
  })
  etcDescription?: string;
}
