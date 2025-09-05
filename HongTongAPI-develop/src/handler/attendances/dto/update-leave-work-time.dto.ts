import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import {
  ATTENDANCE_NOTE,
  ATTENDANCE_SWAGGER,
} from '../enum/attendance-note.enum';
import { CreateAttendanceAccidentBodyDto } from '../../attendance-accidents/dto/create-attendance-accident.dto';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

export class UpdateLeaveWorkTimeDefaultDto {
  constructor(params?: {
    leaveWorkTime: Date;
    note: ATTENDANCE_NOTE;
    tongPlaceUUID: string;
  }) {
    if (params) {
      this.leaveWorkTime = params.leaveWorkTime;
      this.note = params.note;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
  @ApiProperty({
    description: `퇴근 시간`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  leaveWorkTime: Date;
  @ApiProperty({
    description: `무사고 확인, 시스템 퇴근 비고 ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(ATTENDANCE_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(ATTENDANCE_NOTE)
  note: ATTENDANCE_NOTE;
  @ApiProperty({
    description: `tongPlaceUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class UpdateContractorLeaveWorkTimeBodyDto extends UpdateLeaveWorkTimeDefaultDto {
  constructor(params?: {
    leaveWorkTime: Date;
    note: ATTENDANCE_NOTE;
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
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class UpdateContractorLeaveWorkTimeDto {
  @ApiProperty({
    description: `leave work body`,
    required: true,
    nullable: false,
    type: () => UpdateContractorLeaveWorkTimeBodyDto,
  })
  @ValidateNested()
  body: UpdateContractorLeaveWorkTimeBodyDto;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}

export class UpdatePartnerCompanyLeaveWorkTimeBodyDto extends UpdateLeaveWorkTimeDefaultDto {
  constructor(params?: {
    leaveWorkTime: Date;
    note: ATTENDANCE_NOTE;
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
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}

export class UpdatePartnerCompanyLeaveWorkTimeDto {
  @ApiProperty({
    description: `leave work body`,
    required: true,
    nullable: false,
    type: () => UpdatePartnerCompanyLeaveWorkTimeBodyDto,
  })
  @ValidateNested()
  body: UpdatePartnerCompanyLeaveWorkTimeBodyDto;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}

export class UpdateTongPlaceLeaveWorkTimeBodyDto extends UpdateLeaveWorkTimeDefaultDto {
  constructor(params?: {
    leaveWorkTime: Date;
    note: ATTENDANCE_NOTE;
    tongPlaceUUID: string;
    tongPlaceAttendanceUUID: string;
    attendanceAccident?: CreateAttendanceAccidentBodyDto;
  }) {
    super(params);
    if (params) {
      this.tongPlaceAttendanceUUID = params.tongPlaceAttendanceUUID;
      this.attendanceAccident = params.attendanceAccident;
    }
  }
  @ApiProperty({
    description: `현장 출근 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceAttendanceUUID: string;
  @ApiProperty({
    description: `사고 발생`,
    required: false,
    nullable: false,
    type: () => CreateAttendanceAccidentBodyDto,
  })
  @IsOptional()
  attendanceAccident?: CreateAttendanceAccidentBodyDto;
}

export class UpdateTongPlaceLeaveWorkTimeDto {
  @ApiProperty({
    description: `leave work body`,
    required: true,
    nullable: false,
    type: () => UpdateTongPlaceLeaveWorkTimeBodyDto,
  })
  @ValidateNested()
  body: UpdateTongPlaceLeaveWorkTimeBodyDto;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}
