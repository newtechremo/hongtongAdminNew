import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString, IsUUID } from 'class-validator';

export class CreateDefaultRiskCategoryParamsBaseDto {
  @ApiProperty({
    description: `default 생성 파라미터.(false 이면 에러 처리됨)`,
    required: false,
    nullable: true,
  })
  @IsBoolean()
  default: boolean;
}

export class CreateDefaultContractorRiskCategoryParamsDto extends CreateDefaultRiskCategoryParamsBaseDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class CreateDefaultTongPlaceRiskCategoryParamsDto extends CreateDefaultRiskCategoryParamsBaseDto {
  @ApiProperty({
    description: `현장 uuid(단독현장인 경우에만 보내며 개별 현장에 대해서 default risk category 생성됨)`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
