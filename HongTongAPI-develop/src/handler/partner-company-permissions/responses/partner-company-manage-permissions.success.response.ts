import { TongPlacePermissionDefaultSuccessResponse } from '../../tong-place-permissions/responses/tong-place-permission.success.response';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';
import { PartnerCompanyDefaultSuccessResponse } from '../../partner-companies/responses/partner-company.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { PartnerCompanyPermissionProfile } from '../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class PartnerCompanyPermissionDefaultSuccessResponse extends OmitType(
  TongPlacePermissionDefaultSuccessResponse,
  ['tongPlace'],
) {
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
    description: '권한을 부여한 유저',
    required: true,
    nullable: true,
    type: () => UserWithProfileSuccessResponse,
  })
  provider: UserWithProfileSuccessResponse;
  @ApiProperty({
    description: `소속된 협력사`,
    required: true,
    nullable: false,
    type: () => PartnerCompanyDefaultSuccessResponse,
  })
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
}

export class PartnerCompanyPermissionAllRolesDefaultSuccessResponse extends OmitType(
  TongPlacePermissionDefaultSuccessResponse,
  ['tongPlace', 'role'],
) {
  @ApiProperty({
    description: `유저 role 리스트 (role마다 permission 생성)`,
    required: true,
    nullable: false,
  })
  roles: USER_TYPE[];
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
    description: '권한을 부여한 유저',
    required: true,
    nullable: true,
    type: () => UserWithProfileSuccessResponse,
  })
  provider: UserWithProfileSuccessResponse;
  @ApiProperty({
    description: `소속된 협력사`,
    required: true,
    nullable: false,
    type: () => PartnerCompanyDefaultSuccessResponse,
  })
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
}

export class PartnerCompanySearchPermissionDefaultSuccessResponse extends PartnerCompanyPermissionDefaultSuccessResponse {
  @ApiProperty({
    description: `협력사 권한 프로필 UUID`,
    required: false,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `위험성평가 문서 생성시 사용되는 profileType ${PartnerCompanyPermissionProfile.name}`,
    required: true,
    nullable: false,
  })
  profileType: string;
}
