import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import {
  DESCRIPTION_LENGTH_CONSTANT,
  NAME_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema } from 'mongoose';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from './review-item.schema';
import {
  TakeActionRiskCategoryItemDocument,
  TakeActionRiskCategoryItemSchema,
} from '../../risk-categories/schemas/take-action-risk-category-item.schema';

export type TakeActionResultItemDocument =
  HydratedDocument<TakeActionResultItemSchema>;

export class TakeActionResultItemSchema extends RemoBaseSchema {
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
    description: `시공사 이름. ${NAME_LENGTH_CONSTANT}자 제한`,
    required: false,
    nullable: false,
  })
  contractorName?: string;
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
    description: `대분류`,
    required: true,
    nullable: false,
  })
  majorCategory: TakeActionRiskCategoryItemDocument;
  @ApiProperty({
    description: `소분류`,
    required: true,
    nullable: false,
  })
  subCategory: TakeActionRiskCategoryItemDocument;
  @ApiProperty({
    description: `위험요인`,
    required: true,
    nullable: false,
  })
  riskFactorCategory: TakeActionRiskCategoryItemDocument;
  @ApiProperty({
    description: `개선대책`,
    required: true,
    nullable: false,
  })
  counterMeasureCategory: TakeActionRiskCategoryItemDocument;
  @ApiProperty({
    description: `내용 텍스트.최소 1자 최대 ${DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  text: string;
  @ApiProperty({
    description: `위험 요인 Image url.`,
    required: false,
    nullable: false,
  })
  imgURL?: string;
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
    TakeActionResultItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: TakeActionResultItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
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
        contractorName: {
          type: String,
          required: false,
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
        majorCategory: {
          type: TakeActionRiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
        subCategory: {
          type: TakeActionRiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
        riskFactorCategory: {
          type: TakeActionRiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
        counterMeasureCategory: {
          type: TakeActionRiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
        text: {
          type: String,
          minLength: 1,
          maxLength: DESCRIPTION_LENGTH_CONSTANT,
        },
        imgURL: {
          type: String,
          required: false,
        },
      },
      options,
    );
    return { schema, options };
  };
}
