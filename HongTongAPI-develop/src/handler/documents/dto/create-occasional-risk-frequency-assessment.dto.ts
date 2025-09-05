import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  RiskFrequency,
  RiskLevelMode,
  RiskPriority,
} from '../schemas/first-risk-assessment-document.schema';
import {
  CreateRiskAssessmentBodyBaseDto,
  CreateRiskAssessmentConstructionTypeItemPropertyDto,
  CreateRiskAssessmentDocumentDto,
} from './create-document.dto';
import { CreateOptionalInformationBodyDto } from './create-optional-information.dto';
import {
  CreateOccasionalRiskAssessmentRiskFactorCategoryItemDto,
  CreateOccasionalRiskAssessmentSubCategoryItemDto,
} from './create-occasional-risk-level-assessment.dto';

export class CreateRiskFrequencyDataDto {
  @ApiProperty({
    description: `강도`,
    required: true,
    nullable: false,
    enum: RiskPriority,
  })
  @IsEnum(RiskPriority)
  riskPriority: RiskPriority;
  @ApiProperty({
    description: `빈도`,
    required: true,
    nullable: false,
    enum: RiskFrequency,
  })
  @IsEnum(RiskFrequency)
  riskFrequency: RiskFrequency;
}

export class CreateOccasionalRiskFrequencyAssessmentRiskFactorCategoryItemDto extends CreateOccasionalRiskAssessmentRiskFactorCategoryItemDto {
  @ApiProperty({
    description: `위험요인의 위험성 수준(빈도강도) 데이터`,
    required: true,
    nullable: false,
    type: () => CreateRiskFrequencyDataDto,
  })
  @ValidateNested()
  riskLevel: CreateRiskFrequencyDataDto;
  @ApiProperty({
    description: `개선대책의 개선 후 등급(빈도강도) 데이터`,
    required: true,
    nullable: false,
    type: () => CreateRiskFrequencyDataDto,
  })
  @ValidateNested()
  postImprovementRating: CreateRiskFrequencyDataDto;
}

export class CreateOccasionalRiskFrequencyAssessmentSubCategoryItemDto extends CreateOccasionalRiskAssessmentSubCategoryItemDto {
  @ApiProperty({
    description: `위험요인(riskFactorCategory) 리스트`,
    required: false,
    nullable: false,
    type: () => [
      CreateOccasionalRiskFrequencyAssessmentRiskFactorCategoryItemDto,
    ],
  })
  @ValidateNested({ each: true })
  riskFactorCategories: Array<CreateOccasionalRiskFrequencyAssessmentRiskFactorCategoryItemDto>;
}

export class CreateOccasionalRiskFrequencyAssessmentMajorCategoryItemDto extends CreateRiskAssessmentConstructionTypeItemPropertyDto {
  @ApiProperty({
    description: `소분류(subCategory) 리스트`,
    required: false,
    nullable: false,
    type: () => [CreateOccasionalRiskFrequencyAssessmentSubCategoryItemDto],
  })
  @ValidateNested({ each: true })
  subCategories: Array<CreateOccasionalRiskFrequencyAssessmentSubCategoryItemDto>;
}

export class CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto {
  @ApiProperty({
    description: `대분류(majorCategory)`,
    required: false,
    nullable: false,
    type: () => CreateOccasionalRiskFrequencyAssessmentMajorCategoryItemDto,
  })
  @ValidateNested()
  majorCategory: CreateOccasionalRiskFrequencyAssessmentMajorCategoryItemDto;
}

export class CreateContractorOccasionalRiskFrequencyAssessmentDocumentBodyDto extends CreateRiskAssessmentBodyBaseDto {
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
    type: () => [
      CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
    ],
  })
  @ValidateNested({ each: true })
  constructionTypes: CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto[];
  @ApiProperty({
    description: '선택 정보 입력 여부.(true 면 사용, false 면 미사용)',
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isUseOptionalInformationInput: boolean;
  @ApiProperty({
    description: '선택 정보 입력 여부 true 일 때 세팅하는 선택정보.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @ValidateNested()
  optionalInformation?: CreateOptionalInformationBodyDto;
}

export class CreatePartnerCompanyOccasionalRiskFrequencyAssessmentDocumentBodyDto extends CreateRiskAssessmentBodyBaseDto {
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
    type: () => [
      CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
    ],
  })
  @ValidateNested({ each: true })
  constructionTypes: CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto[];
  @ApiProperty({
    description: '선택 정보 입력 여부.(true 면 사용, false 면 미사용)',
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isUseOptionalInformationInput: boolean;
  @ApiProperty({
    description: '선택 정보 입력 여부 true 일 때 세팅하는 선택정보.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @ValidateNested()
  optionalInformation?: CreateOptionalInformationBodyDto;
}

export class CreateTongPlaceOccasionalRiskFrequencyAssessmentDocumentBodyDto extends CreateRiskAssessmentBodyBaseDto {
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
    type: () => [
      CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto,
    ],
  })
  @ValidateNested({ each: true })
  constructionTypes: CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto[];
  @ApiProperty({
    description: '선택 정보 입력 여부.(true 면 사용, false 면 미사용)',
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isUseOptionalInformationInput: boolean;
  @ApiProperty({
    description: '선택 정보 입력 여부 true 일 때 세팅하는 선택정보.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @ValidateNested()
  optionalInformation?: CreateOptionalInformationBodyDto;
}

export class CreateContractorOccasionalRiskFrequencyAssessmentDocumentDto extends CreateRiskAssessmentDocumentDto {
  constructionTypes: CreateRiskAssessmentOccasionalRiskFrequencyConstructionTypeItemDto[];
  isUseOptionalInformationInput: boolean;
  optionalInformation?: CreateOptionalInformationBodyDto;
}
