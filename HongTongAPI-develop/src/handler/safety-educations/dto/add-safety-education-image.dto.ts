import { ApiProperty } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { IsMongoId, IsOptional, IsUUID } from 'class-validator';
import { ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT } from '../../../constants/FileMimeConstants';
import { CreateDefaultFileDto } from '../../documents/dto/create-default-file.dto';

export class AddSafetyEducationImageParamsDto {
  @ApiProperty({
    description: `교육사진 추가될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  safetyEducationId: string;
  @ApiProperty({
    description: `교육사진 추가될 안전교육 소유한 현장 uuid`,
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
export class AddSafetyEducationImageByPartnerCompanyParamsDto extends AddSafetyEducationImageParamsDto {
  @ApiProperty({
    description: `교육사진 추가될 안전교육 소유한 협력사 uuid`,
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

export class AddSafetyEducationImageBodyDto {
  @ApiProperty({
    description: `교육사진 이미지 리스트`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  safetyEducationImages?: string[];
  @ApiProperty({
    description: `교육사진 추가될 안전교육 소유한 시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}
export class AddSafetyEducationImageByPartnerCompanyBodyDto {
  @ApiProperty({
    description: `교육사진 이미지 리스트`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  safetyEducationImages?: string[];
}
export class AddSafetyEducationAttachmentBodyDto {
  @ApiProperty({
    description: `첨부파일 리스트. ${ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  attachments?: string[];
  @ApiProperty({
    description: `교육사진 추가될 안전교육 소유한 시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}
export class AddSafetyEducationAttachmentByPartnerCompanyBodyDto {
  @ApiProperty({
    description: `첨부파일 리스트. ${ATTACHMENTS_FIELDS_SIZE_MAX_LIMIT} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  attachments?: string[];
}
export class AddSafetyEducationImageDto {
  @ApiProperty({
    description: `교육 이미지 추가될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  safetyEducationId: string;
  @ApiProperty({
    description: `교육 이미지 추가될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `교육사진 추가될 안전교육 소유한 시공사 uuid`,
    required: true,
    nullable: false,
  })
  contractorUUID: string;
  @ApiProperty({
    description: `추가될 교육 이미지 URL(S3) 리스트`,
    required: true,
    nullable: false,
  })
  safetyEducationImages: string[];

  constructor(props?: {
    safetyEducationId: string;
    tongPlaceUUID: string;
    contractorUUID: string;
    safetyEducationImages: string[];
  }) {
    if (props) {
      this.safetyEducationId = props.safetyEducationId;
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.contractorUUID = props.contractorUUID;
      this.safetyEducationImages = props.safetyEducationImages;
    }
  }
}
export class AddSafetyEducationImageByPartnerCompanyDto {
  @ApiProperty({
    description: `교육 이미지 추가될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  safetyEducationId: string;
  @ApiProperty({
    description: `교육 이미지 추가될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `교육사진 추가될 안전교육 소유한 협력사 uuid`,
    required: true,
    nullable: false,
  })
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `추가될 교육 이미지 URL(S3) 리스트`,
    required: true,
    nullable: false,
  })
  safetyEducationImages: string[];

  constructor(props?: {
    safetyEducationId: string;
    tongPlaceUUID: string;
    partnerCompanyUUID: string;
    safetyEducationImages: string[];
  }) {
    if (props) {
      this.safetyEducationId = props.safetyEducationId;
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.partnerCompanyUUID = props.partnerCompanyUUID;
      this.safetyEducationImages = props.safetyEducationImages;
    }
  }
}
export class AddSafetyEducationAttachmentDto {
  @ApiProperty({
    description: `첨부파일 추가될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  safetyEducationId: string;
  @ApiProperty({
    description: `첨부파일 추가될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `첨부파일 추가될 안전교육 소유한 시공사 uuid`,
    required: true,
    nullable: false,
  })
  contractorUUID: string;
  @ApiProperty({
    description: `추가될 첨부파일 리스트`,
    required: true,
    nullable: false,
  })
  attachments: CreateDefaultFileDto[];

  constructor(props?: {
    safetyEducationId: string;
    tongPlaceUUID: string;
    contractorUUID: string;
    attachments: CreateDefaultFileDto[];
  }) {
    if (props) {
      this.safetyEducationId = props.safetyEducationId;
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.contractorUUID = props.contractorUUID;
      if (props.attachments) {
        if (props.attachments[0] instanceof CreateDefaultFileDto) {
          this.attachments = props.attachments;
        } else {
          this.attachments = plainToInstance(
            CreateDefaultFileDto,
            props.attachments,
          );
        }
      }
    }
  }
}
export class AddSafetyEducationAttachmentByPartnerCompanyDto {
  @ApiProperty({
    description: `첨부파일 추가될 안전교육 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  safetyEducationId: string;
  @ApiProperty({
    description: `첨부파일 추가될 안전교육 소유한 현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `첨부파일 추가될 안전교육 소유한 협력사 uuid`,
    required: true,
    nullable: false,
  })
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `추가될 첨부파일 리스트`,
    required: true,
    nullable: false,
  })
  attachments: CreateDefaultFileDto[];

  constructor(props?: {
    safetyEducationId: string;
    tongPlaceUUID: string;
    partnerCompanyUUID: string;
    attachments: CreateDefaultFileDto[];
  }) {
    if (props) {
      this.safetyEducationId = props.safetyEducationId;
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.partnerCompanyUUID = props.partnerCompanyUUID;
      if (props.attachments) {
        if (props.attachments[0] instanceof CreateDefaultFileDto) {
          this.attachments = props.attachments;
        } else {
          this.attachments = plainToInstance(
            CreateDefaultFileDto,
            props.attachments,
          );
        }
      }
    }
  }
}
