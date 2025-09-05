import { ApiProperty } from '@nestjs/swagger';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { PartnerCompanyDefaultSuccessResponse } from '../../partner-companies/responses/partner-company.success.response';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';
import { AttendanceCountDefaultResponse } from './attendance-counts-default-success.response';

export class AttendanceCountWithStandbyResponse extends AttendanceCountDefaultResponse {
  @ApiProperty({
    description: `승인 대기중인 출근 카운트`,
    required: true,
    nullable: false,
  })
  standbyAttendanceCounting: number;
}

export class ContractorAttendanceCountResponse extends AttendanceCountWithStandbyResponse {
  @ApiProperty({
    description: `시공사명`,
    required: true,
    nullable: false,
  })
  contractor: ContractorDefaultSuccessResponse;
}
export class PartnerCompanyAttendanceCountResponse extends AttendanceCountWithStandbyResponse {
  @ApiProperty({
    description: `협력사명`,
    required: true,
    nullable: false,
  })
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
}
export class TongPlaceAttendanceCountResponse extends AttendanceCountWithStandbyResponse {
  @ApiProperty({
    description: `현장명`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
