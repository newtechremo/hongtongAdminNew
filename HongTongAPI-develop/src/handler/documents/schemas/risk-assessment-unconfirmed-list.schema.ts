import { HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  RiskAssessmentCheckUserDocument,
  RiskAssessmentCheckUserSchema,
} from './risk-assessment-check-user.schema';
import { arrayLengthValidator } from '../../../mongo-database/utils/validators/schema-property-validators';
import { RISK_ASSESSMENT_CONFIRM_LIST_LENGTH } from '../../../constants/MongoConstraintConstants';
import {
  RiskAssessmentDocument,
  RiskAssessmentDocumentDocument,
} from './risk-assessment-document.schema';
import {
  SafetyEducationDocument,
  SafetyEducationSchema,
} from '../../safety-educations/schemas/safety-education.schema';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export type RiskAssessmentUnConfirmedListDocument =
  HydratedDocument<RiskAssessmentUnConfirmedListSchema>;

export class RiskAssessmentUnConfirmedListSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `위험성 평가 문서 확인 날짜`,
    required: true,
    nullable: false,
  })
  checkWorkingDate: Date;
  @ApiProperty({
    description: `문서 미확인 유저 리스트`,
    required: true,
    nullable: false,
  })
  unConfirmedUserList: RiskAssessmentCheckUserDocument[];
  @ApiProperty({
    description: `문서 미확인 유저 수. 최소 0, 최대$${RISK_ASSESSMENT_CONFIRM_LIST_LENGTH}`,
    required: true,
    nullable: false,
  })
  count: number;
  @ApiProperty({
    description: `문서`,
    required: true,
    nullable: false,
  })
  document: RiskAssessmentDocumentDocument | SafetyEducationDocument | any;
  @ApiProperty({
    description: `체크리리스트 의 문서 종류.${lineBreakFromMD}
    - ${RiskAssessmentDocument.getCollectionName()} : 위험성평가, TBM
    - ${SafetyEducationSchema.getCollectionName()} : 안전 교육`,
    required: true,
    nullable: false,
    enum: [
      RiskAssessmentDocument.getCollectionName(),
      SafetyEducationSchema.getCollectionName(),
    ],
  })
  onModel: string;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    RiskAssessmentUnConfirmedListSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: RiskAssessmentUnConfirmedListSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        checkWorkingDate: {
          type: Date,
          required: true,
        },
        unConfirmedUserList: {
          type: [RiskAssessmentCheckUserSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayLengthValidator<RiskAssessmentCheckUserDocument>(
            RISK_ASSESSMENT_CONFIRM_LIST_LENGTH,
          ),
        },
        count: {
          type: Number,
          required: true,
          default: 0,
          min: 0,
          max: RISK_ASSESSMENT_CONFIRM_LIST_LENGTH,
        },
        document: {
          type: Schema.Types.ObjectId,
          refPath: 'onModel',
          required: true,
        },
        onModel: {
          type: String,
          required: true,
          enum: [
            RiskAssessmentDocument.getCollectionName(),
            SafetyEducationSchema.getCollectionName(),
          ],
          default: RiskAssessmentDocument.getCollectionName(),
        },
      },
      options,
    );
    schema.index({ checkWorkingDate: -1, document: -1 }, { unique: true });
    schema.index({ checkWorkingDate: -1 });
    return { schema, options };
  };
}
