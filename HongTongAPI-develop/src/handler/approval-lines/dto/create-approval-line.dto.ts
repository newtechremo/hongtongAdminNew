import { ApiProperty } from '@nestjs/swagger';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  APPROVAL_LINE_CATEGORY,
  ApprovalLineCategoryType,
} from '../enum/approval-line-category.enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  CreateApprovalItemDocumentDto,
  CreateApprovalItemWithLineDto,
} from '../../approval-items/dto/create-approval-item.dto';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from '../../documents/dto/update-document.dto';
import { ApprovalLineDocument } from '../schemas/approval-line.schema';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';

export class CreateApprovalLineDto {
  @ApiProperty({
    description: `결재 라인 카테고리 (위험성평가, TBM, 안전교육 등)${generateGFMTable(
      [['키, 설명'], ...getKenAndValueArrayFromEnum(APPROVAL_LINE_CATEGORY)],
    )}`,
    required: true,
    nullable: false,
  })
  @IsEnum(APPROVAL_LINE_CATEGORY)
  @IsString()
  category: ApprovalLineCategoryType;
  @ApiProperty({
    description: `결재 라인 명칭`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `결재 라인 고정 여부`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  pinState: boolean;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID?: string;

  constructor(params?: {
    category: ApprovalLineCategoryType;
    name: string;
    pinState: boolean;
    tongPlaceUUID: string;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
  }) {
    if (params) {
      this.category = params.category;
      this.name = params.name;
      this.pinState = params.pinState;
      this.tongPlaceUUID = params.tongPlaceUUID;
      this.contractorUUID = params.contractorUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
    }
  }
}

export class CreateApprovalLineWithApprovalItemsDto {
  @ApiProperty({
    description: `결재 라인 카테고리 (위험성평가, TBM, 안전교육 등) ${generateGFMTable(
      [
        ['키', '설명'],
        [APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT, '위험성 평가'],
        [APPROVAL_LINE_CATEGORY.TBM, 'TBM'],
        [APPROVAL_LINE_CATEGORY.SAFETY_EDUCATION, '안전교육'],
        [APPROVAL_LINE_CATEGORY.WORK_PLAN, '작업계획서'],
        [
          APPROVAL_LINE_CATEGORY.RISK_ASSESSMENT_MEETING_RECORD,
          '위험성평가 회의록',
        ],
      ],
    )}`,
    required: true,
    nullable: false,
  })
  @IsEnum(APPROVAL_LINE_CATEGORY)
  @IsString()
  category: ApprovalLineCategoryType;
  @ApiProperty({
    description: `결재 라인 명칭`,
    required: true,
    nullable: false,
  })
  @IsString()
  name: string;
  @ApiProperty({
    description: `결재 라인 고정 여부. 결재 라인 생성시 핀 고정여부는 없고 업데이트만 있으므로 생성시에는 false 고정으로 보내거나 아예 보내지 않는다. (default false로 생성됨)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  pinState?: boolean;
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 uuid`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `결재 라인 아이템. TBM, 안전교육은 최대 3인, 위험성 평가는 최대7인.${lineBreakFromMD}
    최대 validate는 7로 걸어놓고 category에 따라서 최대 갯수가 맞지 않는다면 BadRequestException.`,
    required: true,
    nullable: false,
    type: () => [CreateApprovalItemWithLineDto],
  })
  @ArrayMinSize(2)
  @ArrayMaxSize(7)
  approvalItems: CreateApprovalItemWithLineDto[];

  constructor(params?: {
    category: ApprovalLineCategoryType;
    name: string;
    pinState?: boolean;
    contractorUUID?: string;
    partnerCompanyUUID?: string;
    approvalItems: CreateApprovalItemWithLineDto[];
  }) {
    if (params) {
      this.category = params.category;
      this.name = params.name;
      this.pinState = params.pinState;
      this.contractorUUID = params.contractorUUID;
      this.partnerCompanyUUID = params.partnerCompanyUUID;
      this.approvalItems = params.approvalItems;
    }
  }
}
export class CreateApprovalLineDocumentDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<ApprovalLineDocument> {
  @ApiProperty({
    description: '세팅한 결제라인 엔티티의 uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '세팅한 결제라인 엔티티의 이름',
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `시공사 결재 라인`,
    required: false,
    nullable: true,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 결재 라인`,
    required: false,
    nullable: true,
  })
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `현장UUID`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: '결제라인 아이템 리스트.',
    required: true,
    nullable: false,
    type: () => [CreateApprovalItemDocumentDto],
  })
  approvalItemList: CreateApprovalItemDocumentDto[];
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      uuid: string;
      name: string;
      contractorUUID?: string;
      partnerCompanyUUID?: string;
      tongPlaceUUID: string;
      approvalItemList: CreateApprovalItemDocumentDto[];
    },
  ) {
    super(props);
    if (props) {
      this.uuid = props.uuid;
      this.name = props.name;
      if (props.contractorUUID) this.contractorUUID = props.contractorUUID;
      if (props.partnerCompanyUUID)
        this.partnerCompanyUUID = props.partnerCompanyUUID;
      this.tongPlaceUUID = props.tongPlaceUUID;
      this.approvalItemList = props.approvalItemList;
    }
  }
}
