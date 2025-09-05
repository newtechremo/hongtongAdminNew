import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema, Types } from 'mongoose';
import { WORK_PLAN_CHECK_ITEM_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';
import {
  WorkSafetyCheckItemDocument,
  WorkSafetyCheckItemSchema,
} from './work-safety-check-item.schema';
import { arrayMinMaxLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';

export type WorkSafetyCheckListDocument =
  HydratedDocument<WorkSafetyCheckListSchema>;

export class WorkSafetyCheckListSchema extends RemoBaseSchema {
  @ApiProperty({
    description: '점검사항 구분',
    required: true,
    nullable: false,
  })
  category: string;
  @ApiProperty({
    description: '점검사항 항목 리스트',
    required: true,
    nullable: false,
  })
  items:
    | Types.Array<WorkSafetyCheckItemDocument>
    | Array<WorkSafetyCheckItemDocument>;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    WorkSafetyCheckListSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: WorkSafetyCheckListSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        category: {
          type: String,
          required: true,
        },
        items: {
          type: [WorkSafetyCheckItemSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayMinMaxLengthValidator<WorkSafetyCheckItemDocument>(
            1,
            WORK_PLAN_CHECK_ITEM_MAX_LENGTH,
          ),
        },
      },
      options,
    );
    return { schema, options };
  };
}
