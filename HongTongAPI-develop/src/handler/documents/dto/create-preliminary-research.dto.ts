import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';
import { PreliminaryResearchItemDocument } from '../schemas/preliminary-research-item.schema';
import { ApiProperty } from '@nestjs/swagger';
import { WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';
import { CreateDefaultFileDto } from './create-default-file.dto';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import { CreateWorkSafetyCheckListDto } from './create-work-safety-check-list.dto';

export class CreatePreliminaryResearchDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<PreliminaryResearchItemDocument> {
  @ApiProperty({
    description: `사전 조사 내역 텍스트.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  text?: string;
  @ApiProperty({
    description: `사전조사 파일 리스트.${WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH} 개 제한.`,
    required: true,
    nullable: false,
    type: () => [CreateDefaultFileDto],
  })
  @IsOptional()
  @Type(() => CreateDefaultFileDto)
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(WORK_PLAN_ACTOR_CERTIFICATION_IMAGES_MAX_LENGTH)
  @ValidateNested({ each: true })
  files?: Array<CreateDefaultFileDto>;
  @ApiProperty({
    description: `주요 위험 요인 점검사항 리스트.`,
    required: false,
    nullable: false,
    type: () => [CreateWorkSafetyCheckListDto],
  })
  @IsOptional()
  @Type(() => CreateWorkSafetyCheckListDto)
  @IsArray()
  @ValidateNested({ each: true })
  workplaceSafetyCheckList?: Array<CreateWorkSafetyCheckListDto>;
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      text?: string;
      files: Array<CreateDefaultFileDto>;
      workplaceSafetyCheckList?: Array<CreateWorkSafetyCheckListDto>;
    },
  ) {
    super(props);
    if (props) {
      if (props.text) this.text = props.text;
      this.files = props.files;
      if (props.workplaceSafetyCheckList)
        this.workplaceSafetyCheckList = props.workplaceSafetyCheckList;
    }
  }
}
