import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  EmergencySettingsMode,
  EmergencySettingsModeForSwagger,
  EmergencySettingsModeNumber,
} from '../enum/emergency-settings.enum';
import {
  getKenAndValueArrayFromEnum,
  getKeysFromEnum,
} from '../../../utils/EnumUtil';
import {
  IsBoolean,
  isDate,
  isDateString,
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { File } from '../../files/entities/file.entity';
import { PointBaseDto } from './remo-coordinate-base.dto';
import { plainToInstance, Transform, Type } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../../documents/schemas/review-item.schema';
import { PointDocument } from '../schemas/point.schema';
import { NationalHolidayListDto } from '../../national-holidays/dto/get-national-holiday.dto';
import { EmergencySirenDocument } from '../schemas/emergency-siren.schema';
import { Types } from 'mongoose';
import {
  AccidentState,
  AccidentStateName,
  AccidentStateNameType,
} from '../enum/emergency-siren.enum';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export class CreateEmergencySirenSettingBaseParamsDto {
  @ApiProperty({
    description: `위급사이렌 설정 적용 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
}
export class CreateEmergencySirenSettingByContractorRoleParamsDto extends CreateEmergencySirenSettingBaseParamsDto {
  @ApiProperty({
    description: `위급사이렌 설정 적용 시공사 contractor.UUID`,
    required: true,
    nullable: false,
  })
  contractorUUID: string;
}
export class CreateEmergencySirenSettingBodyDto {
  @ApiProperty({
    description: `위급사이렌 대피 집결 장소 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  emergencyShelter: string;
  @ApiProperty({
    description: `위급사이렌 대피 집결 장소 좌표.${lineBreakFromMD}
    MYSQL 에는 Point(Longitude Latitude) 양식의 문자열이 들어가지만 TypeORM 은 Point(Latitude Longitude) 로 반대로 세팅해야한다.${lineBreakFromMD}
    Spatial Reference System 은 MongoDB와 동일하게 WGS84 를 사용하도록 한다.`,
    required: true,
    nullable: true,
  })
  @Type(() => PointBaseDto)
  @Transform(
    ({ value }) => {
      if (!value) return value;
      if (!(value instanceof PointBaseDto)) {
        const instance = plainToInstance(PointBaseDto, JSON.parse(value));
        return instance;
      }
      return value;
    },
    {
      toClassOnly: true,
    },
  )
  @ValidateNested()
  emergencyShelterCoordinates: PointBaseDto | null;
  @ApiProperty({
    description: `위급사이렌 발동 가능 시작 시간. timeZoneLocale 을 받아 해당 timeZone 의 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  possibleInitiateStartedAt: Date;
  @ApiProperty({
    description: `위급사이렌 발동 가능 마감 시간. timeZoneLocale 을 받아 해당 timeZone 의 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  @IsDateString()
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
  @IsEnum(EmergencySettingsMode)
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
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsEnum(EmergencySettingsModeNumber)
  initiateModeNumber: number;

  @ApiProperty({
    description: `이미지 url 리스트. ${EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  images: string[];
}
export class CreateEmergencySirenSettingBaseDto {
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
    Spatial Reference System 은 MongoDB와 동일하게 WGS84 를 사용하도록 한다.`,
    required: true,
    nullable: true,
  })
  @Type(() => PointBaseDto)
  @Transform(({ value }) => plainToInstance(PointBaseDto, JSON.parse(value)), {
    toClassOnly: true,
  })
  emergencyShelterCoordinates: PointBaseDto;
  @ApiProperty({
    description: `위급사이렌 발동 가능 시작 시간. timeZoneLocale 을 받아 해당 timeZone 의 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  possibleInitiateStartedAt: Date;
  @ApiProperty({
    description: `위급사이렌 발동 가능 마감 시간. timeZoneLocale 을 받아 해당 timeZone 의 UTC-0 시간을 저장한다.`,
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
  @Transform(transformWrapper(Number), { toClassOnly: true })
  initiateModeNumber: number;

  @ApiProperty({
    description: `이미지 url 리스트. ${EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  images?: File[];
  constructor(params?: {
    tongPlaceUUID: string;
    emergencyShelter: string;
    emergencyShelterCoordinates: PointBaseDto;
    possibleInitiateStartedAt: Date;
    possibleInitiateEndedAt: Date;
    initiateMode: EmergencySettingsMode;
    initiateModeNumber: number;
  }) {
    if (params) {
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.emergencyShelter = params.emergencyShelter;
      this.emergencyShelterCoordinates = params.emergencyShelterCoordinates;
      this.possibleInitiateStartedAt = params.possibleInitiateStartedAt;
      this.possibleInitiateEndedAt = params.possibleInitiateEndedAt;
      this.initiateMode = params.initiateMode;
      this.initiateModeNumber = params.initiateModeNumber;
    }
  }
}
export class CreateEmergencySirenSettingByContractorRoleDto extends CreateEmergencySirenSettingBaseDto {
  @ApiProperty({
    description: `위급사이렌 설정 적용 시공사 contractor.UUID`,
    required: true,
    nullable: false,
  })
  contractorUUID: string;
  constructor(params?: {
    contractorUUID: string;
    tongPlaceUUID: string;
    emergencyShelter: string;
    emergencyShelterCoordinates: PointBaseDto;
    possibleInitiateStartedAt: Date;
    possibleInitiateEndedAt: Date;
    initiateMode: EmergencySettingsMode;
    initiateModeNumber: number;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
}
export type CreateEmergencySirenParamsDtoProps = {
  contractorUUID: string;
  tongPlaceUUID: string;
};
export class CreateEmergencySirenParamsDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  constructor(props?: CreateEmergencySirenParamsDtoProps) {
    if (props) {
      this.contractorUUID = props.contractorUUID;
      this.tongPlaceUUID = props.tongPlaceUUID;
    }
  }
}
export type CreateEmergencySirenBodyDtoProps = {
  accidentLocationDescription?: string;
  initiateMode: EmergencySettingsMode;
  initiateModeNumber: number;
};
export class CreateEmergencySirenBodyDto {
  @ApiProperty({
    description: `사고 위치 나타내는 텍스트. optional`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  accidentLocationDescription?: string;

  @ApiProperty({
    description: `위급사이렌 발동 모드.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(EmergencySettingsModeForSwagger),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(EmergencySettingsMode)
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
  @Transform(transformWrapper(Number), { toClassOnly: true })
  @IsEnum(EmergencySettingsModeNumber)
  initiateModeNumber: number;
  constructor(props?: CreateEmergencySirenBodyDtoProps) {
    if (props) {
      if (props.accidentLocationDescription)
        this.accidentLocationDescription = props.accidentLocationDescription;
      this.initiateMode = props.initiateMode;
      this.initiateModeNumber = props.initiateModeNumber;
    }
  }
}
export class CreateEmergencySirenDto extends CreateEmergencySirenBodyDto {
  @ApiProperty({
    description: `사고 진행 상태`,
    required: true,
    nullable: false,
    enum: AccidentStateName,
  })
  @IsEnum(AccidentStateName)
  accidentStateName: AccidentStateNameType;
  @ApiProperty({
    description: `사고 진행 상태 숫자`,
    required: true,
    nullable: false,
    enum: AccidentState,
  })
  @IsEnum(AccidentState)
  accidentState: AccidentState;
  @ApiProperty({
    description: `위급사이렌 발동 현장 이름.`,
    required: true,
    nullable: false,
  })
  @IsString()
  tongPlaceName: string;
  @ApiProperty({
    description: `위급사이렌 발동자 이름.`,
    required: true,
    nullable: false,
  })
  @IsString()
  initiatorName: string;
  @ApiProperty({
    description: `위급사이렌 발동자 전화번호(권한프로필에 세팅된)`,
    required: true,
    nullable: false,
  })
  @IsString()
  initiatorPhone: string;
  @ApiProperty({
    description: `위급사이렌 발동자 직책직종.`,
    required: true,
    nullable: false,
  })
  @IsString()
  initiatorJobTitle: string;
  @ApiProperty({
    description: `위급사이렌 발동자 직책직종.`,
    required: true,
    nullable: false,
  })
  @IsString()
  initiatorAffiliatedCompany: string;
  @ApiProperty({
    description: `위급사이렌 발동자 uuid.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  initiatorUUID?: string;
  @ApiProperty({
    description: `위급 사이렌 발동자의 권한 프로필의 uuid`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  initiatorPermissionProfileUUID?: string;
  @ApiProperty({
    description: `위급 사이렌 발동자의 권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
    type: () => PermissionProfileAndAttendanceInfoTypeEnum,
  })
  @IsOptional()
  @IsIn(getKeysFromEnum(PermissionProfileAndAttendanceInfoTypeEnum))
  initiatorPermissionProfileType?: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `상황 종료자 이름.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  situationTerminatorName?: string;
  @ApiProperty({
    description: `상황 종료자 전화번호(권한 프로필에 세팅된).`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  situationTerminatorPhone?: string;
  @ApiProperty({
    description: `상황 종료자 직책직종.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  situationTerminatorJobTitle?: string;
  @ApiProperty({
    description: `상황 종료자 직책직종.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  situationTerminatorAffiliatedCompany?: string;
  @ApiProperty({
    description: `상황 종료자의 user uuid.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  situationTerminatorUUID?: string;
  @ApiProperty({
    description: `상황 종료자 권한 프로필의 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  situationTerminatorPermissionProfileUUID?: string;
  @ApiProperty({
    description: `상황 종료자 권한 프로필의 종류(현장,협력사,시공사)`,
    required: false,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
    type: () => PermissionProfileAndAttendanceInfoTypeEnum,
  })
  @IsOptional()
  @IsIn(getKeysFromEnum(PermissionProfileAndAttendanceInfoTypeEnum))
  situationTerminatorPermissionProfileType?: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `발동시간. 타임존 적용된 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  initiatedAtLocal: Date;
  @ApiProperty({
    description: `발동시간. 타임존 미적용된 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  initiatedAtUTC: Date;
  @ApiProperty({
    description: `발동 종료된 시간. 타임존 적용된 UTC 0 시간`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  terminatedAtLocal?: Date;
  @ApiProperty({
    description: `발동 종료된 시간. 타임존 미적용된 UTC 0 시간`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  terminatedAtUTC?: Date;
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  constructor(
    props?: CreateEmergencySirenParamsDtoProps &
      CreateEmergencySirenBodyDtoProps & {
        tongPlaceName?: string;
        initiatorName?: string;
        initiatorPhone?: string;
        initiatorJobTitle?: string;
        initiatorAffiliatedCompany?: string;
        initiatorUUID?: string;
        initiatorPermissionProfileUUID?: string;
        initiatorPermissionProfileType?: PermissionProfileAndAttendanceInfoType;
        situationTerminatorName?: string;
        situationTerminatorPhone?: string;
        situationTerminatorJobTitle?: string;
        situationTerminatorAffiliatedCompany?: string;
        situationTerminatorUUID?: string;
        situationTerminatorPermissionProfileUUID?: string;
        situationTerminatorPermissionProfileType?: PermissionProfileAndAttendanceInfoType;
        accidentState: AccidentState;
        accidentStateName: AccidentStateNameType;
        initiatedAtLocal: Date;
        initiatedAtUTC: Date;
        terminatedAtLocal?: Date;
        terminatedAtUTC?: Date;
      },
  ) {
    super(props);
    if (props) {
      if (props.tongPlaceName) this.tongPlaceName = props.tongPlaceName;
      if (props.initiatorName) this.initiatorName = props.initiatorName;
      if (props.initiatorPhone) this.initiatorPhone = props.initiatorPhone;
      if (props.initiatorJobTitle)
        this.initiatorJobTitle = props.initiatorJobTitle;
      if (props.initiatorAffiliatedCompany)
        this.initiatorAffiliatedCompany = props.initiatorAffiliatedCompany;
      if (props.initiatorUUID) this.initiatorUUID = props.initiatorUUID;
      if (props.initiatorPermissionProfileUUID)
        this.initiatorPermissionProfileUUID =
          props.initiatorPermissionProfileUUID;
      if (props.initiatorPermissionProfileType)
        this.initiatorPermissionProfileType =
          props.initiatorPermissionProfileType;

      if (props.situationTerminatorName)
        this.situationTerminatorName = props.situationTerminatorName;
      if (props.situationTerminatorPhone)
        this.situationTerminatorPhone = props.situationTerminatorPhone;
      if (props.situationTerminatorJobTitle)
        this.situationTerminatorJobTitle = props.situationTerminatorJobTitle;
      if (props.situationTerminatorAffiliatedCompany)
        this.situationTerminatorAffiliatedCompany =
          props.situationTerminatorAffiliatedCompany;
      if (props.situationTerminatorUUID)
        this.situationTerminatorUUID = props.situationTerminatorUUID;
      if (props.situationTerminatorPermissionProfileUUID)
        this.situationTerminatorPermissionProfileUUID =
          props.situationTerminatorPermissionProfileUUID;
      if (props.situationTerminatorPermissionProfileType)
        this.situationTerminatorPermissionProfileType =
          props.situationTerminatorPermissionProfileType;
      if (props.initiatedAtLocal)
        this.initiatedAtLocal = props.initiatedAtLocal;
      this.initiatedAtUTC = props.initiatedAtUTC;
      this.terminatedAtLocal = props.terminatedAtLocal;
      if (props.terminatedAtUTC) this.terminatedAtUTC = props.terminatedAtUTC;
      this.contractorUUID = props.contractorUUID;
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.accidentState = props.accidentState;
      this.accidentStateName = props.accidentStateName;
    }
  }
}

export class CreateEscapeTargetListDto {
  @ApiProperty({
    description: `위급 사이렌 대피 대상자가 속한 시공사 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `위급 사이렌 대피 대상자가 속한 협력사 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `위급 사이렌 대피 대상자가 속한 현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `발동된 위급 사이렌 식별자 or Document`,
    required: true,
    nullable: false,
  })
  emergencySiren: EmergencySirenDocument;
  @ApiProperty({
    description: `대피 대상자 User.uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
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
  @IsString()
  userName: string;
  @ApiProperty({
    description: `대피 대상자 직책직종`,
    required: true,
    nullable: false,
  })
  @IsString()
  jobTitle: string;
  @ApiProperty({
    description: `대피 대상자 소속`,
    required: true,
    nullable: false,
  })
  @IsString()
  affiliatedCompany: string;
  @ApiProperty({
    description: `대피 대상자 소속의 권한`,
    required: true,
    nullable: false,
    enum: USER_TYPE,
  })
  @IsString()
  role: USER_TYPE;
  @ApiProperty({
    description: `대피 대상자 권한 프로필 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  permissionProfileUUID: string;
  @ApiProperty({
    description: `대피 대상자 권한 프로필 종류`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
    type: () => PermissionProfileAndAttendanceInfoTypeEnum,
  })
  @IsOptional()
  @IsIn(getKeysFromEnum(PermissionProfileAndAttendanceInfoTypeEnum))
  permissionProfileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `대피 대상자 위치`,
    required: true,
    nullable: false,
  })
  locationHistory: Types.DocumentArray<PointDocument>;
  @ApiProperty({
    description: `출근 타임존 적용된 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  attendanceAtLocal: Date;
  @ApiProperty({
    description: `출근 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  attendanceAtUTC: Date;

  @ApiProperty({
    description: `대피 완료 여부. true 면 완료.`,
    required: true,
    nullable: false,
    default: false,
  })
  @IsBoolean()
  isEscape: boolean;
  @ApiProperty({
    description: `대피 완료 타입존 적용된 UTC 0 시간(isEscape 가 true 로 세팅 될 때 함께 세팅됨 그전엔 없음)`,
    required: false,
    nullable: false,
  })
  @IsDateString()
  escapedAtLocal?: Date;
  @ApiProperty({
    description: `대피 완료 UTC 0 시간(isEscape 가 true 로 세팅 될 때 함께 세팅됨 그전엔 없음)`,
    required: false,
    nullable: false,
  })
  @IsDateString()
  escapedAtUTC?: Date;
  constructor(props?: {
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    tongPlaceUUID: string;
    emergencySiren: EmergencySirenDocument;
    userUUID: string;
    phone: string;
    userName: string;
    jobTitle: string;
    affiliatedCompany: string;
    role: USER_TYPE;
    permissionProfileUUID: string;
    permissionProfileType: PermissionProfileAndAttendanceInfoType;
    locationHistory: Types.DocumentArray<PointDocument>;
    attendanceAtLocal: Date;
    attendanceAtUTC: Date;
    isEscape: boolean;
    escapedAtLocal?: Date;
    escapedAtUTC?: Date;
  }) {
    if (props) {
      if (props.contractorUUID) this.contractorUUID = props.contractorUUID;
      if (props.partnerCompanyUUID)
        this.partnerCompanyUUID = props.partnerCompanyUUID;
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.emergencySiren = props.emergencySiren;
      this.userUUID = props.userUUID;
      this.phone = props.phone;
      this.userName = props.userName;
      this.jobTitle = props.jobTitle;
      this.affiliatedCompany = props.affiliatedCompany;
      this.role = props.role;
      this.permissionProfileUUID = props.permissionProfileUUID;
      this.permissionProfileType = props.permissionProfileType;
      this.locationHistory = props.locationHistory;
      if (isDateString(props.attendanceAtLocal)) {
        this.attendanceAtLocal = new Date(props.attendanceAtLocal);
      } else if (isDate(props.attendanceAtLocal))
        this.attendanceAtLocal = props.attendanceAtLocal;
      if (isDateString(props.attendanceAtUTC)) {
        this.attendanceAtUTC = new Date(props.attendanceAtUTC);
      } else if (isDate(props.attendanceAtUTC))
        this.attendanceAtUTC = props.attendanceAtUTC;
      this.isEscape = props.isEscape;
      if (isDateString(props.escapedAtLocal)) {
        this.escapedAtLocal = new Date(props.escapedAtLocal);
      } else if (isDate(props.escapedAtLocal))
        this.escapedAtLocal = props.escapedAtLocal;
      if (isDateString(props.escapedAtUTC)) {
        this.escapedAtUTC = new Date(props.escapedAtUTC);
      } else if (isDate(props.escapedAtUTC))
        this.escapedAtUTC = props.escapedAtUTC;
    }
  }
}
export class CheckHolidayDto {
  @ApiProperty({
    description: `현장 지역 공휴일`,
    required: true,
    nullable: false,
  })
  @Type(() => NationalHolidayListDto)
  @ValidateNested()
  tongPlaceHoliday: NationalHolidayListDto;
  @ApiProperty({
    description: `현장 당일 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  tongPlaceDayMoment: Date;
}
