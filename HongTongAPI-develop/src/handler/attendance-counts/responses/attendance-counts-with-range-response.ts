import { ApiProperty } from '@nestjs/swagger';
import {
  ContractorAttendanceCountResponse,
  PartnerCompanyAttendanceCountResponse,
  TongPlaceAttendanceCountResponse,
} from './attendance-counts-with-stand-by.response';

export class ContractorAttendanceCountWithRangeSuccessResponse {
  @ApiProperty({
    description: `시공사 카운트 배열`,
    required: true,
    nullable: false,
    type: () => [ContractorAttendanceCountResponse],
  })
  contractorAttendanceCount: ContractorAttendanceCountResponse[];
  @ApiProperty({
    description: 'count',
    required: true,
    nullable: false,
  })
  count: number;
}

export class PartnerCompanyAttendanceCountWithRangeSuccessResponse {
  @ApiProperty({
    description: `협력사 카운트 배열`,
    required: true,
    nullable: false,
    type: () => [PartnerCompanyAttendanceCountResponse],
  })
  partnerCompanyAttendanceCount: PartnerCompanyAttendanceCountResponse[];
  @ApiProperty({
    description: 'count',
    required: true,
    nullable: false,
  })
  count: number;
}

export class TongPlaceAttendanceCountWithRangeSuccessResponse {
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
    type: () => [TongPlaceAttendanceCountResponse],
  })
  tongPlaceAttendanceCount: TongPlaceAttendanceCountResponse[];
  @ApiProperty({
    description: 'count',
    required: true,
    nullable: false,
  })
  count: number;
}
