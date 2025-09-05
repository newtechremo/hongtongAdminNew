import { ApiProperty } from '@nestjs/swagger';
import { HydratedDocument, Schema, Types } from 'mongoose';
import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import {
  DOCUMENT_ATTACHMENT_MAX_LENGTH,
  FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
  WORK_PLAN_ACTOR_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { TITLE_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import {
  arrayLengthValidator,
  arrayMinMaxLengthValidator,
} from '../../../mongo-database/utils/validators/schema-property-validators';
import { getKeyAndValueArrayFromIntegerKeyEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../../files/schemas/default-file.schema';
import {
  WORK_PLAN_WORKING_CATEGORY_ENUM,
  WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER,
  WorkPlanWorkingCategoryType,
} from '../enum/document-type.enum';
import {
  PreliminaryResearchItemDocument,
  PreliminaryResearchItemSchema,
} from './preliminary-research-item.schema';
import {
  IRiskAssessmentDocument,
  RiskAssessmentDocument,
} from './risk-assessment-document.schema';
import {
  WorkPlanActorDocument,
  WorkPlanActorSchema,
} from './work-plan-actor.schema';
import { WorkSafetyCheckItemDocument } from './work-safety-check-item.schema';
import {
  WorkSafetyCheckListDocument,
  WorkSafetyCheckListSchema,
} from './work-safety-check-list.schema';

export type WorkPlanForVehicleOperationsDocument = HydratedDocument<
  WorkPlanForVehicleOperationsDocumentSchema & RiskAssessmentDocument
>;
export interface IWorkPlanForVehicleOperationsDocument
  extends IRiskAssessmentDocument {
  workingCategory: string;
  workingName: string;
  workingPlace: string;
  workerCount: number;
  isSettled: boolean;
  operatingState: number;
  operators:
    | Types.DocumentArray<WorkPlanActorDocument>
    | Array<WorkPlanActorDocument>;
  flaggers:
    | Types.DocumentArray<WorkPlanActorDocument>
    | Array<WorkPlanActorDocument>;
  preliminaryResearch?: PreliminaryResearchItemDocument;
  machineEquipmentSpecifications?: PreliminaryResearchItemDocument;
  workplaceSafetyChecklist:
    | Types.DocumentArray<WorkSafetyCheckItemDocument>
    | Array<WorkSafetyCheckItemDocument>;
  operatingPathAndMethod?: PreliminaryResearchItemDocument;
  attachments?:
    | Types.DocumentArray<DefaultFileDocument>
    | Array<DefaultFileDocument>
    | any;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}
export class WorkPlanForVehicleOperationsDocumentSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `작업 계획서 작업 구분.
    ${generateGFMTable([
      ['값', '설명'],
      ...getKeyAndValueArrayFromIntegerKeyEnum(
        WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER,
      ),
    ])}`,
    required: true,
    nullable: false,
  })
  workingCategory: WorkPlanWorkingCategoryType;
  @ApiProperty({
    description: `작업 계획서 작업명.${TITLE_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  workingName: string;
  @ApiProperty({
    description: `작업 계획서 작업장소 텍스트.${TITLE_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  workingPlace: string;
  @ApiProperty({
    description: `작업 계획서 작업자 수.`,
    required: true,
    nullable: false,
  })
  workerCount: number;
  @ApiProperty({
    description: `작업 계획서 확정 여부(운전수들이 전부 확정 되었을 때 확정상태로 변경됨. 신호수랑은 상관 없음.)
    확정된 운전수들은 정보만 수정 가능하며 삭제는 가능하다.단 1개 이상은 무조건 있어야함.
    확정되면 true, 예비 미확정은 false 이다.`,
  })
  isSettled: boolean;
  @ApiProperty({
    description: `작업 계획서 상태(정렬용). default = 0`,
    required: true,
    nullable: false,
  })
  operatingState: number;
  @ApiProperty({
    description: `작업 계획서 운전원 리스트(확정된 운전수들은 정보만 수정 가능하며 삭제는 가능하다.단 1개 이상은 무조건 있어야함.)`,
    required: true,
    nullable: false,
  })
  operators:
    | Types.DocumentArray<WorkPlanActorDocument>
    | Array<WorkPlanActorDocument>;
  @ApiProperty({
    description: `작업 계획서 유도자 리스트(확정된 유도자들은 정보만 수정 가능하며 삭제는 가능하다.단 1개 이상은 무조건 있어야함.)`,
    required: true,
    nullable: false,
  })
  flaggers:
    | Types.DocumentArray<WorkPlanActorDocument>
    | Array<WorkPlanActorDocument>;
  @ApiProperty({
    description: `작업 계획서 사전조사 내용`,
    required: false,
    nullable: false,
  })
  preliminaryResearch?: PreliminaryResearchItemDocument;
  @ApiProperty({
    description: `작업 계획서 기계장비재원`,
    required: false,
    nullable: false,
  })
  machineEquipmentSpecifications?: PreliminaryResearchItemDocument;
  @ApiProperty({
    description: `작업 계획서 작업안전점검표`,
    required: true,
    nullable: false,
  })
  workplaceSafetyCheckList:
    | Types.DocumentArray<WorkSafetyCheckListDocument>
    | Array<WorkSafetyCheckListDocument>;

  @ApiProperty({
    description: `작업 계획서 운행경로 및 방법`,
    required: false,
    nullable: false,
  })
  operatingPathAndMethod?: PreliminaryResearchItemDocument;

  @ApiProperty({
    description: `첨부파일 리스트. 최대 ${DOCUMENT_ATTACHMENT_MAX_LENGTH}개`,
    required: false,
    nullable: false,
  })
  attachments?:
    | Types.DocumentArray<DefaultFileDocument>
    | Array<DefaultFileDocument>
    | any;
  static getModelInjectName = (): string => `${this.name}.model`;
  static getCollectionName = () =>
    WorkPlanForVehicleOperationsDocumentSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection:
        WorkPlanForVehicleOperationsDocumentSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        workingCategory: {
          type: Number,
          required: true,
          default: WORK_PLAN_WORKING_CATEGORY_ENUM.GENERAL,
          validate: {
            validator: Number.isInteger,
            message: (props: any) => `${props.value} is not an integer!`,
          },
        },
        workingName: {
          type: String,
          required: true,
          default: '',
          maxLength: TITLE_LENGTH_CONSTANT,
        },
        workingPlace: {
          type: String,
          required: true,
          default: '',
          maxLength: TITLE_LENGTH_CONSTANT,
        },
        workerCount: {
          type: Number,
          required: true,
          default: 0,
          validate: {
            validator: Number.isInteger,
            message: (props: any) => `${props.value} is not an integer!`,
          },
        },
        isSettled: {
          type: Boolean,
          required: true,
          default: false,
        },
        operatingState: {
          type: Number,
          required: true,
          default: 0,
          validate: {
            validator: Number.isInteger,
            message: (props: any) => `${props.value} is not an integer!`,
          },
        },
        operators: {
          type: [WorkPlanActorSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayMinMaxLengthValidator<WorkPlanActorDocument>(
            1,
            WORK_PLAN_ACTOR_MAX_LENGTH,
          ),
        },
        flaggers: {
          type: [WorkPlanActorSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayMinMaxLengthValidator<WorkPlanActorDocument>(
            1,
            WORK_PLAN_ACTOR_MAX_LENGTH,
          ),
        },
        preliminaryResearch: {
          type: PreliminaryResearchItemSchema.getSchema().schema,
          required: false,
        },
        machineEquipmentSpecifications: {
          type: PreliminaryResearchItemSchema.getSchema().schema,
          required: false,
        },
        workplaceSafetyCheckList: {
          type: [WorkSafetyCheckListSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayLengthValidator<WorkSafetyCheckListDocument>(
            FIRST_RISK_ASSESSMENTS_CONSTRUCTION_TYPES_ARRAY_MAX_LENGTH,
          ),
        },
        operatingPathAndMethod: {
          type: PreliminaryResearchItemSchema.getSchema().schema,
          required: false,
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
      },
      options,
    );
    return { schema, options };
  };
}
