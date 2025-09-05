import { ApiProperty } from '@nestjs/swagger';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { UserWithProfileSuccessResponse } from '../../users/responses/user.success.response';
import { TongPlaceAttendanceInfoDefaultSuccessResponse } from './tong-place-attendance-info.success.response';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class TongPlaceAttendanceInfoWithTotalCountDefaultSuccessResponse extends TongPlaceAttendanceInfoDefaultSuccessResponse {
  @ApiProperty({
    description: `유저 정보. profile까지만 나오고 fileList는 나오지 않는다.`,
    required: true,
    nullable: true,
  })
  user: UserWithProfileSuccessResponse;
  @ApiProperty({
    description: `팀 정보`,
    required: true,
    nullable: true,
  })
  team: TeamDefaultSuccessResponse;
  @ApiProperty({
    description: `직책/직종 정보`,
    required: true,
    nullable: true,
  })
  jobTitle: JobTitleDefaultSuccessResponse;
  @ApiProperty({
    description: `기간 내 유저 출근 일수`,
    required: true,
    nullable: true,
  })
  attendanceCount: number;
}

export class getResourceAttendanceInfosSuccessResponse {
  @ApiProperty({
    description: `유저별 attendance info 리스트${lineBreakFromMD}
    시공사 출퇴근 내역 상세조회라면 contractorAttendanceInfo, ${lineBreakFromMD}
    협력사 출퇴근 내역 상세조회라면 partnerCompanyAttendanceInfo, ${lineBreakFromMD}
    현장 출퇴근 내역 상세조회라면 tongPlaceAttendanceInfo로 key가 지정된다.`,
    required: true,
    nullable: true,
    type: () => [TongPlaceAttendanceInfoWithTotalCountDefaultSuccessResponse],
  })
  resourceAttendanceInfo: TongPlaceAttendanceInfoWithTotalCountDefaultSuccessResponse[];
  @ApiProperty({
    description: `count`,
    required: true,
    nullable: true,
  })
  count: number;
}
