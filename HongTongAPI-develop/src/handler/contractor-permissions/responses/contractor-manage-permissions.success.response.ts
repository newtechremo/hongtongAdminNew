import { TongPlacePermissionDefaultSuccessResponse } from '../../tong-place-permissions/responses/tong-place-permission.success.response';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { ContractorPermissionProfile } from '../../contractor-permission-profiles/entities/contractor-permission-profile.entity';

export class ContractorPermissionDefaultSuccessResponse extends OmitType(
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
    description: `소속된 시공사`,
    required: true,
    nullable: false,
    type: () => ContractorDefaultSuccessResponse,
  })
  contractor: ContractorDefaultSuccessResponse;
}

export class ContractorSearchPermissionDefaultSuccessResponse extends ContractorPermissionDefaultSuccessResponse {
  @ApiProperty({
    description: `시공사 권한 프로필 uuid`,
    required: false,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `위험성평가 문서 생성시 사용되는 profileType ${ContractorPermissionProfile.name}`,
    required: true,
    nullable: false,
  })
  profileType: string;
}
