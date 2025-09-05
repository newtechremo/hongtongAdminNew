import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';

export class DeleteTbmAChaAccidentParamsDto {
  @ApiProperty({
    description: `아차사고 삭제될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `제거될 아차사고의 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  aChaAccidentId: string;
}

export class DeleteContractorTBMAChaAccidentItemParamsDto extends DeleteTbmAChaAccidentParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class DeletePartnerCompanyTBMAChaAccidentItemParamsDto extends DeleteTbmAChaAccidentParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class DeleteTongPlaceTBMAChaAccidentItemParamsDto extends DeleteTbmAChaAccidentParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class DeleteTbmAChaAccidentDto {
  @ApiProperty({
    description: `아차사고 추가될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `아차사고 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  aChaAccidentId: string;

  constructor(params?: { documentId: string; aChaAccidentId: string }) {
    if (params) {
      this.documentId = params.documentId;
      this.aChaAccidentId = params.aChaAccidentId;
    }
  }
}
