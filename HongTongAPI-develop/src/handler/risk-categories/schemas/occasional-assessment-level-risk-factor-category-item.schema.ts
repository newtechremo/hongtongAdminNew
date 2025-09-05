import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { RiskLevel } from '../../documents/schemas/first-risk-assessment-document.schema';
import {
  AcceptTargetItemDocument,
  AcceptTargetItemSchema,
} from '../../documents/schemas/accept-target-item.schema';
import { arrayLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { ASSIGN_TEAMS_ARRAY_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';
import { RiskFactorCategoryItemSchema } from './risk-factor-category-item.schema';

export type OccasionalAssessmentLevelRiskFactorCategoryItemDocument =
  HydratedDocument<
    OccasionalAssessmentLevelRiskFactorCategoryItemSchema &
      RiskFactorCategoryItemSchema
  >;

export class OccasionalAssessmentLevelRiskFactorCategoryItemSchema extends RemoBaseSchema {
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
    description: `확인여부. true 면 근로자 확인 대상. false 면 근로자 비확인`,
    required: true,
    nullable: false,
  })
  isAcceptable: boolean;
  @ApiProperty({
    description: `확인 대상 팀 리스트.`,
    required: true,
    nullable: false,
  })
  acceptAssignTeams: AcceptTargetItemDocument[];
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
    OccasionalAssessmentLevelRiskFactorCategoryItemSchema.name.toLowerCase() +
    's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection:
        OccasionalAssessmentLevelRiskFactorCategoryItemSchema.getCollectionName(),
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
          type: Number,
          enum: RiskLevel,
          required: true,
          default: RiskLevel.HIGH,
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
