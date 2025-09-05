import { BasePermissionProfileResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import {
  UserDefaultSuccessResponse,
  UserWithProfileSuccessResponse,
} from '../../users/responses/user.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { FileShareTongPlacePermissionProfileWithPKSuccessResponse } from '../../file-share-tong-place-permission-profiles/responses/file-share-tong-place-permission-profile.success.response';
import { TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse } from '../../tong-place-attendance-infos/responses/tong-place-attendance-info.success.response';

export class TongPlacePermissionProfileDefaultSuccessResponse extends BasePermissionProfileResponse {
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
}

export class TongPlacePermissionProfileWithFileSuccessResponse extends BasePermissionProfileResponse {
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
    description: '권한을 가질 유저',
    required: true,
    nullable: false,
    type: () => UserDefaultSuccessResponse,
  })
  user: UserDefaultSuccessResponse;
  @ApiProperty({
    description: '소속된 현장',
    required: true,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: '현장 프로필의 파일',
    required: true,
    nullable: false,
    type: () => [FileShareTongPlacePermissionProfileWithPKSuccessResponse],
  })
  fileShareTongPlacePermissionProfileList: FileShareTongPlacePermissionProfileWithPKSuccessResponse[];
}

export class TongPlacePermissionProfileWithAttendanceInfo {
  @ApiProperty({
    description: '현장 프로필',
    required: true,
    nullable: false,
    type: () => TongPlacePermissionProfileWithFileSuccessResponse,
  })
  tongPlacePermissionProfile: TongPlacePermissionProfileWithFileSuccessResponse;
  @ApiProperty({
    description: '현장 출근 정보',
    required: true,
    nullable: true,
    type: () => TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse,
  })
  tongPlaceAttendanceInfo: TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse;
}
