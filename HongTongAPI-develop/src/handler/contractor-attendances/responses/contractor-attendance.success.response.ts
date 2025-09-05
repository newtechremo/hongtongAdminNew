import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseWithOutPKParanoid } from '../../../base/responseBaseClass';
import { TRole } from '../../../guard/dto/role-guard.dto';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import {
  ATTENDANCE_NOTE,
  ATTENDANCE_SWAGGER,
} from '../../attendances/enum/attendance-note.enum';
import { TongPlaceAttendanceDefaultSuccessResponse } from '../../tong-place-attendances/responses/tong-place-attendance.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { ProfileDefaultSuccessResponse } from '../../profiles/responses/profile.success.response';

export class ContractorAttendanceDefaultSuccessResponse extends BaseResponseWithOutPKParanoid {
  @ApiProperty({
    description: `Unique id. timeZoneLocale을 받아 변환하여 저장해야한다.`,
    required: true,
    nullable: false,
  })
  attendanceDateLocal: string;
  @ApiProperty({
    description: `출근 시간`,
    required: false,
    nullable: true,
  })
  attendanceTime: Date;
  @ApiProperty({
    description: `출근 시간 (UTC-0) (검색용 필드)`,
    required: false,
    nullable: true,
  })
  attendanceDateUTC: string;
  @ApiProperty({
    description: `퇴근 시간`,
    required: false,
    nullable: true,
  })
  leaveWorkTime: Date;
  @ApiProperty({
    description: `퇴근 시간 (UTC-0) (검색용 필드)`,
    required: false,
    nullable: true,
  })
  leaveWorkDateUTC: string;
  @ApiProperty({
    description: `소속 회사`,
    required: false,
    nullable: true,
  })
  affiliatedCompany: string;
  @ApiProperty({
    description: `무사고 확인, 시스템 퇴근 비고 ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(ATTENDANCE_SWAGGER),
    ])}`,
    required: false,
    nullable: true,
  })
  note: ATTENDANCE_NOTE;
  @ApiProperty({
    description: `출근 승인 여부`,
    required: true,
    nullable: false,
  })
  attendanceApproved: boolean;
  @ApiProperty({
    description: `최초 출근 여부.`,
    required: true,
    nullable: false,
  })
  isFirstAttendance: boolean;
  @ApiProperty({
    description: '출근 필터용 role',
    required: false,
    nullable: true,
  })
  role: TRole;
}

export class SearchContractorAttendance extends TongPlaceAttendanceDefaultSuccessResponse {
  @ApiProperty({
    description: '유저 uuid',
    required: false,
    nullable: true,
  })
  userUUID: string;
  @ApiProperty({
    description: `소속 팀`,
    required: false,
    nullable: true,
    type: () => TeamDefaultSuccessResponse,
  })
  team: TeamDefaultSuccessResponse;
  @ApiProperty({
    description: `유저 직책/직종`,
    required: false,
    nullable: true,
    type: () => JobTitleDefaultSuccessResponse,
  })
  jobTitle: JobTitleDefaultSuccessResponse;
  @ApiProperty({
    description: `유저 프로필`,
    required: false,
    nullable: true,
    type: () => ProfileDefaultSuccessResponse,
  })
  profile: ProfileDefaultSuccessResponse;
}

export class SearchContractorAttendanceSuccessResponse {
  @ApiProperty({
    description: '시공사 출근 리스트',
    required: false,
    nullable: true,
    type: () => [SearchContractorAttendance],
  })
  contractorAttendance: SearchContractorAttendance[];
  @ApiProperty({
    description: '검색된 갯수',
    required: false,
    nullable: true,
  })
  count: number;
}

export class ApproveContractorAttendanceSuccessResponse {
  @ApiProperty({
    description: '성공 응답',
    required: false,
    nullable: true,
  })
  message: string;
}
