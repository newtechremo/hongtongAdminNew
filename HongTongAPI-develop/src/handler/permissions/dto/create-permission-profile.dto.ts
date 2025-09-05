import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';

export class CreatePermissionProfileDto {
  @ApiProperty({
    description: `user UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `state`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(PERMISSION_STATE)
  state?: PERMISSION_STATE;
  @ApiProperty({
    description: `affiliation`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  affiliation?: string;
  @ApiProperty({
    description: `jobTitle UUID`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  jobTitleUUID?: string;
  @ApiProperty({
    description: `team UUID`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  teamUUID?: string;

  constructor(params?: {
    userUUID: string;
    state?: PERMISSION_STATE;
    affiliation?: string;
    jobTitleUUID?: string;
    teamUUID?: string;
  }) {
    if (params) {
      this.userUUID = params.userUUID;
      this.state = params.state;
      this.affiliation = params.affiliation;
      this.jobTitleUUID = params.jobTitleUUID;
      this.teamUUID = params.teamUUID;
    }
  }
}

export class CreateContractorPermissionProfileDto extends CreatePermissionProfileDto {
  @ApiProperty({
    description: `시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;

  constructor(params?: {
    userUUID: string;
    contractorUUID: string;
    state?: PERMISSION_STATE;
    affiliation?: string;
    jobTitleUUID?: string;
    teamUUID?: string;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}

export class CreatePartnerCompanyPermissionProfileDto extends CreatePermissionProfileDto {
  @ApiProperty({
    description: `협력사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  constructor(params?: {
    userUUID: string;
    partnerCompanyUUID: string;
    state?: PERMISSION_STATE;
    affiliation?: string;
    jobTitleUUID?: string;
    teamUUID?: string;
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class CreateTongPlacePermissionProfileDto extends CreatePermissionProfileDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `팀 UUID`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  teamUUID?: string;
  @ApiProperty({
    description: `JobTitle UUID`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  jobTitleUUID?: string;

  constructor(params?: {
    userUUID: string;
    state?: PERMISSION_STATE;
    affiliation?: string;
    tongPlaceUUID: string;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    teamUUID?: string;
    jobTitleUUID?: string;
  }) {
    super(params);
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.contractorUUID = params.contractorUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      if (params.teamUUID) this.teamUUID = params.teamUUID;
      if (params.jobTitleUUID) this.jobTitleUUID = params.jobTitleUUID;
    }
  }
}

export class CreateTeamPermissionProfileDto extends CreatePermissionProfileDto {
  @ApiProperty({
    description: `팀 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  teamUUID: string;

  constructor(params?: {
    userUUID: string;
    teamUUID: string;
    state?: PERMISSION_STATE;
    affiliation?: string;
    jobTitleUUID?: string;
  }) {
    super(params);
    if (params) {
      this.teamUUID = params.teamUUID;
    }
  }
}
