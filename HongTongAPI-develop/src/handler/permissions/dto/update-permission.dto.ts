import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsUUID, IsString } from 'class-validator';
import { TRole } from '../../../guard/dto/role-guard.dto';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class UpdatePermissionDto {
  constructor(params?: {
    state?: PERMISSION_STATE;
    role?: TRole;
    providerUUID?: string;
    jobTitleUUID?: string;
    teamUUID?: string;
  }) {
    if (params) {
      this.state = params.state;
      this.role = params.role;
      this.providerUUID = params.providerUUID;
      this.jobTitleUUID = params.jobTitleUUID;
      this.teamUUID = params.teamUUID;
    }
  }

  @ApiProperty({
    description: `권한 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(PERMISSION_STATE)
  state?: PERMISSION_STATE;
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
    description: `provider UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  providerUUID?: string;
  @ApiProperty({
    description: `jobTitle UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  jobTitleUUID?: string;
  @ApiProperty({
    description: `team UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  teamUUID?: string;
}
