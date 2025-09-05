import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsString, IsUUID } from 'class-validator';
import { ATTENDANCE_APPROVE_ENUM } from '../enum/attendance-approve.enum';
import { Transform } from 'class-transformer';

export class UpdateOrganizationAttendanceApproveBaseDto {
  @ApiProperty({
    description: `targetDay (toISOString)`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  targetDay: Date;
  @ApiProperty({
    description: `tongPlaceUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;
  constructor(params?: { targetDay: Date; tongPlaceUUID: string }) {
    if (params) {
      this.targetDay = params.targetDay;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}
export class UpdateContractorAttendanceApproveParamsDto {
  @ApiProperty({
    description: `최초 출근 승인인지, 권한이 있는 출근 승인인지 구분`,
    required: true,
    nullable: false,
    enum: ATTENDANCE_APPROVE_ENUM,
  })
  @Transform(
    ({ value }) =>
      ATTENDANCE_APPROVE_ENUM[value as keyof typeof ATTENDANCE_APPROVE_ENUM],
  )
  @IsEnum(ATTENDANCE_APPROVE_ENUM)
  purpose: ATTENDANCE_APPROVE_ENUM;
  @ApiProperty({
    description: `출근 승인 대상 userUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  userUUID: string;
}
export class UpdateContractorAttendanceApproveDto extends UpdateOrganizationAttendanceApproveBaseDto {
  @ApiProperty({
    description: `contractorUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  contractorUUID: string;

  constructor(params?: {
    targetDay: Date;
    tongPlaceUUID: string;
    contractorUUID: string;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}

export class UpdatePartnerCompanyAttendanceApproveParamsDto {
  @ApiProperty({
    description: `최초 출근 승인인지, 권한이 있는 출근 승인인지 구분`,
    required: true,
    nullable: false,
    enum: ATTENDANCE_APPROVE_ENUM,
  })
  @Transform(
    ({ value }) =>
      ATTENDANCE_APPROVE_ENUM[value as keyof typeof ATTENDANCE_APPROVE_ENUM],
  )
  @IsEnum(ATTENDANCE_APPROVE_ENUM)
  purpose: ATTENDANCE_APPROVE_ENUM;
  @ApiProperty({
    description: `출근 승인 대상 userUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  userUUID: string;
}

export class UpdatePartnerCompanyAttendanceApproveDto extends UpdateOrganizationAttendanceApproveBaseDto {
  @ApiProperty({
    description: `partnerCompanyUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID: string;

  constructor(params?: {
    targetDay: Date;
    tongPlaceUUID: string;
    partnerCompanyUUID: string;
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class UpdateTongPlaceAttendanceApproveDto extends UpdateOrganizationAttendanceApproveBaseDto {
  constructor(params?: { targetDay: Date; tongPlaceUUID: string }) {
    super(params);
  }
}
