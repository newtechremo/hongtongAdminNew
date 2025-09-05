import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { ATTENDANCE_COMPANY_TYPE } from '../../tong-place-attendance-infos/enum/affiliated-company-type';
import { USER_TYPE } from '../../users/enum/user-type.enum';
import { TRole } from '../../../guard/dto/role-guard.dto';

/**
 * tong place 출근은 affiliatedCompanyType 추가
 * 각 resource별 UUID 추가
 * 각 resource별 role 추가
 */
export class CreateAttendanceDefaultBodyDto {
  constructor(params?: {
    attendanceTime: Date;
    affiliatedCompany: string;
    attendanceApproved: boolean;
    isFirstAttendance?: boolean;
    teamUUID: string;
    jobTitleUUID: string;
    role?: TRole;
    tongPlaceUUID: string;
    isAttendanceApprovedForceTrue?: boolean;
  }) {
    if (params) {
      this.attendanceTime = params.attendanceTime;
      this.affiliatedCompany = params.affiliatedCompany;
      this.attendanceApproved = params.attendanceApproved;
      this.isFirstAttendance = params.isFirstAttendance;
      this.teamUUID = params.teamUUID;
      this.jobTitleUUID = params.jobTitleUUID;
      this.role = params.role;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.isAttendanceApprovedForceTrue = params.isAttendanceApprovedForceTrue;
    }
  }
  @ApiProperty({
    description: `출근 시간 (UTC-0)`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  attendanceTime: Date;
  @ApiProperty({
    description: `소속 회사. 단독 현장의 경우 현장명을 입력한다.`,
    required: true,
    nullable: true,
  })
  @IsString()
  affiliatedCompany: string;
  @ApiProperty({
    description: `출근 승인 여부.${lineBreakFromMD}
    현장찾아 출근하기, 내 현장 출근의 경우 latestAttendance가 있어도 무조건 false로 보내고, ${lineBreakFromMD}
    QR 출근의경우 latestAttendance의 attendanceApproved값이 true일 경우에만 true 고정으로 QR출근이 가능하다.`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  attendanceApproved: boolean;
  @ApiProperty({
    description: `최초 출근 여부.${lineBreakFromMD}
    현장찾아 출근하기, 내 현장 출근의 경우 서버에서 유저의 출근 조회 후 값을 세팅하기 때문에 프론트에서 보낼 필요 없음.${lineBreakFromMD}
    QR 출근의 경우 이전 출근이 승인된 사람만 사용할 수 있는 API이기 때문에 이 때는 false 고정으로 보내면 된다.`,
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
    description: `직책/직종 UUID${lineBreakFromMD}
    직책/직종을 검색해서 조회하는 경우 입력한다.${lineBreakFromMD}
    소속 회사 타입이 시공사인 경우 시공사 job title을 조회한 목록에서 uuid를 찾아야 하고,${lineBreakFromMD}
    소속 회사 타입이 협력사, 현장인 경우 현장 job title을 조회한 목록에서 uuid를 찾아 보내야 한다.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  jobTitleUUID: string;
  @ApiProperty({
    description: `출근 필터용 role ${generateGFMTable([
      ['키', '설명'],
      ...getKenAndValueArrayFromEnum(USER_TYPE),
    ])}${lineBreakFromMD}
    latestAttendance가 있다면 latestAttendance의 값을, 없다면 보내지 않는다 (default COMMON_MEMBER로 생성됨).`,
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
  @ApiProperty({
    description: `출근 승인 강제 true 여부 (신규 동의 링크 전송에서 당일 출근 승인자만 사용)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsBoolean()
  isAttendanceApprovedForceTrue?: boolean;
}

export class CreateContractorAttendanceBodyDto extends CreateAttendanceDefaultBodyDto {
  constructor(params?: {
    attendanceTime: Date;
    affiliatedCompany: string;
    attendanceApproved: boolean;
    isFirstAttendance?: boolean;
    teamUUID: string;
    jobTitleUUID: string;
    role?: TRole;
    contractorUUID: string;
    tongPlaceUUID: string;
    isAttendanceApprovedForceTrue?: boolean;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
  @ApiProperty({
    description: `시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}
export class CreateContractorAttendanceDto {
  @ApiProperty({
    description: `attendance body`,
    required: true,
    nullable: false,
    type: () => CreateContractorAttendanceBodyDto,
  })
  @ValidateNested()
  body: CreateContractorAttendanceBodyDto;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}

export class CreatePartnerCompanyAttendanceBodyDto extends CreateAttendanceDefaultBodyDto {
  constructor(params?: {
    attendanceTime: Date;
    affiliatedCompany: string;
    attendanceApproved: boolean;
    isFirstAttendance?: boolean;
    teamUUID: string;
    jobTitleUUID: string;
    role?: TRole;
    partnerCompanyUUID: string;
    tongPlaceUUID: string;
    isAttendanceApprovedForceTrue?: boolean;
  }) {
    super(params);
    if (params) {
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
  @ApiProperty({
    description: `협력사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID: string;
}
export class CreatePartnerCompanyAttendanceDto {
  @ApiProperty({
    description: `attendance body`,
    required: true,
    nullable: false,
    type: () => CreatePartnerCompanyAttendanceBodyDto,
  })
  @ValidateNested()
  body: CreatePartnerCompanyAttendanceBodyDto;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}

export class CreateTongPlaceAttendanceBodyDto extends CreateAttendanceDefaultBodyDto {
  constructor(params?: {
    affiliatedCompanyType: ATTENDANCE_COMPANY_TYPE;
    attendanceTime: Date;
    affiliatedCompany: string;
    attendanceApproved: boolean;
    isFirstAttendance?: boolean;
    teamUUID: string;
    jobTitleUUID: string;
    role?: TRole;
    tongPlaceUUID: string;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    contractorRole?: string;
    partnerCompanyRole?: string;
    isAttendanceApprovedForceTrue?: boolean;
  }) {
    super(params);
    if (params) {
      this.affiliatedCompanyType = params.affiliatedCompanyType;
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
export class CreateTongPlaceAttendanceDto {
  @ApiProperty({
    description: `attendance body`,
    required: true,
    nullable: false,
    type: () => CreateTongPlaceAttendanceBodyDto,
  })
  @ValidateNested()
  body: CreateTongPlaceAttendanceBodyDto;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}

export class CreateTongPlaceQRAttendanceDto {
  constructor(params?: { userUUID: string; tongPlaceUUID: string }) {
    if (params) {
      this.userUUID = params.userUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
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
    description: `tongPlaceUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
