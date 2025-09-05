import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';

export class DeleteTakeActionResultParamsDto {
  @ApiProperty({
    description: `위험성평가 이행확인 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class DeleteContractorTakeActionResultItemParamsDto extends DeleteTakeActionResultParamsDto {
  @ApiProperty({
    description: `위험성평가 이행확인 삭제될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class DeletePartnerCompanyTakeActionResultItemParamsDto extends DeleteTakeActionResultParamsDto {
  @ApiProperty({
    description: `위험성평가 이행확인 삭제될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class DeleteTongPlaceTakeActionResultItemParamsDto extends DeleteTakeActionResultParamsDto {
  @ApiProperty({
    description: `위험성평가 이행확인 삭제될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class DeleteTakeActionResultQueryDto {
  @ApiProperty({
    description: `삭제될 위험성평가 이행확인 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  takeActionResultId: string;
}

export class DeleteTakeActionResultItemDto {
  @ApiProperty({
    description: `위험성평가 이행확인 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `삭제될 위험성평가 이행확인 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  takeActionResultId: string;
}
