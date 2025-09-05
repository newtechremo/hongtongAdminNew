import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsUrl, IsUUID } from 'class-validator';

export class DeleteSafetyEducationImageParamsDto {
  @ApiProperty({
    description: `교육사진 제거될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  constructor(props?: { safetyEducationId: string; tongPlaceUUID: string }) {
    if (props) {
      this.safetyEducationId = props.safetyEducationId;
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
export class DeleteSafetyEducationImageParamsByPartnerCompanyDto extends DeleteSafetyEducationImageParamsDto {
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
  constructor(
    props?: { safetyEducationId: string; tongPlaceUUID: string } & {
      partnerCompanyUUID: string;
    },
  ) {
    super(props);
    if (props) {
      this.partnerCompanyUUID = props.partnerCompanyUUID;
    }
  }
}

export class DeleteSafetyEducationImageQueryDto {
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `제거될 교육사진 url`,
    required: true,
    nullable: false,
  })
  @IsUrl()
  safetyEducationImageURL: string;
}
export class DeleteSafetyEducationImageByPartnerCompanyQueryDto {
  @ApiProperty({
    description: `제거될 교육사진 url`,
    required: true,
    nullable: false,
  })
  @IsUrl()
  safetyEducationImageURL: string;
}
export class DeleteSafetyEducationAttachmentQueryDto {
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `제거될 첨부파일 _id(ObjectID)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  attachmentId: string;
}
export class DeleteSafetyEducationAttachmentByPartnerCompanyQueryDto {
  @ApiProperty({
    description: `제거될 첨부파일 _id(ObjectID)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  attachmentId: string;
}
export class DeleteSafetyEducationImageDto {
  @ApiProperty({
    description: `교육사진 제거될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  safetyEducationId: string;
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `제거될 교육사진 url`,
    required: true,
    nullable: false,
  })
  safetyEducationImageURL: string;

  constructor(params?: {
    safetyEducationId: string;
    tongPlaceUUID: string;
    contractorUUID: string;
    safetyEducationImageURL: string;
  }) {
    if (params) {
      this.safetyEducationId = params.safetyEducationId;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.contractorUUID = params.contractorUUID;
      this.safetyEducationImageURL = params.safetyEducationImageURL;
    }
  }
}
export class DeleteSafetyEducationImageByPartnerCompanyDto {
  @ApiProperty({
    description: `교육사진 제거될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  safetyEducationId: string;
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 협력사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `제거될 교육사진 url`,
    required: true,
    nullable: false,
  })
  safetyEducationImageURL: string;

  constructor(params?: {
    safetyEducationId: string;
    tongPlaceUUID: string;
    partnerCompanyUUID: string;
    safetyEducationImageURL: string;
  }) {
    if (params) {
      this.safetyEducationId = params.safetyEducationId;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      this.safetyEducationImageURL = params.safetyEducationImageURL;
    }
  }
}
export class DeleteSafetyEducationAttachmentDto {
  @ApiProperty({
    description: `교육사진 제거될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  safetyEducationId: string;
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `제거될 첨부파일 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  attachmentId: string;

  constructor(params?: {
    safetyEducationId: string;
    tongPlaceUUID: string;
    contractorUUID: string;
    attachmentId: string;
  }) {
    if (params) {
      this.safetyEducationId = params.safetyEducationId;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.contractorUUID = params.contractorUUID;
      this.attachmentId = params.attachmentId;
    }
  }
}
export class DeleteSafetyEducationAttachmentByPartnerCompanyDto {
  @ApiProperty({
    description: `교육사진 제거될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  safetyEducationId: string;
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 협력사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `교육사진 제거될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `제거될 첨부파일 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  attachmentId: string;

  constructor(params?: {
    safetyEducationId: string;
    tongPlaceUUID: string;
    partnerCompanyUUID: string;
    attachmentId: string;
  }) {
    if (params) {
      this.safetyEducationId = params.safetyEducationId;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      this.attachmentId = params.attachmentId;
    }
  }
}
