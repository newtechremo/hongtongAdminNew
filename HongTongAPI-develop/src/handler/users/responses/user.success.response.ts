import { ApiProperty } from '@nestjs/swagger';
import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import {
  ProfileDefaultSuccessResponse,
  UpdateProfileSuccessResponse,
} from '../../profiles/responses/profile.success.response';
import { USER_STATE, USER_STATE_SWAGGER } from '../enum/user-state.enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { CreateTongPlaceAttendanceBodyDto } from '../../attendances/dto/create-attendance.dto';

export class UserDefaultSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `유저 locale`,
    required: true,
    nullable: false,
  })
  locale: string;
  @ApiProperty({
    description: `유저 전화번호 (ID)`,
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description: `유저 state ${generateGFMTable([
      ['state', '설명'],
      ...getKenAndValueArrayFromEnum(USER_STATE_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
  })
  state: USER_STATE;
  @ApiProperty({
    description: `device token`,
    required: false,
    nullable: true,
  })
  deviceToken: string;
}

export class UserWithProfileSuccessResponse extends UserDefaultSuccessResponse {
  @ApiProperty({
    description: `유저 profile`,
    required: true,
    nullable: false,
  })
  profile: ProfileDefaultSuccessResponse;
}

export class UserWithProfileFileListSuccessResponse extends UserDefaultSuccessResponse {
  @ApiProperty({
    description: `유저 profile (fileList도 함께 조회)`,
    required: true,
    nullable: false,
  })
  profile: UpdateProfileSuccessResponse;
}

export class UserSignInSuccessResponse {
  @ApiProperty({
    description: `유저`,
    required: true,
    nullable: false,
  })
  user: UserWithProfileFileListSuccessResponse;
  @ApiProperty({
    description: `access token`,
    required: true,
    nullable: true,
  })
  accessToken: string | null;
  @ApiProperty({
    description: `refresh token`,
    required: true,
    nullable: true,
  })
  refreshToken: string | null;
}

export class TemporaryAccessTokenSuccessResponse {
  @ApiProperty({
    description: `temporary access token`,
    required: true,
    nullable: true,
  })
  temporaryAccessToken: string;
}

export class PermissionResponse {
  @ApiProperty({
    description: `시공사 권한. 키 값은 uuid이며 가지고 있는 권한들은 배열에 있다.${lineBreakFromMD}
    Contractor: 'contractorUUID':['OWNER', 'CO_OWNER', 'MANAGER']`,
    required: false,
    nullable: true,
  })
  Contractor: object;
  @ApiProperty({
    description: `협력사 권한. 키 값은 uuid이며 가지고 있는 권한들은 배열에 있다.${lineBreakFromMD}
    PartnerCompany: 'partnerCompanyUUID':['OWNER', 'CO_OWNER', 'MANAGER']`,
    required: false,
    nullable: true,
  })
  PartnerCompany: object;
  @ApiProperty({
    description: `팀 권한. 키 값은 uuid이며 가지고 있는 권한들은 배열에 있다.${lineBreakFromMD}
    Team: 'teamUUID':['OWNER', 'CO_OWNER', 'MANAGER']`,
    required: false,
    nullable: true,
  })
  Team: object;
  @ApiProperty({
    description: `현장 권한. 키 값은 uuid이며 가지고 있는 권한들은 배열에 있다.${lineBreakFromMD}
    TongPlace: 'tongPlaceUUID':['OWNER', 'CO_OWNER', 'MANAGER']`,
    required: false,
    nullable: true,
  })
  TongPlace: object;
}
export class UserPermissionSuccessResponse {
  @ApiProperty({
    description: `resource별 유저가 가지고 있는 permission`,
    required: true,
    nullable: true,
    type: () => PermissionResponse,
  })
  permission: PermissionResponse;
}
export class UserSignInWithPermissionSuccessResponse extends UserSignInSuccessResponse {
  @ApiProperty({
    description: `resource별 유저가 가지고 있는 permission`,
    required: true,
    nullable: true,
    type: () => PermissionResponse,
  })
  permission: PermissionResponse;
}

export class UserWithAttendanceParamsSuccessResponse {
  @ApiProperty({
    description: `유저 (with profile)`,
    required: true,
    nullable: false,
  })
  user: UserWithProfileSuccessResponse;
  @ApiProperty({
    description: `현장찾아 출근하기에 사용할 파라미터${lineBreakFromMD}
    당일 출근 승인 유저에게만 있고, 당일 출근 승인이 아니라면 null값이 내려간다.`,
    required: true,
    nullable: true,
  })
  attendanceParams: CreateTongPlaceAttendanceBodyDto;
}
