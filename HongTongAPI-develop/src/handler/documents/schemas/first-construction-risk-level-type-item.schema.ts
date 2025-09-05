import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema } from 'mongoose';
import {
  MajorRiskCategoryItemDocument,
  MajorRiskCategoryItemSchema,
} from '../../risk-categories/schemas/major-risk-category-item.schema';

export type FirstConstructionRiskLevelTypeItemDocument =
  HydratedDocument<FirstConstructionRiskLevelTypeItemSchema>;

export class FirstConstructionRiskLevelTypeItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `대분류`,
    required: true,
    nullable: false,
  })
  majorCategory: MajorRiskCategoryItemDocument;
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
    FirstConstructionRiskLevelTypeItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: FirstConstructionRiskLevelTypeItemSchema.getCollectionName(),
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
          type: MajorRiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
      },
      options,
    );
    return { schema, options };
  };
}
