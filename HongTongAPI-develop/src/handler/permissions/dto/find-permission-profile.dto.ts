import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class FindPermissionProfileDto {
  @ApiProperty({
    description: `userUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  userUUID?: string;

  constructor(params?: { userUUID?: string }) {
    if (params) {
      this.userUUID = params.userUUID;
    }
  }
}

export class FindContractorPermissionProfileDto extends FindPermissionProfileDto {
  @ApiProperty({
    description: `시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;

  constructor(params?: { userUUID?: string; contractorUUID?: string }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}

export class FindContractorPermissionProfileForSendEmergencySirenDto {
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;

  constructor(params?: { userUUID: string; contractorUUID: string }) {
    if (params) {
      this.userUUID = params.userUUID;
      this.contractorUUID = params.contractorUUID;
    }
  }
}

export class FindPartnerCompanyPermissionProfileDto extends FindPermissionProfileDto {
  @ApiProperty({
    description: `협력사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;

  constructor(params?: { userUUID?: string; partnerCompanyUUID?: string }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}
export class FindPartnerCompanyPermissionProfileForSendEmergencySirenDto {
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `협력사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  constructor(params?: { userUUID: string; partnerCompanyUUID: string }) {
    if (params) {
      this.userUUID = params.userUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class FindTongPlacePermissionProfileDto extends FindPermissionProfileDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  tongPlaceUUID?: string;
  @ApiProperty({
    description: `현장 권한 프로필 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  tongPlacePermissionProfileUUID?: string;

  constructor(params?: {
    userUUID?: string;
    tongPlaceUUID?: string;
    tongPlacePermissionProfileUUID?: string;
  }) {
    super(params);
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.tongPlacePermissionProfileUUID =
        params.tongPlacePermissionProfileUUID;
    }
  }
}

export class FindTeamPermissionProfileDto extends FindPermissionProfileDto {
  @ApiProperty({
    description: `팀 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  teamUUID?: string;

  constructor(params?: { userUUID?: string; teamUUID?: string }) {
    super(params);
    if (params) {
      this.teamUUID = params.teamUUID;
    }
  }
}
