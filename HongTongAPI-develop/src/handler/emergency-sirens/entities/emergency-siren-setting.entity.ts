import { RemoBaseWithOutPKAndUUIDParanoidEntity } from '../../../base/remoBaseEntity';
import { Column, Entity, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { File } from '../../files/entities/file.entity';
import {
  EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT,
  EMERGENCY_SIREN_SETTINGS_SHELTER_NAME_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import {
  EmergencySettingsMode,
  EmergencySettingsModeForSwagger,
  EmergencySettingsModeNumber,
} from '../enum/emergency-settings.enum';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { PointBaseDto } from '../dto/remo-coordinate-base.dto';
import { MYSQLColumnCoordinatesPointTransformer } from '../../../utils/CoordinateUtil';

@Entity()
export class EmergencySirenSettingsEntity extends RemoBaseWithOutPKAndUUIDParanoidEntity {
  @ApiProperty({
    description: `위급사이렌 설정 적용 시공사 contractor.UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false, primary: true })
  contractorUUID: string;
  @ApiProperty({
    description: `위급사이렌 설정 적용 현장 tongPlace.UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false, primary: true })
  tongPlaceUUID: string;

  @ApiProperty({
    description: `위급사이렌 대피 집결 장소 이름`,
    required: true,
    nullable: false,
  })
  @Column({
    type: 'varchar',
    length: EMERGENCY_SIREN_SETTINGS_SHELTER_NAME_LENGTH_CONSTANT,
    nullable: false,
    default: '',
  })
  emergencyShelter: string;
  @ApiProperty({
    description: `위급사이렌 대피 집결 장소 좌표.${lineBreakFromMD}
    MYSQL 에는 Point(Longitude Latitude) 양식의 문자열이 들어가지만 TypeORM 은 Point(Latitude Longitude) 로 반대로 세팅해야한다.${lineBreakFromMD}
    Spatial Reference System 는 MongoDB와 동일하게 WGS84 를 사용하도록 한다.`,
    required: true,
    nullable: true,
  })
  @Column({
    type: 'point',
    spatialFeatureType: 'Point', // Optional: defines the spatial type
    srid: 4326, // Optional: defines the SRID (Spatial Reference System Identifier)
    nullable: true,
    transformer: new MYSQLColumnCoordinatesPointTransformer(),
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
  @Column({ type: 'timestamp', precision: 6, nullable: false })
  possibleInitiateStartedAt: Date;
  @ApiProperty({
    description: `위급사이렌 발동 가능 마감 시간. timeZoneLocale 을 받아 해당 ${generateLink(
      'TimeZone',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )} 의 UTC-0 시간을 저장한다.`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'timestamp', precision: 6, nullable: false })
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
  @Column({ nullable: false, default: EmergencySettingsMode.ALL_DAYS })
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
  @Column({ nullable: false, default: EmergencySettingsModeNumber.ALL_DAYS })
  initiateModeNumber: number;
  // relations
  @ApiProperty({
    description: '위급사이렌 설정 적용 시공사',
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @OneToOne(() => Contractor)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Contractor;
  @ApiProperty({
    description: '위급사이렌 설정 적용 현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @OneToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  tongPlace: TongPlace;

  @ApiProperty({
    description: `이미지 파일리스트. 최대 ${EMERGENCY_SIREN_SETTINGS_IMAGES_LENGTH_CONSTANT} 개까지만`,
    required: true,
    nullable: false,
    type: () => [File],
  })
  @OneToMany(() => File, (file) => file.emergencySirenSetting)
  images: File[];
}
