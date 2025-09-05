import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseWithOutPKParanoid } from '../../../base/responseBaseClass';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { TeamDefaultSuccessResponse } from '../../teams/responses/team.success.response';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { ATTENDANCE_SWAGGER } from '../../attendances/enum/attendance-note.enum';
import { TRole } from '../../../guard/dto/role-guard.dto';
import { ProfileDefaultSuccessResponse } from '../../profiles/responses/profile.success.response';

export class TongPlaceAttendanceDefaultSuccessResponse extends BaseResponseWithOutPKParanoid {
  @ApiProperty({
    description: `Unique id. timeZoneLocale을 받아 변환하여 저장해야한다.`,
    required: true,
    nullable: false,
  })
  attendanceDateLocal: string;
  @ApiProperty({
    description: `출근 시간`,
    required: true,
    nullable: false,
  })
  attendanceTime: Date;
  @ApiProperty({
    description: `출근 시간 (UTC-0) (검색용 필드)`,
    required: true,
    nullable: false,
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
    required: true,
    nullable: false,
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
  note: string;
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
    description: '유저의 출근 role',
    required: true,
    nullable: false,
  })
  role?: TRole;
  @ApiProperty({
    description: `협력사, 시공사, 현장 구분. ${lineBreakFromMD}
    현장이 협력사나 시공사 소속이 아니라면 TONG_PLACE로 보내면 된다.${generateGFMTable(
      [['키', '값'], ...getKenAndValueArrayFromEnum(ATTENDANCE_COMPANY_TYPE)],
    )}`,
    required: true,
    nullable: false,
  })
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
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
    description: '출근 필터용 contractor role',
    required: false,
    nullable: true,
  })
  contractorRole?: string;
  @ApiProperty({
    description: '출근 필터용 partnerCompany role',
    required: false,
    nullable: true,
  })
  partnerCompanyRole?: string;
}

export class TongPlaceAttendanceWithRelations extends TongPlaceAttendanceDefaultSuccessResponse {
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

export class SearchTongPlaceAttendance extends TongPlaceAttendanceDefaultSuccessResponse {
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

export class SearchTongPlaceAttendanceSuccessResponse {
  @ApiProperty({
    description: '현장 출근 리스트',
    required: false,
    nullable: true,
    type: () => [SearchTongPlaceAttendance],
  })
  tongPlaceAttendance: SearchTongPlaceAttendance[];
  @ApiProperty({
    description: '검색된 갯수',
    required: false,
    nullable: true,
  })
  count: number;
}
export class GetIsTodayAttendanceSuccessResponse {
  @ApiProperty({
    description: '해당현장에 오늘 출근 했는지 여부.',
    required: true,
    nullable: false,
  })
  isTodayAttendance: boolean;
  @ApiProperty({
    description: `해당현장에 오늘 출근 한것에 대한 출근 승인 여부.
    출근 안했으면 false 이고 출근했더라도 승인 안되었으면 false`,
    required: true,
    nullable: false,
  })
  attendanceApproved: boolean;
}
