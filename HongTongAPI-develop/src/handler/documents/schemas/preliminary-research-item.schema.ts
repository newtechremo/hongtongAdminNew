import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema, Types } from 'mongoose';
import {
  FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
  WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../../files/schemas/default-file.schema';
import { arrayLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { ApiProperty } from '@nestjs/swagger';
import {
  WorkSafetyCheckListDocument,
  WorkSafetyCheckListSchema,
} from './work-safety-check-list.schema';

export type PreliminaryResearchItemDocument =
  HydratedDocument<PreliminaryResearchItemSchema>;
export class PreliminaryResearchItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `사전 조사 내역 텍스트.`,
    required: false,
    nullable: false,
  })
  text?: string;
  @ApiProperty({
    description: `사전조사 파일 리스트.${WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH} 개 제한.`,
    required: true,
    nullable: false,
  })
  files: Types.Array<DefaultFileDocument> | Array<DefaultFileDocument>;
  @ApiProperty({
    description: `주요 위험 요인 점검사항 리스트.`,
    required: false,
    nullable: false,
  })
  workplaceSafetyCheckList?:
    | Types.Array<WorkSafetyCheckListDocument>
    | Array<WorkSafetyCheckListDocument>;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    PreliminaryResearchItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: PreliminaryResearchItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        text: {
          type: String,
          required: false,
          maxLength: DESCRIPTION_LENGTH_CONSTANT,
        },
        files: {
          type: [DefaultFileSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayLengthValidator<DefaultFileDocument>(
            WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
          ),
        },
        workplaceSafetyCheckList: {
          type: [WorkSafetyCheckListSchema.getSchema().schema],
          required: false,
          default: [],
          validate: arrayLengthValidator<WorkSafetyCheckListDocument>(
            FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
          ),
        },
      },
      options,
    );
    return { schema, options };
  };
}
