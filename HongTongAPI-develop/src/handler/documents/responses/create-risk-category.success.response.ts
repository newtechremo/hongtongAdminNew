import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';

export class RiskCategoryBaseResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `대분류 내용`,
    required: false,
    nullable: true,
  })
  text: string;
}

export class ContractorRiskMajorCategoryBaseResponse extends RiskCategoryBaseResponse {
  @ApiProperty({
    description: `시공사 UUID`,
    required: false,
    nullable: true,
  })
  contractorUUID: string;
}

export class ContractorRiskSubCategoryBaseResponse extends RiskCategoryBaseResponse {
  @ApiProperty({
    description: `대분류 UUID`,
    required: false,
    nullable: true,
  })
  majorCategoryUUID: string;
}

export class TongPlaceRiskMajorCategoryBaseResponse extends RiskCategoryBaseResponse {
  @ApiProperty({
    description: `현장 UUID`,
    required: false,
    nullable: true,
  })
  tongPlaceUUID: string;
}

export class TongPlaceRiskSubCategoryBaseResponse extends ContractorRiskSubCategoryBaseResponse {}

export class RiskSubCategoryBaseResponse extends RiskCategoryBaseResponse {}

export class CreateContractorRiskMajorCategorySuccessResponse {
  @ApiProperty({
    description: `생성된 대분류`,
    required: false,
    nullable: true,
    type: () => ContractorRiskMajorCategoryBaseResponse,
  })
  majorCategory: ContractorRiskMajorCategoryBaseResponse;
}

export class CreateTongPlaceRiskMajorCategorySuccessResponse {
  @ApiProperty({
    description: `생성된 대분류`,
    required: false,
    nullable: true,
    type: () => TongPlaceRiskMajorCategoryBaseResponse,
  })
  majorCategory: TongPlaceRiskMajorCategoryBaseResponse;
}

export class CreateRiskSubCategorySuccessResponse {
  @ApiProperty({
    description: `생성된 소분류`,
    required: false,
    nullable: true,
    type: () => RiskSubCategoryBaseResponse,
  })
  subCategory: RiskSubCategoryBaseResponse;
}
