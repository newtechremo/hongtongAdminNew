import { ApiProperty, OmitType } from '@nestjs/swagger';
import { AssessmentDocumentBaseResponse } from './create-first-assessment-document.success.response';
import { TITLE_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  getKenAndValueArrayFromEnum,
  getKeyAndValueArrayFromIntegerKeyEnum,
} from '../../../utils/EnumUtil';
import {
  WORK_PLAN_ACTOR_CATEGORY_ENUM,
  WORK_PLAN_ACTOR_CATEGORY_SWAGGER,
  WORK_PLAN_WORKING_CATEGORY_ENUM,
  WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER,
  WorkPlanActorCategoryType,
  WorkPlanWorkingCategoryType,
} from '../enum/document-type.enum';
import ValidatorJS from 'validator';
import {
  JOB_TITLE_TEXT_MAX_LENGTH,
  USER_NAME_TEXT_MAX_LENGTH,
  WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { DefaultFileDefaultSuccessResponse } from '../../files/responses/file.success.response';

export class WorkPlanCheckGuideItemBaseResponse {
  @ApiProperty({
    description:
      '아이템의 category 구분자이다. category 가 같은 경우는 index 0 의 category 아이템의 category(구분) 아래에 추가 사항들 리스트로 표시하도록 한다.',
    required: true,
    nullable: false,
  })
  categoryIndex: number;
  @ApiProperty({
    description: '아이템 순서 인덱스',
    required: true,
    nullable: false,
  })
  index: number;
  @ApiProperty({
    description: '점검사항 구분',
    required: true,
    nullable: false,
  })
  category: string;
  @ApiProperty({
    description: '아이템 내용',
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: `적정 수준. 적정 수준을 사용하는 곳에서만 세팅하도록 한다.${lineBreakFromMD}
    appropriateness 가 true 이면 나머지 세팅하지 않고 false 이면  safetyActionDescription 을 입력 한다.`,
    required: true,
    nullable: false,
  })
  appropriateness: boolean;
  @ApiProperty({
    description:
      '안전조치. 가이드 데이터에서는 empty string 으로 내려간다. 생성 및 수정 API 호출시에는 appropriateness 에 따라 세팅하거나 안하거나 하도록 한다.',
    required: true,
    nullable: false,
  })
  safetyActionDescription: string;
  @ApiProperty({
    description:
      '개선대책. 가이드 데이터에서는 empty string 으로 내려간다. 생성 및 수정 API 호출시에는 appropriateness 에 따라 세팅하거나 안하거나 하도록 한다.',
    required: true,
    nullable: false,
  })
  counterMeasureDescription: string;
}
export class WorkPlaceSafetyCheckGuideListBaseResponse {
  @ApiProperty({
    description: '안전점검사항 가이드 데이터 리스트',
    required: true,
    nullable: false,
    type: () => [WorkPlanCheckGuideItemBaseResponse],
  })
  workplaceSafetyCheckList: WorkPlanCheckGuideItemBaseResponse[];
}
export class OperatingPathAndMethodGuideListBaseResponse {
  @ApiProperty({
    description: '일단은 무의미한 내용. 사용하지 않도록 한다.',
    required: false,
    nullable: true,
  })
  text?: Array<string>;
  @ApiProperty({
    description: '운행계획 가이드 데이터 리스트',
    required: true,
    nullable: false,
    type: () => [WorkPlanCheckGuideItemBaseResponse],
  })
  list: WorkPlanCheckGuideItemBaseResponse[];
}
export class WorkPlanDocumentWorkPlaceSafetyCheckGuideDataBaseResponse {
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM.GENERAL
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  GENERAL: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .DUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  DUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .CARGO_TRUCK_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  CARGO_TRUCK_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .EXCAVATOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  EXCAVATOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .AERIAL_WORK_PLATFORM_VEHICLE_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  AERIAL_WORK_PLATFORM_VEHICLE_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .AERIAL_WORK_PLATFORM_SCISSOR_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  AERIAL_WORK_PLATFORM_SCISSOR_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .MOBILE_CRANE_OPERATION_PLAN_HEAVY_LOAD_HANDLING
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  MOBILE_CRANE_OPERATION_PLAN_HEAVY_LOAD_HANDLING: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .CONCRETE_PUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  CONCRETE_PUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .PILE_DRIVER_AND_EXTRACTOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_ASSEMBLY_DISASSEMBLY_RELOCATION
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  PILE_DRIVER_AND_EXTRACTOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_ASSEMBLY_DISASSEMBLY_RELOCATION: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .FORKLIFT_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  FORKLIFT_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .LOADER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  LOADER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING: WorkPlaceSafetyCheckGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .ROLLER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => WorkPlaceSafetyCheckGuideListBaseResponse,
  })
  ROLLER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT: WorkPlaceSafetyCheckGuideListBaseResponse;
}
export class WorkPlanDocumentWorkPlaceOperatingPathAndMethodGuideDataBaseResponse {
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM.GENERAL
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  GENERAL: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .DUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  DUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .CARGO_TRUCK_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  CARGO_TRUCK_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .EXCAVATOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  EXCAVATOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .AERIAL_WORK_PLATFORM_VEHICLE_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  AERIAL_WORK_PLATFORM_VEHICLE_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .AERIAL_WORK_PLATFORM_SCISSOR_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  AERIAL_WORK_PLATFORM_SCISSOR_TYPE_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .MOBILE_CRANE_OPERATION_PLAN_HEAVY_LOAD_HANDLING
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  MOBILE_CRANE_OPERATION_PLAN_HEAVY_LOAD_HANDLING: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .CONCRETE_PUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  CONCRETE_PUMP_TRUCK_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .PILE_DRIVER_AND_EXTRACTOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_ASSEMBLY_DISASSEMBLY_RELOCATION
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  PILE_DRIVER_AND_EXTRACTOR_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_ASSEMBLY_DISASSEMBLY_RELOCATION: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .FORKLIFT_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  FORKLIFT_OPERATION_PLAN_VEHICLE_BASED_LOADING_AND_TRANSPORT_EQUIPMENT: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .LOADER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  LOADER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT_HEAVY_LOAD_HANDLING: OperatingPathAndMethodGuideListBaseResponse;
  @ApiProperty({
    description: `${
      WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER[
        WORK_PLAN_WORKING_CATEGORY_ENUM
          .ROLLER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT
      ]
    }  안전 점검 가이드 데이터`,
    required: true,
    nullable: false,
    type: () => OperatingPathAndMethodGuideListBaseResponse,
  })
  ROLLER_OPERATION_PLAN_VEHICLE_BASED_CONSTRUCTION_EQUIPMENT: OperatingPathAndMethodGuideListBaseResponse;
}
export class WorkSafetyCheckItemDocumentContentDescriptionBaseResponse {
  @ApiProperty({
    description: '안전조치',
    required: false,
    nullable: false,
  })
  safetyActionDescription?: string;
  @ApiProperty({
    description: '개선대책',
    required: false,
    nullable: false,
  })
  counterMeasureDescription?: string;
}
export class WorkSafetyCheckItemDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: '점검항목 텍스트.',
    required: true,
    nullable: false,
  })
  description: string;
  @ApiProperty({
    description: `적정 수준. 적정 수준을 사용하는 곳에서만 세팅하도록 한다.${lineBreakFromMD}
    appropriateness 가 true 이면 나머지 세팅하지 않고 false 이면  safetyActionDescription 을 입력 한다.`,
    required: false,
    nullable: false,
  })
  appropriateness?: boolean;
  @ApiProperty({
    description: `점검사항 종류에 따라 안전조치 텍스트 들어가는 곳은 safetyActionDescription 에 세팅. 개선대책 들어가는 곳은 counterMeasureDescription 애 세팅${lineBreakFromMD}
      운행 경로 및 작업내역에 들어가는 경우는 appropriateness 를 세팅 하지 않도록 주의하며 이 때 counterMeasureDescription 세팅하도록 한다.${lineBreakFromMD}
      그리고 appropriateness 가 true 이면 나머지 세팅하지 않고 false 이면  safetyActionDescription 을 입력 한다.`,
    required: true,
    nullable: false,
    type: () => WorkSafetyCheckItemDocumentContentDescriptionBaseResponse,
  })
  contentDescription: WorkSafetyCheckItemDocumentContentDescriptionBaseResponse;
}
export class WorkSafetyCheckListDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: '점검사항 구분',
    required: true,
    nullable: false,
  })
  category: string;
  @ApiProperty({
    description: '점검사항 점검항목 리스트',
    required: true,
    nullable: false,
    type: () => [WorkSafetyCheckItemDocumentBaseResponse],
  })
  items: WorkSafetyCheckItemDocumentBaseResponse[];
}
export class PreliminaryResearchItemDocumentBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `사전 조사 내역 텍스트.`,
    required: true,
    nullable: false,
  })
  text: string;
  @ApiProperty({
    description: `사전조사 파일 리스트.${WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH} 개 제한.`,
    required: true,
    nullable: false,
    type: () => [DefaultFileDefaultSuccessResponse],
  })
  files: DefaultFileDefaultSuccessResponse[];
  @ApiProperty({
    description: `주요 위험 요인 점검사항 리스트.`,
    required: false,
    nullable: false,
    type: () => [WorkSafetyCheckListDocumentBaseResponse],
  })
  workplaceSafetyCheckList?: WorkSafetyCheckListDocumentBaseResponse[];
}
export class WorkPlanActorDocumentBaseResponse extends MongoDBModelBaseResponse {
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
    type: () => [DefaultFileDefaultSuccessResponse],
  })
  certificationImages: DefaultFileDefaultSuccessResponse[];
  @ApiProperty({
    description: `유저 교육이수증 파일 리스트.${WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH} 개 제한.`,
    required: true,
    nullable: false,
    type: () => [DefaultFileDefaultSuccessResponse],
  })
  certificateOfCompletionImages: DefaultFileDefaultSuccessResponse[];
}
export class WorkPlanDocumentBaseResponse extends OmitType(
  AssessmentDocumentBaseResponse,
  ['optionalInformation'],
) {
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
    type: () => [WorkPlanActorDocumentBaseResponse],
  })
  operators: WorkPlanActorDocumentBaseResponse[];
  @ApiProperty({
    description: `작업 계획서 유도자 리스트(확정된 유도자들은 정보만 수정 가능하며 삭제는 가능하다.단 1개 이상은 무조건 있어야함.)`,
    required: true,
    nullable: false,
    type: () => [WorkPlanActorDocumentBaseResponse],
  })
  flaggers: WorkPlanActorDocumentBaseResponse[];
  @ApiProperty({
    description: `작업 계획서 사전조사 내용`,
    required: false,
    nullable: false,
    type: () => PreliminaryResearchItemDocumentBaseResponse,
  })
  preliminaryResearch?: PreliminaryResearchItemDocumentBaseResponse;
  @ApiProperty({
    description: `작업 계획서 기계장비재원`,
    required: false,
    nullable: false,
    type: () => PreliminaryResearchItemDocumentBaseResponse,
  })
  machineEquipmentSpecifications?: PreliminaryResearchItemDocumentBaseResponse;
  @ApiProperty({
    description: `작업 계획서 작업안전점검표`,
    required: true,
    nullable: false,
    type: () => [WorkSafetyCheckListDocumentBaseResponse],
  })
  workplaceSafetyCheckList: WorkSafetyCheckListDocumentBaseResponse[];

  @ApiProperty({
    description: `작업 계획서 운행경로 및 방법`,
    required: false,
    nullable: false,
    type: () => PreliminaryResearchItemDocumentBaseResponse,
  })
  operatingPathAndMethod?: PreliminaryResearchItemDocumentBaseResponse;
}
export class CreateWorkPlanDocumentSuccessResponse {
  @ApiProperty({
    description: `생성된 운행 작업 계획서`,
    required: true,
    nullable: false,
    type: () => WorkPlanDocumentBaseResponse,
  })
  workPlanDocument: WorkPlanDocumentBaseResponse;
}
