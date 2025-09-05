import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from './simple-text-item-schema';
import { arrayLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { ApiProperty } from '@nestjs/swagger';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';

export type OptionalInformationItemDocument =
  HydratedDocument<OptionalInformationItemSchema>;

export class OptionalInformationItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `순회점검사항 리스트.${CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH} 개까지 들어갈 수 있음.`,
    required: true,
    nullable: false,
  })
  circuitAcceptablePoints: SimpleTextItemDocument[];
  @ApiProperty({
    description: `아차사고 리스트.${A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH} 개까지 들어갈 수 있음.`,
    required: true,
    nullable: false,
  })
  aChaAccidents: SimpleTextItemDocument[];
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    OptionalInformationItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: OptionalInformationItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        circuitAcceptablePoints: {
          type: [SimpleTextItemSchema.getSchema().schema],
          required: false,
          validate: arrayLengthValidator<SimpleTextItemDocument>(
            CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH,
          ),
          default: [],
        },
        aChaAccidents: {
          type: [SimpleTextItemSchema.getSchema().schema],
          required: false,
          validate: arrayLengthValidator<SimpleTextItemDocument>(
            A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
          ),
          default: [],
        },
      },
      options,
    );
    return { schema, options };
  };
}
