import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import {
  FirstRiskAssessmentDocument,
  RiskFrequency,
  RiskLevel,
  RiskLevelMode,
  RiskPriority,
} from '../schemas/first-risk-assessment-document.schema';
import { OptionalInformationBaseResponse } from './create-simple-text.success.response';
import { PermissionProfileAndAttendanceInfoTypeEnum } from '../schemas/review-item.schema';
import {
  NAME_LENGTH_CONSTANT,
  REVIEW_DESCRIPTION_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { IsString, IsUUID } from 'class-validator';
import { OccasionalRiskAssessmentDocument } from '../schemas/occasional-risk-assessment-document.schema';
import { RegularRiskAssessmentDocument } from '../schemas/regular-risk-assessment-document.schema';
import { TBMDocumentSchema } from '../schemas/tbm-document.schema';
import { OccasionalRiskLevelConstructionTypeItemSchema } from '../schemas/occasioanl-risk-level-construction-type-item.schema';

export class ContractorDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `시공사 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `시공사 위치 정보(2d sphere, [longitude, latitude] pair)`,
    required: true,
    nullable: false,
  })
  contractorCoordinated: any; // Represents a [longitude, latitude] pair
}

export class PartnerCompanyDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `협력사 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `협력사 위치 정보(2d sphere, [longitude, latitude] pair)`,
    required: true,
    nullable: false,
  })
  partnerCompanyCoordinated: any; // Represents a [longitude, latitude] pair
}

export class TongPlaceDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `현장 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `현장 위치 정보(2d sphere, [longitude, latitude] pair)`,
    required: true,
    nullable: false,
  })
  tongPlaceCoordinated: any; // Represents a [longitude, latitude] pair
}

export class AssessmentDocumentBaseResponse extends MongoDBModelBaseResponse {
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
    description: '문서의 작업기간중 시작 시간',
    required: true,
    nullable: false,
  })
  startedAt: Date;
  @ApiProperty({
    description: '문서의 작업기간중 종료 시간',
    required: true,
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
    description: `수시 위험성평가이거나 상시 위험성평가만 있음.${lineBreakFromMD}
    선택정보.(아차사고, 순회점검사항) 선택정보입력 사용해서 생성한 문서에만 세팅됨.`,
    required: false,
    nullable: false,
  })
  optionalInformation?: OptionalInformationBaseResponse;
  @ApiProperty({
    description: `삭제 여부`,
    required: false,
    nullable: false,
  })
  deletedAt?: Date;
}

export class ApprovalItemDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: '세팅한 결제라인 아이템 엔티티의 uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '세팅한 결제라인 아이템 엔티티의 소유자 User.uuid',
    required: true,
    nullable: false,
  })
  ownerUUID: string;
  @ApiProperty({
    description: `결재 라인 정렬 순서`,
    required: true,
    nullable: false,
  })
  sequenceNo: number;
  @ApiProperty({
    description: `결재 유저 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `결재 여부`,
    required: true,
    nullable: false,
  })
  approvalState: boolean;
  @ApiProperty({
    description: `결재 라인 직책`,
    required: true,
    nullable: false,
  })
  approvalItemPosition: string;
  @ApiProperty({
    description: `근로자 대표 여부`,
    required: true,
    nullable: false,
  })
  workersRepresentationStatus: boolean;
  @ApiProperty({
    description: '세팅한 결제라인 아이템 엔티티의 소유자 User.Profile.uuid',
    required: true,
    nullable: false,
  })
  profileUUID: string;
  @ApiProperty({
    description: '세팅한 결제라인 아이템 엔티티의 소유자 사인 이미지 URL',
    required: true,
    nullable: false,
  })
  signImageURL: string;
  @ApiProperty({
    description: `삭제 여부`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date;
}

export class ApprovalLineDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: '세팅한 결제라인 엔티티의 uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '세팅한 결제라인 엔티티의 이름',
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: '결제라인 아이템 리스트.',
    required: true,
    nullable: false,
    type: () => [ApprovalItemDocumentBaseResponse],
  })
  approvalItemList: ApprovalItemDocumentBaseResponse[];
  @ApiProperty({
    description: `삭제 여부`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date;
}

export class OccasionalRiskAssessmentAssignTeamItemBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `시공사 팀 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  uuid: string;
  @ApiProperty({
    description: `해당 팀의 teamUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  teamUUID: string;
  @ApiProperty({
    description: `해당 팀의 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
}

export class RiskCategoryItemDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `텍스트(내용. 필드에 따라 의미 다름.)${lineBreakFromMD}
    - majorCategory = 대분류 텍스트
    - subCategory = 소분류 텍스트
    - riskFactorCategory = 위험요인 텍스트
    - riskCounterMeasureCategory = 개선대책 텍스트`,
    required: true,
    nullable: true,
  })
  text: string;
}

export class RiskCounterMeasureCategoryItemDocumentBaseResponse extends RiskCategoryItemDocumentBaseResponse {}

export class RiskFactorCategoryItemDocumentBaseResponse extends RiskCategoryItemDocumentBaseResponse {
  @ApiProperty({
    description: '개선대책',
    required: true,
    nullable: false,
    type: () => RiskCounterMeasureCategoryItemDocumentBaseResponse,
  })
  counterMeasureCategory: RiskCounterMeasureCategoryItemDocumentBaseResponse;
}

export class RiskFrequencyBaseResponse {
  @ApiProperty({
    description: `강도`,
    required: true,
    nullable: false,
    enum: RiskPriority,
  })
  riskPriority: RiskPriority;
  @ApiProperty({
    description: `빈도`,
    required: true,
    nullable: false,
    enum: RiskFrequency,
  })
  riskFrequency: RiskFrequency;
}

export class OccasionalRiskAssessmentRiskFactorCategoryBaseResponse extends RiskCategoryItemDocumentBaseResponse {
  @ApiProperty({
    description: `개선대책(riskCounterMeasure)`,
    required: true,
    nullable: false,
    type: () => RiskCategoryItemDocumentBaseResponse,
  })
  riskCounterMeasureCategory: RiskCategoryItemDocumentBaseResponse;
  @ApiProperty({
    description: `확인여부. true 면 근로자 확인 대상. false 면 근로자 비확인`,
    required: true,
    nullable: false,
  })
  isAcceptable: boolean;
  @ApiProperty({
    description: `확인 대상 팀 파라미터 리스트.${lineBreakFromMD}
    확인여부(isAcceptable) 가 true(근로자 확인 대상)인 경우에만 세팅되어야함.`,
    required: false,
    nullable: false,
    type: () => [OccasionalRiskAssessmentAssignTeamItemBaseResponse],
  })
  acceptAssignTeams: OccasionalRiskAssessmentAssignTeamItemBaseResponse[];
}

export class RiskOccasionalLevelFactorCategoryItemDocumentBaseResponse extends OccasionalRiskAssessmentRiskFactorCategoryBaseResponse {
  @ApiProperty({
    description: `위험요인의 위험성 수준(상중하) 데이터`,
    required: true,
    nullable: false,
    enum: RiskLevel,
  })
  riskLevel: RiskLevel;
  @ApiProperty({
    description: '개선대책',
    required: true,
    nullable: false,
    type: () => RiskCounterMeasureCategoryItemDocumentBaseResponse,
  })
  counterMeasureCategory: RiskCounterMeasureCategoryItemDocumentBaseResponse;
}

export class RiskOccasionalFrequencyFactorCategoryItemDocumentBaseResponse extends OccasionalRiskAssessmentRiskFactorCategoryBaseResponse {
  @ApiProperty({
    description: `위험요인의 위험성 수준(빈도강도) 데이터`,
    required: true,
    nullable: false,
    type: () => RiskFrequencyBaseResponse,
  })
  riskLevel: RiskFrequencyBaseResponse;
  @ApiProperty({
    description: `개선대책의 개선 후 등급(빈도강도) 데이터`,
    required: true,
    nullable: false,
    type: () => RiskFrequencyBaseResponse,
  })
  postImprovementRating: RiskFrequencyBaseResponse;
  @ApiProperty({
    description: '개선대책',
    required: true,
    nullable: false,
    type: () => RiskCounterMeasureCategoryItemDocumentBaseResponse,
  })
  counterMeasureCategory: RiskCounterMeasureCategoryItemDocumentBaseResponse;
}

export class RiskSubCategoryItemDocumentBaseResponse extends RiskCategoryItemDocumentBaseResponse {
  @ApiProperty({
    description: `위험요인 개선대책 리스트`,
    required: true,
    nullable: false,
    type: () => [RiskFactorCategoryItemDocumentBaseResponse],
  })
  riskFactorCategories: RiskFactorCategoryItemDocumentBaseResponse[];
}

export class RiskOccasionalRiskAssessmentTakerActorBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `유저 uuid.`,
    required: false,
    nullable: true,
  })
  uuid: string;
  @ApiProperty({
    description: `권한 프로필 uuid.`,
    required: false,
    nullable: true,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  profileType: string;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `시공사 이름. ${NAME_LENGTH_CONSTANT}자 제한`,
    required: false,
    nullable: false,
  })
  contractorName?: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  affiliatedCompany: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
}

export class RiskOccasionalRiskAssessmentReviewItemDocumentBaseResponse extends RiskOccasionalRiskAssessmentTakerActorBaseResponse {
  @ApiProperty({
    description: `검토내용 텍스트 컨텐츠. ${REVIEW_DESCRIPTION_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  text: string;
}

export class RiskOccasionalSubCategoryItemDocumentBaseResponse extends RiskCategoryItemDocumentBaseResponse {
  @ApiProperty({
    description: `조치일`,
    required: false,
    nullable: false,
  })
  takeActionDate: Date;
  @ApiProperty({
    description: '조치자',
    required: true,
    nullable: false,
    type: () => RiskOccasionalRiskAssessmentTakerActorBaseResponse,
  })
  takeActor: RiskOccasionalRiskAssessmentTakerActorBaseResponse;
  @ApiProperty({
    description: '조치 확인자',
    required: true,
    nullable: false,
    type: () => RiskOccasionalRiskAssessmentTakerActorBaseResponse,
  })
  takeActionChecker: RiskOccasionalRiskAssessmentTakerActorBaseResponse;
  @ApiProperty({
    description: '검토 내용 파라미터 리스트',
    required: false,
    nullable: false,
    type: () => [RiskOccasionalRiskAssessmentReviewItemDocumentBaseResponse],
  })
  reviewItems: RiskOccasionalRiskAssessmentReviewItemDocumentBaseResponse[];
}

export class RiskOccasionalLevelSubCategoryItemDocumentBaseResponse extends RiskOccasionalSubCategoryItemDocumentBaseResponse {
  @ApiProperty({
    description: `위험요인 개선대책 리스트`,
    required: true,
    nullable: false,
    type: () => [RiskOccasionalLevelFactorCategoryItemDocumentBaseResponse],
  })
  riskFactorCategories: RiskOccasionalLevelFactorCategoryItemDocumentBaseResponse[];
}

export class RiskOccasionalFrequencySubCategoryItemDocumentBaseResponse extends RiskOccasionalSubCategoryItemDocumentBaseResponse {
  @ApiProperty({
    description: `위험요인 개선대책 리스트`,
    required: true,
    nullable: false,
    type: () => [RiskOccasionalFrequencyFactorCategoryItemDocumentBaseResponse],
  })
  riskFactorCategories: RiskOccasionalFrequencyFactorCategoryItemDocumentBaseResponse[];
}

export class RiskMajorCategoryItemDocumentBaseResponse extends RiskCategoryItemDocumentBaseResponse {
  @ApiProperty({
    description: `소분류 리스트`,
    required: true,
    nullable: false,
    type: () => [RiskSubCategoryItemDocumentBaseResponse],
  })
  subRiskCategories: RiskSubCategoryItemDocumentBaseResponse[];
}

export class RiskOccasionalLevelMajorCategoryItemDocumentBaseResponse extends RiskCategoryItemDocumentBaseResponse {
  @ApiProperty({
    description: `소분류 리스트`,
    required: true,
    nullable: false,
    type: () => [RiskOccasionalLevelSubCategoryItemDocumentBaseResponse],
  })
  subRiskCategories: RiskOccasionalLevelSubCategoryItemDocumentBaseResponse[];
}

export class RiskOccasionalFrequencyMajorCategoryItemDocumentBaseResponse extends RiskCategoryItemDocumentBaseResponse {
  @ApiProperty({
    description: `소분류 리스트`,
    required: true,
    nullable: false,
    type: () => [RiskOccasionalFrequencySubCategoryItemDocumentBaseResponse],
  })
  subRiskCategories: RiskOccasionalFrequencySubCategoryItemDocumentBaseResponse[];
}

export class FirstConstructionRiskLevelTypeItemDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `대분류`,
    required: true,
    nullable: false,
    type: () => RiskMajorCategoryItemDocumentBaseResponse,
  })
  majorCategory: RiskMajorCategoryItemDocumentBaseResponse;

  @ApiProperty({
    description: `작업기간 시작일`,
    required: true,
    nullable: false,
  })
  constructionStartDate: Date;
  @ApiProperty({
    description: `작업기간 종료일`,
    required: true,
    nullable: false,
  })
  constructionEndDate: Date;
}

export class OccasionalConstructionRiskLevelTypeItemDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `대분류`,
    required: true,
    nullable: false,
    type: () => RiskOccasionalLevelMajorCategoryItemDocumentBaseResponse,
  })
  majorCategory: RiskOccasionalLevelMajorCategoryItemDocumentBaseResponse;
  @ApiProperty({
    description: `수시 위험성평가 작업공종 종류. ${OccasionalRiskLevelConstructionTypeItemSchema.getCollectionName()}`,
    required: false,
    nullable: false,
  })
  kind?: string;
  @ApiProperty({
    description: `작업기간 시작일`,
    required: true,
    nullable: false,
  })
  constructionStartDate: Date;
  @ApiProperty({
    description: `작업기간 종료일`,
    required: true,
    nullable: false,
  })
  constructionEndDate: Date;
}

export class OccasionalConstructionRiskFrequencyTypeItemDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `대분류`,
    required: true,
    nullable: false,
    type: () => RiskOccasionalFrequencyMajorCategoryItemDocumentBaseResponse,
  })
  majorCategory: RiskOccasionalFrequencyMajorCategoryItemDocumentBaseResponse;

  @ApiProperty({
    description: `작업기간 시작일`,
    required: true,
    nullable: false,
  })
  constructionStartDate: Date;
  @ApiProperty({
    description: `작업기간 종료일`,
    required: true,
    nullable: false,
  })
  constructionEndDate: Date;
}

export class FirstAssessmentDocumentBaseResponse extends AssessmentDocumentBaseResponse {
  @ApiProperty({
    description: '세팅한 결제라인 데이터.',
    required: true,
    nullable: false,
    type: () => ApprovalLineDocumentBaseResponse,
  })
  approvalLine: ApprovalLineDocumentBaseResponse;
  @ApiProperty({
    description: '세팅한 위험내용(대분류,소분류,위험요인,개선대책등)리스트',
    required: true,
    nullable: false,
    type: () => [FirstConstructionRiskLevelTypeItemDocumentBaseResponse],
  })
  constructionTypes: FirstConstructionRiskLevelTypeItemDocumentBaseResponse[];
  @ApiProperty({
    description: `위험성평가 상중하 인지 빈도강도인지 모드.${lineBreakFromMD}
    - ${RiskLevelMode.RiskLevel} = 상중하
    - ${RiskLevelMode.Frequency} = 빈도강도`,
    required: true,
    nullable: false,
    enum: RiskLevelMode,
  })
  riskLevelMode: RiskLevelMode;
}

export class DocumentConfirmData {
  @ApiProperty({
    description: '위험성평가 문서 확인자수',
    required: true,
    nullable: false,
  })
  confirmCount: number;
  @ApiProperty({
    description: '위험성평가 문서 미확인자수',
    required: true,
    nullable: false,
  })
  unConfirmCount: number;
}

export class CreateFirstAssessmentDocumentSuccessResponse extends FirstAssessmentDocumentBaseResponse {}

export class CreateRegularRiskAssessmentDocumentSuccessResponse extends FirstAssessmentDocumentBaseResponse {}

export class CreateOccasionalLevelAssessmentDocumentSuccessResponse extends FirstAssessmentDocumentBaseResponse {
  @ApiProperty({
    description: '세팅한 위험내용(대분류,소분류,위험요인,개선대책등)리스트',
    required: true,
    nullable: false,
    type: () => [OccasionalConstructionRiskLevelTypeItemDocumentBaseResponse],
  })
  constructionTypes: OccasionalConstructionRiskLevelTypeItemDocumentBaseResponse[];
  @ApiProperty({
    description:
      '위험성평가 문서 확인자수 데이터. 특정 API(문서 리스트 조회등) 에서만 포함된다.',
    required: false,
    nullable: false,
  })
  documentConfirmData?: DocumentConfirmData;
}

export class CreateOccasionalFrequencyAssessmentDocumentSuccessResponse extends FirstAssessmentDocumentBaseResponse {
  @ApiProperty({
    description: '세팅한 위험내용(대분류,소분류,위험요인,개선대책등)리스트',
    required: true,
    nullable: false,
    type: () => [
      OccasionalConstructionRiskFrequencyTypeItemDocumentBaseResponse,
    ],
  })
  constructionTypes: OccasionalConstructionRiskFrequencyTypeItemDocumentBaseResponse[];
  @ApiProperty({
    description:
      '위험성평가 문서 확인자수 데이터. 특정 API(문서 리스트 조회등) 에서만 포함된다.',
    required: false,
    nullable: false,
  })
  documentConfirmData?: DocumentConfirmData;
}
