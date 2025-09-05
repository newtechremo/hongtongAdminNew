import { ApiProperty } from '@nestjs/swagger';
import { Document, HydratedDocument, Schema } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import {
  ContractorDocument,
  ContractorSchema,
} from '../../contractors/schemas/contractor.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../../tong-places/schemas/tongPlace.schema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { FirstRiskAssessmentDocument } from './first-risk-assessment-document.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../../partner-companies/schemas/partner-company.schema';
import { OccasionalRiskAssessmentDocument } from './occasional-risk-assessment-document.schema';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../../approval-lines/schemas/approval-line.schema';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RegularRiskAssessmentDocument } from './regular-risk-assessment-document.schema';
import { TBMDocumentSchema } from './tbm-document.schema';
import { WorkPlanForVehicleOperationsDocumentSchema } from './work-plan-for-vehicle-operation-document.schema';
import { RiskAssessmentMeetingRecordDocumentSchema } from './risk-assessment-meeting-record.schema';

export type RiskAssessmentDocumentDocument =
  HydratedDocument<RiskAssessmentDocument>;
export const WorkPlanDocumentDiscriminators = [
  WorkPlanForVehicleOperationsDocumentSchema,
];
export const DocumentDiscriminators = [
  FirstRiskAssessmentDocument,
  OccasionalRiskAssessmentDocument,
  RegularRiskAssessmentDocument,
  TBMDocumentSchema,
  ...WorkPlanDocumentDiscriminators,
  RiskAssessmentMeetingRecordDocumentSchema,
];
const documentKindList = Object.freeze(
  Object.fromEntries(
    DocumentDiscriminators.map((sub) => [
      sub.getCollectionName(),
      sub.getCollectionName(),
    ]),
  ),
);
const workPlanDocumentKindList = Object.freeze(
  Object.fromEntries(
    WorkPlanDocumentDiscriminators.map((sub) => [
      sub.getCollectionName(),
      sub.getCollectionName(),
    ]),
  ),
);

export type RiskAssessmentDocumentKindType = keyof typeof documentKindList;
export type WorkPlanDocumentKindType = keyof typeof workPlanDocumentKindList;
export interface IRiskAssessmentDocument extends Document {
  kind: RiskAssessmentDocumentKindType;
}

export class RiskAssessmentDocument extends RemoBaseSchema {
  @ApiProperty({
    description: '단독 현장 여부. true 면 단독현장.',
    required: true,
    nullable: false,
  })
  isSingleTongPlaceDocument: boolean;
  @ApiProperty({
    description: '세팅한 결제라인 데이터.',
    required: true,
    nullable: false,
  })
  approvalLine: ApprovalLineDocument;
  @ApiProperty({
    description: '작성 유저 이름.',
    required: true,
    nullable: false,
  })
  authorName: string;
  @ApiProperty({
    description: '작성 유저 직책직종.',
    required: false,
    nullable: false,
  })
  jobTitle?: string;
  @ApiProperty({
    description: '문서가 작성된 시공사 단독 현장인 경우 없다.',
    required: false,
    nullable: false,
  })
  contractor?: ContractorDocument;
  @ApiProperty({
    description: '문서가 작성된 협력사. 협력사의 문서인 경우에만 세팅된다.',
    required: false,
    nullable: false,
  })
  partnerCompany?: PartnerCompanyDocument;
  @ApiProperty({
    description: '문서가 작성된 현장',
    required: false,
    nullable: false,
  })
  tongPlace: TongPlaceDocument;
  @ApiProperty({
    description: '문서의 종류.',
    required: true,
    nullable: false,
  })
  kind: string;
  @ApiProperty({
    description: '문서의 작업기간중 시작 시간',
    required: true,
    nullable: false,
  })
  startedAt: Date;
  @ApiProperty({
    description: '문서의 작업기간중 종료 시간',
    required: true,
    nullable: false,
  })
  endedAt: Date;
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
    description: `결제 라인 전부 결제 여부. true 면 모두 결제함.`,
    required: true,
    nullable: false,
  })
  isApproved: boolean;
  // @ApiProperty({
  //   description: `문서의 원본인지 나타내는 여부.`,
  //   required: true,
  //   nullable: false,
  // })
  // isSrcDocument: boolean;
  // @ApiProperty({
  //   description: `문서의 주 작성 언어 코드(default: ko-KR)`,
  //   required: true,
  //   nullable: false,
  // })
  // language: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `삭제 여부`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    RiskAssessmentDocument.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: RiskAssessmentDocument.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      discriminatorKey: 'kind',
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        isSingleTongPlaceDocument: {
          type: Boolean,
          required: true,
          default: false,
        },
        contractor: {
          type: ContractorSchema.getSchema().schema,
          required: false,
        },
        partnerCompany: {
          type: PartnerCompanySchema.getSchema().schema,
          required: false,
        },
        tongPlace: {
          type: TongPlaceSchema.getSchema().schema,
          required: false,
        },
        approvalLine: {
          type: ApprovalLine.getSchema().schema,
          required: true,
        },
        authorName: {
          type: String,
          required: true,
          default: '',
          maxLength: NAME_LENGTH_CONSTANT,
        },
        jobTitle: {
          type: String,
          required: false,
          default: '',
          maxLength: NAME_LENGTH_CONSTANT,
        },
        startedAt: { type: Date, required: true, default: Date.now() },
        endedAt: { type: Date, required: true, default: Date.now() },
        isApproved: { type: Boolean, required: true, default: false },
        // isSrcDocument: { type: Boolean, required: true, default: false },
        // language: {
        //   type: String,
        //   required: true,
        //   default: validMobilePhoneLocaleMap['ko-KR'],
        // },
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options, discriminators: DocumentDiscriminators };
  };
}
