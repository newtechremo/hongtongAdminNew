import { ApiProperty } from '@nestjs/swagger';
import {
  IsMongoId,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { REVIEW_DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { CreateOccasionalRiskAssessmentReviewItemDto } from './create-occasional-risk-level-assessment.dto';

export class CreateReviewItemParamsDto {
  @ApiProperty({
    description: `검토사항 추가될 문서의 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class CreateContractorReviewItemParamsDto extends CreateReviewItemParamsDto {
  @ApiProperty({
    description: `검토사항 추가될 문서 소유한 시공사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class CreatePartnerCompanyReviewItemParamsDto extends CreateReviewItemParamsDto {
  @ApiProperty({
    description: `검토사항 추가될 문서 소유한 협력사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class CreateTongPlaceReviewItemParamsDto extends CreateReviewItemParamsDto {
  @ApiProperty({
    description: `검토사항 추가될 문서 소유한 현장 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class CreateReviewItemBodyDto {
  @ApiProperty({
    description: `시공사로 다른 리소스 검토사항 추가할 때 시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `검토사항 추가될 ConstructionType 의 _id(ObjectId).`,
    required: false,
    nullable: false,
  })
  @IsMongoId()
  constructionTypeId: string;
  @ApiProperty({
    description: `검토사항 추가될 대분류의 _id(ObjectId).`,
    required: false,
    nullable: false,
  })
  @IsMongoId()
  majorCategoryId: string;
  @ApiProperty({
    description: `검토사항 추가될 소분류의 _id(ObjectId).`,
    required: false,
    nullable: false,
  })
  @IsMongoId()
  subCategoryId: string;
  @ApiProperty({
    description: `검토내용 텍스트 컨텐츠. ${REVIEW_DESCRIPTION_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(REVIEW_DESCRIPTION_LENGTH_CONSTANT)
  text: string;
}

export class CreateReviewItemDto extends CreateOccasionalRiskAssessmentReviewItemDto {
  @ApiProperty({
    description: `검토사항 추가될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  riskAssessmentId: string;
  @ApiProperty({
    description: `검토사항 추가될 ConstructionType 의 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  constructionTypeId: string;
  @ApiProperty({
    description: `검토사항 추가될 대분류의 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  majorCategoryId: string;
  @ApiProperty({
    description: `검토사항 추가될 소분류의 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  subCategoryId: string;
}
