import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsString, IsUUID } from 'class-validator';

export class UpdateApprovalItemParamsDto {
  @ApiProperty({
    description: `서명 상태 토글 시킬 approval Item 이 포함되어 있는 문서의 ObjectId(_id)`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  @IsString()
  documentId: string;
  @ApiProperty({
    description: `서명 상태 토글 시킬 approval Item 의 ObjectId(_id)`,
    required: false,
    nullable: true,
  })
  @IsMongoId()
  @IsString()
  approvalItemId: string;
}

export class UpdateContractorApprovalItemParamsDto extends UpdateApprovalItemParamsDto {
  @ApiProperty({
    description: `시공사 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class UpdateContractorApprovalItemDto extends UpdateContractorApprovalItemParamsDto {
  @ApiProperty({
    description: `요청자 Profile UUID. accessToken 에서 파싱해서 세팅한다.`,
    required: false,
    nullable: true,
  })
  @IsString()
  profileUUID: string;
}

export class UpdatePartnerCompanyApprovalItemParamsDto extends UpdateApprovalItemParamsDto {
  @ApiProperty({
    description: `협력사 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}

export class UpdatePartnerCompanyApprovalItemDto extends UpdatePartnerCompanyApprovalItemParamsDto {
  @ApiProperty({
    description: `요청자 Profile UUID. accessToken 에서 파싱해서 세팅한다.`,
    required: false,
    nullable: true,
  })
  @IsString()
  profileUUID: string;
}

export class UpdateTongPlaceApprovalItemParamsDto extends UpdateApprovalItemParamsDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class UpdateTongPlaceApprovalItemDto extends UpdateTongPlaceApprovalItemParamsDto {
  @ApiProperty({
    description: `요청자 Profile UUID. accessToken 에서 파싱해서 세팅한다.`,
    required: false,
    nullable: true,
  })
  @IsString()
  profileUUID: string;
}
