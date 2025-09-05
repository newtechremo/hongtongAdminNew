import { ApiProperty } from '@nestjs/swagger';

export class SearchRiskCategorySuccessBaseResponse {
  @ApiProperty({
    description: `대분류,소분류,위험요인,개선대책 텍스트`,
    required: true,
    nullable: true,
  })
  text: string;
  @ApiProperty({
    description: `기본 위험성 카테고리 여부`,
    required: true,
    nullable: false,
  })
  default: boolean;
}

export class SearchRiskCategoryCountBaseResponse {
  @ApiProperty({
    description: `총 갯수`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}

export class SearchRiskMajorCategorySuccessResponse extends SearchRiskCategoryCountBaseResponse {
  @ApiProperty({
    description: `시공사 대분류 리스트`,
    required: false,
    nullable: true,
    type: () => [SearchRiskMajorCategorySuccessBaseResponse],
  })
  majorCategories: SearchRiskMajorCategorySuccessBaseResponse[];
}

export class SearchRiskMajorCategorySuccessBaseResponse extends SearchRiskCategorySuccessBaseResponse {
  /**
   * relations
   */
  @ApiProperty({
    description: `Contractor UUID`,
    required: true,
    nullable: false,
  })
  contractorUUID: string;
  @ApiProperty({
    description: `시공사 소분류 리스트`,
    required: false,
    nullable: true,
    type: () => [SearchRiskSubCategorySuccessResponse],
  })
  subCategories: SearchRiskSubCategorySuccessResponse[];
}

export class SearchRiskSubCategorySuccessResponse extends SearchRiskCategorySuccessBaseResponse {}

export class SearchRiskSubCategorySuccessBaseResponse extends SearchRiskCategorySuccessBaseResponse {
  /**
   * relations
   */
  @ApiProperty({
    description: `시공사 위험요인 리스트`,
    required: false,
    nullable: true,
    type: () => [SearchRiskFactorCategorySuccessBaseResponse],
  })
  riskFactors: SearchRiskFactorCategorySuccessBaseResponse[];
}

export class SearchRiskFactorCategorySuccessResponse extends SearchRiskCategoryCountBaseResponse {
  @ApiProperty({
    description: `시공사 위험요인 리스트`,
    required: false,
    nullable: true,
    type: () => [SearchRiskFactorCategorySuccessBaseResponse],
  })
  riskFactors: SearchRiskFactorCategorySuccessBaseResponse[];
}

export class SearchRiskFactorCategorySuccessBaseResponse extends SearchRiskCategorySuccessBaseResponse {
  /**
   * relations
   */
  @ApiProperty({
    description: `시공사 개선대책 리스트`,
    required: false,
    nullable: true,
    type: () => [SearchRiskCounterMeasureCategorySuccessBaseResponse],
  })
  counterMeasures: SearchRiskCounterMeasureCategorySuccessBaseResponse[];
}

export class SearchRiskCounterMeasureCategorySuccessBaseResponse extends SearchRiskCategorySuccessBaseResponse {}
