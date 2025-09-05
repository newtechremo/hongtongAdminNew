import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../../documents/schemas/review-item.schema';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema } from 'mongoose';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type SafetyEducationLatestUserDocument =
  HydratedDocument<SafetyEducationLatestUserSchema>;

export class SafetyEducationLatestUserSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `유저 uuid`,
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `권한 프로필의 uuid`,
    required: true,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  profileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `유저 전화번호`,
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  affiliatedCompany: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    SafetyEducationLatestUserSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: SafetyEducationLatestUserSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
    };
    const schema = new Schema(
      {
        uuid: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        permissionProfileUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        profileType: {
          type: String,
          required: true,
        },
        phone: {
          type: String,
          required: true,
        },
        name: {
          type: String,
          minLength: 1,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        affiliatedCompany: {
          type: String,
          required: false,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        jobTitle: {
          type: String,
          minLength: 1,
          maxLength: NAME_LENGTH_CONSTANT,
        },
      },
      options,
    );
    return { schema, options };
  };
}
