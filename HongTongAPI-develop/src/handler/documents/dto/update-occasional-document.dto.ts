import {
  OccasionalRiskLevelConstructionTypeItemDocument,
  OccasionalRiskLevelConstructionTypeItemSchema,
} from '../schemas/occasioanl-risk-level-construction-type-item.schema';
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
} from '../../../types/dto/document/risk-assessment-document';
import {
  ModifyRiskAssessmentConstructionTypeItemPropertyDto,
  ModifyRiskAssessmentMongoDBDocumentBaseDto,
  ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto,
} from './update-document.dto';
import { OccasionalSubRiskCategoryItemDocument } from '../../risk-categories/schemas/occasional-sub-risk-category-item.schema';
import {
  FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
  REVIEW_ITEMS_ARRAY_MAX_LENGTH,
  SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { TakeActorDocument } from '../schemas/take-actor.schema';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
  ReviewItemDocument,
} from '../schemas/review-item.schema';
import { MajorRiskCategoryItemDocument } from '../../risk-categories/schemas/major-risk-category-item.schema';
import { AcceptTargetItemDocument } from '../schemas/accept-target-item.schema';
import { OccasionalAssessmentLevelRiskFactorCategoryItemDocument } from '../../risk-categories/schemas/occasional-assessment-level-risk-factor-category-item.schema';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  RiskFrequency,
  RiskGrade,
  RiskLevel,
  RiskPriority,
} from '../schemas/first-risk-assessment-document.schema';
import { OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument } from '../../risk-categories/schemas/occasional-assessment-frequency-risk-factor-category-item.schema';
import { RiskFrequencyDataDocument } from '../schemas/risk-frequency-data.schema';
import {
  NAME_LENGTH_CONSTANT,
  REVIEW_DESCRIPTION_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';

export class ModifyOccasionalAcceptTargetItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<AcceptTargetItemDocument> {
  @ApiProperty({
    description: `팀 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  uuid: string;
  @ApiProperty({
    description: `해당 팀의 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `삭제여부.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDate()
  deletedAt?: Date;
  constructor(
    props?: {
      uuid: string;
      name: string;
      deletedAt?: Date;
    } & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.uuid = props.uuid;
      this.name = props.name;
      if (props.deletedAt) this.deletedAt = props.deletedAt;
    }
  }
}
export class ModifyOccasionalRiskFrequencyDataItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<RiskFrequencyDataDocument> {
  @ApiProperty({
    description: `강도`,
    required: true,
    nullable: false,
  })
  @IsEnum(RiskPriority)
  riskPriority: RiskPriority;
  @ApiProperty({
    description: `빈도`,
    required: true,
    nullable: false,
  })
  @IsEnum(RiskFrequency)
  riskFrequency: RiskFrequency;
}
export class ModifyOccasionalLevelRiskAssessmentRiskFactorCategoryItemDto extends ModifyRiskAssessmentConstructionTypeItemPropertyDto<OccasionalAssessmentLevelRiskFactorCategoryItemDocument> {
  @ApiProperty({
    description: `작업 기간중 시작 시간.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  constructionStartDate?: string;
  @ApiProperty({
    description: `작업 기간중 종료 시간.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  constructionEndDate?: string;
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
  @ApiProperty({
    description: `개선대책(riskCounterMeasure)`,
    required: true,
    nullable: false,
    type: () => ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto,
  })
  @Type(() => ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto)
  @ValidateNested()
  counterMeasureCategory: ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto;

  @ApiProperty({
    description: `확인여부. true 면 근로자 확인 대상. false 면 근로자 비확인`,
    required: true,
    nullable: false,
  })
  @Type(() => Boolean)
  @IsBoolean()
  isAcceptable: boolean;
  @ApiProperty({
    description: `확인 대상 팀 리스트.`,
    required: true,
    nullable: false,
  })
  @Type(() => ModifyOccasionalAcceptTargetItemDto)
  @ValidateNested({ each: true })
  acceptAssignTeams: ModifyOccasionalAcceptTargetItemDto[];
  constructor(
    props?: {
      constructionStartDate?: string;
      constructionEndDate?: string;
      riskLevel: RiskLevel;
      counterMeasureCategory: ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto;
      isAcceptable: boolean;
      acceptAssignTeams: ModifyOccasionalAcceptTargetItemDto[];
    } & ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ) {
    super(props);
    if (props) {
      if (props.constructionStartDate)
        this.constructionStartDate = props.constructionStartDate;
      if (props.constructionEndDate)
        this.constructionEndDate = props.constructionEndDate;
      this.riskLevel = props.riskLevel;
      this.counterMeasureCategory = props.counterMeasureCategory;
      this.isAcceptable = props.isAcceptable;
      this.acceptAssignTeams = props.acceptAssignTeams;
    }
  }
}
export class ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto extends ModifyRiskAssessmentConstructionTypeItemPropertyDto<OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument> {
  @ApiProperty({
    description: `위험성 수준 평가등급`,
    required: true,
    nullable: false,
    enum: RiskGrade,
  })
  @IsEnum(RiskGrade)
  riskLevelGrade: RiskGrade;
  @ApiProperty({
    description: `개선 후 등급`,
    required: true,
    nullable: false,
  })
  @Type(() => ModifyOccasionalRiskFrequencyDataItemDto)
  @ValidateNested()
  postImprovementRating: ModifyOccasionalRiskFrequencyDataItemDto;
  @ApiProperty({
    description: `개선 후 등급 평가 등급`,
    required: true,
    nullable: false,
    enum: RiskGrade,
  })
  @IsEnum(RiskGrade)
  postImprovementRatingGrade: RiskGrade;
  @ApiProperty({
    description: `작업 기간중 시작 시간.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  constructionStartDate?: string;
  @ApiProperty({
    description: `작업 기간중 종료 시간.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  constructionEndDate?: string;
  @ApiProperty({
    description: `위험성 수준.${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(RiskLevel),
    ])}`,
    required: true,
    nullable: false,
    enum: RiskLevel,
  })
  @Type(() => ModifyOccasionalRiskFrequencyDataItemDto)
  @ValidateNested()
  riskLevel: ModifyOccasionalRiskFrequencyDataItemDto;
  @ApiProperty({
    description: `개선대책(riskCounterMeasure)`,
    required: true,
    nullable: false,
    type: () => ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto,
  })
  @Type(() => ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto)
  @ValidateNested()
  counterMeasureCategory: ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto;
  @ApiProperty({
    description: `확인여부. true 면 근로자 확인 대상. false 면 근로자 비확인`,
    required: true,
    nullable: false,
  })
  @Type(() => Boolean)
  @IsBoolean()
  isAcceptable: boolean;
  @ApiProperty({
    description: `확인 대상 팀 리스트.`,
    required: true,
    nullable: false,
  })
  @Type(() => ModifyOccasionalAcceptTargetItemDto)
  @ValidateNested({ each: true })
  acceptAssignTeams: ModifyOccasionalAcceptTargetItemDto[];

  constructor(
    props?: {
      constructionStartDate?: string;
      constructionEndDate?: string;
      riskLevelGrade: RiskGrade;
      postImprovementRating: ModifyOccasionalRiskFrequencyDataItemDto;
      postImprovementRatingGrade: RiskGrade;
      riskLevel: ModifyOccasionalRiskFrequencyDataItemDto;
      counterMeasureCategory: ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto;
      isAcceptable: boolean;
      acceptAssignTeams: ModifyOccasionalAcceptTargetItemDto[];
    } & ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ) {
    super(props);
    if (props) {
      if (props.constructionStartDate)
        this.constructionStartDate = props.constructionStartDate;
      if (props.constructionEndDate)
        this.constructionEndDate = props.constructionEndDate;
      this.riskLevelGrade = props.riskLevelGrade;
      this.postImprovementRating = props.postImprovementRating;
      this.postImprovementRatingGrade = props.postImprovementRatingGrade;
      this.riskLevel = props.riskLevel;
      this.counterMeasureCategory = props.counterMeasureCategory;
      this.isAcceptable = props.isAcceptable;
      this.acceptAssignTeams = props.acceptAssignTeams;
    }
  }
}
export class ModifyTakeActorItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<TakeActorDocument> {
  @ApiProperty({
    description: `유저 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  uuid: string;
  @ApiProperty({
    description: `권한 프로필의 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  @IsEnum(PermissionProfileAndAttendanceInfoTypeEnum)
  profileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `시공사 이름. ${NAME_LENGTH_CONSTANT}자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  contractorName?: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  affiliatedCompany: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  jobTitle: string;
  constructor(
    props?: {
      uuid: string;
      permissionProfileUUID: string;
      profileType: PermissionProfileAndAttendanceInfoType;
      name: string;
      contractorName?: string;
      affiliatedCompany: string;
      jobTitle: string;
    } & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.uuid = props.uuid;
      this.permissionProfileUUID = props.permissionProfileUUID;
      this.profileType = props.profileType;
      this.name = props.name;
      if (props.contractorName) this.contractorName = props.contractorName;
      this.affiliatedCompany = props.affiliatedCompany;
      this.jobTitle = props.jobTitle;
    }
  }
}
export class ModifyReviewItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<ReviewItemDocument> {
  @ApiProperty({
    description: `유저 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  uuid: string;
  @ApiProperty({
    description: `권한 프로필 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  @IsEnum(PermissionProfileAndAttendanceInfoTypeEnum)
  profileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `시공사 이름. ${NAME_LENGTH_CONSTANT}자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  contractorName?: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  affiliatedCompany: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  jobTitle: string;
  @ApiProperty({
    description: `검토내용 텍스트 컨텐츠. ${REVIEW_DESCRIPTION_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(REVIEW_DESCRIPTION_LENGTH_CONSTANT)
  text: string;
  @ApiProperty({
    description: `삭제 여부`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  deletedAt?: Date;
  constructor(
    props?: {
      uuid: string;
      permissionProfileUUID: string;
      profileType: PermissionProfileAndAttendanceInfoType;
      name: string;
      contractorName?: string;
      affiliatedCompany: string;
      jobTitle: string;
      text: string;
      deletedAt?: Date;
    } & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.uuid = props.uuid;
      this.permissionProfileUUID = props.permissionProfileUUID;
      this.profileType = props.profileType;
      this.name = props.name;
      if (props.contractorName) this.contractorName = props.contractorName;
      this.affiliatedCompany = props.affiliatedCompany;
      this.jobTitle = props.jobTitle;
      this.text = props.text;
      if (props.deletedAt) this.deletedAt = props.deletedAt;
    }
  }
}
export class ModifyOccasionalRiskAssessmentSubCategoryItemDto extends ModifyRiskAssessmentConstructionTypeItemPropertyDto<OccasionalSubRiskCategoryItemDocument> {
  @ApiProperty({
    description: `위험요인(riskFactorCategory) 리스트`,
    required: true,
    nullable: false,
    isArray: true,
    anyOf: [
      {
        $ref: getSchemaPath(
          'ModifyOccasionalLevelRiskAssessmentRiskFactorCategoryItemDto',
        ),
      },
      {
        $ref: getSchemaPath(
          'ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto',
        ),
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH)
  @ValidateNested({ each: true })
  riskFactorCategories: Array<
    | ModifyOccasionalLevelRiskAssessmentRiskFactorCategoryItemDto
    | ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto
  >;
  @ApiProperty({
    description: `조치일`,
    required: true,
    nullable: false,
  })
  @Type(() => Date)
  @IsDate()
  takeActionDate: Date;
  @ApiProperty({
    description: `조치자`,
    required: true,
    nullable: false,
    type: () => ModifyTakeActorItemDto,
  })
  @Type(() => ModifyTakeActorItemDto)
  @ValidateNested()
  takeActor: ModifyTakeActorItemDto;
  @ApiProperty({
    description: `조치확인자`,
    required: true,
    nullable: false,
    type: () => ModifyTakeActorItemDto,
  })
  @Type(() => ModifyTakeActorItemDto)
  @ValidateNested()
  takeActionChecker: ModifyTakeActorItemDto;
  @ApiProperty({
    description: `검토내용 리스트. 최대 ${REVIEW_ITEMS_ARRAY_MAX_LENGTH}개 까지 가능.`,
    required: true,
    nullable: false,
    type: () => [ModifyReviewItemDto],
  })
  @Type(() => ModifyReviewItemDto)
  @ValidateNested({ each: true })
  reviewItems: ModifyReviewItemDto[];
  @ApiProperty({
    description: `생성일`,
    required: true,
    nullable: false,
  })
  @IsDate()
  createdAt: Date;
  @ApiProperty({
    description: `수정일`,
    required: true,
    nullable: false,
  })
  @IsDate()
  updatedAt: Date;
  constructor(
    props?: {
      riskFactorCategories: Array<
        | ModifyOccasionalLevelRiskAssessmentRiskFactorCategoryItemDto
        | ModifyOccasionalFrequencyRiskAssessmentRiskFactorCategoryItemDto
      >;
      takeActionDate: Date;
      takeActor: ModifyTakeActorItemDto;
      takeActionChecker: ModifyTakeActorItemDto;
      reviewItems: ModifyReviewItemDto[];
      createdAt: Date;
      updatedAt: Date;
    } & ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.riskFactorCategories = props.riskFactorCategories;
      if (this.takeActionDate) this.takeActionDate = props.takeActionDate;
      if (this.takeActor) this.takeActor = props.takeActor;
      if (this.takeActionChecker)
        this.takeActionChecker = props.takeActionChecker;
      if (this.reviewItems) this.reviewItems = props.reviewItems;
      if (this.createdAt) this.createdAt = props.createdAt;
      if (this.updatedAt) this.updatedAt = props.updatedAt;
    }
  }
}

export class ModifyOccasionalRiskAssessmentMajorCategoryItemDto extends ModifyRiskAssessmentConstructionTypeItemPropertyDto<MajorRiskCategoryItemDocument> {
  @ApiProperty({
    description: `소분류(subCategory) 리스트`,
    required: true,
    nullable: false,
    type: () => [ModifyOccasionalRiskAssessmentSubCategoryItemDto],
  })
  @Type(() => ModifyOccasionalRiskAssessmentSubCategoryItemDto)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH)
  @ValidateNested({ each: true })
  subRiskCategories: Array<ModifyOccasionalRiskAssessmentSubCategoryItemDto>;
  constructor(
    props?: {
      subRiskCategories: Array<ModifyOccasionalRiskAssessmentSubCategoryItemDto>;
    } & ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.subRiskCategories = props.subRiskCategories;
    }
  }
}
export class ModifyOccasionalRiskAssessmentConstructionTypeItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<OccasionalRiskLevelConstructionTypeItemDocument> {
  @ApiProperty({
    description: `대분류(majorCategory)`,
    required: false,
    nullable: false,
    type: () => ModifyOccasionalRiskAssessmentMajorCategoryItemDto,
  })
  @Type(() => ModifyOccasionalRiskAssessmentMajorCategoryItemDto)
  @ValidateNested()
  majorCategory: ModifyOccasionalRiskAssessmentMajorCategoryItemDto;
  @ApiProperty({
    description: `수시 위험성평가 작업공종 종류. ${OccasionalRiskLevelConstructionTypeItemSchema.getCollectionName()}`,
    required: false,
    nullable: false,
  })
  kind?: string;

  constructor(
    props?: {
      majorCategory: ModifyOccasionalRiskAssessmentMajorCategoryItemDto;
      kind?: string;
    } & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.majorCategory = props.majorCategory;
      if (props.kind) {
        if (
          props.kind ===
          OccasionalRiskLevelConstructionTypeItemSchema.getCollectionName()
        ) {
          this.kind = props.kind;
        }
      }
      return;
    }
  }
}

export class ModifyOccasionalRiskAssessmentDocumentBodyBaseDto {
  @ApiProperty({
    description: `작업 공종 리스트`,
    required: true,
    nullable: false,
    type: () => [ModifyOccasionalRiskAssessmentConstructionTypeItemDto],
  })
  @Type(() => ModifyOccasionalRiskAssessmentConstructionTypeItemDto)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH)
  @ValidateNested({ each: true })
  constructionTypes: Array<ModifyOccasionalRiskAssessmentConstructionTypeItemDto>;
  constructor(props?: {
    constructionTypes: Array<ModifyOccasionalRiskAssessmentConstructionTypeItemDto>;
  }) {
    if (props) {
      this.constructionTypes = props.constructionTypes;
    }
  }
}
export class ModifyOccasionalRiskAssessmentDocumentBodyDto extends ModifyOccasionalRiskAssessmentDocumentBodyBaseDto {}
