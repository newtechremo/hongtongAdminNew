import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { PageNation } from '../../../base/pageNation';
import {
  TRole,
  TRoleGuardCheckNeedItem,
} from '../../../guard/dto/role-guard.dto';
import { FindOptionsRelations } from 'typeorm';
import { TongPlacePermission } from '../../tong-place-permissions/entities/tong-place-permission.entity';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';

export class FindPermissionDto {
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `유저 role (role마다 permission 생성) ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(USER_TYPE),
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(USER_TYPE)
  role?: TRole;
  @ApiProperty({
    description: `state`,
    required: true,
    nullable: false,
  })
  @IsEnum(PERMISSION_STATE)
  state?: PERMISSION_STATE;

  constructor(params?: {
    userUUID: string;
    role?: TRole;
    state?: PERMISSION_STATE;
  }) {
    if (params) {
      this.userUUID = params.userUUID;
      this.role = params.role;
      this.state = params.state;
    }
  }
}

export class FindContractorPermissionDto extends FindPermissionDto {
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
    role?: TRole;
    state?: PERMISSION_STATE;
    contractorUUID: string;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}
export class FindUsersContractorPermissionDto {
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
  @ApiProperty({
    description: `유저 role 리스트 (role마다 permission 생성) ${generateGFMTable(
      [['키', '설명 '], ...getKenAndValueArrayFromEnum(USER_TYPE)],
    )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  roles?: TRole[];
  @ApiProperty({
    description: `state`,
    required: true,
    nullable: false,
  })
  @IsEnum(PERMISSION_STATE)
  state?: PERMISSION_STATE;
  constructor(params?: {
    userUUID: string;
    roles?: TRole[];
    state?: PERMISSION_STATE;
    contractorUUID: string;
  }) {
    if (params) {
      this.contractorUUID = params.contractorUUID;
      this.userUUID = params.userUUID;
      if (params.roles) this.roles = params.roles;
      if (params.state) this.state = params.state;
    }
  }
}

export class FindPartnerCompanyPermissionDto extends FindPermissionDto {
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
    role?: TRole;
    state?: PERMISSION_STATE;
    partnerCompanyUUID: string;
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class FindTongPlacePermissionDto extends FindPermissionDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: {
    userUUID: string;
    role?: TRole;
    state?: PERMISSION_STATE;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}

export class FindTeamPermissionDto extends FindPermissionDto {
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
    role?: TRole;
    state?: PERMISSION_STATE;
    teamUUID: string;
  }) {
    super(params);
    if (params) {
      this.teamUUID = params.teamUUID;
    }
  }
}

export class FindContractorPermissionListDto extends PageNation {
  @IsUUID(4)
  contractorUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
  @IsOptional()
  @IsBoolean()
  withCount?: boolean;
}

export class FindContractorPermissionListWithContractorUUIDListDto extends PageNation {
  @IsUUID(4, { each: true })
  contractorUUIDList: string[];
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
  @IsOptional()
  @IsBoolean()
  withCount?: boolean;
}

export class SearchContractorPermissionListDto extends PageNation {
  @IsString()
  keyword: string;
  @IsUUID(4)
  contractorUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
  @IsOptional()
  @IsBoolean()
  withCount?: boolean;
}

export class FindOneContractorPermissionByUserUUIDDto {
  @IsUUID(4)
  userUUID: string;
  @IsUUID(4)
  contractorUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
}

export class FindContractorUsersParticipatedTongPlacePermission extends FindContractorPermissionListDto {
  @IsUUID(4)
  userUUID: string;
}

export class FindTongPlacePermissionProfilesWhenNeedRoleCheckFromRoleCheckGuardDto extends FindContractorPermissionListWithContractorUUIDListDto {
  @IsUUID(4)
  tongPlaceUUID: string;
  @IsUUID(4)
  userUUID: string;
  preparedTask: TRoleGuardCheckNeedItem;
}

export class FindPartnerCompanyPermissionListDto extends PageNation {
  @IsUUID(4)
  partnerCompanyUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
  @IsOptional()
  @IsBoolean()
  withCount?: boolean;
}

export class FindPartnerCompanyPermissionListWithPartnerCompanyUUIDListDto extends PageNation {
  @IsUUID(4, { each: true })
  partnerCompanyUUIDList: string[];
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
  @IsOptional()
  @IsBoolean()
  withCount?: boolean;
}

export class FindOnePartnerCompanyPermissionByUserUUIDDto {
  @IsUUID(4)
  userUUID: string;
  @IsUUID(4)
  partnerCompanyUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
}

export class FindPartnerCompanyUsersParticipatedTongPlacePermission extends FindPartnerCompanyPermissionListDto {
  @IsUUID(4)
  userUUID: string;
}

export class FindPartnerCompanyUsersParticipatedTongPlacePermissionWhenNeedRoleCheckFromRoleCheckGuardDto extends FindPartnerCompanyPermissionListWithPartnerCompanyUUIDListDto {
  @IsUUID(4)
  userUUID: string;
  preparedTask: TRoleGuardCheckNeedItem;
}

export class SearchPartnerCompanyPermissionListDto extends PageNation {
  @IsString()
  keyword: string;
  @IsUUID(4)
  partnerCompanyUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
  @IsOptional()
  @IsBoolean()
  withCount?: boolean;
}

export class FindTongPlacePermissionListDto extends PageNation {
  @IsUUID(4)
  tongPlaceUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
  @IsOptional()
  @IsBoolean()
  withCount?: boolean;
}

export class FindOneTongPlacePermissionByUserUUIDDto {
  @IsUUID(4)
  userUUID: string;
  @IsUUID(4)
  tongPlaceUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
}

export class FindTongPlacePermissionRelatedPartnerCompanyDto {
  @IsUUID(4)
  userUUID: string;
  @IsUUID(4, { each: true })
  tongPlaceUUIDList: string[];
}

export class FindTongPlacePermissionRelatedContractorDto {
  @IsUUID(4)
  userUUID: string;
  @IsUUID(4, { each: true })
  tongPlaceUUIDList: string[];
}

export class FindTongPlacePermissionProfilesRelatedContractorDto {
  @IsUUID(4)
  userUUID: string;
  @IsUUID(4, { each: true })
  contractorUUIDList: string[];
}

export class SearchTongPlacePermissionListDto extends PageNation {
  @IsString()
  keyword: string;
  @IsUUID(4)
  tongPlaceUUID: string;
  @IsEnum(USER_TYPE, { each: true })
  roles: TRole[];
  @IsOptional()
  @IsBoolean()
  withCount?: boolean;
}

export class FindTongPlacePermissionFromUserUUIDAndTongPlaceUUIDDto {
  @IsUUID(4)
  userUUID: string;
  @IsUUID(4)
  tongPlaceUUID: string;

  constructor(userUUID: string, tongPlaceUUID: string) {
    this.userUUID = userUUID;
    this.tongPlaceUUID = tongPlaceUUID;
  }
}

export class FindTongPlacePermissionListWithRelationsDto {
  @IsArray()
  @ValidateNested()
  list: Array<FindTongPlacePermissionFromUserUUIDAndTongPlaceUUIDDto>;
  @IsOptional()
  relations?: FindOptionsRelations<TongPlacePermission>;
}

export class FindContractorPermissionWithOutRoleDto extends OmitType(
  FindContractorPermissionDto,
  ['role'],
) {}

export class FindPartnerCompanyPermissionWithOutRoleDto extends OmitType(
  FindPartnerCompanyPermissionDto,
  ['role'],
) {}

export class FindTongPlacePermissionWithOutRoleDto extends OmitType(
  FindTongPlacePermissionDto,
  ['role'],
) {}
