import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';
import { WorkPlanActorDocument } from '../schemas/work-plan-actor.schema';
import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  WORK_PLAN_ACTOR_CATEGORY_ENUM,
  WORK_PLAN_ACTOR_CATEGORY_SWAGGER,
  WorkPlanActorCategoryType,
} from '../enum/document-type.enum';
import ValidatorJS from 'validator';
import {
  JOB_TITLE_TEXT_MAX_LENGTH,
  USER_NAME_TEXT_MAX_LENGTH,
  WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsMobilePhone,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { IsLocaleMobile } from '../../../utils/validators/localeValidator';
import { CreateDefaultFileDto } from './create-default-file.dto';
import { Transform, Type } from 'class-transformer';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import { transformWrapper } from '../../../utils/transformWrapper';

export class CreateWorkPlanActorDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<WorkPlanActorDocument> {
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
  @IsEnum(WORK_PLAN_ACTOR_CATEGORY_ENUM)
  category: WorkPlanActorCategoryType;

  @ApiProperty({
    description: `사용자 uuid. isSettled 가 false 일 때는 세팅하지 않은 상태 일 수 있다. 단 isSettled true 로 확정 상태로 변경 할 때는 무조건 세팅 되도록 한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  userUUID?: string;
  @ApiProperty({
    description: `사용자 전화 번호.`,
    required: true,
    nullable: false,
  })
  @IsMobilePhone()
  phone: string;
  @ApiProperty({
    description:
      "핸드폰 지역코드. one of ['am-Am', 'ar-AE', 'ar-BH', 'ar-DZ', 'ar-EG', 'ar-IQ', 'ar-JO', 'ar-KW', 'ar-SA', 'ar-SY', 'ar-TN', 'be-BY', 'bg-BG', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'de-AT', 'el-GR', 'en-AU', 'en-CA', 'en-GB', 'en-GG', 'en-GH', 'en-HK', 'en-MO', 'en-IE', 'en-IN', 'en-KE', 'en-MT', 'en-MU', 'en-NG', 'en-NZ', 'en-PK', 'en-RW', 'en-SG', 'en-SL', 'en-UG', 'en-US', 'en-TZ', 'en-ZA', 'en-ZM', 'es-CL', 'es-CR', 'es-EC', 'es-ES', 'es-MX', 'es-PA', 'es-PY', 'es-UY', 'et-EE', 'fa-IR', 'fi-FI', 'fj-FJ', 'fo-FO', 'fr-BE', 'fr-FR', 'fr-GF', 'fr-GP', 'fr-MQ', 'fr-RE', 'he-IL', 'hu-HU', 'id-ID', 'it-IT', 'ja-JP', 'kk-KZ', 'kl-GL', 'ko-KR', 'lt-LT', 'ms-MY', 'nb-NO', 'ne-NP', 'nl-BE', 'nl-NL', 'nn-NO', 'pl-PL', 'pt-BR', 'pt-PT', 'ro-RO', 'ru-RU', 'sl-SI', 'sk-SK', 'sr-RS', 'sv-SE', 'th-TH', 'tr-TR', 'uk-UA', 'vi-VN', 'zh-CN', 'zh-HK', 'zh-MO', 'zh-TW']",
    required: true,
    nullable: false,
  })
  @IsLocaleMobile()
  locale: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description:
      '대상자 정보 확정 여부. true 면 확정.(ex: 운전원 확정) true 로 세팅 될 때는 userUUID 도 세팅되도록 한다.',
    required: true,
    nullable: false,
  })
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  isSettled: boolean;
  @ApiProperty({
    description: `유저 이름. ${USER_NAME_TEXT_MAX_LENGTH} 자 제한`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(USER_NAME_TEXT_MAX_LENGTH)
  name: string;
  @ApiProperty({
    description: `유저 소속 텍스트.`,
    required: true,
    nullable: false,
  })
  @IsString()
  affiliatedCompany: string;
  @ApiProperty({
    description: `유저 직책 직종 텍스트. ${JOB_TITLE_TEXT_MAX_LENGTH} 자 제한.`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(JOB_TITLE_TEXT_MAX_LENGTH)
  jobTitle: string;
  @ApiProperty({
    description: `유저 자격/면허증 파일 리스트.${WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH} 개 제한.`,
    required: false,
    nullable: false,
    type: () => [CreateDefaultFileDto],
  })
  @IsOptional()
  @Type(() => CreateDefaultFileDto)
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH)
  @ValidateNested({ each: true })
  certificationImages?: Array<CreateDefaultFileDto>;
  @ApiProperty({
    description: `유저 교육이수증 파일 리스트.${WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH} 개 제한.`,
    required: false,
    nullable: false,
    type: () => [CreateDefaultFileDto],
  })
  @IsOptional()
  @Type(() => CreateDefaultFileDto)
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH)
  @ValidateNested({ each: true })
  certificateOfCompletionImages?: Array<CreateDefaultFileDto>;

  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      category: WorkPlanActorCategoryType;
      userUUID?: string;
      phone: string;
      locale: ValidatorJS.MobilePhoneLocale;
      isSettled: boolean;
      name: string;
      affiliatedCompany: string;
      jobTitle: string;
      certificationImages: Array<CreateDefaultFileDto>;
      certificateOfCompletionImages?: Array<CreateDefaultFileDto>;
    },
  ) {
    super(props);
    if (props) {
      this.category = props.category;
      if (props.userUUID) this.userUUID = props.userUUID;
      this.phone = props.phone;
      this.locale = props.locale;
      this.isSettled = props.isSettled;
      this.name = props.name;
      this.affiliatedCompany = props.affiliatedCompany;
      this.jobTitle = props.jobTitle;
      this.certificationImages = props.certificationImages;
      if (props.certificateOfCompletionImages)
        this.certificateOfCompletionImages =
          props.certificateOfCompletionImages;
    }
  }
}
