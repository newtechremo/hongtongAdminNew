import { OmitType, ApiProperty } from '@nestjs/swagger';
import { AttendanceCountDefaultResponse } from './attendance-counts-default-success.response';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import { PartnerCompanyDefaultSuccessResponse } from '../../partner-companies/responses/partner-company.success.response';
import { TongPlaceDefaultSuccessResponse } from '../../tong-places/responses/tong-place.success.response';

export class AttendanceCountSumResponse extends OmitType(
  AttendanceCountDefaultResponse,
  ['uuid', 'createdAt', 'updatedAt', 'deletedAt', 'targetDay'],
) {
  @ApiProperty({
    description: `기간 시작일`,
    required: true,
    nullable: false,
  })
  startDate: Date;
  @ApiProperty({
    description: `기간 시작일`,
    required: true,
    nullable: false,
  })
  endDate: Date;
}

export class ContractorAttendanceCountSumResponse extends AttendanceCountSumResponse {
  @ApiProperty({
    description: `시공사명`,
    required: true,
    nullable: false,
  })
  contractor: ContractorDefaultSuccessResponse;
}
export class PartnerCompanyAttendanceCountSumResponse extends AttendanceCountSumResponse {
  @ApiProperty({
    description: `협력사명`,
    required: true,
    nullable: false,
  })
  partnerCompany: PartnerCompanyDefaultSuccessResponse;
}
export class TongPlaceAttendanceCountSumResponse extends AttendanceCountSumResponse {
  @ApiProperty({
    description: `현장명`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
}
