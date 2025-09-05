import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Transform, Type } from 'class-transformer';
import {
  IsArray,
  isBoolean,
  IsBoolean,
  isBooleanString,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { DOCUMENT_ATTACHMENT_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';
import { TITLE_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { getKeyAndValueArrayFromIntegerKeyEnum } from '../../../utils/EnumUtil';
import { generateGFMTable, generateLink } from '../../../utils/MarkDownUtils';
import { transformWrapper } from '../../../utils/transformWrapper';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import {
  WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER,
  WorkPlanWorkingCategoryType,
} from '../enum/document-type.enum';
import { WorkPlanForVehicleOperationsDocument } from '../schemas/work-plan-for-vehicle-operation-document.schema';
import { CreateDefaultFileDto } from './create-default-file.dto';
import {
  CreateContractorDocumentParamsDto,
  CreatePartnerCompanyDocumentParamsDto,
} from './create-document.dto';
import { CreatePreliminaryResearchDto } from './create-preliminary-research.dto';
import { CreateWorkPlanActorDto } from './create-work-plan-actor.dto';
import { CreateWorkSafetyCheckListDto } from './create-work-safety-check-list.dto';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';

export class UpdateContractorWorkPlanDocumentParamsDto extends CreateContractorDocumentParamsDto {
  @ApiProperty({
    description: `수정할 작업계획서 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  workPlanDocumentId: string;
  constructor(props?: { contractorUUID: string; workPlanDocumentId: string }) {
    super(props);
    if (props) {
      this.workPlanDocumentId = props.workPlanDocumentId;
    }
  }
}
export class UpdatePartnerCompanyWorkPlanDocumentParamsDto extends CreatePartnerCompanyDocumentParamsDto {
  @ApiProperty({
    description: `수정할 작업계획서 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  workPlanDocumentId: string;
  constructor(props?: {
    partnerCompanyUUID: string;
    workPlanDocumentId: string;
  }) {
    super(props);
    if (props) {
      this.workPlanDocumentId = props.workPlanDocumentId;
    }
  }
}

export class UpdateWorkPlanForVehicleDocumentBodyDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<WorkPlanForVehicleOperationsDocument> {
  @ApiProperty({
    description: `현장 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `결제 라인 uuid.`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  approveLineUUID: string;
  @ApiProperty({
    description: `작업 계획서 작성자 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  authorName: string;
  @ApiProperty({
    description: `작업 계획서 작성자 직책직종 텍스트`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  jobTitle?: string;
  @ApiProperty({
    description: `작업 기간중 시작 시간.`,
    required: false,
    nullable: true,
  })
  @IsDateString()
  startDate: Date;
  @ApiProperty({
    description: `작업 기간중 종료 시간.`,
    required: false,
    nullable: true,
  })
  @IsDateString()
  endDate: Date;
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
  @Type(() => Number)
  @IsNumber()
  workingCategory: WorkPlanWorkingCategoryType;
  @ApiProperty({
    description: `작업 계획서 작업명.${TITLE_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @MaxLength(TITLE_LENGTH_CONSTANT)
  @IsString()
  workingName: string;
  @ApiProperty({
    description: `작업 계획서 작업장소 텍스트.${TITLE_LENGTH_CONSTANT} 자 제한.`,
    required: true,
    nullable: false,
  })
  @MaxLength(TITLE_LENGTH_CONSTANT)
  @IsString()
  workingPlace: string;
  @ApiProperty({
    description: `작업 계획서 작업자 수.`,
    required: true,
    nullable: false,
  })
  @Type(() => Number)
  @IsInt()
  workerCount: number;
  @ApiProperty({
    description: `작업 계획서 운전원 리스트`,
    required: true,
    nullable: false,
    type: () => [CreateWorkPlanActorDto],
  })
  @Type(() => CreateWorkPlanActorDto)
  @IsArray()
  @ValidateNested({ each: true })
  operators: Array<CreateWorkPlanActorDto>;
  @ApiProperty({
    description: `작업 계획서 유도자 리스트`,
    required: true,
    nullable: false,
    type: () => [CreateWorkPlanActorDto],
  })
  @Type(() => CreateWorkPlanActorDto)
  @IsArray()
  @ValidateNested({ each: true })
  flaggers: Array<CreateWorkPlanActorDto>;

  @ApiProperty({
    description: `작업 계획서 사전조사 내용`,
    required: true,
    nullable: false,
    type: () => CreatePreliminaryResearchDto,
  })
  @Type(() => CreatePreliminaryResearchDto)
  @ValidateNested()
  preliminaryResearch: CreatePreliminaryResearchDto;

  @ApiProperty({
    description: `작업 계획서 기계장비재원`,
    required: true,
    nullable: false,
    type: () => CreatePreliminaryResearchDto,
  })
  @Type(() => CreatePreliminaryResearchDto)
  @ValidateNested()
  machineEquipmentSpecifications: CreatePreliminaryResearchDto;
  @ApiProperty({
    description: `작업 계획서 작업안전점검표`,
    required: true,
    nullable: false,
    type: () => [CreateWorkSafetyCheckListDto],
  })
  @Type(() => CreateWorkSafetyCheckListDto)
  @IsArray()
  @ValidateNested({ each: true })
  workplaceSafetyCheckList: Array<CreateWorkSafetyCheckListDto>;
  @ApiProperty({
    description: `작업 계획서 운행경로 및 방법`,
    required: true,
    nullable: false,
    type: () => CreatePreliminaryResearchDto,
  })
  @Type(() => CreatePreliminaryResearchDto)
  @ValidateNested()
  operatingPathAndMethod: CreatePreliminaryResearchDto;
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  operator_certification_images?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  operator_certificate_of_completion_images?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  flagger_certification_images?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  flagger_certificate_of_completion_images?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  preliminary_research_files?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  machine_equipment_specification_files?: string[];
  @ApiProperty({
    description: `운전수 자격증 이미지 파일 리스트. name 규칙은 원본 파일이름 앞에 operator[index]를 붙이도록 한다.`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  @IsOptional()
  @Exclude({ toPlainOnly: true })
  operating_path_and_method_files?: string[];

  @ApiProperty({
    description: `안전교육 첨부파일 리스트. 최대 ${DOCUMENT_ATTACHMENT_MAX_LENGTH}개`,
    required: false,
    nullable: false,
    type: () => [CreateDefaultFileDto],
  })
  @IsOptional()
  @Type(() => CreateDefaultFileDto)
  @ValidateNested({ each: true })
  attachments?: CreateDefaultFileDto[];
  @ApiProperty({
    description: `첨부파일 추가할 파일`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
  })
  @IsOptional()
  additionalAttachments?: string[];

  @ApiProperty({
    description: `요청보내는 클라이언트의 Time zone. ${generateLink(
      'IANA',
      'https://en.wikipedia.org/wiki/List_of_tz_database_time_zones',
    )}에 정의된 TZ identifier 이다.`,
    required: false,
    nullable: false,
    enum: TIME_ZONE,
  })
  @IsOptional()
  @IsEnum(TIME_ZONE)
  timeZone?: TIME_ZONE;
}
export class UpdateWorkPlanActorSettledBodyDto {
  @ApiProperty({
    description: `해당 운전수 혹은 신호수의 ObjectId`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  _id: string;
  @ApiProperty({
    description:
      '대상자 정보 확정 여부. true 면 확정.(ex: 운전원 확정) true 로 세팅 될 때는 userUUID 도 세팅되도록 한다.',
    required: true,
    nullable: false,
  })
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @Type(() => Boolean)
  @IsBoolean()
  isSettled: boolean;

  @ApiProperty({
    description: `_id 에 해당하는 속성 이름.(즉 isSettled 세팅할 속성이름)
      operator 는 운전수, flagger 는 신호수.`,
    required: true,
    nullable: false,
  })
  @IsIn(['operator', 'flagger'])
  @IsString()
  target: 'operator' | 'flagger';
  constructor(props?: {
    _id: string;
    isSettled: boolean;
    target: 'operator' | 'flagger';
  }) {
    if (props) {
      this._id = props._id;
      if (isBooleanString(props.isSettled) || isBoolean(props.isSettled)) {
        if (props.isSettled.toString() === 'true') this.isSettled = true;
        if (props.isSettled.toString() === 'false') this.isSettled = false;
      }
      this.target = props.target;
    }
  }
}
export class UpdateWorkPlanActorSettledDto extends UpdateWorkPlanActorSettledBodyDto {
  @ApiProperty({
    description: `수정할 작업계획서 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  workPlanDocumentId: string;
  constructor(props?: {
    _id: string;
    isSettled: boolean;
    target: 'operator' | 'flagger';
    workPlanDocumentId: string;
  }) {
    super(props);
    if (props) {
      this.workPlanDocumentId = props.workPlanDocumentId;
    }
  }
}
