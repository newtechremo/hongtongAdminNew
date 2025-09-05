import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../../documents/schemas/review-item.schema';
import { PointMongoBaseResponse } from './point.success.response';
import {
  CreateEmergencySirenSuccessResponse,
  EmergencySirenSettingDefaultSuccessResponse,
} from './emergency-sirens.success.response';
import { RemoSocketBaseSuccessResponse } from '../../message-gate-way/responses/base.success.response';
import { FindEmergencySirenSuccessBaseResponse } from './find-emergency-sirens.success.response';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class EscapeTargetSuccessBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `위급 사이렌 대피 대상자가 속한 시공사 uuid`,
    required: false,
    nullable: false,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: `위급 사이렌 대피 대상자가 속한 협력사 uuid`,
    required: false,
    nullable: false,
  })
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `위급 사이렌 대피 대상자가 속한 현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `발동된 위급 사이렌 식별자 or Document`,
    required: true,
    nullable: false,
    type: () => CreateEmergencySirenSuccessResponse,
  })
  emergencySiren: CreateEmergencySirenSuccessResponse | string;
  @ApiProperty({
    description: `대피 대상자 User.uuid`,
    required: true,
    nullable: false,
  })
  userUUID: string;
  @ApiProperty({
    description: `대피 대상자 전화번호`,
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description: `대피 대상자 이름`,
    required: true,
    nullable: false,
  })
  userName: string;
  @ApiProperty({
    description: `대피 대상자 직책직종`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
  @ApiProperty({
    description: `대피 대상자 소속`,
    required: true,
    nullable: false,
  })
  affiliatedCompany: string;

  @ApiProperty({
    description: `대피 대상자 소속의 권한.`,
    required: true,
    nullable: false,
    enum: USER_TYPE,
  })
  role: string;
  @ApiProperty({
    description: `대피 대상자 권한 프로필 uuid`,
    required: true,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `대피 대상자 권한 프로필 종류`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  permissionProfileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `대피 대상자 위치`,
    required: true,
    nullable: false,
    type: () => [PointMongoBaseResponse],
  })
  locationHistory: [PointMongoBaseResponse];
  @ApiProperty({
    description: `출근 타임존 적용된 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  attendanceAtLocal: Date;
  @ApiProperty({
    description: `출근 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  attendanceAtUTC: Date;

  @ApiProperty({
    description: `대피 완료 여부. true 면 완료.`,
    required: true,
    nullable: false,
    default: false,
  })
  isEscape: boolean;
  @ApiProperty({
    description: `대피 완료 타입존 적용된 UTC 0 시간(isEscape 가 true 로 세팅 될 때 함께 세팅됨 그전엔 없음)`,
    required: false,
    nullable: false,
  })
  escapedAtLocal?: Date;
  @ApiProperty({
    description: `대피 완료 UTC 0 시간(isEscape 가 true 로 세팅 될 때 함께 세팅됨 그전엔 없음)`,
    required: false,
    nullable: false,
  })
  escapedAtUTC?: Date;

  @ApiProperty({
    description: `삭제된 시간`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date | null;
  @ApiProperty({
    description: `생성일`,
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: `수정일`,
    required: true,
    nullable: false,
  })
  updatedAt: Date;
}
export class EscapeTargetItemResponseForList extends OmitType(
  EscapeTargetSuccessBaseResponse,
  [
    'permissionProfileType',
    'permissionProfileUUID',
    'locationHistory',
    'escapedAtLocal',
    'escapedAtUTC',
    'createdAt',
    'updatedAt',
    'deletedAt',
    'attendanceAtUTC',
    'attendanceAtLocal',
  ],
) {}
export class GetEscapeTargetUsersSocketSuccessResponse extends RemoSocketBaseSuccessResponse {
  @ApiProperty({
    description: '대피 대상자 유저 정보 리스트',
    required: true,
    nullable: false,
    type: () => [EscapeTargetItemResponseForList],
  })
  targetUsers: EscapeTargetItemResponseForList[];
}
export class GetEscapeTargetUsersAPISuccessResponse extends OmitType(
  GetEscapeTargetUsersSocketSuccessResponse,
  ['message'],
) {}
export class GetOneEscapeTargetUserDetailSocketSuccessResponse extends RemoSocketBaseSuccessResponse {
  @ApiProperty({
    description: '대피 대상자 유저 정보',
    required: true,
    nullable: true,
    type: () => EscapeTargetSuccessBaseResponse,
  })
  targetUser: EscapeTargetSuccessBaseResponse;
}
export class GetOneEscapeTargetUserDetailAPISuccessResponse extends OmitType(
  GetOneEscapeTargetUserDetailSocketSuccessResponse,
  ['message'],
) {}
export class GetEscapeTargetUsersSpecificOrgAPISuccessResponse extends OmitType(
  GetEscapeTargetUsersSocketSuccessResponse,
  ['message'],
) {
  @ApiProperty({
    description: '대피 대상자 수.',
    required: true,
    nullable: false,
  })
  totalCount: number;
  @ApiProperty({
    description: '대피자 수.',
    required: true,
    nullable: false,
  })
  isEscapedCount: number;
  @ApiProperty({
    description: '미대피자 수.',
    required: true,
    nullable: false,
  })
  isNotEscapedCount: number;
}
export class BroadCastSingleEscapeTargetUsersSuccessResponse extends RemoSocketBaseSuccessResponse {
  @ApiProperty({
    description: '대피 대상자 유저 정보',
    required: true,
    nullable: false,
    type: () => EscapeTargetSuccessBaseResponse,
  })
  targetUser: EscapeTargetSuccessBaseResponse;
}
export class BroadCastIsEscapeSingleEscapeTargetUsersSuccessResponse extends RemoSocketBaseSuccessResponse {
  @ApiProperty({
    description: '대피 대상자 유저 정보',
    required: true,
    nullable: false,
    type: () => EscapeTargetSuccessBaseResponse,
  })
  targetUser: EscapeTargetSuccessBaseResponse;
  @ApiProperty({
    description: '대피 대상자 위급 사이렌 정보',
    required: true,
    nullable: false,
    type: () => FindEmergencySirenSuccessBaseResponse,
  })
  emergencySirenDocument: FindEmergencySirenSuccessBaseResponse;
  @ApiProperty({
    description: '대피 대상자 위급 사이렌 설정 정보',
    required: true,
    nullable: false,
    type: () => EmergencySirenSettingDefaultSuccessResponse,
  })
  emergencySirenSetting: EmergencySirenSettingDefaultSuccessResponse;
}
export class GetEscapeTargetUserAPISuccessResponse extends OmitType(
  BroadCastSingleEscapeTargetUsersSuccessResponse,
  ['message'],
) {}
export class GetEscapeIsEscapeUpdateTargetUserAPISuccessResponse extends OmitType(
  BroadCastIsEscapeSingleEscapeTargetUsersSuccessResponse,
  ['message'],
) {}
export class BroadCastSingleEscapeTargetUsersAckResponse extends RemoSocketBaseSuccessResponse {
  @ApiProperty({
    description: '대피 대상자 정보',
    required: true,
    nullable: false,
    type: () => EscapeTargetSuccessBaseResponse,
  })
  escapeTarget: EscapeTargetSuccessBaseResponse;
}
