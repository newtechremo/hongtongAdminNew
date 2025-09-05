import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class FindPartnerCompanyDto {
  @ApiProperty({
    description: `협력사 uuid`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `협력사 사업자 등록 번호`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `협력사 이름`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  name?: string;
}

export class FindOnePartnerCompanyPermissionParamDto {
  @ApiProperty({
    description: `협력사 uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `user uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}

export class FindOwnerParticipatedTongPlacePermissionListParamDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `참여 현장 목록 조회할 대상 User uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}
