import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUUID } from 'class-validator';

export class RemoveSafetyEducationParamsDto {
  @ApiProperty({
    description: '삭제될 안전교육 작성 시공사 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: '삭제될 안전교육 대상 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '삭제될 안전교육 _id(ObjectID)',
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  constructor(props?: {
    contractorUUID: string;
    tongPlaceUUID: string;
    safetyEducationId: string;
  }) {
    if (props) {
      this.contractorUUID = props.contractorUUID;
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.safetyEducationId = props.safetyEducationId;
    }
  }
}

export class RemoveSafetyEducationByPartnerCompanyParamsDto {
  @ApiProperty({
    description: '삭제될 안전교육 작성 협력사 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
  @ApiProperty({
    description: '삭제될 안전교육 대상 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '삭제될 안전교육 _id(ObjectID)',
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  constructor(props?: {
    partnerCompanyUUID: string;
    tongPlaceUUID: string;
    safetyEducationId: string;
  }) {
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.safetyEducationId = props.safetyEducationId;
    }
  }
}
export class RemoveSafetyEducationDto extends RemoveSafetyEducationParamsDto {
  constructor(props?: {
    contractorUUID: string;
    tongPlaceUUID: string;
    safetyEducationId: string;
  }) {
    super(props);
  }
}
export class RemoveSafetyEducationByPartnerCompanyDto extends RemoveSafetyEducationByPartnerCompanyParamsDto {
  constructor(props?: {
    partnerCompanyUUID: string;
    tongPlaceUUID: string;
    safetyEducationId: string;
  }) {
    super(props);
  }
}
