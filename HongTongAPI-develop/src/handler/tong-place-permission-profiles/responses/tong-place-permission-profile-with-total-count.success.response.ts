import { ApiProperty } from '@nestjs/swagger';
import { UserDefaultSuccessResponse } from '../../users/responses/user.success.response';
import { BasePermissionProfileResponse } from '../../../base/responseBaseClass';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { ContractorWithOwnerProfileSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { TongPlaceWithOwnerSuccessResponse } from '../../tong-places/responses/tong-place-with-owner.success.response';

export class TongPlacePermissionProfileWithTotalCountDefaultSuccessResponse extends BasePermissionProfileResponse {
  @ApiProperty({
    description: '조회용 contractor uuid',
    required: false,
    nullable: true,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: '조회용 partnerCompany uuid',
    required: false,
    nullable: true,
  })
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: 'userUUID',
    required: false,
    nullable: true,
  })
  userUUID?: string;
  @ApiProperty({
    description: 'tongPlaceUUID',
    required: false,
    nullable: true,
  })
  tongPlaceUUID?: string;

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
    description: '유저 정보',
    required: true,
    nullable: false,
    type: () => UserDefaultSuccessResponse,
  })
  user: UserDefaultSuccessResponse;
  @ApiProperty({
    description: `현장 운영 기간동안 유저 출근 일수`,
    required: true,
    nullable: true,
  })
  attendanceCount: number;
}

export class getWorkerTongPlacePermissionProfilesSuccessResponse {
  @ApiProperty({
    description: `유저별 현장 permission profile 리스트`,
    required: true,
    nullable: true,
    type: () => [
      TongPlacePermissionProfileWithTotalCountDefaultSuccessResponse,
    ],
  })
  tongPlacePermissionProfile: TongPlacePermissionProfileWithTotalCountDefaultSuccessResponse[];
  @ApiProperty({
    description: `count`,
    required: true,
    nullable: true,
  })
  count: number;

  @ApiProperty({
    description: `현장의 시공사 정보. 백오피스 관리자 조회시에만 포함. null 일 수 있음.`,
    required: true,
    nullable: true,
    type: () => ContractorWithOwnerProfileSuccessResponse,
  })
  contractor: ContractorWithOwnerProfileSuccessResponse | null;
  @ApiProperty({
    description: `현장의 정보. 백오피스 관리자 조회시에만 포함. null 일 수 있음.`,
    required: true,
    nullable: true,
    type: () => TongPlaceWithOwnerSuccessResponse,
  })
  tongPlace: TongPlaceWithOwnerSuccessResponse | null;
}
