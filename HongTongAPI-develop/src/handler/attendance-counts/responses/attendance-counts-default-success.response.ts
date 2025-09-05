import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseWithOutPKParanoid } from '../../../base/responseBaseClass';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

export class AttendanceCountDefaultResponse extends BaseResponseWithOutPKParanoid {
  @ApiProperty({
    description: `Unique id. (local)`,
    required: true,
    nullable: false,
  })
  targetDay: Date;
  @ApiProperty({
    description: `UTC-0`,
    required: true,
    nullable: false,
  })
  targetDayUTC: Date;
  @ApiProperty({
    description: `출근 count`,
    required: true,
    nullable: false,
  })
  counting: number;
  @ApiProperty({
    description: `관리자 count (OWNER, CO_OWNER, MANAGER)`,
    required: true,
    nullable: false,
  })
  administratorCounting: number;
  @ApiProperty({
    description: `근로자 count (COMMON_MEMBER)`,
    required: true,
    nullable: false,
  })
  commonMemberCounting: number;
  @ApiProperty({
    description: `관리자 신규 출근 count (OWNER, CO_OWNER, MANAGER)`,
    required: true,
    nullable: false,
  })
  firstAttendanceAdministratorCounting: number;
  @ApiProperty({
    description: `근로자 신규 출근count (COMMON_MEMBER)`,
    required: true,
    nullable: false,
  })
  firstAttendanceCommonMemberCounting: number;
  @ApiProperty({
    description: `고령 관리자 출근 count (OWNER, CO_OWNER, MANAGER)`,
    required: true,
    nullable: false,
  })
  elderlyAdministratorCounting: number;
  @ApiProperty({
    description: `고령 근로자 출근count (COMMON_MEMBER)`,
    required: true,
    nullable: false,
  })
  elderlyCommonMemberCounting: number;
  @ApiProperty({
    description: `퇴근 count`,
    required: true,
    nullable: false,
  })
  leaveWorkCounting: number;
  @ApiProperty({
    description: `관리자 퇴근 count (OWNER, CO_OWNER, MANAGER)`,
    required: true,
    nullable: false,
  })
  leaveWorkAdministratorCounting: number;
  @ApiProperty({
    description: `근로자 퇴근 count (COMMON_MEMBER)`,
    required: true,
    nullable: false,
  })
  leaveWorkCommonMemberCounting: number;
  @ApiProperty({
    description: `관리자 사고 퇴근 count (OWNER, CO_OWNER, MANAGER)`,
    required: true,
    nullable: false,
  })
  leaveWorkAdministratorAccidentCounting: number;
  @ApiProperty({
    description: `근로자 사고 퇴근 count (COMMON_MEMBER)`,
    required: true,
    nullable: false,
  })
  leaveWorkCommonMemberAccidentCounting: number;
}

export class ContractorAttendanceCountDefaultResponse extends AttendanceCountDefaultResponse {
  @ApiProperty({
    description: `시공사`,
    required: true,
    nullable: false,
  })
  contractor: string;
}

export class PartnerCompanyAttendanceCountDefaultResponse extends AttendanceCountDefaultResponse {
  @ApiProperty({
    description: `협력사`,
    required: true,
    nullable: false,
  })
  partnerCompany: string;
}

export class TongPlaceAttendanceCountDefaultResponse extends AttendanceCountDefaultResponse {
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
  })
  tongPlace: string;
}

export class AllTongPlacesDetailWithContractorDefaultResponse {
  @ApiProperty({
    description: `현장 정보 리스트`,
    required: true,
    nullable: false,
    type: () => [TongPlacesDetailWithContractorDefaultResponse],
  })
  tongPlaceDetailsList: TongPlacesDetailWithContractorDefaultResponse[];
}
export class TongPlacesDetailWithContractorDefaultResponse {
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  tongPlace: TongPlace;
  @ApiProperty({
    description: `출근자 합계`,
    required: true,
    nullable: false,
  })
  attendanceSum: number;
  @ApiProperty({
    description: `최초 출근자 합계`,
    required: true,
    nullable: false,
  })
  firstAttendanceCount: number;
  @ApiProperty({
    description: `출근/퇴근 비율`,
    required: true,
    nullable: true,
  })
  leaveWorkRate: number;
  @ApiProperty({
    description: `협력사 카운트`,
    required: true,
    nullable: false,
  })
  partnerCompanyCount: number;
  @ApiProperty({
    description: `기간 중 한 번이라도 출근한 협력사 카운트`,
    required: true,
    nullable: false,
  })
  workedPartnerCompany: number;
  @ApiProperty({
    description: `위험성평가 문서 카운트`,
    required: true,
    nullable: false,
  })
  riskAssessmentDocumentCount: number;
  @ApiProperty({
    description: `위험성평가 추가위험요인 카운트`,
    required: true,
    nullable: false,
  })
  riskAssessmentAdditionalRiskFactors: number;
  @ApiProperty({
    description: `위험성평가 조치결과 카운트`,
    required: true,
    nullable: false,
  })
  riskAssessmentTakeActionResult: number;
  @ApiProperty({
    description: `TBM 문서 카운트`,
    required: true,
    nullable: false,
  })
  TBMDocumentCount: number;
  @ApiProperty({
    description: `위급사이렌 카운트`,
    required: true,
    nullable: false,
  })
  emergencytSirenCount: number;
  @ApiProperty({
    description: `종사자 의견청취 카운트`,
    required: true,
    nullable: false,
  })
  employeeFeedBackCount: number;
  @ApiProperty({
    description: `종사자 의견청취 처리완료 카운트`,
    required: true,
    nullable: false,
  })
  processedEmployeeFeedBack: number;
  @ApiProperty({
    description: `종사자 의견청취 처리율`,
    required: true,
    nullable: true,
  })
  processedRate: number;
}
