import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUrl, IsUUID } from 'class-validator';

export class DeleteTBMImageParamsDto {
  @ApiProperty({
    description: `이미지 제거될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
}

export class DeleteContractorTBMAImageParamsDto extends DeleteTBMImageParamsDto {
  @ApiProperty({
    description: `이미지 제거될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class DeletePartnerCompanyTBMImageParamsDto extends DeleteTBMImageParamsDto {
  @ApiProperty({
    description: `이미지 제거될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class DeleteTongPlaceTBMImageParamsDto extends DeleteTBMImageParamsDto {
  @ApiProperty({
    description: `이미지 제거될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class DeleteTBMImageQueryDto {
  @ApiProperty({
    description: `제거할 TBM 이미지 파일 URL`,
    required: true,
    nullable: false,
  })
  @IsUrl()
  tbmImage: string;
}

export class DeleteTBMImageDto {
  @ApiProperty({
    description: `이미지 제거될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `제거될 TBM 이미지 파일 url.`,
    required: true,
    nullable: false,
  })
  tbmImage: string;
}
