import { PageNation } from '../../../base/pageNation';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class GetRiskCategoryQueryDto extends PageNation {
  @ApiProperty({
    description: '검색에 사용할 키워드',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
  @ApiProperty({
    description:
      '검색에 사용할 소분류 uuid(위험요인,개선대책 검색시에만 세팅한다)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID()
  subCategoryUUID?: string;
  @ApiProperty({
    description: `시공사 uuid. 협력사나 현장의 작업공종 검색시 세팅되어있으면 시공사 작업공종 검색됨.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
}

export class SearchContractorCategoryTypeParamsDto {
  @ApiProperty({
    description: `시공사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;

  constructor(params?: { contractorUUID: string }) {
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}

export class SearchPartnerCompanyCategoryTypeParamsDto {
  @ApiProperty({
    description: `협력사 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `현장 UUID.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { partnerCompanyUUID: string; tongPlaceUUID: string }) {
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}

export class SearchTongPlaceCategoryTypeParamsDto {
  @ApiProperty({
    description: `현장 UUID.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: { tongPlaceUUID: string }) {
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}
