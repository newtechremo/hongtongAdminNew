import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  ValidateNested,
} from 'class-validator';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { ModifyRiskAssessmentModelType } from '../../../base/remoBaseSchema';
import { Expose, instanceToPlain, Type } from 'class-transformer';
import {
  InitializeConflictError,
  NotInitializedError,
} from '../../../exceptions/documents/modify-risk-assessment.error';
import { Model, Types } from 'mongoose';
import { MajorRiskCategoryItemDocument } from '../../risk-categories/schemas/major-risk-category-item.schema';
import { RiskCounterMeasureCategoryItemDocument } from '../../risk-categories/schemas/risk-counter-measure-category-item.schema';
import {
  FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
  SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { RiskLevel } from '../schemas/first-risk-assessment-document.schema';
import { FirstConstructionRiskLevelTypeItemDocument } from '../schemas/first-construction-risk-level-type-item.schema';
import { FirstSubRiskCategoryItemDocument } from '../../risk-categories/schemas/first-sub-risk-category-item.schema';
import { FirstAssessmentRiskFactorCategoryItemDocument } from '../../risk-categories/schemas/first-assessment-risk-factor-category-item.schema';
import {
  ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
} from '../../../types/dto/document/risk-assessment-document';

export class UpdateDocumentParamsDto {
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;

  constructor(params?: { documentId: string }) {
    if (params) {
      this.documentId = params.documentId;
    }
  }
}

export class UpdateContractorDocumentDurationParamsDto extends UpdateDocumentParamsDto {
  @ApiProperty({
    description: `시공사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;

  constructor(params?: { documentId: string; contractorUUID: string }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}

export class UpdatePartnerCompanyDocumentDurationParamsDto extends UpdateDocumentParamsDto {
  @ApiProperty({
    description: `협력사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  constructor(params?: { documentId: string; partnerCompanyUUID: string }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class UpdateTongPlaceDocumentDurationParamsDto extends UpdateDocumentParamsDto {
  @ApiProperty({
    description: `단독현장 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { documentId: string; tongPlaceUUID: string }) {
    super(params);
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}

export class UpdateDocumentDurationBodyDto {
  @ApiProperty({
    description: `시작일`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  startedAt?: Date;
  @ApiProperty({
    description: `종료일`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  endedAt?: Date;
}

export class UpdateDocumentDurationDto {
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `시작일`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  startedAt?: Date;
  @ApiProperty({
    description: `종료일`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  endedAt?: Date;
}
export class ModifyRiskAssessmentMongoDBDocumentBaseDto<
  T extends ModifyRiskAssessmentModelType,
> {
  @ApiProperty({
    description: `기존에 문서에 작업공종 아이템이 존재하는 것 일 떄 존해하는 작업공종 아이템의 ObjectId`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsMongoId()
  _id?: string;

  @ApiProperty({
    description: `생성일`,
    required: false,
    nullable: false,
  })
  // @Type(() => Date)
  @IsOptional()
  @IsDateString()
  createdAt?: Date;
  @ApiProperty({
    description: `수정일`,
    required: false,
    nullable: false,
  })
  // @Type(() => Date)
  @IsOptional()
  @IsDateString()
  updatedAt?: Date;

  @Expose({ toPlainOnly: true })
  private _initialized = false;
  @Expose({ toPlainOnly: true })
  private _model: Model<T>;

  constructor(props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType) {
    if (props) {
      if (props._id) this._id = props._id;
      if (props.createdAt) this.createdAt = props.createdAt;
      if (props.updatedAt) this.updatedAt = props.updatedAt;
    }
  }

  @Expose({ toPlainOnly: true })
  get isInitialized(): boolean {
    return this._initialized;
  }

  @Expose({ toClassOnly: true })
  getDocument(): T {
    if (!this._model) throw new NotInitializedError();
    if (this._id) {
      return new this._model({
        ...instanceToPlain(this, {}),
        _id: new Types.ObjectId(this._id),
      });
    }
    return new this._model({ ...instanceToPlain(this, {}) });
  }

  @Expose({ toClassOnly: true })
  initialize(model: Model<T>): void {
    if (this.isInitialized) throw new InitializeConflictError();
    this._model = model;
    this._initialized = true;
  }
}
export class ModifyRiskAssessmentConstructionTypeItemPropertyDto<
  T extends ModifyRiskAssessmentModelType,
> extends ModifyRiskAssessmentMongoDBDocumentBaseDto<T> {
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
    required: true,
    nullable: false,
  })
  @Length(0, MAJOR_CATEGORY_LENGTH_CONSTANT)
  @IsString()
  text: string;
  constructor(
    props?: {
      uuid?: string;
      text: string;
    } & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
  ) {
    super(props);
    if (props) {
      if (props.uuid) this.uuid = props.uuid;
      this.text = props.text;
    }
  }
}
export class ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto extends ModifyRiskAssessmentConstructionTypeItemPropertyDto<RiskCounterMeasureCategoryItemDocument> {
  constructor(
    props?: ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ) {
    super(props);
  }
}
export class ModifyRiskAssessmentRiskFactorCategoryItemDto extends ModifyRiskAssessmentConstructionTypeItemPropertyDto<FirstAssessmentRiskFactorCategoryItemDocument> {
  @ApiProperty({
    description: `작업 기간중 시작 시간.`,
    required: false,
    nullable: false,
  })
  @IsDateString()
  constructionStartDate: string;
  @ApiProperty({
    description: `작업 기간중 종료 시간.`,
    required: false,
    nullable: false,
  })
  @IsDateString()
  constructionEndDate: string;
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
  constructor(
    props?: {
      constructionStartDate: string;
      constructionEndDate: string;
      riskLevel: RiskLevel;
      counterMeasureCategory: ModifyRiskAssessmentRiskCounterMeasureCategoryItemDto;
    } & ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.constructionStartDate = props.constructionStartDate;
      this.constructionEndDate = props.constructionEndDate;
      this.riskLevel = props.riskLevel;
      this.counterMeasureCategory = props.counterMeasureCategory;
    }
  }
}

export class ModifyRiskAssessmentSubCategoryItemDto extends ModifyRiskAssessmentConstructionTypeItemPropertyDto<FirstSubRiskCategoryItemDocument> {
  @ApiProperty({
    description: `위험요인(riskFactorCategory) 리스트`,
    required: true,
    nullable: false,
    type: () => [ModifyRiskAssessmentRiskFactorCategoryItemDto],
  })
  @Type(() => ModifyRiskAssessmentRiskFactorCategoryItemDto)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH)
  @ValidateNested({ each: true })
  riskFactorCategories: Array<ModifyRiskAssessmentRiskFactorCategoryItemDto>;
  constructor(
    props?: {
      riskFactorCategories: Array<ModifyRiskAssessmentRiskFactorCategoryItemDto>;
    } & ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.riskFactorCategories = props.riskFactorCategories;
    }
  }
}

export class ModifyRiskAssessmentMajorCategoryItemDto extends ModifyRiskAssessmentConstructionTypeItemPropertyDto<MajorRiskCategoryItemDocument> {
  @ApiProperty({
    description: `소분류(subCategory) 리스트`,
    required: true,
    nullable: false,
    type: () => [ModifyRiskAssessmentSubCategoryItemDto],
  })
  @Type(() => ModifyRiskAssessmentSubCategoryItemDto)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH)
  @ValidateNested({ each: true })
  subRiskCategories: Array<ModifyRiskAssessmentSubCategoryItemDto>;
  constructor(
    props?: {
      subRiskCategories: Array<ModifyRiskAssessmentSubCategoryItemDto>;
    } & ModifyRiskAssessmentConstructionTypeItemPropertyDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.subRiskCategories = props.subRiskCategories;
    }
  }
}
export class ModifyRiskAssessmentConstructionTypeItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<FirstConstructionRiskLevelTypeItemDocument> {
  @ApiProperty({
    description: `대분류(majorCategory)`,
    required: false,
    nullable: false,
    type: () => ModifyRiskAssessmentMajorCategoryItemDto,
  })
  @Type(() => ModifyRiskAssessmentMajorCategoryItemDto)
  @ValidateNested()
  majorCategory: ModifyRiskAssessmentMajorCategoryItemDto;

  constructor(
    props?: {
      majorCategory: ModifyRiskAssessmentMajorCategoryItemDto;
    } & ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType,
  ) {
    super(props);
    if (props) {
      this.majorCategory = props.majorCategory;
    }
  }
}

export class ModifyRiskAssessmentDocumentBodyBaseDto {
  @ApiProperty({
    description: `작업 공종 리스트`,
    required: true,
    nullable: false,
    type: () => [ModifyRiskAssessmentConstructionTypeItemDto],
  })
  @Type(() => ModifyRiskAssessmentConstructionTypeItemDto)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH)
  @ValidateNested({ each: true })
  constructionTypes: Array<ModifyRiskAssessmentConstructionTypeItemDto>;
}
export class ModifyFirstAndRegularRiskAssessmentDocumentParamsDto extends UpdateContractorDocumentDurationParamsDto {}
export class ModifyFirstAndRegularRiskAssessmentDocumentByPartnerCompanyParamsDto extends UpdatePartnerCompanyDocumentDurationParamsDto {}

export class ModifyFirstAndRegularRiskAssessmentDocumentByContractorQueryDto {
  @ApiProperty({
    description: `협력사 uuid.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;

  constructor(params?: { partnerCompanyUUID?: string }) {
    if (params) {
      if (params.partnerCompanyUUID)
        this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class ModifyFirstAndRegularRiskAssessmentDocumentBodyDto extends ModifyRiskAssessmentDocumentBodyBaseDto {}
