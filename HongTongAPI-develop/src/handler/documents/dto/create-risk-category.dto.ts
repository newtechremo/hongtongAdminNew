import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `대분류 내용`,
    required: false,
    nullable: true,
  })
  @IsString()
  text: string;
}

export class CreateContractorRiskMajorCategoryDto {
  @ApiProperty({
    description: `시공사 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `대분류 내용`,
    required: false,
    nullable: true,
  })
  @IsString()
  text: string;
}

export class CreatePartnerCompanyRiskMajorCategoryParamsDto {
  @ApiProperty({
    description: `협력사 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  constructor(params?: { partnerCompanyUUID: string }) {
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class CreateTongPLaceRiskMajorCategoryParamsDto {
  @ApiProperty({
    description: `현장 UUID`,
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

export class CreateContractorRiskSubCategoryParamsDto {
  @ApiProperty({
    description: `시공사 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `시공사 작업공종 대분류 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;
}

export class CreatePartnerCompanyRiskSubCategoryParamsDto extends CreatePartnerCompanyRiskMajorCategoryParamsDto {
  @ApiProperty({
    description: `현장 작업공종 대분류 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;
}

export class CreateTongPlaceRiskSubCategoryParamsDto extends CreateTongPLaceRiskMajorCategoryParamsDto {
  @ApiProperty({
    description: `현장 작업공종 대분류 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;
}

export class CreateContractorRiskSubCategoryBodyDto extends CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `시공사 작업공종 대분류 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;
}

export class CreateContractorRiskSubCategoryDto extends CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `시공사 작업공종 대분류 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;
}

export class CreatePartnerCompanyRiskMajorCategoryBodyDto extends CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `대분류 생성될 TongPlace UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class CreatePartnerCompanyRiskMajorCategoryDto extends CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `대분류 생성될 TongPlace UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class CreatePartnerCompanyRiskSubCategoryBodyDto extends CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `현장 작업공종 대분류 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;
  @ApiProperty({
    description: `대분류 생성될 TongPlace UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class CreatePartnerCompanyRiskSubCategoryDto extends CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `현장 작업공종 대분류 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;
}

export class CreateTongPlaceRiskMajorCategoryBodyDto extends CreateRiskMajorCategoryBodyDto {}

export class CreateTongPlaceRiskMajorCategoryDto extends CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `대분류 생성될 TongPlace UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class CreateTongPlaceRiskSubCategoryBodyDto extends CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `현장 작업공종 대분류 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;
}

export class CreateTongPlaceRiskSubCategoryDto extends CreateRiskMajorCategoryBodyDto {
  @ApiProperty({
    description: `현장 작업공종 대분류 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  majorCategoryUUID: string;
}
