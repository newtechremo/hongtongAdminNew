import { ApiProperty } from '@nestjs/swagger';
import { HydratedDocument, Schema, Types } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import {
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  SAFETY_EDUCATION_IMAGES_LIST_LENGTH,
  SAFETY_EDUCATION_META_DATA_MAX_LENGTH,
  SAFETY_EDUCATION_META_DATA_MIN_LENGTH,
  SAFETY_EDUCATION_NOTE_LENGTH,
  SAFETY_EDUCATION_TIME_MAX_LENGTH,
  SAFETY_EDUCATION_TIME_MIN_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import {
  NAME_LENGTH_CONSTANT,
  SAFETY_EDUCATION_USER_INPUT_EDUCATION_CATEGORY_MAX_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  arrayLengthValidator,
  arrayMinMaxLengthValidator,
} from '../../../mongo-database/utils/validators/schema-property-validators';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  ApprovalLine,
  ApprovalLineDocument,
} from '../../approval-lines/schemas/approval-line.schema';
import {
  ContractorDocument,
  ContractorSchema,
} from '../../contractors/schemas/contractor.schema';
import {
  SimpleTextItemDocument,
  SimpleTextItemSchema,
} from '../../documents/schemas/simple-text-item-schema';
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../../files/schemas/default-file.schema';
import {
  PartnerCompanyDocument,
  PartnerCompanySchema,
} from '../../partner-companies/schemas/partner-company.schema';
import {
  TongPlaceDocument,
  TongPlaceSchema,
} from '../../tong-places/schemas/tongPlace.schema';
import {
  SAFETY_EDUCATION_CATEGORY,
  SafetyEducationCategoryType,
} from '../enum/safety-education-category.enum';
import {
  SAFETY_EDUCATION_METHOD,
  SAFETY_EDUCATION_METHOD_SWAGGER,
  SafetyEducationMethodType,
} from '../enum/safety-education-method.enum';
import {
  SafetyEducationMetaDataDocument,
  SafetyEducationMetaDataSchema,
} from './safety-education-meta-data.schema';
import {
  SafetyEducationTimeDocument,
  SafetyEducationTimeSchema,
} from './safety-education-time.schema';

export type SafetyEducationDocument = HydratedDocument<SafetyEducationSchema>;

export class SafetyEducationSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `문서가 작성된 시공사`,
    required: false,
    nullable: false,
  })
  contractor?: ContractorDocument;
  @ApiProperty({
    description: `문서가 작성된 협력사`,
    required: false,
    nullable: false,
  })
  partnerCompany?: PartnerCompanyDocument;
  @ApiProperty({
    description: `문서가 작성된 현장`,
    required: false,
    nullable: false,
  })
  tongPlace: TongPlaceDocument;
  @ApiProperty({
    description: `세팅한 결제라인 데이터`,
    required: true,
    nullable: false,
  })
  approvalLine: ApprovalLineDocument;
  @ApiProperty({
    description: `작성 유저 이름`,
    required: true,
    nullable: false,
  })
  authorName: string;
  @ApiProperty({
    description: `작성 유저 직책직종문자열`,
    required: false,
    nullable: false,
  })
  jobTitle: string;
  @ApiProperty({
    description: `교육 시간`,
    required: true,
    nullable: false,
  })
  educationTimes: Types.DocumentArray<SafetyEducationTimeDocument>;
  @ApiProperty({
    description: `결제 여부.(결제라인에서 한명이라도 결제 안된 경우는 false)`,
    required: true,
    nullable: false,
  })
  isApproved: boolean;
  @ApiProperty({
    description: `교육구분 ${generateGFMTable([
      ['키, 설명'],
      ...getKenAndValueArrayFromEnum(SAFETY_EDUCATION_CATEGORY),
    ])}`,
    required: true,
    nullable: false,
  })
  educationCategory: SafetyEducationCategoryType;
  @ApiProperty({
    description: `교육구분 항목`,
    required: true,
    nullable: false,
  })
  educationCategorySub: string;
  @ApiProperty({
    description: `직접 입력한 교육 구분`,
    required: false,
    nullable: false,
  })
  userInputEducationCategory?: string;
  @ApiProperty({
    description: `교육 일자`,
    required: true,
    nullable: false,
  })
  educationDate: Date;
  @ApiProperty({
    description: `특별 교육일 때 사용자가 선택한 메타데이터 리스트`,
    required: false,
    nullable: false,
  })
  safetyEducationMetaData:
    | Types.DocumentArray<SafetyEducationMetaDataDocument>
    | Array<SafetyEducationMetaDataDocument>
    | any;
  @ApiProperty({
    description: `교육 대상`,
    required: true,
    nullable: false,
  })
  educationTarget: string;
  @ApiProperty({
    description: `교육 주관 (강사)`,
    required: true,
    nullable: false,
  })
  educationInstructor: string;
  @ApiProperty({
    description: `대상 공종`,
    required: true,
    nullable: false,
  })
  targetTypeOfWork: string;
  @ApiProperty({
    description: `교육 내용`,
    required: true,
    nullable: false,
  })
  educationContent: string;
  @ApiProperty({
    description: `교육 방식${lineBreakFromMD}
    ${generateGFMTable([
      ['키, 설명'],
      ...getKenAndValueArrayFromEnum(SAFETY_EDUCATION_METHOD_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
  })
  educationalMethod: SafetyEducationMethodType;
  @ApiProperty({
    description: `교육 장소 최대 ${NAME_LENGTH_CONSTANT} 자`,
    required: true,
    nullable: false,
  })
  placeOfEducation: string;
  @ApiProperty({
    description: `비고 리스트`,
    required: false,
    nullable: false,
  })
  notes?:
    | Types.DocumentArray<SimpleTextItemDocument>
    | Array<SimpleTextItemDocument>
    | any;
  @ApiProperty({
    description: `안전교육 사진 URL 리스트. 최대 ${SAFETY_EDUCATION_IMAGES_LIST_LENGTH}개`,
    required: false,
    nullable: false,
  })
  safetyEducationImages?: Array<string>;
  @ApiProperty({
    description: `안전교육 첨부파일 리스트. 최대 ${DOCUMENT_ATTACHMENT_MAX_LENGTH}개`,
    required: false,
    nullable: false,
  })
  attachments?:
    | Types.DocumentArray<DefaultFileDocument>
    | Array<DefaultFileDocument>
    | any;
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
    description: `삭제일`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date;

  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    SafetyEducationSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: SafetyEducationSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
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
          required: true,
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
        safetyEducationMetaData: {
          type: [SafetyEducationMetaDataSchema.getSchema().schema],
          required: false,
          default: [],
          validate: arrayMinMaxLengthValidator<SafetyEducationMetaDataSchema>(
            SAFETY_EDUCATION_META_DATA_MIN_LENGTH,
            SAFETY_EDUCATION_META_DATA_MAX_LENGTH,
          ),
        },
        isApproved: {
          type: Boolean,
          required: true,
          default: false,
        },
        educationalMethod: {
          type: String,
          required: false,
          enum: SAFETY_EDUCATION_METHOD,
          default: SAFETY_EDUCATION_METHOD.LECTURE,
        },
        placeOfEducation: {
          type: String,
          required: false,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        educationCategory: {
          type: String,
          required: true,
          default: SAFETY_EDUCATION_CATEGORY.DEFAULT,
        },
        educationCategorySub: {
          type: String,
          required: false,
        },
        userInputEducationCategory: {
          type: String,
          required: false,
          maxLength:
            SAFETY_EDUCATION_USER_INPUT_EDUCATION_CATEGORY_MAX_LENGTH_CONSTANT,
        },
        educationDate: {
          type: Date,
          required: true,
        },
        educationTimes: {
          type: [SafetyEducationTimeSchema.getSchema().schema],
          required: false,
          validate: arrayMinMaxLengthValidator<SafetyEducationTimeSchema>(
            SAFETY_EDUCATION_TIME_MIN_LENGTH,
            SAFETY_EDUCATION_TIME_MAX_LENGTH,
          ),
        },
        educationTarget: {
          type: String,
          required: true,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        educationInstructor: {
          type: String,
          required: true,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        targetTypeOfWork: {
          type: String,
          required: true,
          maxLength: NAME_LENGTH_CONSTANT,
        },
        educationContent: {
          type: String,
          required: true,
        },
        notes: {
          type: [SimpleTextItemSchema.getSchema().schema],
          required: false,
          validate: arrayLengthValidator<SimpleTextItemSchema>(
            SAFETY_EDUCATION_NOTE_LENGTH,
          ),
          default: [],
        },
        safetyEducationImages: {
          type: [String],
          required: false,
          default: [],
          validate: arrayMinMaxLengthValidator(
            0,
            SAFETY_EDUCATION_IMAGES_LIST_LENGTH,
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
        deletedAt: { type: Date, required: false },
      },
      options,
    );
    return { schema, options };
  };
}
