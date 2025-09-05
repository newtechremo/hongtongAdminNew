import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../../documents/schemas/review-item.schema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { PointDocument, PointSchema } from './point.schema';
import {
  AccidentState,
  AccidentStateName,
  AccidentStateNameType,
} from '../enum/emergency-siren.enum';

export type EmergencySirenDocument = HydratedDocument<EmergencySirenSchema>;

export class EmergencySirenSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: false,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `현장 이름`,
    required: true,
    nullable: false,
  })
  tongPlaceName: string;
  @ApiProperty({
    description: `위급사이렌 발동자 이름.`,
    required: true,
    nullable: false,
  })
  initiatorName: string;
  @ApiProperty({
    description: `위급사이렌 발동자 전화번호(권한 프로필에 세팅된).`,
    required: true,
    nullable: false,
  })
  initiatorPhone: string;
  @ApiProperty({
    description: `위급사이렌 발동자 직책직종.`,
    required: true,
    nullable: false,
  })
  initiatorJobTitle: string;
  @ApiProperty({
    description: `위급사이렌 발동자 직책직종.`,
    required: true,
    nullable: false,
  })
  initiatorAffiliatedCompany: string;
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
  })
  accidentLocation?: PointDocument;
  @ApiProperty({
    description: `사고 진행 상태`,
    required: true,
    nullable: false,
    enum: AccidentStateName,
  })
  accidentStateName: AccidentStateNameType;
  @ApiProperty({
    description: `사고 진행 상태 숫자`,
    required: true,
    nullable: false,
    enum: AccidentState,
  })
  accidentState: AccidentState;
  @ApiProperty({
    description: `상황 종료자 이름.`,
    required: false,
    nullable: false,
  })
  situationTerminatorName?: string;
  @ApiProperty({
    description: `상황 종료자 전화번호(권한 프로필에 세팅된).`,
    required: false,
    nullable: false,
  })
  situationTerminatorPhone?: string;
  @ApiProperty({
    description: `상황 종료자 직책직종.`,
    required: false,
    nullable: false,
  })
  situationTerminatorJobTitle?: string;
  @ApiProperty({
    description: `상황 종료자 직책직종.`,
    required: false,
    nullable: false,
  })
  situationTerminatorAffiliatedCompany?: string;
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
    description: `발동 종료된 시간.. 타임존 적용된 UTC 0 시간`,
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

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    EmergencySirenSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: EmergencySirenSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        contractorUUID: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        tongPlaceUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        tongPlaceName: {
          type: String,
          required: true,
        },
        initiatorUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        initiatorName: {
          type: String,
          required: true,
        },
        initiatorPhone: {
          type: String,
          required: true,
        },
        initiatorJobTitle: {
          type: String,
          required: true,
        },
        initiatorAffiliatedCompany: {
          type: String,
          required: true,
        },
        initiatorPermissionProfileUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        initiatorPermissionProfileType: {
          type: String,
          required: true,
          enum: PermissionProfileAndAttendanceInfoTypeEnum,
        },
        accidentLocationDescription: {
          type: String,
          required: true,
          default: '',
        },
        accidentLocation: {
          type: PointSchema.getSchema().schema,
          required: false,
        },
        accidentStateName: {
          type: String,
          required: true,
          default: AccidentStateName.Activating,
        },
        accidentState: {
          type: Number,
          required: true,
          default: AccidentState.Activating,
        },
        situationTerminatorName: {
          type: String,
          required: false,
        },
        situationTerminatorPhone: {
          type: String,
          required: false,
        },
        situationTerminatorJobTitle: {
          type: String,
          required: false,
        },
        situationTerminatorAffiliatedCompany: {
          type: String,
          required: false,
        },
        situationTerminatorUUID: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        situationTerminatorPermissionProfileUUID: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        situationTerminatorPermissionProfileType: {
          type: String,
          required: false,
          enum: PermissionProfileAndAttendanceInfoTypeEnum,
        },
        initiatedAtLocal: {
          type: Date,
          required: true,
        },
        initiatedAtUTC: {
          type: Date,
          required: true,
        },
        terminatedAtLocal: {
          type: Date,
          required: false,
        },
        terminatedAtUTC: {
          type: Date,
          required: false,
        },
        deletedAt: {
          type: Date,
          required: false,
        },
      },
      options,
    );
    schema.index({ 'accidentLocation.coordinates': '2dsphere' });
    schema.index({ initiatedAtLocal: -1, accidentStateState: 1 });
    schema.index({ terminatedAtLocal: -1, accidentStateState: -1 });
    return { schema, options };
  };
}
