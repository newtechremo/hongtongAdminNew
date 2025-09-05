import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsString, IsUUID } from 'class-validator';

export class DeleteReviewItemParamBaseDto {
  @ApiProperty({
    description: '검토 내용이 삭제될 문서의 _id(ObjectId)',
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class DeleteReviewItemQueryDto {
  @ApiProperty({
    description: `검토사항 삭제될 문서의 대분류 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  majorCategoryId: string;
  @ApiProperty({
    description: `검토사항 삭제될 문서의 소분류 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  subCategoryId: string;
  @ApiProperty({
    description: `삭제될 검토사항의 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  reviewId: string;
}

export class DeleteReviewItemFromContractorDocumentParamsDto extends DeleteReviewItemParamBaseDto {
  @ApiProperty({
    description: `검토사항 삭제될 문서의 시공사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class DeleteReviewItemFromPartnerCompanyDocumentParamsDto extends DeleteReviewItemParamBaseDto {
  @ApiProperty({
    description: `검토사항 삭제될 문서의 협력사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}

export class DeleteReviewItemFromTongPlaceDocumentParamsDto extends DeleteReviewItemParamBaseDto {
  @ApiProperty({
    description: `검토사항 삭제될 문서의 현장 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class DeleteReviewItemBaseDto {
  @ApiProperty({
    description: '검토 내용이 삭제될 문서의 _id(ObjectId)',
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `검토사항 삭제될 문서의 대분류 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  majorCategoryId: string;
  @ApiProperty({
    description: `검토사항 삭제될 문서의 소분류 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  subCategoryId: string;
  @ApiProperty({
    description: `삭제될 검토사항의 _id(ObjectId).`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  reviewId: string;

  constructor(params?: {
    riskAssessmentId: string;
    majorCategoryId: string;
    subCategoryId: string;
    reviewId: string;
  }) {
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        this[key] = value;
      });
    }
  }
}

export class DeleteReviewItemFromContractorDocumentDto extends DeleteReviewItemBaseDto {
  @ApiProperty({
    description: `검토사항 삭제될 문서의 시공사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;

  constructor(params?: {
    riskAssessmentId: string;
    majorCategoryId: string;
    subCategoryId: string;
    reviewId: string;
    contractorUUID: string;
  }) {
    super(params);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        this[key] = value;
      });
    }
  }
}

export class DeleteReviewItemFromPartnerCompanyDocumentDto extends DeleteReviewItemBaseDto {
  @ApiProperty({
    description: `검토사항 삭제될 문서의 협력사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  constructor(params?: {
    riskAssessmentId: string;
    majorCategoryId: string;
    subCategoryId: string;
    reviewId: string;
    partnerCompanyUUID: string;
  }) {
    super(params);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        this[key] = value;
      });
    }
  }
}

export class DeleteReviewItemFromTongPlaceDocumentDto extends DeleteReviewItemBaseDto {
  @ApiProperty({
    description: `검토사항 삭제될 문서의 현장 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: {
    riskAssessmentId: string;
    majorCategoryId: string;
    subCategoryId: string;
    reviewId: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        this[key] = value;
      });
    }
  }
}
