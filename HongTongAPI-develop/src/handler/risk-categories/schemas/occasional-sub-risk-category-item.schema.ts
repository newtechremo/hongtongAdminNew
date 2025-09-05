import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { arrayLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { REVIEW_ITEMS_ARRAY_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';
import {
  TakeActorDocument,
  TakeActorSchema,
} from '../../documents/schemas/take-actor.schema';
import {
  ReviewItemDocument,
  ReviewItemSchema,
} from '../../documents/schemas/review-item.schema';
import { SubRiskCategoryItemSchema } from './sub-risk-category-item.schema';

export type OccasionalSubRiskCategoryItemDocument = HydratedDocument<
  OccasionalSubRiskCategoryItemSchema & SubRiskCategoryItemSchema
>;

export class OccasionalSubRiskCategoryItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `조치일`,
    required: true,
    nullable: false,
  })
  takeActionDate: Date;
  @ApiProperty({
    description: `조치자`,
    required: true,
    nullable: false,
  })
  takeActor: TakeActorDocument;
  @ApiProperty({
    description: `조치확인자`,
    required: true,
    nullable: false,
  })
  takeActionChecker: TakeActorDocument;
  @ApiProperty({
    description: `검토내용 리스트. 최대 ${REVIEW_ITEMS_ARRAY_MAX_LENGTH}개 까지 가능.`,
    required: true,
    nullable: false,
  })
  reviewItems: ReviewItemDocument[];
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
    OccasionalSubRiskCategoryItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: OccasionalSubRiskCategoryItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        takeActionDate: {
          type: Date,
          required: true,
          default: Date.now(),
        },
        takeActor: {
          type: TakeActorSchema.getSchema().schema,
          required: true,
        },
        takeActionChecker: {
          type: TakeActorSchema.getSchema().schema,
          required: true,
        },
        reviewItems: {
          type: [ReviewItemSchema.getSchema().schema],
          required: true,
          validate: arrayLengthValidator<ReviewItemDocument>(
            REVIEW_ITEMS_ARRAY_MAX_LENGTH,
          ),
          default: [],
        },
      },
      options,
    );
    return { schema, options };
  };
}
