import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { SubRiskCategoryItemSchema } from './sub-risk-category-item.schema';

export type FirstSubRiskCategoryItemDocument = HydratedDocument<
  FirstSubRiskCategoryItemSchema & SubRiskCategoryItemSchema
>;

export class FirstSubRiskCategoryItemSchema extends RemoBaseSchema {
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
    FirstSubRiskCategoryItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: FirstSubRiskCategoryItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema({}, options);
    return { schema, options };
  };
}
