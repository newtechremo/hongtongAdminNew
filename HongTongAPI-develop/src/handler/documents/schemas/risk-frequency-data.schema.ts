import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  RiskFrequency,
  RiskPriority,
} from './first-risk-assessment-document.schema';

export type RiskFrequencyDataDocument =
  HydratedDocument<RiskFrequencyDataSchema>;

export class RiskFrequencyDataSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `강도`,
    required: true,
    nullable: false,
  })
  riskPriority: RiskPriority;
  @ApiProperty({
    description: `빈도`,
    required: true,
    nullable: false,
  })
  riskFrequency: RiskFrequency;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    RiskFrequencyDataSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: RiskFrequencyDataSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
    };
    const schema = new Schema(
      {
        riskPriority: {
          type: Number,
          enum: RiskPriority,
          required: true,
          default: RiskPriority.MAXIMUM,
        },
        riskFrequency: {
          type: Number,
          enum: RiskFrequency,
          required: true,
          default: RiskFrequency.HIGHEST,
        },
      },
      options,
    );
    return { schema, options };
  };
}
