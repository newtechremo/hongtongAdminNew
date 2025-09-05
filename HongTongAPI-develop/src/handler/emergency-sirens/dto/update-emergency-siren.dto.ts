import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  CreateEmergencySirenDto,
  CreateEmergencySirenParamsDto,
  CreateEmergencySirenParamsDtoProps,
  CreateEmergencySirenSettingBaseParamsDto,
  CreateEmergencySirenSettingBodyDto,
} from './create-emergency-siren.dto';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsUUID,
} from 'class-validator';
import { EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { PointBaseDto } from './remo-coordinate-base.dto';
import {
  EmergencySettingsMode,
  EmergencySettingsModeForSwagger,
} from '../enum/emergency-settings.enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { File } from '../../files/entities/file.entity';
import { Transform, Type } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { Types } from 'mongoose';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../../documents/schemas/review-item.schema';

export class UpdateEmergencySirenDto extends PartialType(
  CreateEmergencySirenDto,
) {}
export class UpdateEmergencySirenSettingParamsDto extends CreateEmergencySirenSettingBaseParamsDto {}
export class UpdateEmergencySirenSettingBodyDto extends PartialType(
  CreateEmergencySirenSettingBodyDto,
) {
  @ApiProperty({
    description: `위급사이렌 삭제할 이미지 파일 uuid 리스트`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT)
  @IsUUID(4, { each: true })
  removeImageFileUUIDList: Array<string>;
}
export class UpdateEmergencySirenSettingDto {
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
    required: false,
    nullable: false,
  })
  emergencyShelter?: string;
  @ApiProperty({
    description: `위급사이렌 대피 집결 장소 좌표.${lineBreakFromMD}
    MYSQL 에는 Point(Longitude Latitude) 양식의 문자열이 들어가지만 TypeORM 은 Point(Latitude Longitude) 로 반대로 세팅해야한다.${lineBreakFromMD}
    Spatial Reference System 은 MongoDB와 동일하게 WGS84 를 사용하도록 한다.`,
    required: false,
    nullable: true,
  })
  emergencyShelterCoordinates?: PointBaseDto | null;
  @ApiProperty({
    description: `위급사이렌 발동 가능 시작 시간. timeZoneLocale 을 받아 해당 timeZone 의 UTC-0 시간을 저장한다.`,
    required: false,
    nullable: false,
  })
  possibleInitiateStartedAt?: Date;
  @ApiProperty({
    description: `위급사이렌 발동 가능 마감 시간. timeZoneLocale 을 받아 해당 timeZone 의 UTC-0 시간을 저장한다.`,
    required: false,
    nullable: false,
  })
  possibleInitiateEndedAt?: Date;
  @ApiProperty({
    description: `위급사이렌 발동 모드.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(EmergencySettingsModeForSwagger),
    ])}`,
    required: false,
    nullable: false,
  })
  initiateMode?: EmergencySettingsMode;

  @ApiProperty({
    description: `위급사이렌 발동 모드 인덱스용 값.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(EmergencySettingsModeForSwagger),
    ])}`,
    required: false,
    nullable: false,
  })
  @Transform(transformWrapper(Number), { toClassOnly: true })
  initiateModeNumber?: number;

  @ApiProperty({
    description: `추가될 이미지 File 리스트. ${EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT} 개 제한`,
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
  @ApiProperty({
    description: `삭제될 이미지 File 리스트. ${EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT} 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  removeImages?: File[];
  constructor(params?: {
    contractorUUID: string;
    tongPlaceUUID: string;
    emergencyShelter?: string;
    emergencyShelterCoordinates?: PointBaseDto;
    possibleInitiateStartedAt?: Date;
    possibleInitiateEndedAt?: Date;
    initiateMode?: EmergencySettingsMode;
    initiateModeNumber?: number;
  }) {
    if (params) {
      this.contractorUUID = params.contractorUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;

      if (
        params.emergencyShelter !== undefined &&
        params.emergencyShelter !== null
      )
        this.emergencyShelter = params.emergencyShelter;
      if (params.emergencyShelterCoordinates)
        this.emergencyShelterCoordinates = params.emergencyShelterCoordinates;
      if (params.possibleInitiateStartedAt)
        this.possibleInitiateStartedAt = params.possibleInitiateStartedAt;
      if (params.possibleInitiateEndedAt)
        this.possibleInitiateEndedAt = params.possibleInitiateEndedAt;
      if (
        params.initiateMode !== undefined &&
        params.initiateModeNumber !== undefined
      ) {
        this.initiateMode = params.initiateMode;
        this.initiateModeNumber = params.initiateModeNumber;
      }
    }
  }
}
export class DeactivateEmergencySirenParamsDto extends CreateEmergencySirenParamsDto {
  @ApiProperty({
    description: `상황 종료할 위급 사이렌 _id(ObjectID)`,
    required: true,
    nullable: false,
    type: () => String,
  })
  @Type(() => Types.ObjectId)
  @IsMongoId()
  emergencySirenId: Types.ObjectId | string;
  constructor(
    props?: CreateEmergencySirenParamsDtoProps & {
      emergencySirenId: Types.ObjectId | string;
    },
  ) {
    super(props);
    if (props) {
      if (typeof props.emergencySirenId === 'string') {
        this.emergencySirenId = new Types.ObjectId(props.emergencySirenId);
        return;
      }
      this.emergencySirenId = props.emergencySirenId;
    }
  }
}
export class DeactivateEmergencySirenBodyDto {
  @ApiProperty({
    description: `상황종료 강제로(아직 탈출 못한사람 있어도) 할지 여부. true 면 남아있어도 상황종료. false 면 탈출 못한 사람 있으면 에러 응답.`,
    required: true,
    nullable: false,
  })
  @Type(() => Boolean)
  @IsBoolean()
  isForce: boolean;
}
export class DeactivateEmergencySirenDto extends DeactivateEmergencySirenParamsDto {
  @ApiProperty({
    description: `상황 종료자 이름.`,
    required: true,
    nullable: false,
  })
  situationTerminatorName: string;
  @ApiProperty({
    description: `상황 종료자 전화번호(권한 프로필에 세팅된)`,
    required: true,
    nullable: false,
  })
  situationTerminatorPhone: string;
  @ApiProperty({
    description: `상황 종료자 직책직종.`,
    required: true,
    nullable: false,
  })
  situationTerminatorJobTitle: string;
  @ApiProperty({
    description: `상황 종료자 직책직종.`,
    required: true,
    nullable: false,
  })
  situationTerminatorAffiliatedCompany: string;
  @IsUUID(4)
  situationTerminatorUUID: string;
  @IsUUID(4)
  situationTerminatorPermissionProfileUUID: string;
  @IsEnum(PermissionProfileAndAttendanceInfoTypeEnum)
  situationTerminatorPermissionProfileType: PermissionProfileAndAttendanceInfoType;
  constructor(
    props?: CreateEmergencySirenParamsDtoProps & {
      emergencySirenId: Types.ObjectId | string;
    } & {
      situationTerminatorName: string;
      situationTerminatorPhone: string;
      situationTerminatorJobTitle: string;
      situationTerminatorAffiliatedCompany: string;
      situationTerminatorUUID: string;
      situationTerminatorPermissionProfileUUID: string;
      situationTerminatorPermissionProfileType: PermissionProfileAndAttendanceInfoType;
    },
  ) {
    super(props);
    if (props) {
      this.situationTerminatorName = props.situationTerminatorName;
      this.situationTerminatorPhone = props.situationTerminatorPhone;
      this.situationTerminatorJobTitle = props.situationTerminatorJobTitle;
      this.situationTerminatorAffiliatedCompany =
        props.situationTerminatorAffiliatedCompany;
      this.situationTerminatorUUID = props.situationTerminatorUUID;
      this.situationTerminatorPermissionProfileUUID =
        props.situationTerminatorPermissionProfileUUID;
      this.situationTerminatorPermissionProfileType =
        props.situationTerminatorPermissionProfileType;
    }
  }
}
