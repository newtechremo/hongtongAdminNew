import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsString, IsUUID } from 'class-validator';
import { DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';

export class CreateTbmAChaAccidentParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
}

export class CreateContractorTBMAChaAccidentItemParamsDto extends CreateTbmAChaAccidentParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class CreatePartnerCompanyTBMAChaAccidentItemParamsDto extends CreateTbmAChaAccidentParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class CreateTongPlaceTBMAChaAccidentItemParamsDto extends CreateTbmAChaAccidentParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class CreateTbmAChaAccidentBodyDto {
  @ApiProperty({
    description: `아차사고 내용 ${DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: false,
    nullable: true,
  })
  @IsString()
  text: string;
}

export class CreateTbmAChaAccidentDto {
  @ApiProperty({
    description: `아차사고 추가될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `아차사고 작성자(User) uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  authorUUID: string;
  @ApiProperty({
    description: `아차사고 내용 ${DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @IsString()
  text: string;

  constructor(params?: {
    documentId: string;
    authorUUID: string;
    text: string;
  }) {
    if (params) {
      this.documentId = params.documentId;
      this.authorUUID = params.authorUUID;
      this.text = params.text;
    }
  }
}
