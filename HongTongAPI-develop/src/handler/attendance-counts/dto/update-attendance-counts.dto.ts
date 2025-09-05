import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export type UpdateAttendanceCountDtoConstructorParamsType = {
  targetDay?: Date;
  targetDayUTC?: Date;
  counting?: number;
  administratorCounting?: number;
  commonMemberCounting?: number;
  firstAttendanceAdministratorCounting?: number;
  firstAttendanceCommonMemberCounting?: number;
  elderlyAdministratorCounting?: number;
  elderlyCommonMemberCounting?: number;
  leaveWorkCounting?: number;
  leaveWorkAdministratorCounting?: number;
  leaveWorkCommonMemberCounting?: number;
  leaveWorkAdministratorAccidentCounting?: number;
  leaveWorkCommonMemberAccidentCounting?: number;
  tongPlaceUUID: string;
};
export class UpdateAttendanceCountDto {
  @ApiProperty({
    description: `attendance count를 조회할 날짜 (local)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  targetDay?: Date;
  @ApiProperty({
    description: `attendance count를 조회할 날짜 (UTC-0)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  targetDayUTC?: Date;
  @ApiProperty({
    description: `counting update 숫자`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  counting?: number;
  @ApiProperty({
    description: `관리자 count (OWNER, CO_OWNER, MANAGER)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  administratorCounting?: number;
  @ApiProperty({
    description: `근로자 count (COMMON_MEMBER)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  commonMemberCounting?: number;
  @ApiProperty({
    description: `관리자 신규 출근 update number`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  firstAttendanceAdministratorCounting?: number;
  @ApiProperty({
    description: `근로자 신규 출근 update number`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  firstAttendanceCommonMemberCounting?: number;
  @ApiProperty({
    description: `고령 관리자 출근 update number`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  elderlyAdministratorCounting?: number;
  @ApiProperty({
    description: `고령 근로자 출근 update number`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  elderlyCommonMemberCounting?: number;
  @ApiProperty({
    description: `퇴근 count`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  leaveWorkCounting?: number;
  @ApiProperty({
    description: `관리자 퇴근 count (OWNER, CO_OWNER, MANAGER)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  leaveWorkAdministratorCounting?: number;
  @ApiProperty({
    description: `근로자 퇴근 count (COMMON_MEMBER)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  leaveWorkCommonMemberCounting?: number;
  @ApiProperty({
    description: `관리자 사고 퇴근 count (OWNER, CO_OWNER, MANAGER)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  leaveWorkAdministratorAccidentCounting?: number;
  @ApiProperty({
    description: `근로자 사고 퇴근 count (COMMON_MEMBER)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsNumber()
  leaveWorkCommonMemberAccidentCounting?: number;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;

  constructor(params?: UpdateAttendanceCountDtoConstructorParamsType) {
    if (params) {
      this.targetDay = params.targetDay;
      this.targetDayUTC = params.targetDayUTC;
      this.counting = params.counting;
      this.administratorCounting = params.administratorCounting;
      this.commonMemberCounting = params.commonMemberCounting;
      this.firstAttendanceAdministratorCounting =
        params.firstAttendanceAdministratorCounting;
      this.firstAttendanceCommonMemberCounting =
        params.firstAttendanceCommonMemberCounting;
      this.elderlyAdministratorCounting = params.elderlyAdministratorCounting;
      this.elderlyCommonMemberCounting = params.elderlyCommonMemberCounting;
      this.leaveWorkCounting = params.leaveWorkCounting;
      this.leaveWorkAdministratorCounting =
        params.leaveWorkAdministratorCounting;
      this.leaveWorkCommonMemberCounting = params.leaveWorkCommonMemberCounting;
      this.leaveWorkAdministratorAccidentCounting =
        params.leaveWorkAdministratorAccidentCounting;
      this.leaveWorkCommonMemberAccidentCounting =
        params.leaveWorkCommonMemberAccidentCounting;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}
export type UpdateContractorAttendanceCountDtoConstructorParamsType =
  UpdateAttendanceCountDtoConstructorParamsType & { contractorUUID: string };
export class UpdateContractorAttendanceCountDto extends UpdateAttendanceCountDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;

  constructor(
    params?: UpdateContractorAttendanceCountDtoConstructorParamsType,
  ) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}
export type UpdatePartnerCompanyAttendanceCountDtoConstructorParamsType =
  UpdateAttendanceCountDtoConstructorParamsType & {
    partnerCompanyUUID: string;
  };
export class UpdatePartnerCompanyAttendanceCountDto extends UpdateAttendanceCountDto {
  @ApiProperty({
    description: `협력사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;

  constructor(
    params?: UpdatePartnerCompanyAttendanceCountDtoConstructorParamsType,
  ) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}
export type UpdateTongPlaceAttendanceCountDtoConstructorParamsType =
  UpdateAttendanceCountDtoConstructorParamsType;
export class UpdateTongPlaceAttendanceCountDto extends UpdateAttendanceCountDto {
  constructor(params?: UpdateTongPlaceAttendanceCountDtoConstructorParamsType) {
    super(params);
  }
}
