import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from './review-item.schema';
import { ApiProperty } from '@nestjs/swagger';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type RiskAssessmentCheckUserDocument =
  HydratedDocument<RiskAssessmentCheckUserSchema>;

export class RiskAssessmentCheckUserSchema extends RemoBaseSchema {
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
  @ApiProperty({
    description: '서명 이미지 URL',
    required: true,
    nullable: false,
  })
  signature: string;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    RiskAssessmentCheckUserSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: RiskAssessmentCheckUserSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      _id: false,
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
        signature: {
          type: String,
          required: true,
        },
      },
      options,
    );
    return { schema, options };
  };
}
