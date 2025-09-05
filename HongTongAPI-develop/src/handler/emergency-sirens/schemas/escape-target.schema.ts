import { HydratedDocument, Schema, Types } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import {
  EmergencySirenDocument,
  EmergencySirenSchema,
} from './emergency-siren.schema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../../documents/schemas/review-item.schema';
import { PointDocument, PointSchema } from './point.schema';
import { USER_TYPE } from '../../users/enum/user-type.enum';

export type EscapeTargetDocument = HydratedDocument<EscapeTargetSchema>;

export class EscapeTargetSchema extends RemoBaseSchema {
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
  })
  emergencySiren: EmergencySirenDocument | Types.ObjectId;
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
    description: `대피 대상자 대상자 지정될 때 조직 권한.(시공사 출근이면 시공사 권한, 협력사 출근이면 협력사 권한.)
    permissionProfileType 으로 해당 내용은 알 수 있음.`,
    required: true,
    nullable: false,
  })
  role: USER_TYPE;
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
  })
  locationHistory: Types.DocumentArray<PointDocument>;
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

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () => EscapeTargetSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: EscapeTargetSchema.getCollectionName(),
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
        partnerCompanyUUID: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        tongPlaceUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        emergencySiren: {
          type: Schema.Types.ObjectId,
          ref: EmergencySirenSchema.getCollectionName(),
          required: true,
        },
        userUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        phone: {
          type: String,
          required: true,
        },
        userName: {
          type: String,
          required: true,
          default: '',
        },
        jobTitle: {
          type: String,
          required: true,
          default: '',
        },
        affiliatedCompany: {
          type: String,
          required: true,
          default: '',
        },
        role: {
          type: String,
          required: true,
          default: USER_TYPE.COMMON_MEMBER,
        },
        permissionProfileUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        permissionProfileType: {
          type: String,
          required: true,
          enum: PermissionProfileAndAttendanceInfoTypeEnum,
        },
        locationHistory: {
          type: [PointSchema.getSchema().schema],
          required: true,
          default: [],
        },
        attendanceAtLocal: {
          type: Date,
          required: true,
        },
        isEscape: {
          type: Boolean,
          required: true,
          default: false,
        },
        attendanceAtUTC: {
          type: Date,
          required: false,
        },
        escapedAtLocal: {
          type: Date,
          required: false,
        },
        escapedAtUTC: {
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
    schema.index({ emergencySiren: -1, userUUID: -1 }, { unique: true });
    schema.index({ 'locationHistory.coordinates': '2dsphere' });
    return { schema, options };
  };
}
