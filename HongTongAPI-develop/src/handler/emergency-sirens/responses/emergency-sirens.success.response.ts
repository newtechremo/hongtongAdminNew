import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { PointBaseDto } from '../dto/remo-coordinate-base.dto';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  EmergencySettingsMode,
  EmergencySettingsModeForSwagger,
} from '../enum/emergency-settings.enum';
import { EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { FileEmergencySirenSuccessResponse } from '../../files/responses/file-emergency-siren.success.response';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../../documents/schemas/review-item.schema';
import { PointDocument, PointSchema } from '../schemas/point.schema';
import { RemoSocketBaseSuccessResponse } from '../../message-gate-way/responses/base.success.response';

export class EmergencySirenSettingDefaultSuccessResponse extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @ApiProperty({
    description: `위급사이렌 설정 적용 시공사 contractor.UUID`,
    required: true,
    nullable: false,
  })
  contractorUUID: string;
  @ApiProperty({
    description: `위급사이렌 설정 적용 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `위급사이렌 대피 집결 장소 이름`,
    required: true,
    nullable: false,
  })
  emergencyShelter: string;
  @ApiProperty({
    description: `위급사이렌 대피 집결 장소 좌표.${lineBreakFromMD}
    MYSQL 에는 Point(Longitude Latitude) 양식의 문자열이 들어가지만 TypeORM 은 Point(Latitude Longitude) 로 반대로 세팅해야한다.${lineBreakFromMD}
    Spatial Reference System 는 MongoDB와 동일하게 WGS84 를 사용하도록 한다.`,
    required: true,
    nullable: true,
  })
  emergencyShelterCoordinates: PointBaseDto | null;
  @ApiProperty({
    description: `위급사이렌 발동 가능 시작 시간. timeZoneLocale 을 받아 해당 ${generateLink(
      'TimeZone',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )} 의 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  possibleInitiateStartedAt: Date;
  @ApiProperty({
    description: `위급사이렌 발동 가능 마감 시간. timeZoneLocale 을 받아 해당 ${generateLink(
      'TimeZone',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )} 의 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  possibleInitiateEndedAt: Date;
  @ApiProperty({
    description: `위급사이렌 발동 모드.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(EmergencySettingsModeForSwagger),
    ])}`,
    required: true,
    nullable: false,
  })
  initiateMode: EmergencySettingsMode;
  @ApiProperty({
    description: `위급사이렌 발동 모드 인덱스용 값.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(EmergencySettingsModeForSwagger),
    ])}`,
    required: true,
    nullable: false,
  })
  initiateModeNumber: number;

  @ApiProperty({
    description: `이미지 파일리스트. 최대 ${EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT} 개까지만.`,
    required: true,
    nullable: false,
  })
  images: FileEmergencySirenSuccessResponse[];
  @ApiProperty({
    description: `삭제된 이미지 파일리스트.`,
    required: false,
    nullable: true,
  })
  removeImages: FileEmergencySirenSuccessResponse[];
}

export class EmergencySirenCreateSuccessResponse {
  @ApiProperty({
    description: `생성된 위급사이렌 설정 데이터`,
    required: true,
    nullable: false,
  })
  emergencySirenSetting: EmergencySirenSettingDefaultSuccessResponse;
}

export class EmergencySirenDocumentSuccessResponse {
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: false,
  })
  contractorUUID: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `위급사이렌 발동자 user uuid.`,
    required: true,
    nullable: false,
  })
  initiatorUUID: string;
  @ApiProperty({
    description: `위급 사이렌 발동자의 권한 프로필의 uuid`,
    required: true,
    nullable: false,
  })
  initiatorPermissionProfileUUID: string;
  @ApiProperty({
    description: `위급 사이렌 발동자의 권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  initiatorPermissionProfileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `사고 위치 나타내는 텍스트. optional`,
    required: false,
    nullable: false,
  })
  accidentLocationDescription?: string;
  @ApiProperty({
    description: `사고 위치 나타내는 좌표. optional`,
    required: false,
    nullable: false,
    type: PointSchema,
  })
  accidentLocation?: PointDocument;
  @ApiProperty({
    description: `사고 진행 상태`,
    required: true,
    nullable: false,
  })
  accidentStateName: string;
  @ApiProperty({
    description: `사고 진행 상태 숫자`,
    required: true,
    nullable: false,
  })
  accidentStateState: number;
  @ApiProperty({
    description: `상황 종료자의 user uuid.`,
    required: false,
    nullable: false,
  })
  situationTerminatorUUID?: string;
  @ApiProperty({
    description: `상황 종료자 권한 프로필의 uuid`,
    required: false,
    nullable: false,
  })
  situationTerminatorPermissionProfileUUID?: string;
  @ApiProperty({
    description: `상황 종료자의 권한 프로필의 종류(현장,협력사,시공사)`,
    required: false,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  situationTerminatorPermissionProfileType?: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `발동시간. 타임존 적용된 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  initiatedAtLocal: Date;
  @ApiProperty({
    description: `발동시간. 타임존 미적용된 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  initiatedAtUTC: Date;
  @ApiProperty({
    description: `발동 종료된 시간. 타임존 적용된 UTC 0 시간`,
    required: false,
    nullable: false,
  })
  terminatedAtLocal?: Date;
  @ApiProperty({
    description: `발동 종료된 시간. 타임존 적용된 UTC 0 시간`,
    required: false,
    nullable: false,
  })
  terminatedAtUTC?: Date;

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
export class CreateEmergencySirenSuccessResponse {
  @ApiProperty({
    description: `생성된 위급 사이렌 문서`,
    required: true,
    nullable: false,
  })
  emergencySirenDocument: EmergencySirenDocumentSuccessResponse;
  @ApiProperty({
    description: `생성된 대피자 명단 인원수`,
    required: true,
    nullable: false,
    type: () => EmergencySirenSettingDefaultSuccessResponse,
  })
  emergencySirenSetting: EmergencySirenSettingDefaultSuccessResponse;
  @ApiProperty({
    description: `생성된 대피자 명단 인원수`,
    required: true,
    nullable: false,
  })
  escapeTargetCount: number;
}
export class DeActivateEmergencySirenSuccessResponse {
  @ApiProperty({
    description: `생성된 위급 사이렌 문서`,
    required: true,
    nullable: false,
  })
  emergencySirenDocument: EmergencySirenDocumentSuccessResponse;
  @ApiProperty({
    description: `생성된 대피자 명단 인원수`,
    required: true,
    nullable: false,
  })
  escapeTargetCount: number;
}
export class EmergencySirenSocketDefaultResponse extends RemoSocketBaseSuccessResponse {
  @ApiProperty({
    description: `생성 혹은 비활성화된 위급 사이렌 문서`,
    required: true,
    nullable: false,
  })
  emergencySiren: EmergencySirenDocumentSuccessResponse;
}
