import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema } from 'mongoose';
import { RiskLevelMode } from './first-risk-assessment-document.schema';
import {
  IRiskAssessmentDocument,
  RiskAssessmentDocument,
} from './risk-assessment-document.schema';
import {
  ConstructionTypeItemDocument,
  ConstructionTypeItemSchema,
} from './construction-type-item.schema';
import {
  OptionalInformationItemDocument,
  OptionalInformationItemSchema,
} from './optional-information-item.schema';
import { arrayMinMaxLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  AdditionalRiskFactorItemDocument,
  AdditionalRiskFactorItemSchema,
} from './additional-risk-factor-item.schema';
import {
  TakeActionResultItemDocument,
  TakeActionResultItemSchema,
} from './take-action-result-item.schema';
import { OTHER_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';

export type OccasionalRiskAssessmentDocumentDocument = HydratedDocument<
  OccasionalRiskAssessmentDocument & RiskAssessmentDocument
>;

export interface IOccasionalRiskAssessmentDocument
  extends IRiskAssessmentDocument {
  constructionTypes: ConstructionTypeItemDocument[];
  riskLevelMode: RiskLevelMode;
  optionalInformation?: OptionalInformationItemDocument;
  additionalRiskFactors?: AdditionalRiskFactorItemDocument[];
  takeActionResultItems?: TakeActionResultItemDocument[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export class OccasionalRiskAssessmentDocument extends RemoBaseSchema {
  @ApiProperty({
    description: '세팅한 위험내용(대분류,소분류,위험요인,개선대책등)리스트',
    required: true,
    nullable: false,
  })
  constructionTypes: ConstructionTypeItemDocument[];
  @ApiProperty({
    description: `위험성평가 상중하 인지 빈도강도인지 모드.${lineBreakFromMD}
    - ${RiskLevelMode.RiskLevel} = 상중하
    - ${RiskLevelMode.Frequency} = 빈도강도`,
    required: true,
    nullable: false,
  })
  riskLevelMode: RiskLevelMode;
  @ApiProperty({
    description: '세팅한 선택정보 입력',
    required: true,
    nullable: false,
  })
  optionalInformation?: OptionalInformationItemDocument;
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
    OccasionalRiskAssessmentDocument.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: OccasionalRiskAssessmentDocument.getCollectionName(),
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
          type: [ConstructionTypeItemSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayMinMaxLengthValidator<ConstructionTypeItemDocument>(
            1,
            OTHER_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
          ),
        },
        optionalInformation: {
          type: OptionalInformationItemSchema.getSchema().schema,
          required: false,
        },
        additionalRiskFactors: {
          type: [AdditionalRiskFactorItemSchema.getSchema().schema],
          required: false,
          default: [],
          validate:
            arrayMinMaxLengthValidator<AdditionalRiskFactorItemDocument>(0, 10),
        },
        takeActionResultItems: {
          type: [TakeActionResultItemSchema.getSchema().schema],
          required: false,
          default: [],
          validate: arrayMinMaxLengthValidator<TakeActionResultItemDocument>(
            0,
            10,
          ),
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    const constructionTypes = schema.path('constructionTypes') as any;
    const subArrayDiscriminators =
      ConstructionTypeItemSchema.getSchema().discriminators;
    subArrayDiscriminators.forEach((subSchema: any) => {
      constructionTypes.discriminator(
        subSchema.getCollectionName(),
        subSchema.getSchema().schema,
      );
    });
    return { schema, options };
  };
}
