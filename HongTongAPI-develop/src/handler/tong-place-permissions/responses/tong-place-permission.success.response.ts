import { BaseResponseWithOutPK } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { TongPlacePermissionProfile } from '../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';

export class TongPlacePermissionDefaultSuccessResponse extends BaseResponseWithOutPK {
  @ApiProperty({
    description: `권한 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  state: PERMISSION_STATE;
  @ApiProperty({
    description: `유저 role (role마다 permission 생성)`,
    required: true,
    nullable: false,
  })
  role: USER_TYPE;

  // relation
  @ApiProperty({
    description: `직책/직종`,
    required: false,
    nullable: true,
    type: () => JobTitleDefaultSuccessResponse,
  })
  jobTitle: JobTitleDefaultSuccessResponse;
  @ApiProperty({
    description: `소속팀`,
    required: false,
    nullable: true,
    type: () => TeamDefaultSuccessResponse,
  })
  team: TeamDefaultSuccessResponse;
  @ApiProperty({
    description: '권한을 가질 유저',
    required: true,
    nullable: false,
    type: () => UserWithProfileSuccessResponse,
  })
  user: UserWithProfileSuccessResponse;
  @ApiProperty({
    description: '소속된 현장',
    required: true,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: '권한을 부여한 유저',
    required: true,
    nullable: true,
    type: () => UserWithProfileSuccessResponse,
  })
  provider: UserWithProfileSuccessResponse;
}

export class TongPlacePermissionSearchDefaultSuccessResponse extends TongPlacePermissionDefaultSuccessResponse {
  @ApiProperty({
    description: ` 현장권한프로필 UUID`,
    required: true,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `위험성평가 문서 생성시 사용되는 profileType ${TongPlacePermissionProfile.name}`,
    required: true,
    nullable: false,
  })
  profileType: string;
}
