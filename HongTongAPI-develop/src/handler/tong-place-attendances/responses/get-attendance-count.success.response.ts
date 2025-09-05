import { ApiProperty } from '@nestjs/swagger';
import {
  ContractorAttendanceCountResponse,
  PartnerCompanyAttendanceCountResponse,
  TongPlaceAttendanceCountResponse,
} from '../../attendance-counts/responses/attendance-counts-with-stand-by.response';
import { TongPlaceAttendanceDefaultSuccessResponse } from './tong-place-attendance.success.response';
import {
  ContractorAttendanceCountSumResponse,
  PartnerCompanyAttendanceCountSumResponse,
  TongPlaceAttendanceCountSumResponse,
} from '../../attendance-counts/responses/attendance-counts-sum.response';

export class GetResourceCountsSuccessResponse {
  @ApiProperty({
    description: `시공사 출근 정보`,
    required: true,
    nullable: true,
  })
  contractorAttendanceCount: ContractorAttendanceCountResponse;
  @ApiProperty({
    description: `협력사 출근 정보`,
    required: true,
    nullable: true,
    type: () => [PartnerCompanyAttendanceCountResponse],
  })
  partnerCompanyAttendanceCountList: PartnerCompanyAttendanceCountResponse[];
  @ApiProperty({
    description: `현장 출근 정보`,
    required: true,
    nullable: true,
  })
  tongPlaceAttendanceCount: TongPlaceAttendanceCountResponse;
}

export class GetUserTongPlaceAttendanceSuccessResponse {
  @ApiProperty({
    description: '현장 출근 리스트',
    required: false,
    nullable: true,
    type: () => [TongPlaceAttendanceDefaultSuccessResponse],
  })
  tongPlaceAttendance: TongPlaceAttendanceDefaultSuccessResponse[];
  @ApiProperty({
    description: '검색된 갯수',
    required: false,
    nullable: true,
  })
  count: number;
}

export class GetResourceCountSumSuccessResponse {
  @ApiProperty({
    description: `시공사 출근 정보 합계`,
    required: true,
    nullable: true,
  })
  contractorAttendanceCountSum: ContractorAttendanceCountSumResponse;
  @ApiProperty({
    description: `협력사 출근 정보 합계`,
    required: true,
    nullable: true,
    type: () => [PartnerCompanyAttendanceCountSumResponse],
  })
  partnerCompanyAttendanceCountSumList: PartnerCompanyAttendanceCountSumResponse[];
  @ApiProperty({
    description: `현장 출근 정보 합계`,
    required: true,
    nullable: true,
  })
  tongPlaceAttendanceCountSum: TongPlaceAttendanceCountSumResponse;
}
