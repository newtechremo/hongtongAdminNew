import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { TRole } from '../../../guard/dto/role-guard.dto';

// contractor, partner company attendance & attendance info 에서 사용
export class UpdateAttendanceRoleDefaultDto {
  constructor(params?: { role: TRole }) {
    if (params) {
      this.role = params.role;
    }
  }
  @ApiProperty({
    description: `바꿀 협력사 출근 role`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsEnum(USER_TYPE)
  role: TRole;
}

// tong place는 tong place의 role 말고 resource의 role도 가지고 있기 때문에 따로 사용
export class UpdateTongPlaceAttendanceRoleDto {
  @ApiProperty({
    description: `바꿀 현장 출근 role`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsEnum(USER_TYPE)
  role?: TRole;
  @ApiProperty({
    description: `바꿀 시공사 출근 role`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsEnum(USER_TYPE)
  contractorRole?: TRole;
  @ApiProperty({
    description: `바꿀 협력사 출근 role`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsEnum(USER_TYPE)
  partnerCompanyRole?: TRole;
}
