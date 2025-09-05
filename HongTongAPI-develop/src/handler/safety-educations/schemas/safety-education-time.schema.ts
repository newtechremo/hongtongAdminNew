import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema } from 'mongoose';

export type SafetyEducationTimeDocument =
  HydratedDocument<SafetyEducationTimeSchema>;

export class SafetyEducationTimeSchema extends RemoBaseSchema {
  @ApiProperty({
    description: '교육시간 시작시간',
    required: true,
    nullable: false,
  })
  startedAt: Date;
  @ApiProperty({
    description: '교육시간 종료시간',
    required: true,
    nullable: false,
  })
  endedAt: Date;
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
    SafetyEducationTimeSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: SafetyEducationTimeSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        startedAt: {
          type: Date,
          required: true,
        },
        endedAt: {
          type: Date,
          required: true,
        },
      },
      options,
    );
    return { schema, options };
  };
}
