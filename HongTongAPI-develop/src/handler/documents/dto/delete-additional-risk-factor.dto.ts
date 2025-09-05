import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';

export class DeleteAdditionalRiskFactorItemParamsDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class DeleteContractorAdditionalRiskFactorItemParamsDto extends DeleteAdditionalRiskFactorItemParamsDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class DeletePartnerCompanyAdditionalRiskFactorItemParamsDto extends DeleteAdditionalRiskFactorItemParamsDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class DeleteTongPlaceAdditionalRiskFactorItemParamsDto extends DeleteAdditionalRiskFactorItemParamsDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class DeleteAdditionalRiskFactorQueryDto {
  @ApiProperty({
    description: `삭제될 추가위험요인 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  additionalRiskFactorId: string;
}

export class DeleteAdditionalRiskFactorItemDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `삭제될 추가위험요인 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  additionalRiskFactorId: string;
}
