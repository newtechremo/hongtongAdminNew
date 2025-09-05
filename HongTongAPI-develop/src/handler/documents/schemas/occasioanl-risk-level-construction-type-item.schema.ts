import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { ConstructionTypeItemSchema } from './construction-type-item.schema';

export type OccasionalRiskLevelConstructionTypeItemDocument = HydratedDocument<
  OccasionalRiskLevelConstructionTypeItemSchema & ConstructionTypeItemSchema
>;

export class OccasionalRiskLevelConstructionTypeItemSchema extends RemoBaseSchema {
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
    OccasionalRiskLevelConstructionTypeItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection:
        OccasionalRiskLevelConstructionTypeItemSchema.getCollectionName(),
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
