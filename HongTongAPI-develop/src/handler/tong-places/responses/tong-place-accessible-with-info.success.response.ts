import { ApiProperty } from '@nestjs/swagger';
import { TongPlaceDefaultSuccessResponse } from './tong-place.success.response';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse } from '../../tong-place-attendance-infos/responses/tong-place-attendance-info.success.response';
import { TongPlaceAttendanceWithRelations } from '../../tong-place-attendances/responses/tong-place-attendance.success.response';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import { TongPlacePermissionDefaultSuccessResponse } from '../../tong-place-permissions/responses/tong-place-permission.success.response';

export class TongPlaceAccessibleWithInfoSuccessResponse {
  @ApiProperty({
    description: `현장 정보`,
    required: true,
    nullable: true,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: `현장 정보`,
    required: true,
    nullable: true,
  })
  contractor: ContractorDefaultSuccessResponse;
  @ApiProperty({
    description: `출근 정보`,
    required: true,
    nullable: true,
  })
  attendanceInfo: TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse;
  @ApiProperty({
    description: `최근 출근 정보`,
    required: true,
    nullable: true,
  })
  latestAttendance: TongPlaceAttendanceWithRelations;
}
export class TongPlaceAccessibleAndNotAccessibleWithInfoSuccessResponse {
  @ApiProperty({
    description: `조회된 현장 리스트와 연결된 시공사, 출근 정보 리스트.`,
    required: true,
    nullable: true,
    type: () => [TongPlaceAccessibleWithInfoSuccessResponse],
  })
  accessibleWithInfos: TongPlaceAccessibleWithInfoSuccessResponse[];
  @ApiProperty({
    description: `현장 권한(승인 ${PERMISSION_STATE.ALLOWED}, 대기중 ${PERMISSION_STATE.REQUESTED}, 거절됨 ${PERMISSION_STATE.DISALLOWED}) 전체 리스트.`,
    required: true,
    nullable: true,
    type: () => [TongPlacePermissionDefaultSuccessResponse],
  })
  tongPlacePermissions: TongPlacePermissionDefaultSuccessResponse[];
}
