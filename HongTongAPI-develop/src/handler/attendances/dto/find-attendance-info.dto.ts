import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';

export class FindAttendanceInfoDefaultDto {
  constructor(params?: {
    userUUID: string;
    attendanceApproved?: boolean;
    tongPlaceUUID?: string;
  }) {
    if (params) {
      this.userUUID = params.userUUID;
      this.attendanceApproved = params.attendanceApproved;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `attendanceApproved`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  attendanceApproved?: boolean;
  @ApiProperty({
    description: `tongPlaceUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class FindContractorAttendanceInfoDto extends FindAttendanceInfoDefaultDto {
  constructor(params?: {
    userUUID: string;
    attendanceApproved?: boolean;
    contractorUUID: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
  @ApiProperty({
    description: `contractorUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  contractorUUID: string;
}

export class FindPartnerCompanyAttendanceInfoDto extends FindAttendanceInfoDefaultDto {
  constructor(params?: {
    userUUID: string;
    attendanceApproved?: boolean;
    partnerCompanyUUID: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
  @ApiProperty({
    description: `partnerCompanyUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  partnerCompanyUUID: string;
}

export class FindTongPlaceAttendanceInfoDto extends FindAttendanceInfoDefaultDto {
  constructor(params?: {
    userUUID: string;
    attendanceApproved?: boolean;
    tongPlaceUUID: string;
  }) {
    super(params);
  }
}
