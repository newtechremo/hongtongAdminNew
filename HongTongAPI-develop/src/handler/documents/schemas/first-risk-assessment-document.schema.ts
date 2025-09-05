import { ApiProperty } from '@nestjs/swagger';
import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  FirstConstructionRiskLevelTypeItemDocument,
  FirstConstructionRiskLevelTypeItemSchema,
} from './first-construction-risk-level-type-item.schema';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import {
  IRiskAssessmentDocument,
  RiskAssessmentDocument,
} from './risk-assessment-document.schema';
import { arrayLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';

export type FirstRiskAssessmentDocumentDocument = HydratedDocument<
  FirstRiskAssessmentDocument & RiskAssessmentDocument
>;

export enum RiskLevelMode {
  Frequency,
  RiskLevel,
}

export enum TBMRiskLevelMode {
  Frequency,
  RiskLevel,
  RiskAssessmentRegister,
  Default,
}

export enum RiskLevel {
  HIGH,
  MIDDLE,
  LOW,
}

export enum RiskFrequency {
  HIGHEST = 5,
  HIGH = 4,
  MIDDLE = 3,
  LOW = 2,
  LOWEST = 1,
}

export enum RiskPriority {
  MAXIMUM = 4,
  LARGE = 3,
  MIDDLE = 2,
  SMALL = 1,
}

export enum AssessmentResultOffset {
  LOW = 6,
  MIDDLE = 14,
  HIGH = 20,
}

export enum RiskGrade {
  LOW = 1,
  MIDDLE = 2,
  HIGH = 3,
}

export interface IFirstRiskAssessmentDocument extends IRiskAssessmentDocument {
  constructionTypes: FirstConstructionRiskLevelTypeItemDocument[];
  riskLevelMode: RiskLevelMode;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export class FirstRiskAssessmentDocument extends RemoBaseSchema {
  @ApiProperty({
    description: '세팅한 위험내용(대분류,소분류,위험요인,개선대책등)리스트',
    required: true,
    nullable: false,
  })
  constructionTypes: FirstConstructionRiskLevelTypeItemDocument[];
  @ApiProperty({
    description: `위험성평가 상중하 인지 빈도강도인지 모드.${lineBreakFromMD}
    - ${RiskLevelMode.RiskLevel} = 상중하
    - ${RiskLevelMode.Frequency} = 빈도강도`,
    required: true,
    nullable: false,
  })
  riskLevelMode: RiskLevelMode;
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
  @ApiProperty({
    description: `삭제 여부`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    FirstRiskAssessmentDocument.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: FirstRiskAssessmentDocument.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        riskLevelMode: {
          type: Number,
          enum: RiskLevelMode,
          required: true,
          default: RiskLevelMode.RiskLevel,
        },
        constructionTypes: {
          type: [FirstConstructionRiskLevelTypeItemSchema.getSchema().schema],
          required: true,
          default: [],
          validate:
            arrayLengthValidator<FirstConstructionRiskLevelTypeItemDocument>(
              FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
            ),
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
