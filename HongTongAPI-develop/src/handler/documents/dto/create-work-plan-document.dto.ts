import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { DOCUMENT_ATTACHMENT_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';
import { TITLE_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import { getKeyAndValueArrayFromIntegerKeyEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { ApprovalLine } from '../../approval-lines/entities/approval-line.entity';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { PartnerCompanyDocument } from '../../partner-companies/schemas/partner-company.schema';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import {
  WORK_PLAN_WORKING_CATEGORY_ENUM_KOR_SWAGGER,
  WorkPlanWorkingCategoryType,
} from '../enum/document-type.enum';
import { WorkPlanForVehicleOperationsDocument } from '../schemas/work-plan-for-vehicle-operation-document.schema';
import { CreateDefaultFileDto } from './create-default-file.dto';
import { CreatePreliminaryResearchDto } from './create-preliminary-research.dto';
import { CreateWorkPlanActorDto } from './create-work-plan-actor.dto';
import { CreateWorkSafetyCheckListDto } from './create-work-safety-check-list.dto';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';

export class CreateWorkPlanForVehicleOperationDocumentDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<WorkPlanForVehicleOperationsDocument> {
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
    description: `작업 계획서 작성 현장`,
    required: false,
    nullable: false,
  })
  tongPlace: TongPlaceDocument;
  @ApiProperty({
    description: `작업 계획서 작성 시공사`,
    required: false,
    nullable: false,
  })
  contractor?: ContractorDocument;
  @ApiProperty({
    description: `작업 계획서 작성 협력사`,
    required: false,
    nullable: false,
  })
  partnerCompany?: PartnerCompanyDocument;
  @ApiProperty({
    description: `작업 계획서 결제라인`,
    required: true,
    nullable: false,
  })
  approvalLine: ApprovalLine;

  @ApiProperty({
    description: `작업 계획서 현장 단독현장 여부`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  isSingleTongPlaceDocument?: boolean;

  @ApiProperty({
    description: `작업 계획서 작업기간중 시작 시각`,
    required: true,
    nullable: false,
  })
  @IsDate()
  startedAt: Date;

  @ApiProperty({
    description: `작업 계획서  작업기간중 종료 시각`,
    required: true,
    nullable: false,
  })
  @IsDate()
  endedAt: Date;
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
  })
  @Type(() => CreateWorkPlanActorDto)
  @IsArray()
  @ValidateNested({ each: true })
  operators: Array<CreateWorkPlanActorDto>;
  @ApiProperty({
    description: `작업 계획서 유도자 리스트`,
    required: true,
    nullable: false,
  })
  @Type(() => CreateWorkPlanActorDto)
  @IsArray()
  @ValidateNested({ each: true })
  flaggers: Array<CreateWorkPlanActorDto>;

  @ApiProperty({
    description: `작업 계획서 사전조사 내용`,
    required: true,
    nullable: false,
  })
  @Type(() => CreatePreliminaryResearchDto)
  @ValidateNested()
  preliminaryResearch: CreatePreliminaryResearchDto;

  @ApiProperty({
    description: `작업 계획서 기계장비재원`,
    required: true,
    nullable: false,
  })
  @Type(() => CreatePreliminaryResearchDto)
  @ValidateNested()
  machineEquipmentSpecifications: CreatePreliminaryResearchDto;
  @ApiProperty({
    description: `작업 계획서 작업안전점검표`,
    required: true,
    nullable: false,
  })
  @Type(() => CreateWorkSafetyCheckListDto)
  @IsArray()
  @ValidateNested({ each: true })
  workplaceSafetyCheckList: Array<CreateWorkSafetyCheckListDto>;
  @ApiProperty({
    description: `작업 계획서 운행경로 및 방법`,
    required: true,
    nullable: false,
  })
  @Type(() => CreatePreliminaryResearchDto)
  @ValidateNested()
  operatingPathAndMethod: CreatePreliminaryResearchDto;
  @ApiProperty({
    description: `작업 계획서 첨부파일 리스트. 최대 ${DOCUMENT_ATTACHMENT_MAX_LENGTH} 개. 20MB 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => CreateDefaultFileDto)
  @ValidateNested({ each: true })
  attachments?: Array<CreateDefaultFileDto>;
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      authorName: string;
      jobTitle?: string;
      tongPlace: TongPlaceDocument;
      contractor?: ContractorDocument;
      partnerCompany?: PartnerCompanyDocument;
      approvalLine: ApprovalLine;
      isSingleTongPlaceDocument?: boolean;
      startedAt: Date;
      endedAt: Date;
      workingCategory: WorkPlanWorkingCategoryType;
      workingName: string;
      workingPlace: string;
      workerCount: number;
      operators: Array<CreateWorkPlanActorDto>;
      flaggers: Array<CreateWorkPlanActorDto>;
      preliminaryResearch: CreatePreliminaryResearchDto;
      machineEquipmentSpecifications: CreatePreliminaryResearchDto;
      workplaceSafetyCheckList: Array<CreateWorkSafetyCheckListDto>;
      operatingPathAndMethod: CreatePreliminaryResearchDto;
      attachments?: Array<CreateDefaultFileDto>;
    },
  ) {
    super(props);
    if (props) {
      this.authorName = props.authorName;
      if (props.jobTitle) this.jobTitle = props.jobTitle;
      this.tongPlace = props.tongPlace;
      if (props.contractor) this.contractor = props.contractor;
      if (props.partnerCompany) this.partnerCompany = props.partnerCompany;
      if (props.approvalLine) this.approvalLine = props.approvalLine;
      if (
        props.isSingleTongPlaceDocument !== undefined ||
        props.isSingleTongPlaceDocument !== null
      )
        this.isSingleTongPlaceDocument = props.isSingleTongPlaceDocument;
      this.startedAt = props.startedAt;
      this.endedAt = props.endedAt;
      this.workingCategory = props.workingCategory;
      this.workingName = props.workingName;
      this.workingPlace = props.workingPlace;
      this.workerCount = props.workerCount;
      this.operators = props.operators;
      this.flaggers = props.flaggers;
      this.preliminaryResearch = props.preliminaryResearch;
      this.machineEquipmentSpecifications =
        props.machineEquipmentSpecifications;
      this.workplaceSafetyCheckList = props.workplaceSafetyCheckList;
      this.operatingPathAndMethod = props.operatingPathAndMethod;
      if (props.attachments) this.attachments = props.attachments;
    }
  }
}
