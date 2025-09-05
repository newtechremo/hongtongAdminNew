import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { HydratedDocument, Schema } from 'mongoose';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { ApiProperty } from '@nestjs/swagger';
import { uuidValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type AcceptTargetItemDocument = HydratedDocument<AcceptTargetItemSchema>;

export class AcceptTargetItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `팀 uuid`,
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `해당 팀의 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `삭제여부.`,
    required: false,
    nullable: false,
  })
  deletedAt?: Date;

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    AcceptTargetItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: AcceptTargetItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        uuid: {
          type: String,
          required: true,
          validate: uuidValidator,
        },
        name: { type: String, minLength: 1, maxLength: NAME_LENGTH_CONSTANT },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
