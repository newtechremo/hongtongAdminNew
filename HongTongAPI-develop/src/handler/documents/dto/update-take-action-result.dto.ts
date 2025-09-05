import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString, IsUUID } from 'class-validator';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';

export class ModifyTakeActionResultParamsDto {
  @ApiProperty({
    description: `조치결과(이행확인) 수정될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class ModifyContractorTakeActionResultItemParamsDto extends ModifyTakeActionResultParamsDto {
  @ApiProperty({
    description: `조치결과(이행확인) 수정될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class ModifyPartnerCompanyTakeActionResultItemParamsDto extends ModifyTakeActionResultParamsDto {
  @ApiProperty({
    description: `조치결과(이행확인) 수정될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class ModifyTongPlaceTakeActionResultItemParamsDto extends ModifyTakeActionResultParamsDto {
  @ApiProperty({
    description: `조치결과(이행확인) 수정될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class ModifyTakeActionResultItemBodyDto {
  @ApiProperty({
    description: `삭제될 위험성평가 조치결과(이행확인) _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  takeActionResultId: string;
  @ApiProperty({
    description: `위험성평가 조치결과(이행확인) 이미지.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  take_action_result_images: string;
  @ApiProperty({
    description: `위험성평가 조치결과(이행확인) 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  text?: string;
}

export class ModifyTakeActionResultItemDto {
  @ApiProperty({
    description: `조치결과(이행확인) 수정될 문서의 _id(ObjectId).`,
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
  @ApiProperty({
    description: `위험 요인 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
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
