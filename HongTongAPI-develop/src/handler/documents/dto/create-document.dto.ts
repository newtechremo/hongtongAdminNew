import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Exclude, Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  isDateString,
  IsDateString,
  IsEnum,
  IsInt,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  RISK_ASSESSMENT_MEETING_RECORD_MEETING_DESCRIPTION_MAX_LENGTH,
  RISK_ASSESSMENT_MEETING_RECORD_MEETING_PLACE_MAX_LENGTH,
  TBM_ETC_DESCRIPTION_MAX_LENGTH,
  TBM_TASK_DESCRIPTION_MAX_LENGTH,
  WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { TITLE_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import {
  getKenAndValueArrayFromEnum,
  getKeyAndValueArrayFromIntegerKeyEnum,
} from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { transformWrapper } from '../../../utils/transformWrapper';
import { ApprovalLine } from '../../approval-lines/entities/approval-line.entity';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { PartnerCompanyDocument } from '../../partner-companies/schemas/partner-company.schema';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import {
  DOCUMENT_API_PATH_ENUM,
  DOCUMENT_TYPE_ENUM,
  DOCUMENT_TYPE_SWAGGER,
  DocumentTypeEnumType,
  WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER,
  WorkPlanWorkingCategoryType,
} from '../enum/document-type.enum';
import {
  RiskLevel,
  RiskLevelMode,
  TBMRiskLevelMode,
} from '../schemas/first-risk-assessment-document.schema';
import { RiskAssessmentMeetingRecordDocument } from '../schemas/risk-assessment-meeting-record.schema';
import { CreateDefaultFileDto } from './create-default-file.dto';
import {
  CreateAChaAccidentItemDto,
  CreateNoteItemDto,
  CreateNoteItemMongoDto,
} from './create-optional-information.dto';
import { CreatePreliminaryResearchDto } from './create-preliminary-research.dto';
import { CreateWorkPlanActorDto } from './create-work-plan-actor.dto';
import { CreateWorkSafetyCheckListDto } from './create-work-safety-check-list.dto';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';

export class CreateDocumentDto {
  @ApiProperty({
    description: `문서 타입 (최초, 정기, 수시, 상시 등)${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(DOCUMENT_TYPE_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsEnum(DOCUMENT_TYPE_ENUM)
  type: DocumentTypeEnumType;

  constructor(params?: { type: DOCUMENT_TYPE_ENUM }) {
    if (params) {
      this.type = params.type;
    }
  }
}

export class CreateContractorDocumentParamsDto {
  @ApiProperty({
    description: `시공사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;

  constructor(params?: { contractorUUID: string }) {
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}

export class CreatePartnerCompanyDocumentParamsDto {
  @ApiProperty({
    description: `협력사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  constructor(params?: { partnerCompanyUUID: string }) {
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class CreateTongPlaceDocumentParamsDto {
  @ApiProperty({
    description: `단독현장 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { tongPlaceUUID: string }) {
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}

export class CreateRiskAssessmentBodyBaseDto {
  @ApiProperty({
    description: `현장 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `결제 라인 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  approveLineUUID: string;
  @ApiProperty({
    description: `문서 타입 (최초, 정기, 수시, 상시 등) 호출하는 API 에 따라 맞춰서 보낸다.${generateGFMTable(
      [['키', '값'], ...getKenAndValueArrayFromEnum(DOCUMENT_API_PATH_ENUM)],
    )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsEnum(DOCUMENT_API_PATH_ENUM)
  type: DOCUMENT_API_PATH_ENUM;
  @ApiProperty({
    description: `작업 기간중 시작 시간.`,
    required: false,
    nullable: true,
  })
  @IsDateString()
  startDate: Date;
  @ApiProperty({
    description: `작업 기간중 종료 시간.`,
    required: false,
    nullable: true,
  })
  @IsDateString()
  endDate: Date;

  @ApiProperty({
    description: `요청보내는 클라이언트의 Time zone. ${generateLink(
      'IANA',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )}에 정의된 TZ identifier 이다.`,
    required: false,
    nullable: false,
    enum: TIME_ZONE,
  })
  @IsOptional()
  @IsEnum(TIME_ZONE)
  timeZone?: TIME_ZONE;
}

export class CreateRiskAssessmentConstructionTypeItemPropertyDto {
  @ApiProperty({
    description: `대분류(majorCategory), 소분류(subCategory), 위험요인(riskFactor), 개선대책(riskCounterMeasure) uuid.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  uuid?: string;
  @ApiProperty({
    description: `각 분류의 내용${lineBreakFromMD}
    ### example
    majorCategory.text`,
    required: false,
    nullable: true,
  })
  @IsString()
  text: string;
}

export class CreateRiskAssessmentRiskFactorCategoryItemDto extends CreateRiskAssessmentConstructionTypeItemPropertyDto {
  @ApiProperty({
    description: `개선대책(riskCounterMeasure)`,
    required: true,
    nullable: false,
    type: () => CreateRiskAssessmentConstructionTypeItemPropertyDto,
  })
  @ValidateNested()
  riskCounterMeasureCategory: CreateRiskAssessmentConstructionTypeItemPropertyDto;
  @ApiProperty({
    description: `작업 기간중 시작 시간.`,
    required: false,
    nullable: false,
  })
  @IsDateString()
  constructionStartDate: Date;
  @ApiProperty({
    description: `작업 기간중 종료 시간.`,
    required: false,
    nullable: false,
  })
  @IsDateString()
  constructionEndDate: Date;
  @ApiProperty({
    description: `위험성 수준.${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(RiskLevel),
    ])}`,
    required: true,
    nullable: false,
    enum: RiskLevel,
  })
  @IsEnum(RiskLevel)
  riskLevel: RiskLevel;
}

export class CreateRiskAssessmentSubCategoryItemDto extends CreateRiskAssessmentConstructionTypeItemPropertyDto {
  @ApiProperty({
    description: `위험요인(riskFactorCategory) 리스트`,
    required: false,
    nullable: false,
    type: () => [CreateRiskAssessmentRiskFactorCategoryItemDto],
  })
  @ValidateNested({ each: true })
  riskFactorCategories: Array<CreateRiskAssessmentRiskFactorCategoryItemDto>;
}

export class CreateRiskAssessmentMajorCategoryItemDto extends CreateRiskAssessmentConstructionTypeItemPropertyDto {
  @ApiProperty({
    description: `소분류(subCategory) 리스트`,
    required: false,
    nullable: false,
    type: () => [CreateRiskAssessmentSubCategoryItemDto],
  })
  @ValidateNested({ each: true })
  subCategories: Array<CreateRiskAssessmentSubCategoryItemDto>;
}

export class CreateRiskAssessmentConstructionTypeItemDto {
  @ApiProperty({
    description: `대분류(majorCategory)`,
    required: false,
    nullable: false,
    type: () => CreateRiskAssessmentMajorCategoryItemDto,
  })
  @ValidateNested()
  majorCategory: CreateRiskAssessmentMajorCategoryItemDto;
}

export class CreateContractorFirstRiskAssessmentDocumentBodyDto extends CreateRiskAssessmentBodyBaseDto {
  @ApiProperty({
    description: `협력사 uuid.(협력사의 위험성평가 생성시에만 세팅.)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `문서 위험성 수준${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(RiskLevelMode),
    ])}`,
    required: true,
    nullable: false,
    enum: RiskLevelMode,
  })
  @IsEnum(RiskLevelMode)
  riskMode: RiskLevelMode;
  @ApiProperty({
    description: `작업 공종 리스트`,
    required: false,
    nullable: false,
    type: () => [CreateRiskAssessmentConstructionTypeItemDto],
  })
  @ValidateNested({ each: true })
  constructionTypes: CreateRiskAssessmentConstructionTypeItemDto[];
}

export class CreatePartnerCompanyFirstRiskAssessmentDocumentBodyDto extends CreateRiskAssessmentBodyBaseDto {
  @ApiProperty({
    description: `시공사 uuid. 현장의`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `문서 위험성 수준${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(RiskLevelMode),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(RiskLevelMode)
  riskMode: RiskLevelMode;
  @ApiProperty({
    description: `작업 공종 리스트`,
    required: false,
    nullable: false,
  })
  @ValidateNested({ each: true })
  constructionTypes: CreateRiskAssessmentConstructionTypeItemDto[];
}

export class CreateTongPlaceFirstRiskAssessmentDocumentBodyDto extends CreateRiskAssessmentBodyBaseDto {
  @ApiProperty({
    description: `문서 위험성 수준${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(RiskLevelMode),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(RiskLevelMode)
  riskMode: RiskLevelMode;
  @ApiProperty({
    description: `작업 공종 리스트`,
    required: false,
    nullable: false,
  })
  @ValidateNested({ each: true })
  constructionTypes: CreateRiskAssessmentConstructionTypeItemDto[];
}

export class CreateTBMBodyBaseDto {
  @ApiProperty({
    description: `현장 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `결제 라인 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  approveLineUUID: string;
  @ApiProperty({
    description: `불러오기로 만들시 불러올 위험성평가 문서 _id(ObjectId)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsMongoId()
  riskAssessmentDocumentId?: string;
  @ApiProperty({
    description: `TBM 작업 내용. ${TBM_TASK_DESCRIPTION_MAX_LENGTH} 자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  taskDescription?: string;
  @ApiProperty({
    description: `TBM 위험요인 ${TBM_TASK_DESCRIPTION_MAX_LENGTH} 자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  riskFactor?: string;
  @ApiProperty({
    description: `TBM 안전 대책 ${TBM_TASK_DESCRIPTION_MAX_LENGTH} 자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  safetyMeasure?: string;
  @ApiProperty({
    description: `TBM 작업공종 리스트(위험성평가 불러오기시).`,
    required: false,
    nullable: false,
    type: () => [CreateRiskAssessmentConstructionTypeItemDto],
  })
  @IsOptional()
  @ValidateNested({ each: true })
  constructionTypes?: Array<CreateRiskAssessmentConstructionTypeItemDto>;
  @ApiProperty({
    description: `TBM 비고 리스트.`,
    required: false,
    nullable: false,
    type: () => [CreateNoteItemDto],
  })
  @IsOptional()
  @ValidateNested({ each: true })
  notes?: Array<CreateNoteItemDto>;
  @ApiProperty({
    description: `TBM 아차사고 리스트. ${lineBreakFromMD}
    위험성평가 불러오기한경우는 위험성평가 문서의 optionalInformation 에 있는 아차사고가 들어감.${lineBreakFromMD}
    그 외에는 만들기에서 아차사고 사용 선택 후 입력한 내용들이 들어감.`,
    required: false,
    nullable: false,
    type: () => [CreateAChaAccidentItemDto],
  })
  @IsOptional()
  @ValidateNested({ each: true })
  aChaAccidents?: Array<CreateAChaAccidentItemDto>;
  @ApiProperty({
    description: `문서 타입 (빈도강도,위험수준,기본, 위험성평가등록부 등) 호출하는 API 에 따라 맞춰서 보낸다.${generateGFMTable(
      [['키', '값'], ...getKenAndValueArrayFromEnum(TBMRiskLevelMode)],
    )}`,
    required: true,
    nullable: false,
    enum: TBMRiskLevelMode,
  })
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsEnum(TBMRiskLevelMode)
  riskLevelMode: TBMRiskLevelMode;
  @ApiProperty({
    description: `작성일`,
    required: false,
    nullable: true,
  })
  @IsDateString()
  workingDay: Date;
  @ApiProperty({
    description: `요청보내는 클라이언트의 Time zone. ${generateLink(
      'IANA',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )}에 정의된 TZ identifier 이다.`,
    required: false,
    nullable: false,
    enum: TIME_ZONE,
  })
  @IsOptional()
  @IsEnum(TIME_ZONE)
  timeZone?: TIME_ZONE;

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
  @IsOptional()
  @MaxLength(TBM_ETC_DESCRIPTION_MAX_LENGTH)
  @IsString()
  etcDescription?: string;
}

export class CreateContractorTBMDocumentBodyDto extends CreateTBMBodyBaseDto {
  @ApiProperty({
    description: `협력사 uuid.(협력사의 위험성평가 생성시에만 세팅.)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `TBM 이미지 파일 리스트.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  tbm_images: string;
}

export class CreatePartnerCompanyTBMDocumentBodyDto extends CreateTBMBodyBaseDto {
  @ApiProperty({
    description: `시공사 uuid.현장의`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `TBM 이미지 파일 리스트.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  tbm_images: string;
}

export class CreateTongPlaceTBMDocumentBodyDto extends CreateTBMBodyBaseDto {
  @ApiProperty({
    description: `TBM 이미지 파일 리스트.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  tbm_images: string;
}
export class CreateContractorWorkPlanForVehicleDocumentBodyDto extends OmitType(
  CreateRiskAssessmentBodyBaseDto,
  ['type'],
) {
  @ApiProperty({
    description: `협력사 uuid.(협력사의 작업계획서 생성시에만 세팅.)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `작업 계획서 작업 구분.
    ${generateGFMTable([
      ['값', '설명'],
      ...getKeyAndValueArrayFromIntegerKeyEnum(
        WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER,
      ),
    ])}`,
    required: true,
    nullable: false,
  })
  @Type(() => Number)
  @IsNumber()
  workingCategory: WorkPlanWorkingCategoryType;
  @ApiProperty({
    description: `작업 계획서 작업명.${TITLE_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @MaxLength(TITLE_LENGTH_CONSTANT)
  @IsString()
  workingName: string;
  @ApiProperty({
    description: `작업 계획서 작업장소 텍스트.${TITLE_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @MaxLength(TITLE_LENGTH_CONSTANT)
  @IsString()
  workingPlace: string;
  @ApiProperty({
    description: `작업 계획서 작업자 수.`,
    required: true,
    nullable: false,
  })
  @Type(() => Number)
  @IsInt()
  workerCount: number;
  @ApiProperty({
    description: `작업 계획서 운전원 리스트 CreateWorkPlanActorDto 참고.`,
    required: true,
    nullable: false,
    type: () => [CreateWorkPlanActorDto],
  })
  @Type(() => CreateWorkPlanActorDto)
  @IsArray()
  @ValidateNested({ each: true })
  operators: Array<CreateWorkPlanActorDto>;
  @ApiProperty({
    description: `작업 계획서 유도자 리스트 CreateWorkPlanActorDto 참고.`,
    required: true,
    nullable: false,
    type: () => [CreateWorkPlanActorDto],
  })
  @Type(() => CreateWorkPlanActorDto)
  @IsArray()
  @ValidateNested({ each: true })
  flaggers: Array<CreateWorkPlanActorDto>;

  @ApiProperty({
    description: `작업 계획서 사전조사 내용 CreatePreliminaryResearchDto 참고`,
    required: false,
    nullable: false,
    type: () => CreatePreliminaryResearchDto,
  })
  @IsOptional()
  @Type(() => CreatePreliminaryResearchDto)
  @ValidateNested()
  preliminaryResearch?: CreatePreliminaryResearchDto;

  @ApiProperty({
    description: `작업 계획서 기계장비재원 CreatePreliminaryResearchDto 참고`,
    required: false,
    nullable: false,
    type: () => CreatePreliminaryResearchDto,
  })
  @IsOptional()
  @Type(() => CreatePreliminaryResearchDto)
  @ValidateNested()
  machineEquipmentSpecifications?: CreatePreliminaryResearchDto;
  @ApiProperty({
    description: `작업 계획서 작업안전점검표 CreateWorkSafetyCheckListDto 참고`,
    required: true,
    nullable: false,
    type: () => [CreateWorkSafetyCheckListDto],
  })
  @Type(() => CreateWorkSafetyCheckListDto)
  @IsArray()
  @ValidateNested({ each: true })
  workplaceSafetyCheckList: Array<CreateWorkSafetyCheckListDto>;
  @ApiProperty({
    description: `작업 계획서 운행경로 및 방법 CreatePreliminaryResearchDto 참고`,
    required: false,
    nullable: false,
    type: () => CreatePreliminaryResearchDto,
  })
  @IsOptional()
  @Type(() => CreatePreliminaryResearchDto)
  @ValidateNested()
  operatingPathAndMethod?: CreatePreliminaryResearchDto;
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  operator_certification_images?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  operator_certificate_of_completion_images?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  flagger_certification_images?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  flagger_certificate_of_completion_images?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  preliminary_research_files?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  machine_equipment_specification_files?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  operating_path_and_method_files?: string[];
  @ApiProperty({
    description: `첨부파일 리스트. 최대 ${DOCUMENT_ATTACHMENT_MAX_LENGTH} 개`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  attachments?: string[];
}
export class CreatePartnerCompanyWorkPlanForVehicleDocumentBodyDto extends OmitType(
  CreateContractorWorkPlanForVehicleDocumentBodyDto,
  ['partnerCompanyUUID'],
) {
  @ApiProperty({
    description: `시공사 uuid.현장의`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
}
export class CreateRiskAssessmentMeetingRecordDocumentBodyDto {
  @ApiProperty({
    description: `현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `결제 라인 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  approveLineUUID: string;
  @ApiProperty({
    description: `회의 장소 이름 텍스트.${lineBreakFromMD}
    최대 ${RISK_ASSESSMENT_MEETING_RECORD_MEETING_PLACE_MAX_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  @MaxLength(RISK_ASSESSMENT_MEETING_RECORD_MEETING_PLACE_MAX_LENGTH)
  @IsString()
  meetingPlaceName: string;
  @ApiProperty({
    description: `회의 내용 텍스트.${lineBreakFromMD}
    최대 ${RISK_ASSESSMENT_MEETING_RECORD_MEETING_DESCRIPTION_MAX_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  @MaxLength(RISK_ASSESSMENT_MEETING_RECORD_MEETING_DESCRIPTION_MAX_LENGTH)
  @IsString()
  description: string;
  @ApiProperty({
    description: `회의 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  meetingDay: Date;
  @ApiProperty({
    description: `요청보내는 클라이언트의 Time zone. ${generateLink(
      'IANA',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )}에 정의된 TZ identifier 이다.`,
    required: false,
    nullable: false,
    enum: TIME_ZONE,
  })
  @IsOptional()
  @IsEnum(TIME_ZONE)
  timeZone?: TIME_ZONE;
  @ApiProperty({
    description: `비고 리스트.`,
    required: false,
    nullable: false,
    type: () => [CreateNoteItemMongoDto],
  })
  @IsOptional()
  @ValidateNested({ each: true })
  notes?: Array<CreateNoteItemMongoDto>;
  @ApiProperty({
    description: `위험성평가 회의록 파일 리스트`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  files?: string[];

  @ApiProperty({
    description: `첨부파일 리스트. ${DOCUMENT_ATTACHMENT_MAX_LENGTH}개까지 총 20MB 제한.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  attachments?: string[];
  constructor(props?: {
    tongPlaceUUID: string;
    approveLineUUID: string;
    meetingPlaceName: string;
    description: string;
    meetingDay: Date | string;
    timeZone?: TIME_ZONE;
    notes?: Array<CreateNoteItemMongoDto>;
    files?: string[];
    attachments?: string[];
  }) {
    if (props) {
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.approveLineUUID = props.approveLineUUID;
      this.meetingPlaceName = props.meetingPlaceName;
      this.description = props.description;
      if (isDateString(props.meetingDay)) {
        this.meetingDay = new Date(props.meetingDay);
      } else {
        this.meetingDay = props.meetingDay as Date;
      }
      if (props.timeZone) this.timeZone = props.timeZone;
      if (props.notes) this.notes = props.notes;
      if (props.files) this.files = props.files;
      if (props.attachments) this.attachments = props.attachments;
    }
  }
}
export class CreateContractorRiskAssessmentMeetingRecordDocumentBodyDto extends CreateRiskAssessmentMeetingRecordDocumentBodyDto {
  @ApiProperty({
    description: `협력사 uuid.(협력사의 작업계획서 생성시에만 세팅.)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  constructor(
    props?: {
      tongPlaceUUID: string;
      approveLineUUID: string;
      meetingPlaceName: string;
      description: string;
      meetingDay: Date | string;
      timeZone?: TIME_ZONE;
      notes?: Array<CreateNoteItemMongoDto>;
      files?: string[];
      attachments?: string[];
    } & {
      partnerCompanyUUID?: string;
    },
  ) {
    super(props);
    if (props) {
      if (props.partnerCompanyUUID)
        this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}
export class CreatePartnerCompanyRiskAssessmentMeetingRecordDocumentBodyDto extends CreateRiskAssessmentMeetingRecordDocumentBodyDto {
  @ApiProperty({
    description: `협력사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
  constructor(
    props?: {
      tongPlaceUUID: string;
      approveLineUUID: string;
      meetingPlaceName: string;
      description: string;
      meetingDay: Date | string;
      timeZone?: TIME_ZONE;
      notes?: Array<CreateNoteItemMongoDto>;
      files?: string[];
      attachments?: string[];
    } & {
      partnerCompanyUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}
export class CreateRiskAssessmentDocumentDto {
  authorName: string;
  jobTitle?: string;
  tongPlace: TongPlaceDocument;
  contractor: ContractorDocument;
  approvalLine: ApprovalLine;
  partnerCompany: PartnerCompanyDocument;
  isSingleTongPlaceDocument?: boolean;
  startedAt: Date;
  endedAt: Date;
}

export class CreateContractorFirstRiskAssessmentDocumentDto extends CreateRiskAssessmentDocumentDto {
  constructionTypes: CreateRiskAssessmentConstructionTypeItemDto[];
}

export class CreateTBMDocumentDto extends OmitType(
  CreateRiskAssessmentDocumentDto,
  ['startedAt', 'endedAt'],
) {
  riskLevelMode: TBMRiskLevelMode;
  riskAssessmentDocumentId?: string;
  constructionTypes?: CreateRiskAssessmentConstructionTypeItemDto[];
  workingDay: Date;
  taskDescription?: string;
  riskFactor?: string;
  safetyMeasure?: string;
  notes?: Array<CreateNoteItemDto>;
  aChaAccidents?: Array<CreateAChaAccidentItemDto>;
  tbmImages?: Array<string>;
  etcDescription?: string;
}

export class CreateRiskAssessmentMeetingRecordDocumentDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<RiskAssessmentMeetingRecordDocument> {
  @ApiProperty({ description: '작성자 이름', required: true, nullable: false })
  authorName: string;
  @ApiProperty({
    description: '작성자 직책 직종',
    required: false,
    nullable: true,
  })
  jobTitle?: string;
  @ApiProperty({
    description: '문서 작성된 현장.',
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDocument;
  @ApiProperty({
    description: '문서 작성된 시공사.',
    required: true,
    nullable: false,
  })
  contractor: ContractorDocument;

  @ApiProperty({
    description: '문서 결제 라인.',
    required: true,
    nullable: false,
  })
  approvalLine: ApprovalLine;
  @ApiProperty({
    description: '문서 작성된 협력사..',
    required: false,
    nullable: true,
  })
  partnerCompany?: PartnerCompanyDocument;
  @ApiProperty({
    description: '미팅 장소 이름.',
    required: true,
    nullable: false,
  })
  meetingPlaceName: string;
  @ApiProperty({
    description: '미팅 내용.',
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: '미팅 시간.',
    required: true,
    nullable: false,
  })
  meetingDay: Date | string;
  @ApiProperty({
    description: '미팅 대상의 TimeZone.',
    required: false,
    nullable: true,
  })
  timeZone?: TIME_ZONE;

  @IsOptional()
  @Type(() => CreateNoteItemMongoDto)
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH)
  @ValidateNested({ each: true })
  notes?: CreateNoteItemMongoDto[];
  @IsOptional()
  @Type(() => CreateDefaultFileDto)
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH)
  @ValidateNested({ each: true })
  files?: CreateDefaultFileDto[];

  @IsOptional()
  @Type(() => CreateDefaultFileDto)
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(DOCUMENT_ATTACHMENT_MAX_LENGTH)
  @ValidateNested({ each: true })
  attachments?: CreateDefaultFileDto[];
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      authorName: string;
      jobTitle?: string;
      tongPlace: TongPlaceDocument;
      contractor: ContractorDocument;
      approvalLine: ApprovalLine;
      partnerCompany: PartnerCompanyDocument;
      meetingPlaceName: string;
      description: string;
      meetingDay: Date | string;
      timeZone?: TIME_ZONE;
      notes?: CreateNoteItemMongoDto[];
      files?: CreateDefaultFileDto[];
      attachments?: CreateDefaultFileDto[];
    },
  ) {
    super(props);
    if (props) {
      this.authorName = props.authorName;
      if (props.jobTitle) this.jobTitle = props.jobTitle;
      this.tongPlace = props.tongPlace;
      this.partnerCompany = props.partnerCompany;
      this.approvalLine = props.approvalLine;
      this.meetingPlaceName = props.meetingPlaceName;
      this.description = props.description;
      if (isDateString(props.meetingDay)) {
        this.meetingDay = new Date(props.meetingDay);
      } else {
        this.meetingDay = props.meetingDay as Date;
      }
      if (props.timeZone) this.timeZone = props.timeZone;
      if (props.notes) this.notes = props.notes;
      if (props.files) this.files = props.files;
      if (props.attachments) this.attachments = props.attachments;
    }
  }
}
