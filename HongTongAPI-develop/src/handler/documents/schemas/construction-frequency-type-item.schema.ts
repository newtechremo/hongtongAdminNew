import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema } from 'mongoose';
import {
  RiskCategoryItemDocument,
  RiskCategoryItemSchema,
} from '../../risk-categories/schemas/risk-category-item.schema';
import { RiskLevel } from './first-risk-assessment-document.schema';

export type ConstructionFrequencyTypeItemDocument =
  HydratedDocument<ConstructionFrequencyTypeItemSchema>;

export class ConstructionFrequencyTypeItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `대분류`,
    required: true,
    nullable: false,
  })
  majorCategory: RiskCategoryItemDocument;
  @ApiProperty({
    description: `소분류`,
    required: true,
    nullable: false,
  })
  subCategory: RiskCategoryItemDocument;
  @ApiProperty({
    description: `위험요인`,
    required: true,
    nullable: false,
  })
  riskFactorCategory: RiskCategoryItemDocument;
  @ApiProperty({
    description: `개선대책`,
    required: true,
    nullable: false,
  })
  riskCounterMeasureCategory: RiskCategoryItemDocument;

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
    ConstructionFrequencyTypeItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: ConstructionFrequencyTypeItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        majorCategory: {
          type: RiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
        subCategory: {
          type: RiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
        riskFactorCategory: {
          type: RiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
        riskCounterMeasureCategory: {
          type: RiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
        constructionStartDate: {
          type: Date,
          required: true,
        },
        riskLevel: {
          type: Number,
          enum: RiskLevel,
          required: true,
          default: RiskLevel.HIGH,
        },
        constructionEndDate: { type: Date, required: true },
      },
      options,
    );
    return { schema, options };
  };
}
