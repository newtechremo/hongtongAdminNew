import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  arrayLengthValidator,
  uuidValidator,
} from '../../../mongo-database/utils/validators/schema-property-validators';
import { MAJOR_CATEGORY_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';
import {
  RiskFactorCategoryItemDocument,
  RiskFactorCategoryItemSchema,
} from './risk-factor-category-item.schema';
import { OccasionalSubRiskCategoryItemSchema } from './occasional-sub-risk-category-item.schema';
import { FirstSubRiskCategoryItemSchema } from './first-sub-risk-category-item.schema';

export type SubRiskCategoryItemDocument =
  HydratedDocument<SubRiskCategoryItemSchema>;

export class SubRiskCategoryItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description:
      '작업공종의 uuid(대분류,소분류, 위험요인,개선대책) 직접추가는 uuid 가 없으므로 안넣는다.',
    required: false,
    nullable: false,
  })
  uuid?: string;
  @ApiProperty({
    description: `텍스트(내용. 필드에 따라 의미 다름.)${lineBreakFromMD}
    - majorCategory = 대분류 텍스트
    - subCategory = 소분류 텍스트
    - riskFactorCategory = 위험요인 텍스트
    - riskCounterMeasureCategory = 개선대책 텍스트`,
    required: true,
    nullable: true,
  })
  text: string;
  @ApiProperty({
    description: `discriminator key`,
    required: true,
    nullable: false,
  })
  kind: string;
  @ApiProperty({
    description: '위험요인 리스트',
    required: true,
    nullable: false,
  })
  riskFactorCategories: Array<RiskFactorCategoryItemDocument>;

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
    SubRiskCategoryItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: SubRiskCategoryItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      discriminatorKey: 'kind',
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const discriminators = [
      OccasionalSubRiskCategoryItemSchema,
      FirstSubRiskCategoryItemSchema,
    ];
    const schema = new Schema(
      {
        uuid: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        text: {
          type: String,
          required: false,
          minLength: 0,
          maxLength: MAJOR_CATEGORY_LENGTH_CONSTANT,
        },
        riskFactorCategories: {
          type: [RiskFactorCategoryItemSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayLengthValidator<RiskFactorCategoryItemDocument>(
            SUB_RISK_CATEGORIES_ARRAY_MAX_LENGTH,
          ),
        },
      },
      options,
    );
    const riskFactorCategories = schema.path('riskFactorCategories') as any;
    const subArrayDiscriminators =
      RiskFactorCategoryItemSchema.getSchema().discriminators;
    subArrayDiscriminators.forEach((subSchema: any) => {
      riskFactorCategories.discriminator(
        subSchema.getCollectionName(),
        subSchema.getSchema().schema,
      );
    });
    return { schema, options, discriminators };
  };
}
