import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseWithOutPKParanoid } from '../../../base/responseBaseClass';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { ATTENDANCE_COMPANY_TYPE } from '../enum/affiliated-company-type';

export class TongPlaceAttendanceInfoDefaultSuccessResponse extends BaseResponseWithOutPKParanoid {
  @ApiProperty({
    description: `첫 출근 정보`,
    required: true,
    nullable: true,
  })
  firstAttendanceTime: Date;
  @ApiProperty({
    description: `마지막 출근 정보`,
    required: true,
    nullable: true,
  })
  lastAttendanceTime: Date;
  @ApiProperty({
    description: `소속 회사 정보`,
    required: true,
    nullable: true,
  })
  affiliatedCompany: string;
  @ApiProperty({
    description: `출근 타입 (시공사, 협력사, 단독현장)`,
    required: true,
    nullable: true,
  })
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  @ApiProperty({
    description: `출근 승인 여부`,
    required: true,
    nullable: true,
  })
  attendanceApproved: boolean;
  @ApiProperty({
    description: '유저의 출근 role',
    required: false,
    nullable: true,
  })
  role?: string;
  @ApiProperty({
    description: '출근 필터용 contractor uuid',
    required: false,
    nullable: true,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: '출근 필터용 partnerCompany uuid',
    required: false,
    nullable: true,
  })
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `user uuid`,
    required: true,
    nullable: true,
  })
  userUUID: string;
  @ApiProperty({
    description: `tong place uuid`,
    required: true,
    nullable: true,
  })
  tongPlaceUUID: string;
}

export class TongPlaceAttendanceInfoWIthTeamAndJobTitleSuccessResponse extends TongPlaceAttendanceInfoDefaultSuccessResponse {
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
}
