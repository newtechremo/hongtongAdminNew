import { RemoBaseSchema } from '../../../base/remoBaseSchema';
import { RemoBaseGetSchemaReturnType } from '../../../mongo-database/mongodb.module';
import { HydratedDocument, Schema, Types } from 'mongoose';
import ValidatorJS from 'validator';
import {
  DefaultFileDocument,
  DefaultFileSchema,
} from '../../files/schemas/default-file.schema';
import {
  arrayLengthValidator,
  uuidValidator,
} from '../../../mongo-database/utils/validators/schema-property-validators';
import {
  JOB_TITLE_TEXT_MAX_LENGTH,
  USER_NAME_TEXT_MAX_LENGTH,
  WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { ApiProperty } from '@nestjs/swagger';
import {
  WORK_PLAN_ACTOR_CATEGORY_ENUM,
  WORK_PLAN_ACTOR_CATEGORY_SWAGGER,
  WorkPlanActorCategoryType,
} from '../enum/document-type.enum';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

export type WorkPlanActorDocument = HydratedDocument<WorkPlanActorSchema>;
export class WorkPlanActorSchema extends RemoBaseSchema {
  @ApiProperty({
    description: `작업계획서 유저 정보 구분(운전원, 유도자, ..., etc)
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(WORK_PLAN_ACTOR_CATEGORY_SWAGGER),
    ])}`,
    required: true,
    nullable: false,
    enum: WORK_PLAN_ACTOR_CATEGORY_ENUM,
  })
  category: WorkPlanActorCategoryType;

  @ApiProperty({
    description: `사용자 uuid. isSettled 가 false 일 때는 세팅하지 않은 상태 일 수 있다. 단 isSettled true 로 확정 상태로 변경 할 때는 무조건 세팅 되도록 한다.`,
    required: false,
    nullable: false,
  })
  userUUID?: string;
  @ApiProperty({
    description: `사용자 전화 번호.`,
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description:
      "핸드폰 지역코드. one of ['am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW']",
    required: true,
    nullable: false,
  })
  locale: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description:
      '대상자 정보 확정 여부. true 면 확정.(ex: 운전원 확정) true 로 세팅 될 때는 userUUID 도 세팅되도록 한다.',
    required: true,
    nullable: false,
  })
  isSettled: boolean;
  @ApiProperty({
    description: `유저 이름. ${USER_NAME_TEXT_MAX_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `유저 소속 텍스트.`,
    required: true,
    nullable: false,
  })
  affiliatedCompany: string;
  @ApiProperty({
    description: `유저 직책 직종 텍스트. ${JOB_TITLE_TEXT_MAX_LENGTH} 자 제한.`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
  @ApiProperty({
    description: `유저 자격/면허증 파일 리스트.${WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH} 개 제한.`,
    required: true,
    nullable: false,
  })
  certificationImages:
    | Types.Array<DefaultFileDocument>
    | Array<DefaultFileDocument>;
  @ApiProperty({
    description: `유저 교육이수증 파일 리스트.${WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH} 개 제한.`,
    required: true,
    nullable: false,
  })
  certificateOfCompletionImages:
    | Types.Array<DefaultFileDocument>
    | Array<DefaultFileDocument>;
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
  static getCollectionName = () => WorkPlanActorSchema.name.toLowerCase() + 's';
  static getSchema = (): RemoBaseGetSchemaReturnType => {
    const options = {
      collection: WorkPlanActorSchema.getCollectionName(),
      autoCreate: true,
      autoIndex: true,
      timestamps: {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
      },
    };
    const schema = new Schema(
      {
        category: {
          type: String,
          required: true,
        },
        userUUID: {
          type: String,
          required: false,
          validate: uuidValidator,
        },
        phone: {
          type: String,
          required: true,
        },
        locale: {
          type: String,
          required: true,
          default: 'ko-KR' as ValidatorJS.MobilePhoneLocale,
        },
        isSettled: {
          type: Boolean,
          required: true,
          default: false,
        },
        name: {
          type: String,
          required: true,
          maxLength: USER_NAME_TEXT_MAX_LENGTH,
        },
        affiliatedCompany: {
          type: String,
          required: true,
          default: '',
        },
        jobTitle: {
          type: String,
          required: true,
          default: '',
          maxLength: JOB_TITLE_TEXT_MAX_LENGTH,
        },
        certificationImages: {
          type: [DefaultFileSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayLengthValidator<DefaultFileDocument>(
            WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
          ),
        },
        certificateOfCompletionImages: {
          type: [DefaultFileSchema.getSchema().schema],
          required: true,
          default: [],
          validate: arrayLengthValidator<DefaultFileDocument>(
            WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
          ),
        },
      },
      options,
    );
    return { schema, options };
  };
}
