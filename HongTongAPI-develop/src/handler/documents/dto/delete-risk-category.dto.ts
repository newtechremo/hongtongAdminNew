import { CreateContractorDocumentParamsDto } from './create-document.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import {
  CreatePartnerCompanyRiskMajorCategoryParamsDto,
  CreateTongPLaceRiskMajorCategoryParamsDto,
} from './create-risk-category.dto';

export class DeleteContractorRiskMajorCategoryParamsDto extends CreateContractorDocumentParamsDto {
  @ApiProperty({
    description: `삭제할 시공사 대분류 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;

  constructor(params?: { contractorUUID: string; majorCategoryUUID: string }) {
    super(params);
    if (params) {
      this.majorCategoryUUID = params.majorCategoryUUID;
    }
  }
}

export class DeleteContractorRiskMajorCategoryDto extends DeleteContractorRiskMajorCategoryParamsDto {}

export class DeleteContractorRiskSubCategoryParamsDto extends DeleteContractorRiskMajorCategoryParamsDto {
  @ApiProperty({
    description: `삭제할 시공사 소분류 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  subCategoryUUID: string;

  constructor(params?: {
    contractorUUID: string;
    majorCategoryUUID: string;
    subCategoryUUID: string;
  }) {
    super(params);
    if (params) {
      this.subCategoryUUID = params.subCategoryUUID;
    }
  }
}

export class DeleteContractorRiskSubCategoryDto extends DeleteContractorRiskSubCategoryParamsDto {}

export class DeletePartnerCompanyRiskMajorCategoryParamsDto extends CreatePartnerCompanyRiskMajorCategoryParamsDto {
  @ApiProperty({
    description: `TongPlace uuid(협력사는 작업공종을 가지지 않으므로 해당 현장의 UUID).`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `삭제할 협력사 대분류 uuid(협력사는 작업공종을 가지지 않으므로 해당 현장의 작업공종 UUID).`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;

  constructor(params?: {
    tongPlaceUUID: string;
    partnerCompanyUUID: string;
    majorCategoryUUID: string;
  }) {
    super(params);
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.majorCategoryUUID = params.majorCategoryUUID;
    }
  }
}

export class DeletePartnerCompanyRiskMajorCategoryDto extends DeletePartnerCompanyRiskMajorCategoryParamsDto {}

export class DeletePartnerCompanyRiskSubCategoryParamsDto extends DeletePartnerCompanyRiskMajorCategoryParamsDto {
  @ApiProperty({
    description: `삭제할 협력사 소분류 uuid(협력사는 작업공종을 가지지 않으므로 해당 현장의 작업공종 UUID).`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  subCategoryUUID: string;

  constructor(params?: {
    tongPlaceUUID: string;
    partnerCompanyUUID: string;
    majorCategoryUUID: string;
    subCategoryUUID: string;
  }) {
    super(params);
    if (params) {
      this.subCategoryUUID = params.subCategoryUUID;
    }
  }
}

export class DeletePartnerCompanyRiskSubCategoryDto extends DeletePartnerCompanyRiskSubCategoryParamsDto {}

export class DeleteTongPlaceRiskMajorCategoryParamsDto extends CreateTongPLaceRiskMajorCategoryParamsDto {
  @ApiProperty({
    description: `삭제할현장 대분류 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;

  constructor(params?: { tongPlaceUUID: string; majorCategoryUUID: string }) {
    super(params);
    if (params) {
      this.majorCategoryUUID = params.majorCategoryUUID;
    }
  }
}

export class DeleteTongPlaceRiskMajorCategoryDto extends DeleteTongPlaceRiskMajorCategoryParamsDto {}

export class DeleteTongPlaceRiskSubCategoryParamsDto extends DeleteTongPlaceRiskMajorCategoryParamsDto {
  @ApiProperty({
    description: `삭제할현장 소분류 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  subCategoryUUID: string;

  constructor(params?: {
    tongPlaceUUID: string;
    majorCategoryUUID: string;
    subCategoryUUID: string;
  }) {
    super(params);
    if (params) {
      this.subCategoryUUID = params.subCategoryUUID;
    }
  }
}

export class DeleteTongPlaceRiskSubCategoryDto extends DeleteTongPlaceRiskSubCategoryParamsDto {}
