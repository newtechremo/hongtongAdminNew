import { TRole } from './../../../guard/dto/role-guard.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class CreatePermissionDto {
  @ApiProperty({
    description: `권한 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(PERMISSION_STATE)
  state?: PERMISSION_STATE;
  @ApiProperty({
    description: `유저 role (role마다 permission 생성) ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(USER_TYPE),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(USER_TYPE)
  role: TRole;
  @ApiProperty({
    description: `user UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `provider UUID`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  providerUUID?: string;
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
    state?: PERMISSION_STATE;
    role: TRole;
    userUUID: string;
    providerUUID?: string;
    jobTitleUUID?: string;
    teamUUID?: string;
  }) {
    if (params) {
      this.state = params.state;
      this.role = params.role;
      this.userUUID = params.userUUID;
      this.providerUUID = params.providerUUID;
      this.jobTitleUUID = params.jobTitleUUID;
      this.teamUUID = params.teamUUID;
    }
  }
}

export class CreateContractorPermissionDto extends CreatePermissionDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;

  constructor(params?: {
    state?: PERMISSION_STATE;
    role: TRole;
    userUUID: string;
    providerUUID?: string;
    jobTitleUUID?: string;
    teamUUID?: string;
    contractorUUID: string;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}

export class CreatePartnerCompanyPermissionDto extends CreatePermissionDto {
  @ApiProperty({
    description: `협력사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  constructor(params?: {
    state?: PERMISSION_STATE;
    role: TRole;
    userUUID: string;
    providerUUID?: string;
    jobTitleUUID?: string;
    teamUUID?: string;
    partnerCompanyUUID: string;
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class CreateTongPlacePermissionDto extends CreatePermissionDto {
  @ApiProperty({
    description: `협력사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: {
    state?: PERMISSION_STATE;
    role: TRole;
    userUUID: string;
    providerUUID?: string;
    jobTitleUUID?: string;
    teamUUID?: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}

export class CreateTeamPermissionDto extends CreatePermissionDto {
  constructor(params?: {
    state?: PERMISSION_STATE;
    role: TRole;
    userUUID: string;
    providerUUID?: string;
    jobTitleUUID?: string;
    teamUUID: string;
  }) {
    super(params);
  }
}
