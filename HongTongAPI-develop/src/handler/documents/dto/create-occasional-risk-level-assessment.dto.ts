import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  RiskLevel,
  RiskLevelMode,
} from '../schemas/first-risk-assessment-document.schema';
import {
  CreateRiskAssessmentBodyBaseDto,
  CreateRiskAssessmentConstructionTypeItemPropertyDto,
  CreateRiskAssessmentDocumentDto,
} from './create-document.dto';
import { PermissionProfileAndAttendanceInfoTypeEnum } from '../schemas/review-item.schema';
import {
  NAME_LENGTH_CONSTANT,
  REVIEW_DESCRIPTION_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { CreateOptionalInformationBodyDto } from './create-optional-information.dto';

export class CreateOccasionalRiskAssessmentAssignTeamItemDto {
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
}

export class CreateOccasionalRiskAssessmentTakeActorItemDto {
  @ApiProperty({
    description: `유저 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  uuid: string;
  @ApiProperty({
    description: `권한 프로필 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  @IsString()
  profileType: string;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `시공사 이름. ${NAME_LENGTH_CONSTANT}자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  contractorName?: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  affiliatedCompany: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  jobTitle: string;
}

export class CreateOccasionalRiskAssessmentRequesterItemDto {
  @ApiProperty({
    description: `유저 uuid. **해당 파라미터는 서버에서 세팅되므로 클라이언트에서 세팅하지 않는다.**`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  uuid: string;
  @ApiProperty({
    description: `권한 프로필 uuid. **해당 파라미터는 서버에서 세팅되므로 클라이언트에서 세팅하지 않는다.**`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사) **해당 파라미터는 서버에서 세팅되므로 클라이언트에서 세팅하지 않는다.**`,
    required: false,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  @IsOptional()
  @IsString()
  profileType: string;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한 **해당 파라미터는 서버에서 세팅되므로 클라이언트에서 세팅하지 않는다.**`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `시공사 이름. ${NAME_LENGTH_CONSTANT}자 제한 **해당 파라미터는 서버에서 세팅되므로 클라이언트에서 세팅하지 않는다.**`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  contractorName?: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한 **해당 파라미터는 서버에서 세팅되므로 클라이언트에서 세팅하지 않는다.**`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  affiliatedCompany?: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한 **해당 파라미터는 서버에서 세팅되므로 클라이언트에서 세팅하지 않는다.**`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_LENGTH_CONSTANT)
  jobTitle?: string;
}

export class CreateOccasionalRiskAssessmentReviewItemDto extends CreateOccasionalRiskAssessmentRequesterItemDto {
  @ApiProperty({
    description: `검토내용 텍스트 컨텐츠. ${REVIEW_DESCRIPTION_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(REVIEW_DESCRIPTION_LENGTH_CONSTANT)
  text: string;
}

export class CreateOccasionalRiskAssessmentRiskFactorCategoryItemDto extends CreateRiskAssessmentConstructionTypeItemPropertyDto {
  @ApiProperty({
    description: `개선대책(riskCounterMeasure)`,
    required: true,
    nullable: false,
    type: () => CreateRiskAssessmentConstructionTypeItemPropertyDto,
  })
  @ValidateNested()
  riskCounterMeasureCategory: CreateRiskAssessmentConstructionTypeItemPropertyDto;
  @ApiProperty({
    description: `확인여부. true 면 근로자 확인 대상. false 면 근로자 비확인`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isAcceptable: boolean;
  @ApiProperty({
    description: `확인 대상 팀 파라미터 리스트.${lineBreakFromMD}
    확인여부(isAcceptable) 가 true(근로자 확인 대상)인 경우에만 세팅되어야함.`,
    required: false,
    nullable: false,
    type: () => [CreateOccasionalRiskAssessmentAssignTeamItemDto],
  })
  @IsOptional()
  @ValidateNested({ each: true })
  acceptAssignTeams: CreateOccasionalRiskAssessmentAssignTeamItemDto[];
}

export class CreateOccasionalRiskLevelAssessmentRiskFactorCategoryItemDto extends CreateOccasionalRiskAssessmentRiskFactorCategoryItemDto {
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

export class CreateOccasionalRiskAssessmentSubCategoryItemDto extends CreateRiskAssessmentConstructionTypeItemPropertyDto {
  @ApiProperty({
    description: `조치일`,
    required: false,
    nullable: false,
  })
  @IsDateString()
  takeActionDate: Date;
  @ApiProperty({
    description: '조치자',
    required: true,
    nullable: false,
    type: () => CreateOccasionalRiskAssessmentTakeActorItemDto,
  })
  @ValidateNested()
  takeActor: CreateOccasionalRiskAssessmentTakeActorItemDto;
  @ApiProperty({
    description: '조치 확인자',
    required: true,
    nullable: false,
    type: () => CreateOccasionalRiskAssessmentTakeActorItemDto,
  })
  @ValidateNested()
  takeActionChecker: CreateOccasionalRiskAssessmentTakeActorItemDto;
  @ApiProperty({
    description: '검토 내용 파라미터 리스트',
    required: false,
    nullable: false,
    type: () => [CreateOccasionalRiskAssessmentReviewItemDto],
  })
  @ValidateNested({ each: true })
  reviewItems: CreateOccasionalRiskAssessmentReviewItemDto[];
}

export class CreateOccasionalRiskLevelAssessmentSubCategoryItemDto extends CreateOccasionalRiskAssessmentSubCategoryItemDto {
  @ApiProperty({
    description: `위험요인(riskFactorCategory) 리스트`,
    required: false,
    nullable: false,
    type: () => [CreateOccasionalRiskLevelAssessmentRiskFactorCategoryItemDto],
  })
  @ValidateNested({ each: true })
  riskFactorCategories: Array<CreateOccasionalRiskLevelAssessmentRiskFactorCategoryItemDto>;
}

export class CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto extends CreateRiskAssessmentConstructionTypeItemPropertyDto {
  @ApiProperty({
    description: `소분류(subCategory) 리스트`,
    required: false,
    nullable: false,
    type: () => [CreateOccasionalRiskLevelAssessmentSubCategoryItemDto],
  })
  @ValidateNested({ each: true })
  subCategories: Array<CreateOccasionalRiskLevelAssessmentSubCategoryItemDto>;
}

export class CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto {
  @ApiProperty({
    description: `대분류(majorCategory)`,
    required: false,
    nullable: false,
    type: () => CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto,
  })
  @ValidateNested()
  majorCategory: CreateOccasionalRiskLevelAssessmentMajorCategoryItemDto;
}

export class CreateContractorOccasionalRiskLevelAssessmentDocumentBodyDto extends CreateRiskAssessmentBodyBaseDto {
  @ApiProperty({
    description: `협력사 uuid.(협력사의 위험성평가 생성시에만 세팅.)`,
    required: false,
    nullable: false,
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
      CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
    ],
  })
  @ValidateNested({ each: true })
  constructionTypes: CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto[];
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
    type: () => CreateOptionalInformationBodyDto,
  })
  @IsOptional()
  @ValidateNested()
  optionalInformation?: CreateOptionalInformationBodyDto;
}

export class CreatePartnerCompanyOccasionalRiskLevelAssessmentDocumentBodyDto extends CreateRiskAssessmentBodyBaseDto {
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
      CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
    ],
  })
  @ValidateNested({ each: true })
  constructionTypes: CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto[];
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
    type: () => CreateOptionalInformationBodyDto,
  })
  @IsOptional()
  @ValidateNested()
  optionalInformation?: CreateOptionalInformationBodyDto;
}

export class CreateTongPlaceOccasionalRiskLevelAssessmentDocumentBodyDto extends CreateRiskAssessmentBodyBaseDto {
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
      CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto,
    ],
  })
  @ValidateNested({ each: true })
  constructionTypes: CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto[];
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
    type: () => CreateOptionalInformationBodyDto,
  })
  @IsOptional()
  @ValidateNested()
  optionalInformation?: CreateOptionalInformationBodyDto;
}

export class CreateContractorOccasionalRiskLevelAssessmentDocumentDto extends CreateRiskAssessmentDocumentDto {
  constructionTypes: CreateRiskAssessmentOccasionalRiskLevelConstructionTypeItemDto[];
  isUseOptionalInformationInput: boolean;
  optionalInformation?: CreateOptionalInformationBodyDto;
}
