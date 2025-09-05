import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema } from 'mongoose';
import { DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { ApiProperty } from '@nestjs/swagger';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type SimpleTextItemDocument = HydratedDocument<SimpleTextItemSchema>;

export class SimpleTextItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `작성자 User uuid`,
    required: true,
    nullable: false,
  })
  authorUUID: string;
  @ApiProperty({
    description: `내용 텍스트.최소 1자 최대 ${DESCRIPTION_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  text: string;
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
    SimpleTextItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: SimpleTextItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        authorUUID: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        text: {
          type: String,
          minLength: 1,
          maxLength: DESCRIPTION_LENGTH_CONSTANT,
        },
      },
      options,
    );
    return { schema, options };
  };
}
