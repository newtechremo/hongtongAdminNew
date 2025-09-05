import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';
import { DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';

export class ModifyAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `추가위험요인 수정될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class ModifyContractorAdditionalRiskFactorItemParamsDto extends ModifyAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `추가위험요인 수정될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class ModifyPartnerCompanyAdditionalRiskFactorItemParamsDto extends ModifyAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `추가위험요인 수정될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class ModifyTongPlaceAdditionalRiskFactorItemParamsDto extends ModifyAdditionalRiskFactorParamsDto {
  @ApiProperty({
    description: `추가위험요인 수정될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class ModifyAdditionalRiskFactorBodyDto {
  @ApiProperty({
    description: `삭제될 추가위험요인 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  additionalRiskFactorId: string;
  @ApiProperty({
    description: `아차사고 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: false,
    nullable: false,
  })
  text?: string;
  @ApiProperty({
    description: `추가위험요인 이미지.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  additional_accident_images?: string;
}

export class ModifyAdditionalRiskFactorItemDto {
  @ApiProperty({
    description: `추가위험요인 수정될 문서의 _id(ObjectId).`,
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
  @ApiProperty({
    description: `추가위험요인 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: false,
    nullable: false,
  })
  text?: string;
  @ApiProperty({
    description: `위험 요인 Image url.`,
    required: false,
    nullable: false,
  })
  imgURL?: string;
}
