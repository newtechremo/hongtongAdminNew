import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  lineBreakFromMD,
  generateGFMTable,
} from '../../../utils/MarkDownUtils';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { TRole } from '../../../guard/dto/role-guard.dto';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class CreateAttendanceInfoDefaultDto {
  constructor(params?: {
    firstAttendanceTime: Date;
    lastAttendanceTime: Date;
    affiliatedCompany: string;
    attendanceApproved: boolean;
    isFirstAttendance?: boolean;
    teamUUID: string;
    jobTitleUUID: string;
    role?: TRole;
    tongPlaceUUID: string;
  }) {
    if (params) {
      this.firstAttendanceTime = params.firstAttendanceTime;
      this.lastAttendanceTime = params.lastAttendanceTime;
      this.affiliatedCompany = params.affiliatedCompany;
      this.attendanceApproved = params.attendanceApproved;
      this.isFirstAttendance = params.isFirstAttendance;
      this.teamUUID = params.teamUUID;
      this.jobTitleUUID = params.jobTitleUUID;
      this.role = params.role;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
  @ApiProperty({
    description: `첫 출근 시간`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  firstAttendanceTime: Date;
  @ApiProperty({
    description: `마지막 출근 시간`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  lastAttendanceTime: Date;
  @ApiProperty({
    description: `소속 회사. 단독 현장의 경우 현장명을 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsString()
  affiliatedCompany: string;
  @ApiProperty({
    description: `출근 승인 여부`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  attendanceApproved: boolean;
  @ApiProperty({
    description: `최초 출근 여부.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsBoolean()
  isFirstAttendance?: boolean;
  @ApiProperty({
    description: `소속 팀 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  teamUUID: string;
  @ApiProperty({
    description: `jobTitleUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  jobTitleUUID: string;
  @ApiProperty({
    description: '출근 필터용 role',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsEnum(USER_TYPE)
  role?: TRole;
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class CreateContractorAttendanceInfoDto extends CreateAttendanceInfoDefaultDto {
  constructor(params?: {
    firstAttendanceTime: Date;
    lastAttendanceTime: Date;
    affiliatedCompany: string;
    attendanceApproved: boolean;
    isFirstAttendance?: boolean;
    teamUUID: string;
    jobTitleUUID: string;
    role?: TRole;
    userUUID: string;
    contractorUUID: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.userUUID = params.userUUID;
      this.contractorUUID = params.contractorUUID;
    }
  }
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `contractorUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class CreatePartnerCompanyAttendanceInfoDto extends CreateAttendanceInfoDefaultDto {
  constructor(params?: {
    firstAttendanceTime: Date;
    lastAttendanceTime: Date;
    affiliatedCompany: string;
    attendanceApproved: boolean;
    isFirstAttendance?: boolean;
    teamUUID: string;
    jobTitleUUID: string;
    role?: TRole;
    userUUID: string;
    partnerCompanyUUID: string;
    tongPlaceUUID: string;
  }) {
    super(params);
    if (params) {
      this.userUUID = params.userUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `partnerCompanyUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}

export class CreateTongPlaceAttendanceInfoDto extends CreateAttendanceInfoDefaultDto {
  constructor(params?: {
    firstAttendanceTime: Date;
    lastAttendanceTime: Date;
    affiliatedCompany: string;
    attendanceApproved: boolean;
    isFirstAttendance?: boolean;
    teamUUID: string;
    affiliatedCompanyType?: ATTENDANCE_COMPANY_TYPE;
    jobTitleUUID: string;
    role?: TRole;
    userUUID: string;
    tongPlaceUUID: string;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    contractorRole?: string;
    partnerCompanyRole?: string;
  }) {
    super(params);
    if (params) {
      this.affiliatedCompanyType = params.affiliatedCompanyType;
      this.userUUID = params.userUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.contractorUUID = params.contractorUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      this.contractorRole = params.contractorRole;
      this.partnerCompanyRole = params.partnerCompanyRole;
    }
  }
  @ApiProperty({
    description: `협력사, 시공사, 현장 구분. ${lineBreakFromMD}
    현장이 협력사나 시공사 소속이 아니라면 TONG_PLACE로 보내면 된다.${generateGFMTable(
      [['키', '값'], ...getKenAndValueArrayFromEnum(ATTENDANCE_COMPANY_TYPE)],
    )}`,
    required: true,
    nullable: false,
  })
  @IsEnum(ATTENDANCE_COMPANY_TYPE)
  @IsString()
  affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  userUUID: string;
  @ApiProperty({
    description: `시공사 UUID. 소속회사가 시공사일 경우 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 UUID. 소속회사가 협력사일 경우 입력한다.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: '출근 필터용 contractor permission role',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  contractorRole?: string;
  @ApiProperty({
    description: '출근 필터용 partnerCompany permission role',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  partnerCompanyRole?: string;
}
