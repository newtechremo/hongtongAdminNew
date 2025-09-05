import { ApiProperty } from '@nestjs/swagger';
import { HydratedDocument, Schema, Types } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH,
  RISK_ASSESSMENT_MEETING_RECORD_MEETING_DESCRIPTION_MAX_LENGTH,
  RISK_ASSESSMENT_MEETING_RECORD_MEETING_PLACE_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  arrayLengthValidator,
  arrayMinMaxLengthValidator,
} from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../../files/schemas/default-file.schema';
import {
  IRiskAssessmentDocument,
  RiskAssessmentDocument,
} from './risk-assessment-document.schema';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from './simple-text-item-schema';

export type RiskAssessmentMeetingRecordDocument = HydratedDocument<
  RiskAssessmentMeetingRecordDocumentSchema & RiskAssessmentDocument
>;

export interface IRiskAssessmentMeetingRecordDocument
  extends IRiskAssessmentDocument {
  meetingPlaceName: string;
  description: string;
  notes?:
    | Types.DocumentArray<SimpleTextItemDocument>
    | Array<SimpleTextItemDocument>;
  files: Types.Array<DefaultFileDocument> | Array<DefaultFileDocument>;
  attachments?:
    | Types.DocumentArray<DefaultFileDocument>
    | Array<DefaultFileDocument>
    | any;
  meetingDay: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export class RiskAssessmentMeetingRecordDocumentSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `회의 장소 이름 텍스트.`,
    required: true,
    nullable: false,
  })
  meetingPlaceName: string;
  @ApiProperty({
    description: `회의 내용 텍스트.`,
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: `비고 리스트.`,
    required: false,
    nullable: false,
  })
  notes?:
    | Types.DocumentArray<SimpleTextItemDocument>
    | Array<SimpleTextItemDocument>;
  @ApiProperty({
    description: `회의 파일 리스트.${RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH} 개 제한.`,
    required: true,
    nullable: false,
  })
  files: Types.Array<DefaultFileDocument> | Array<DefaultFileDocument>;
  @ApiProperty({
    description: `첨부파일 리스트. 최대 ${DOCUMENT_ATTACHMENT_MAX_LENGTH}개`,
    required: false,
    nullable: false,
  })
  attachments?:
    | Types.DocumentArray<DefaultFileDocument>
    | Array<DefaultFileDocument>
    | any;
  @ApiProperty({
    description: `회의 날짜`,
    required: true,
    nullable: false,
  })
  meetingDay: Date;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    RiskAssessmentMeetingRecordDocumentSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: RiskAssessmentMeetingRecordDocumentSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        meetingPlaceName: {
          type: String,
          required: true,
          default: '',
          maxLength: RISK_ASSESSMENT_MEETING_RECORD_MEETING_PLACE_MAX_LENGTH,
        },
        description: {
          type: String,
          required: false,
          default: '',
          maxLength:
            RISK_ASSESSMENT_MEETING_RECORD_MEETING_DESCRIPTION_MAX_LENGTH,
        },
        files: {
          type: [DefaultFileSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayLengthValidator<DefaultFileDocument>(
            RISK_ASSESSMENT_MEETING_RECORD_FILES_MAX_LENGTH,
          ),
        },
        attachments: {
          type: [DefaultFileSchema.getSchema().schema],
          required: false,
          default: [],
          validate: arrayMinMaxLengthValidator(
            0,
            DOCUMENT_ATTACHMENT_MAX_LENGTH,
          ),
        },
        notes: {
          type: [SimpleTextItemSchema.getSchema().schema],
          required: false,
          validate: arrayLengthValidator<SimpleTextItemDocument>(
            A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
          ),
          default: [],
        },
        meetingDay: {
          type: Date,
          required: true,
          default: Date.now(),
        },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
