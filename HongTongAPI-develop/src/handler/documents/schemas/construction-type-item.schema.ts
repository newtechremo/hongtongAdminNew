import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { OccasionalRiskLevelConstructionTypeItemSchema } from './occasioanl-risk-level-construction-type-item.schema';
import {
  MajorRiskCategoryItemDocument,
  MajorRiskCategoryItemSchema,
} from '../../risk-categories/schemas/major-risk-category-item.schema';

export type ConstructionTypeItemDocument =
  HydratedDocument<ConstructionTypeItemSchema>;

export class ConstructionTypeItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `대분류`,
    required: true,
    nullable: false,
  })
  majorCategory: MajorRiskCategoryItemDocument;
  @ApiProperty({
    description: `discriminator key`,
    required: true,
    nullable: false,
  })
  kind: string;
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
    ConstructionTypeItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: ConstructionTypeItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      discriminatorKey: 'kind',
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const discriminators = [OccasionalRiskLevelConstructionTypeItemSchema];
    const schema = new Schema(
      {
        majorCategory: {
          type: MajorRiskCategoryItemSchema.getSchema().schema,
          required: true,
        },
      },
      options,
    );
    return { schema, options, discriminators };
  };
}
