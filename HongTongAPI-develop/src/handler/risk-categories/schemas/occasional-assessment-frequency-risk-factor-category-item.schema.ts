import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { RiskGrade } from '../../documents/schemas/first-risk-assessment-document.schema';
import {
  RiskFrequencyDataDocument,
  RiskFrequencyDataSchema,
} from '../../documents/schemas/risk-frequency-data.schema';
import {
  AcceptTargetItemDocument,
  AcceptTargetItemSchema,
} from '../../documents/schemas/accept-target-item.schema';
import { arrayLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  ACCEPT_TARGET_ITEM_ARRAY_MAX_LENGTH,
  ASSIGN_TEAMS_ARRAY_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { RiskFactorCategoryItemSchema } from './risk-factor-category-item.schema';

export type OccasionalAssessmentFrequencyRiskFactorCategoryItemDocument =
  HydratedDocument<
    OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema &
      RiskFactorCategoryItemSchema
  >;

export class OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `위험성 수준`,
    required: true,
    nullable: false,
  })
  riskLevel: RiskFrequencyDataDocument;
  @ApiProperty({
    description: `위험성 수준 평가등급`,
    required: true,
    nullable: false,
  })
  riskLevelGrade: RiskGrade;
  @ApiProperty({
    description: `개선 후 등급`,
    required: true,
    nullable: false,
  })
  postImprovementRating: RiskFrequencyDataDocument;
  @ApiProperty({
    description: `개선 후 등급 평가 등급`,
    required: true,
    nullable: false,
  })
  postImprovementRatingGrade: RiskGrade;
  @ApiProperty({
    description: `확인 여부.${lineBreakFromMD}
    true 면 근로자 확인 대상 선택.${lineBreakFromMD}
    false 면 근로자 비확인 선택임.`,
    required: true,
    nullable: false,
  })
  isAcceptable: boolean;
  @ApiProperty({
    description: `확인 대상 팀 리스트. 최대 ${ACCEPT_TARGET_ITEM_ARRAY_MAX_LENGTH} 개 까지 가능.`,
    required: true,
    nullable: false,
  })
  acceptAssignTeams: AcceptTargetItemDocument[];
  @ApiProperty({
    description: `작업기간 시작일`,
    required: true,
    nullable: false,
  })
  constructionStartDate: Date;
  @ApiProperty({
    description: `작업기간 종료일`,
    required: true,
    nullable: false,
  })
  constructionEndDate: Date;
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
    OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema.name.toLowerCase() +
    's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection:
        OccasionalAssessmentFrequencyRiskFactorCategoryItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        riskLevel: {
          type: RiskFrequencyDataSchema.getSchema().schema,
          required: true,
        },
        riskLevelGrade: {
          type: Number,
          enum: RiskGrade,
          required: true,
        },
        postImprovementRating: {
          type: RiskFrequencyDataSchema.getSchema().schema,
          required: true,
        },
        postImprovementRatingGrade: {
          type: Number,
          enum: RiskGrade,
          required: true,
        },
        isAcceptable: {
          type: Boolean,
          required: true,
          default: false,
        },
        acceptAssignTeams: {
          type: [AcceptTargetItemSchema.getSchema().schema],
          required: function () {
            return this.isAcceptable;
          },
          validate: arrayLengthValidator<AcceptTargetItemDocument>(
            ASSIGN_TEAMS_ARRAY_MAX_LENGTH,
          ),
          default: [],
        },
      },
      options,
    );
    return { schema, options };
  };
}
