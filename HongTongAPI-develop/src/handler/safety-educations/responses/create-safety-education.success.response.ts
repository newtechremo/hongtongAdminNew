import { ApiProperty } from '@nestjs/swagger';
import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import {
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  SAFETY_EDUCATION_IMAGES_LIST_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  ApprovalLineDocumentBaseResponse,
  ContractorDocumentBaseResponse,
  PartnerCompanyDocumentBaseResponse,
  RiskOccasionalRiskAssessmentReviewItemDocumentBaseResponse,
  TongPlaceDocumentBaseResponse,
} from '../../documents/responses/create-first-assessment-document.success.response';
import { DefaultFileDefaultSuccessResponse } from '../../files/responses/file.success.response';
import {
  SAFETY_EDUCATION_CATEGORY,
  SafetyEducationCategoryType,
} from '../enum/safety-education-category.enum';
import {
  SAFETY_EDUCATION_METHOD_SWAGGER,
  SafetyEducationMethodType,
} from '../enum/safety-education-method.enum';

export class SafetyEducationSuccessBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `문서가 작성된 시공사`,
    required: false,
    nullable: false,
    type: () => ContractorDocumentBaseResponse,
  })
  contractor?: ContractorDocumentBaseResponse;
  @ApiProperty({
    description: `문서가 작성된 협력사`,
    required: false,
    nullable: false,
    type: () => PartnerCompanyDocumentBaseResponse,
  })
  partnerCompany?: PartnerCompanyDocumentBaseResponse;
  @ApiProperty({
    description: `문서가 작성된 현장`,
    required: false,
    nullable: false,
    type: () => TongPlaceDocumentBaseResponse,
  })
  tongPlace: TongPlaceDocumentBaseResponse;
  @ApiProperty({
    description: `세팅한 결제라인 데이터`,
    required: true,
    nullable: false,
    type: () => ApprovalLineDocumentBaseResponse,
  })
  approvalLine: ApprovalLineDocumentBaseResponse;
  @ApiProperty({
    description: `작성 유저 이름`,
    required: true,
    nullable: false,
  })
  authorName: string;
  @ApiProperty({
    description: `작성 유저 직책직종`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
  @ApiProperty({
    description: `교육구분 ${generateGFMTable([
      ['키, 설명'],
      ...getKenAndValueArrayFromEnum(SAFETY_EDUCATION_CATEGORY),
    ])}`,
    required: true,
    nullable: false,
  })
  educationCategory: SafetyEducationCategoryType;
  @ApiProperty({
    description: `교육구분 항목`,
    required: true,
    nullable: false,
  })
  educationCategorySub: string;
  @ApiProperty({
    description: '직접 입력한 교육 구분으로 문서에만 저장된다.',
    required: false,
    nullable: false,
  })
  userInputEducationCategory?: string;
  @ApiProperty({
    description: `교육 일자`,
    required: true,
    nullable: false,
  })
  educationDate: Date;
  @ApiProperty({
    description: `교육 시간`,
    required: true,
    nullable: false,
  })
  educationTime: Date[];
  @ApiProperty({
    description: `교육 대상`,
    required: true,
    nullable: false,
  })
  educationTarget: string;
  @ApiProperty({
    description: `교육 주관 (강사)`,
    required: true,
    nullable: false,
  })
  educationInstructor: string;
  @ApiProperty({
    description: `대상 공종`,
    required: true,
    nullable: false,
  })
  targetTypeOfWork: string;
  @ApiProperty({
    description: `교육 내용`,
    required: true,
    nullable: false,
  })
  educationContent: string;
  @ApiProperty({
    description: `교육 방식${lineBreakFromMD}
    ${generateGFMTable([
      ['키, 설명'],
      ...getKenAndValueArrayFromEnum(SAFETY_EDUCATION_METHOD_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
  })
  educationalMethod: SafetyEducationMethodType;
  @ApiProperty({
    description: `교육 장소 최대 ${NAME_LENGTH_CONSTANT} 자`,
    required: true,
    nullable: false,
  })
  placeOfEducation: string;
  @ApiProperty({
    description: `비고 리스트`,
    required: false,
    nullable: false,
    type: () => [RiskOccasionalRiskAssessmentReviewItemDocumentBaseResponse],
  })
  notes?: Array<RiskOccasionalRiskAssessmentReviewItemDocumentBaseResponse>;
  @ApiProperty({
    description: `안전교육 사진 URL 리스트. 최대 ${SAFETY_EDUCATION_IMAGES_LIST_LENGTH}개`,
    required: false,
    nullable: false,
  })
  safetyEducationImages?: Array<string>;
  @ApiProperty({
    description: `안전교육 첨부파일 리스트. 최대 ${DOCUMENT_ATTACHMENT_MAX_LENGTH}개`,
    required: false,
    nullable: false,
    type: () => [DefaultFileDefaultSuccessResponse],
  })
  attachments?: Array<DefaultFileDefaultSuccessResponse>;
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
  @ApiProperty({
    description: `삭제일`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date;
}

export class CreateSafetyEducationSuccessBaseResponse {
  @ApiProperty({
    description: `작성된 안전 교육.`,
    required: false,
    nullable: false,
    type: () => SafetyEducationSuccessBaseResponse,
  })
  safetyEducation: SafetyEducationSuccessBaseResponse;
}
