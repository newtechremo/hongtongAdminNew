import { ApiProperty } from '@nestjs/swagger';
import { DESCRIPTION_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { IsMongoId, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import {
  A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH,
  CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import { SimpleTextItemDocument } from '../schemas/simple-text-item-schema';

export class CreateSimpleTextItemDto {
  @ApiProperty({
    description: '작성자 User.uuid',
    required: false,
    nullable: false,
  })
  authorUUID: string;
  @ApiProperty({
    description: `내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: false,
    nullable: false,
  })
  text: string;
}

export class CreateNoteItemDto extends CreateSimpleTextItemDto {
  @ApiProperty({
    description: ` TBM 비고. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: false,
    nullable: false,
  })
  text: string;
}
export class CreateNoteItemMongoDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<SimpleTextItemDocument> {
  @ApiProperty({
    description: '작성자 User.uuid',
    required: false,
    nullable: false,
  })
  authorUUID?: string;
  @ApiProperty({
    description: `내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: false,
    nullable: false,
  })
  text?: string;
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      authorUUID?: string;
      text?: string;
    },
  ) {
    super(props);
    if (props) {
      if (props.authorUUID) this.authorUUID = props.authorUUID;
      if (props.text) this.text = props.text;
    }
  }
}
export class CreateAChaAccidentItemDto extends CreateSimpleTextItemDto {
  @ApiProperty({
    description: ` 아차 사고 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: false,
    nullable: false,
  })
  text: string;
}

export class CreateCircuitAcceptablePointItemDto extends CreateSimpleTextItemDto {
  @ApiProperty({
    description: ` 순회 점검 사항 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: false,
    nullable: false,
  })
  text: string;
}

export class AddCircuitAcceptablePointItemParamsDto {
  @ApiProperty({
    description: `순회점검사항 추가될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class AddAChaAccidentItemParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
}

export class AddContractorCircuitAcceptablePointItemParamsDto extends AddCircuitAcceptablePointItemParamsDto {
  @ApiProperty({
    description: `순회점검사항 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class AddPartnerCompanyCircuitAcceptablePointItemParamsDto extends AddCircuitAcceptablePointItemParamsDto {
  @ApiProperty({
    description: `순회점검사항 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class AddTongPlaceCircuitAcceptablePointItemParamsDto extends AddCircuitAcceptablePointItemParamsDto {
  @ApiProperty({
    description: `순회점검사항 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class AddContractorAChaAccidentItemParamsDto extends AddAChaAccidentItemParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class AddPartnerCompanyAChaAccidentItemParamsDto extends AddAChaAccidentItemParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class AddTongPlaceAChaAccidentItemParamsDto extends AddAChaAccidentItemParamsDto {
  @ApiProperty({
    description: `아차사고 추가될 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class AddCircuitAcceptablePointItemBodyDto {
  @ApiProperty({
    description: ` 순회 점검 사항 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: true,
    nullable: false,
  })
  text: string;
}

export class AddAChaAccidentItemBodyDto {
  @ApiProperty({
    description: `아차사고 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: true,
    nullable: false,
  })
  text: string;
}

export class AddCircuitAcceptablePointItemDto {
  @ApiProperty({
    description: `순회점검사항 추가될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `순회점검사항 작성자 User.uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  authorUUID: string;
  @ApiProperty({
    description: ` 순회 점검 사항 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: true,
    nullable: false,
  })
  text: string;
}

export class AddAChaAccidentItemDto {
  @ApiProperty({
    description: `아차사고 추가될 문서의 _id(ObjectId).`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  riskAssessmentId: string;
  @ApiProperty({
    description: `아차사고 작성자 User.uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  authorUUID: string;
  @ApiProperty({
    description: ` 아차사고 내용. 1자 이상 ${DESCRIPTION_LENGTH_CONSTANT} 까지.`,
    required: true,
    nullable: false,
  })
  text: string;
}

export class CreateOptionalInformationBodyDto {
  @ApiProperty({
    description: `선택정보에서 순회 점검사항 생성 파라미터 리스트.${lineBreakFromMD}
    문서당 최대 ${CIRCUIT_ACCEPTABLE_POINTS_ARRAY_MAX_LENGTH} 개`,
    required: false,
    nullable: false,
    type: () => [CreateCircuitAcceptablePointItemDto],
  })
  @IsOptional()
  @ValidateNested({ each: true })
  circuitAcceptablePoints?: CreateCircuitAcceptablePointItemDto[];
  @ApiProperty({
    description: `선택정보에서 아차사고 생성 파라미터 리스트.${lineBreakFromMD}
    문서당 최대 ${A_CHA_ACCIDENTS_ARRAY_MAX_LENGTH} 개`,
    required: false,
    nullable: false,
    type: () => [CreateAChaAccidentItemDto],
  })
  @IsOptional()
  @ValidateNested({ each: true })
  aChaAccidents?: CreateAChaAccidentItemDto[];
}
