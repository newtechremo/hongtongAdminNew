import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import {
  APPROVAL_LINE_CATEGORY,
  ApprovalLineCategoryType,
} from '../enum/approval-line-category.enum';

export class FindApprovalLineDto {
  constructor(params?: {
    approvalLineUUID?: string;
    tongPlaceUUID?: string;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
  }) {
    if (params) {
      this.approvalLineUUID = params.approvalLineUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.contractorUUID = params.contractorUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
  @ApiProperty({
    description: `결재 라인 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  approvalLineUUID?: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  tongPlaceUUID?: string;
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID?: string;
}

export class FindApprovalLineQueryDto {
  constructor(params?: {
    category?: ApprovalLineCategoryType;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
  }) {
    if (params) {
      this.category = params.category;
      this.contractorUUID = params.contractorUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
  @ApiProperty({
    description: `결재 라인 카테고리`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(APPROVAL_LINE_CATEGORY)
  @IsString()
  category?: ApprovalLineCategoryType;
  @ApiProperty({
    description: `시공사 uuid. 시공사 결재라인을 조회할 때 필수.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 uuid. 협력사 결재라인을 조회할 때 필수.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID?: string;
}
