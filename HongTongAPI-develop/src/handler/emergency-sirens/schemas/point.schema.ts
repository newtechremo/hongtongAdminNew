import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';

export type PointDocument = HydratedDocument<PointSchema>;

export class PointSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `데이터 타입. Point`,
    required: true,
    nullable: false,
  })
  type: 'Point';
  @ApiProperty({
    description: `좌표.[longitude, latitude]`,
    required: true,
    nullable: false,
  })
  coordinates: number[];

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () => PointSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: PointSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      _id: false,
    };
    const schema = new Schema(
      {
        type: {
          type: String,
          enum: ['Point'],
          required: true,
        },
        coordinates: {
          type: [Number],
          required: true,
        },
      },
      options,
    );
    return { schema, options };
  };
}
