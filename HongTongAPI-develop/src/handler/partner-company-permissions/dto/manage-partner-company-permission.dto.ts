import { CreateAccountDto } from '../../users/dto/create-account.dto';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  PERMISSION_STATE,
  PermissionStateType,
} from '../../../settings/QuotaManager';
import { getKeysFromEnum } from '../../../utils/EnumUtil';
import { TRole } from '../../../guard/dto/role-guard.dto';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { AccessAllowedRoleListForOwner } from '../../../constants/RoleListForDocsConstants';

export class ManagePartnerCompanyPermissionBodyDto {
  @ApiProperty({
    description: '수정될 User 의 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  userUUID: string;
  @ApiProperty({
    description: '협력사 권한과 같게 권한 수정될 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '세팅할 Team 의 UUID(수정할 경우만 세팅해서 보내도록 한다.)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  teamUUID?: string;
  @ApiProperty({
    description:
      '세팅할 JobTitle 의 UUID(수정할 경우만 세팅해서 보내도록 한다.)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  jobTitleUUID?: string;
  @ApiProperty({
    description: '세팅할 User 의 이름.(수정할 경우만 세팅해서 보내도록 한다.)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  userName?: string;
  @ApiProperty({
    description: `세팅할 User 의 Role.(수정할 경우만 세팅해서 보내도록 한다.)${lineBreakFromMD}
    ${generateGFMTable([['Role'], AccessAllowedRoleListForOwner])}`,
    required: false,
    nullable: false,
    enum: AccessAllowedRoleListForOwner,
  })
  @IsOptional()
  @IsEnum(USER_TYPE)
  role?: TRole;
  @ApiProperty({
    description:
      '출근 통계에 포함, 미포함 여부(Viewer Role 세팅) 세팅 파라미터 false 이면 미포함(Viewer 권한 생성), true 이면 포함(Viewer 권한 있으면 삭제. 없으면 그냥 없음).',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  isIncludeAttendanceAggregation?: boolean;
  @ApiProperty({
    description: `수정 될 Permission 상태.${lineBreakFromMD}
- ${PERMISSION_STATE.ALLOWED} = 승인완료.
- ${PERMISSION_STATE.DISALLOWED} = 승인거부.
- ${PERMISSION_STATE.REQUESTED} = 승인 대기중.
${lineBreakFromMD}
${generateGFMTable([['value'], getKeysFromEnum(PERMISSION_STATE)])}`,
    required: false,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @IsOptional()
  @IsEnum(PERMISSION_STATE)
  permissionState?: PermissionStateType;
  @ApiProperty({
    description: `수정 될 프로필 전화번호.(수정할 경우만 세팅해서 보내도록 한다.)${lineBreakFromMD}
      Profile 과 permission Profile 의 전화번호가 수정되고 계정 전화번호 수정은 안된다.`,
    required: false,
    nullable: false,
    type: () => CreateAccountDto,
  })
  @IsOptional()
  @ValidateNested()
  phone?: CreateAccountDto;
}
