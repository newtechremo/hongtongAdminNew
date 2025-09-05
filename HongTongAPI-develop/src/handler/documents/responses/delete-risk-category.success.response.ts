import { ApiProperty } from '@nestjs/swagger';
import {
  ContractorRiskMajorCategoryBaseResponse,
  ContractorRiskSubCategoryBaseResponse,
  TongPlaceRiskMajorCategoryBaseResponse,
  TongPlaceRiskSubCategoryBaseResponse,
} from './create-risk-category.success.response';

export class DeleteContractorRiskMajorCategorySuccessResponse {
  @ApiProperty({
    description: `삭제된 대분류(하위 아이템은 포함하지 않지만 같이 삭제된다)`,
    required: false,
    nullable: true,
    type: () => ContractorRiskMajorCategoryBaseResponse,
  })
  majorCategory: ContractorRiskMajorCategoryBaseResponse;
}

export class DeleteContractorRiskSubCategorySuccessResponse {
  @ApiProperty({
    description: `삭제된 소분류(하위 아이템은 포함하지 않지만 같이 삭제된다)`,
    required: false,
    nullable: true,
    type: () => ContractorRiskSubCategoryBaseResponse,
  })
  subCategory: ContractorRiskSubCategoryBaseResponse;
}

export class DeletePartnerCompanyRiskMajorCategorySuccessResponse {
  @ApiProperty({
    description: `삭제된 대분류(하위 아이템은 포함하지 않지만 같이 삭제된다)`,
    required: false,
    nullable: true,
    type: () => TongPlaceRiskMajorCategoryBaseResponse,
  })
  majorCategory: TongPlaceRiskMajorCategoryBaseResponse;
}

export class DeletePartnerCompanyRiskSubCategorySuccessResponse {
  @ApiProperty({
    description: `삭제된 소분류(하위 아이템은 포함하지 않지만 같이 삭제된다)`,
    required: false,
    nullable: true,
    type: () => TongPlaceRiskSubCategoryBaseResponse,
  })
  subCategory: TongPlaceRiskSubCategoryBaseResponse;
}

export class DeleteTongPlaceRiskSubCategorySuccessResponse {
  @ApiProperty({
    description: `삭제된 소분류(하위 아이템은 포함하지 않지만 같이 삭제된다)`,
    required: false,
    nullable: true,
    type: () => TongPlaceRiskSubCategoryBaseResponse,
  })
  subCategory: TongPlaceRiskSubCategoryBaseResponse;
}
