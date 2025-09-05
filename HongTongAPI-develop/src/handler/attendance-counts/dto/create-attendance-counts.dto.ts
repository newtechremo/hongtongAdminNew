import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateAttendanceCountDto {
  constructor(params?: { targetDay: Date; tongPlaceUUID: string }) {
    if (params) {
      this.targetDay = params.targetDay;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
  @ApiProperty({
    description: `attendance time`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  targetDay: Date;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class CreateContractorAttendanceCountDto extends CreateAttendanceCountDto {
  constructor(params?: {
    targetDay: Date;
    contractorUUID: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class CreatePartnerCompanyAttendanceCountDto extends CreateAttendanceCountDto {
  constructor(params?: {
    targetDay: Date;
    partnerCompanyUUID: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
  @ApiProperty({
    description: `협력사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}

export class CreateTongPlaceAttendanceCountDto extends CreateAttendanceCountDto {
  constructor(params?: { targetDay: Date; tongPlaceUUID: string }) {
    super(params);
  }
}
