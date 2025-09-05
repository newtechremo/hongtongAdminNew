import { generateGFMTable } from './../../../utils/MarkDownUtils';
import { ApiProperty } from '@nestjs/swagger';
import { AttendanceAccidentDefaultSuccessResponse } from './attendance-accident.success.response';
import { JobTitleDefaultSuccessResponse } from '../../job-titles/responses/job-title.success.response';
import { ContractorPermissionProfileDefaultSuccessResponse } from '../../contractor-permission-profiles/responses/contractor-permission-profile.success.response';
import { PartnerCompanyPermissionProfileDefaultSuccessResponse } from '../../partner-company-permission-profiles/responses/partner-company-permission-profile.success.response';
import { TongPlacePermissionProfileDefaultSuccessResponse } from '../../tong-place-permission-profiles/responses/tong-place-permission-profile.success.response';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { ATTENDANCE_COMPANY_TYPE_SWAGGER } from '../../tong-place-attendance-infos/enum/affiliated-company-type';

export class AttendanceAccidentRequester {
  @ApiProperty({
    description: '사고 등록자 name',
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: '사고 등록자 연락처',
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description: '사고 등록자 소속',
    required: true,
    nullable: false,
  })
  affiliatedCompany: string;
  @ApiProperty({
    description: `사고 등록자 소속 resource${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(ATTENDANCE_COMPANY_TYPE_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
  })
  affiliatedCompanyType: string;
  @ApiProperty({
    description: '사고 등록자 jobTitle',
    required: true,
    nullable: false,
    type: () => JobTitleDefaultSuccessResponse,
  })
  jobTitle: JobTitleDefaultSuccessResponse;
}

export class AttendanceAccidentResponder {
  @ApiProperty({
    description: '사고 조치자 시공사 권한 프로필',
    required: false,
    nullable: true,
    type: () => ContractorPermissionProfileDefaultSuccessResponse,
  })
  contractorResponder: ContractorPermissionProfileDefaultSuccessResponse;
  @ApiProperty({
    description: '사고 조치자 시공사 권한 프로필',
    required: false,
    nullable: true,
    type: () => PartnerCompanyPermissionProfileDefaultSuccessResponse,
  })
  partnerCompanyResponder: PartnerCompanyPermissionProfileDefaultSuccessResponse;
  @ApiProperty({
    description: '사고 조치자 시공사 권한 프로필',
    required: false,
    nullable: true,
    type: () => TongPlacePermissionProfileDefaultSuccessResponse,
  })
  tongPlaceResponder: TongPlacePermissionProfileDefaultSuccessResponse;
}

export class FindAttendanceAccidentSuccessResponse extends AttendanceAccidentDefaultSuccessResponse {
  @ApiProperty({
    description: '사고 등록자',
    required: true,
    nullable: false,
    type: () => AttendanceAccidentRequester,
  })
  register: AttendanceAccidentRequester;
  @ApiProperty({
    description: '사고 조치자',
    required: false,
    nullable: true,
    type: () => AttendanceAccidentResponder,
  })
  responder: AttendanceAccidentResponder;
}

export class FindAttendanceAccidentWithQuerySuccessResponse {
  @ApiProperty({
    description: '사고 리스트',
    required: true,
    nullable: false,
    type: () => [FindAttendanceAccidentSuccessResponse],
  })
  attendanceAccident: FindAttendanceAccidentSuccessResponse[];
  @ApiProperty({
    description: 'count',
    required: true,
    nullable: false,
  })
  count: string;
}
