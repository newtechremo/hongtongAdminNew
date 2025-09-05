import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';

export class AddTBMImageParamsDto {
  @ApiProperty({
    description: `이미지 추가될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
}

export class AddContractorTBMImageParamsDto extends AddTBMImageParamsDto {
  @ApiProperty({
    description: `이미지 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class AddPartnerCompanyTBMImageParamsDto extends AddTBMImageParamsDto {
  @ApiProperty({
    description: `이미지 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class AddTongPlaceTBMImageParamsDto extends AddTBMImageParamsDto {
  @ApiProperty({
    description: `이미지 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class AddTBMImageBodyDto {
  @ApiProperty({
    description: `추가할 TBM 이미지 파일.`,
    required: true,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  tbm_images: string;
}

export class AddTBMImageDto {
  @ApiProperty({
    description: `이미지 추가될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `추가할 TBM 이미지 파일 url.`,
    required: true,
    nullable: false,
  })
  tbmImage: string;
}
