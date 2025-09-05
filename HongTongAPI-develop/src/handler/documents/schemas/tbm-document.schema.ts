import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { ApiProperty } from '@nestjs/swagger';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema, Types } from 'mongoose';
import { TBMRiskLevelMode } from './first-risk-assessment-document.schema';
import {
  ConstructionTypeItemDocument,
  ConstructionTypeItemSchema,
} from './construction-type-item.schema';
import {
  arrayLengthValidator,
  arrayMinMaxLengthValidator,
} from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  OTHER_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
  TBM_ETC_DESCRIPTION_MAX_LENGTH,
  TBM_IMAGES_LIST_LENGTH,
  TBM_TASK_DESCRIPTION_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { TakeActionResultItemDocument } from './take-action-result-item.schema';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from './simple-text-item-schema';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import {
  IRiskAssessmentDocument,
  RiskAssessmentDocument,
} from './risk-assessment-document.schema';

export type TBMDocument = HydratedDocument<
  TBMDocumentSchema & RiskAssessmentDocument
>;

export interface ITBMDocument extends IRiskAssessmentDocument {
  sourceRiskAssessmentDocumentId?: Types.ObjectId & RiskAssessmentDocument;
  constructionTypes?: Types.DocumentArray<ConstructionTypeItemDocument>;
  riskLevelMode: TBMRiskLevelMode;
  workingDay: Date;
  taskDescription: string;
  riskFactor?: string;
  safetyMeasure?: string;
  notes?: Types.DocumentArray<SimpleTextItemDocument>;
  aChaAccidents?: Types.DocumentArray<SimpleTextItemDocument>;
  tbmImages?: Array<string>;
  etcDescription?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export class TBMDocumentSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `TBM 작성시 위험성 평가 불러오기로 작성된 경우 위험성 평가의 문서 _id(ObjectId)`,
    required: false,
    nullable: false,
  })
  sourceRiskAssessmentDocumentId?: Types.ObjectId & RiskAssessmentDocument;
  @ApiProperty({
    description: `TBM 종류(위험성평가 안불러온거 혹은 불러온거에 따라) 위험성평가 종류. 상중하 인지 빈도강도인지 모드.${lineBreakFromMD}
    - ${TBMRiskLevelMode.RiskLevel} = 상중하
    - ${TBMRiskLevelMode.Frequency} = 빈도강도
    - ${TBMRiskLevelMode.RiskAssessmentRegister} = 위험성평가 등록부
    - ${TBMRiskLevelMode.Default} = 위험성평가 안불러오고 그냥 작성.`,
    required: true,
    nullable: false,
  })
  riskLevelMode: TBMRiskLevelMode;
  @ApiProperty({
    description: `TBM 작성일. Default 는 작성 시점.`,
    required: true,
    nullable: false,
  })
  workingDay: Date;
  @ApiProperty({
    description: `TBM 작업 내용`,
    required: false,
    nullable: false,
  })
  taskDescription?: string;
  @ApiProperty({
    description: `TBM 위험요인`,
    required: false,
    nullable: false,
  })
  riskFactor?: string;
  @ApiProperty({
    description: `TBM 안전 대책`,
    required: false,
    nullable: false,
  })
  safetyMeasure?: string;
  @ApiProperty({
    description: `TBM 작업공종 리스트(위험성평가 불러오기시).`,
    required: false,
    nullable: false,
  })
  constructionTypes?: Types.DocumentArray<ConstructionTypeItemDocument>;
  @ApiProperty({
    description: `TBM 비고 리스트.`,
    required: false,
    nullable: false,
  })
  notes?: Types.DocumentArray<SimpleTextItemDocument>;
  @ApiProperty({
    description: `TBM 아차사고 리스트. ${lineBreakFromMD}
    위험성평가 불러오기한경우는 위험성평가 문서의 optionalInformation 에 있는 아차사고가 들어감.${lineBreakFromMD}
    그 외에는 만들기에서 아차사고 사용 선택 후 입력한 내용들이 들어감.`,
    required: false,
    nullable: false,
  })
  aChaAccidents?: Types.DocumentArray<SimpleTextItemDocument>;
  @ApiProperty({
    description: `TBM 사진 URL 리스트. 최대 ${TBM_IMAGES_LIST_LENGTH}개`,
    required: false,
    nullable: false,
  })
  tbmImages?: Array<string>;

  @ApiProperty({
    description: `TBM 기타 내용. ${TBM_ETC_DESCRIPTION_MAX_LENGTH} 자 제한${lineBreakFromMD}
    제103조(안전교육) ① 법 제64조제1항제2호 또는 제3호에 따른 분야별 안전관리책임자 또는 안전관리담당자는 법 제65조에 따른 안전교육을 당일 공사작업자를 대상으로 매일 공사 착수 전에 실시하여야 한다.${lineBreakFromMD}
② 제1항에 따른 안전교육은 당일 작업의 공법 이해, 시공상세도면에 따른 세부 시공순서 및 시공기술상의 주의사항 등을 포함하여야 한다.${lineBreakFromMD}
③ 건설사업자와 주택건설등록업자는 제1항에 따른 안전교육 내용을 기록ㆍ관리해야 하며, 공사 준공 후 발주청에 관계 서류와 함께 제출해야 한다.${lineBreakFromMD}
개정 2020. 1. 7.${lineBreakFromMD}
 제103조의2(일요일 건설공사 시행 제한의 예외) 법 제65조의2 본문에서 “긴급 보수ㆍ보강 공사 등 대통령령으로 정하는 경우”란 다음 각 호의 어느 하나에 해당하는 경우를 말한다.${lineBreakFromMD}
1. 사고ㆍ재해의 복구 및 예방과 안전 확보를 위하여 긴급 보수ㆍ보강 공사가 필요한 경우${lineBreakFromMD}
2. 날씨ㆍ감염병 등 환경조건에 따라 작업일수가 부족하여 추가 작업이 필요한 경우${lineBreakFromMD}
3. 교통ㆍ환경 등의 문제로 평일 공사 시행이 어려운 경우${lineBreakFromMD}
4. 공법ㆍ공사의 특성상 연속적인 시공이 필요한 경우${lineBreakFromMD}
5. 민원, 소송, 보상 문제 등 건설사업자의 귀책사유가 아닌 외부 요인으로 인하여 공정이 지연된 경우${lineBreakFromMD}
6. 도서ㆍ산간벽지 등 낙후지역의 10일 미만의 단기공사로서 짧은 시일 내에 공사를 마칠 필요성이 크다고 인정되는 경우${lineBreakFromMD}
본조신설 2020. 12. 8${lineBreakFromMD}
`,
    required: false,
    nullable: false,
  })
  etcDescription?: string;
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
  static getCollectionName = () => TBMDocumentSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: TBMDocumentSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        sourceRiskAssessmentDocumentId: {
          type: Schema.Types.ObjectId,
          required: false,
        },
        riskLevelMode: {
          type: Number,
          enum: TBMRiskLevelMode,
          required: true,
          default: TBMRiskLevelMode.Default,
        },
        workingDay: {
          type: Date,
          required: true,
          default: Date.now(),
        },
        constructionTypes: {
          type: [ConstructionTypeItemSchema.getSchema().schema],
          required: false,
          default: [],
          validate: arrayMinMaxLengthValidator<ConstructionTypeItemDocument>(
            0,
            OTHER_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
          ),
        },
        taskDescription: {
          type: String,
          required: false,
          minLength: 1,
          maxLength: TBM_TASK_DESCRIPTION_MAX_LENGTH,
        },
        riskFactor: {
          type: String,
          required: false,
          minLength: 1,
          maxLength: TBM_TASK_DESCRIPTION_MAX_LENGTH,
        },
        safetyMeasure: {
          type: String,
          required: false,
          minLength: 1,
          maxLength: TBM_TASK_DESCRIPTION_MAX_LENGTH,
        },
        notes: {
          type: [SimpleTextItemSchema.getSchema().schema],
          required: false,
          validate: arrayLengthValidator<SimpleTextItemDocument>(
            A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
          ),
          default: [],
        },
        aChaAccidents: {
          type: [SimpleTextItemSchema.getSchema().schema],
          required: false,
          validate: arrayLengthValidator<SimpleTextItemDocument>(
            A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
          ),
          default: [],
        },
        tbmImages: {
          type: [String],
          required: false,
          default: [],
          validate: arrayMinMaxLengthValidator<TakeActionResultItemDocument>(
            0,
            TBM_IMAGES_LIST_LENGTH,
          ),
        },
        deletedAt: { type: Date, required: false },
        etcDescription: {
          type: String,
          required: false,
          default: '',
          maxLength: TBM_ETC_DESCRIPTION_MAX_LENGTH,
        },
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
