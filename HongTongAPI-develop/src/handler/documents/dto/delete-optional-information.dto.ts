import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';

export class DeleteCircuitAcceptablePointItemParamsDto {
  @ApiProperty({
    description: `순회점검사항 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class DeleteAChaAccidentItemParamsDto {
  @ApiProperty({
    description: `아차사고 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class DeleteContractorCircuitAcceptablePointItemParamsDto extends DeleteCircuitAcceptablePointItemParamsDto {
  @ApiProperty({
    description: `순회점검사항 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class DeletePartnerCompanyCircuitAcceptablePointItemParamsDto extends DeleteCircuitAcceptablePointItemParamsDto {
  @ApiProperty({
    description: `순회점검사항 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class DeleteTongPlaceCircuitAcceptablePointItemParamsDto extends DeleteCircuitAcceptablePointItemParamsDto {
  @ApiProperty({
    description: `순회점검사항 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class DeleteContractorAChaAccidentItemParamsDto extends DeleteAChaAccidentItemParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class DeletePartnerCompanyAChaAccidentItemParamsDto extends DeleteAChaAccidentItemParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class DeleteTongPlaceAChaAccidentItemParamsDto extends DeleteAChaAccidentItemParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class DeleteCircuitAcceptablePointItemQueryDto {
  @ApiProperty({
    description: `삭제될 순회 점검 사항 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  circuitAcceptablePointId: string;
}

export class DeleteAChaAccidentItemQueryDto {
  @ApiProperty({
    description: `삭제될 아차사고 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  aChaAccidentId: string;
}

export class DeleteCircuitAcceptablePointItemDto {
  @ApiProperty({
    description: `순회점검사항 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `삭제될 순회 점검 사항 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  circuitAcceptablePointId: string;
}

export class DeleteAChaAccidentItemDto {
  @ApiProperty({
    description: `아차사고 삭제될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `삭제될 아차사고 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  aChaAccidentId: string;
}
