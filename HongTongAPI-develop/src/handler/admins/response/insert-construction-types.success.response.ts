import {
  CreateContractorRiskMajorCategorySuccessResponse,
  CreateTongPlaceRiskMajorCategorySuccessResponse,
} from '../../documents/responses/create-risk-category.success.response';
import { ApiProperty } from '@nestjs/swagger';

export class InsertContractorConstructionTypesSuccessResponse {
  @ApiProperty({
    description: `생성된 시공사 대분류 리스트`,
    required: true,
    nullable: false,
    type: () => [CreateContractorRiskMajorCategorySuccessResponse],
  })
  majorCategories: CreateContractorRiskMajorCategorySuccessResponse[];
}
export class InsertTongPlaceConstructionTypesSuccessResponse {
  @ApiProperty({
    description: `생성된 현장 대분류 리스트`,
    required: true,
    nullable: false,
    type: () => [CreateTongPlaceRiskMajorCategorySuccessResponse],
  })
  majorCategories: CreateTongPlaceRiskMajorCategorySuccessResponse[];
}
