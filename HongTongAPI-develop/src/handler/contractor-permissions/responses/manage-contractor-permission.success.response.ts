import { ApiProperty } from '@nestjs/swagger';
import { ProfileDefaultSuccessResponse } from '../../profiles/responses/profile.success.response';
import { ContractorPermissionProfileDefaultSuccessResponse } from '../../contractor-permission-profiles/responses/contractor-permission-profile.success.response';
import { ContractorPermissionDefaultSuccessResponse } from './contractor-manage-permissions.success.response';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class ContractorManagePermissionsSuccessResponse {
  @ApiProperty({
    description: `유저의 수정된 Profile`,
    required: false,
    nullable: false,
    type: () => ProfileDefaultSuccessResponse,
  })
  profile?: ProfileDefaultSuccessResponse;
  @ApiProperty({
    description: `유저의 수정된 시공사 Owner, Co Owner, Manager 의 시공사 권한.`,
    required: true,
    nullable: false,
    type: () => ContractorPermissionDefaultSuccessResponse,
  })
  contractorPermission: ContractorPermissionDefaultSuccessResponse;
  @ApiProperty({
    description: `유저의 수정된 시공사 Owner, Co Owner, Manager 의 시공사 권한 프로필.`,
    required: true,
    nullable: false,
    type: () => ContractorPermissionProfileDefaultSuccessResponse,
  })
  contractorPermissionProfile: ContractorPermissionProfileDefaultSuccessResponse;
  @ApiProperty({
    description: `출근 통계에 포함, 미포함 업데이트 결과.${lineBreakFromMD}
      true 면 viewer 세팅 혹은 기존 viewer 업데이트. false 면 제거. undefined 해당 파라미터로 요청안한것.`,
    required: false,
    nullable: false,
  })
  isIncludeAttendanceAggregation?: boolean;

  @ApiProperty({
    description: '로그인 한 유저의 새로운 accessToken',
    required: true,
    nullable: false,
  })
  accessToken: string;
  @ApiProperty({
    description: '로그인 한 유저의 새로운 refreshToken',
    required: true,
    nullable: false,
  })
  refreshToken: string;
}
