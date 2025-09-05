import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsUUID } from 'class-validator';

export class DeleteRiskAssessmentItemParamsDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class DeleteContractorRiskAssessmentItemParamsDto extends DeleteRiskAssessmentItemParamsDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class DeletePartnerCompanyRiskAssessmentItemParamsDto extends DeleteRiskAssessmentItemParamsDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class DeleteTongPlaceRiskAssessmentItemParamsDto extends DeleteRiskAssessmentItemParamsDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class DeleteRiskAssessmentItemDto {
  @ApiProperty({
    description: `추가위험요인 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `추가위험요인 삭제될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `추가위험요인 삭제될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `추가위험요인 삭제될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  tongPlaceUUID: string;
}
