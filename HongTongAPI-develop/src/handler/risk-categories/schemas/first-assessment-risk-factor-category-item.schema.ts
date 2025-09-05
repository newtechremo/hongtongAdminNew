import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { HydratedDocument, Schema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { RiskLevel } from '../../documents/schemas/first-risk-assessment-document.schema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { RiskFactorCategoryItemSchema } from './risk-factor-category-item.schema';

export type FirstAssessmentRiskFactorCategoryItemDocument = HydratedDocument<
  FirstAssessmentRiskFactorCategoryItemSchema & RiskFactorCategoryItemSchema
>;

export class FirstAssessmentRiskFactorCategoryItemSchema extends RemoBaseSchema {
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
    description: `위험성 수준.${generateGFMTable([
      ['키', '값'],
      // ...getKenAndValueArrayFromEnum(RiskLevel),
    ])}`,
    required: true,
    nullable: false,
    enum: RiskLevel,
  })
  riskLevel: RiskLevel;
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
    FirstAssessmentRiskFactorCategoryItemSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection:
        FirstAssessmentRiskFactorCategoryItemSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        constructionStartDate: {
          type: Date,
          required: true,
        },
        constructionEndDate: { type: Date, required: true },
        riskLevel: {
          type: Number,
          enum: RiskLevel,
          required: true,
          default: RiskLevel.HIGH,
        },
      },
      options,
    );
    return { schema, options };
  };
}
