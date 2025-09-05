import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsOptional,
  Length,
  IsEnum,
  IsBoolean,
  IsDateString,
} from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import {
  PERMISSION_STATE,
  PermissionStateType,
} from '../../../settings/QuotaManager';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  USER_STATE,
  USER_STATE_SWAGGER,
  UserStateType,
} from '../../users/enum/user-state.enum';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import {
  ATTENDANCE_COMPANY_TYPE,
  ATTENDANCE_COMPANY_TYPE_SWAGGER,
} from '../../tong-place-attendance-infos/enum/affiliated-company-type';

export class GetPermissionProfileQueryDto extends PageNation {
  @ApiProperty({
    description: '검색에 사용할 키워드',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
  @ApiProperty({
    description: `permission state. 결재 라인 결재자 조회시 ALLOWED로 보낸다. ${generateGFMTable(
      [
        ['값', '설명'],
        [PERMISSION_STATE.REQUESTED, '권한 승인 요청중'],
        [PERMISSION_STATE.ALLOWED, '권한 승인 완료'],
        [PERMISSION_STATE.DISALLOWED, '권한 거절'],
      ],
    )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(PERMISSION_STATE)
  state?: PermissionStateType;
}

export class GetContractorPermissionProfileQueryDto extends GetPermissionProfileQueryDto {
  @ApiProperty({
    description: '출근 현황 조회할 시공사 uuid',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  contractorUUID: string;
}

export class GetPartnerCompanyPermissionProfileQueryDto extends GetPermissionProfileQueryDto {
  @ApiProperty({
    description: '출근 현황 조회할 협력사 uuid',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class GetTongPlacePermissionProfileQueryDto extends GetPermissionProfileQueryDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `시공사 UUID. 시공사 UUID가 세팅된 현장 권한을 조회할 때 사용`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 UUID. 협력사 UUID가 세팅된 현장 권한을 조회할 때 사용`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
}

export class GetApprovalLineAuthorizedPersonQueryDto extends GetPermissionProfileQueryDto {
  @ApiProperty({
    description: `시공사, 협력사 중 어떤 resource의 프로필을 검색하는지${lineBreakFromMD}
    ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(ATTENDANCE_COMPANY_TYPE_SWAGGER),
    ])}
    `,
    required: true,
    nullable: false,
  })
  @IsEnum(ATTENDANCE_COMPANY_TYPE)
  @IsString()
  resourceType: ATTENDANCE_COMPANY_TYPE;
  @ApiProperty({
    description: 'resourceType에 맞는 시공사 혹은 협력사 UUID',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  resourceUUID: string;
  @ApiProperty({
    description: 'tongPlaceUUID',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;
}
export class GetWorkerTongPlacePermissionProfileQueryDto extends PageNation {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: '검색에 사용할 키워드',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
  @ApiProperty({
    description: `시공사 UUID. 소속 필터에서 시공사로 필터할 때 사용.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 UUID. 소속 필터에서 협력사로 필터할 때 사용.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `현장 jobTitleUUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  jobTitleUUID?: string;
  @ApiProperty({
    description: `user state.${generateGFMTable([
      ['키', '설명'],
      ...getKenAndValueArrayFromEnum(USER_STATE_SWAGGER),
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(USER_STATE)
  userState?: UserStateType;
  @ApiProperty({
    description: `기저질환자 여부. true일 경우에만 보내면 된다. false로 보내면 따로 필터 안함.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  underlyingDiseases?: boolean;
  @ApiProperty({
    description: `65세 이상 여부. true일 경우에만 보내면 된다. false로 보내면 따로 필터 안함.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  elderly?: boolean;
}

export class GetWorkerTongPlacePermissionProfileWithFileQueryDto extends PageNation {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: '검색에 사용할 키워드',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
  @ApiProperty({
    description: '첫 출근 시작일',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  firstAttendanceStartDate?: Date;
  @ApiProperty({
    description: '첫 출근 마지막일',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  firstAttendanceEndDate?: Date;
}
