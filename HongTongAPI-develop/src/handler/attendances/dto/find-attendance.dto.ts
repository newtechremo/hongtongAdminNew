import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDate,
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { Type } from 'class-transformer';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';

export class FindAttendanceDefaultDto {
  @ApiProperty({
    description: `attendance uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  uuid?: string;
  @ApiProperty({
    description: `targetDay (local)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  targetDay?: Date;
  @ApiProperty({
    description: `targetDay (UTC-0)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  targetDayUTC?: Date;
  @ApiProperty({
    description: `userUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  userUUID?: string;
  @ApiProperty({
    description: `attendanceApproved`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  attendanceApproved?: boolean;
  @ApiProperty({
    description: `isFirstAttendance`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  isFirstAttendance?: boolean;
  @ApiProperty({
    description: `tongPlaceUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  tongPlaceUUID?: string;

  constructor(params?: {
    uuid?: string;
    targetDay?: Date;
    targetDayUTC?: Date;
    userUUID?: string;
    attendanceApproved?: boolean;
    isFirstAttendance?: boolean;
    tongPlaceUUID?: string;
  }) {
    if (params) {
      if (params.uuid) this.uuid = params.uuid;
      if (params.targetDay) this.targetDay = params.targetDay;
      if (params.targetDayUTC) this.targetDayUTC = params.targetDayUTC;
      if (params.userUUID) this.userUUID = params.userUUID;
      if (params.attendanceApproved !== undefined)
        this.attendanceApproved = params.attendanceApproved;
      if (params.isFirstAttendance !== undefined)
        this.isFirstAttendance = params.isFirstAttendance;
      if (params.tongPlaceUUID) this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
}

export class FindContractorAttendanceDto extends FindAttendanceDefaultDto {
  @ApiProperty({
    description: `contractorUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;

  constructor(params?: {
    uuid?: string;
    targetDay?: Date;
    targetDayUTC?: Date;
    userUUID?: string;
    attendanceApproved?: boolean;
    isFirstAttendance?: boolean;
    contractorUUID?: string;
    tongPlaceUUID?: string;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}
export class FindContractorUserTodayAttendanceDto {
  @ApiProperty({
    description: `조회하는 시공사`,
    required: true,
    nullable: false,
  })
  contractor: Contractor;
  @ApiProperty({
    description: `출근 조회 대상 유저 uuid`,
    required: true,
    nullable: false,
  })
  userUUID: string;
  constructor(props?: { contractor: Contractor; userUUID: string }) {
    if (props) {
      this.contractor = props.contractor;
      this.userUUID = props.userUUID;
    }
  }
}
export class FindPartnerCompanyAttendanceDto extends FindAttendanceDefaultDto {
  @ApiProperty({
    description: `partnerCompanyUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;

  constructor(params?: {
    uuid?: string;
    targetDay?: Date;
    targetDayUTC?: Date;
    userUUID?: string;
    attendanceApproved?: boolean;
    isFirstAttendance?: boolean;
    partnerCompanyUUID?: string;
    tongPlaceUUID?: string;
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}
export class FindPartnerCompanyUserTodayAttendanceDto {
  @ApiProperty({
    description: `조회하는 시공사`,
    required: true,
    nullable: false,
  })
  partnerCompany: PartnerCompany;
  @ApiProperty({
    description: `출근 조회 대상 유저 uuid`,
    required: true,
    nullable: false,
  })
  userUUID: string;
  constructor(props?: { partnerCompany: PartnerCompany; userUUID: string }) {
    if (props) {
      this.partnerCompany = props.partnerCompany;
      this.userUUID = props.userUUID;
    }
  }
}
export class FindTongPlaceAttendanceDto extends FindAttendanceDefaultDto {
  @ApiProperty({
    description: `contractorUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `partnerCompanyUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;

  constructor(params?: {
    uuid?: string;
    targetDay?: Date;
    targetDayUTC?: Date;
    userUUID?: string;
    attendanceApproved?: boolean;
    isFirstAttendance?: boolean;
    tongPlaceUUID?: string;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
  }) {
    super(params);
    if (params) {
      if (params.contractorUUID) this.contractorUUID = params.contractorUUID;
      if (params.partnerCompanyUUID)
        this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}
export class FindOneTodayAttendanceAtAnotherTongPlaceDto {
  @ApiProperty({
    description: `targetDay (local)`,
    required: false,
    nullable: false,
  })
  @Type(() => Date)
  @IsDate()
  targetDay: Date;
  @ApiProperty({
    description: `출근 가능한지 확인하는 현장`,
    required: false,
    nullable: false,
  })
  @Type(() => Date)
  @IsDate()
  tongPlace: TongPlace;
}

// with PageNation
export class FindTongPlaceAttendanceWithPageNation extends PageNation {
  @ApiProperty({
    description: `tongPlaceUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `targetDay (local)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  targetDay?: Date;
  @ApiProperty({
    description: `targetDay (UTC-0)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  targetDayUTC?: Date;
  @ApiProperty({
    description: `userUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  userUUID?: string;
  @ApiProperty({
    description: `attendanceApproved`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  attendanceApproved?: boolean;
  @ApiProperty({
    description: `isFirstAttendance`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  isFirstAttendance?: boolean;
}
