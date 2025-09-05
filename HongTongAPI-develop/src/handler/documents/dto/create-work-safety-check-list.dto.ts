import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';
import { WorkSafetyCheckListDocument } from '../schemas/work-safety-check-list.schema';
import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsString,
  ValidateNested,
} from 'class-validator';
import { CreateWorkSafetyCheckItemDto } from './create-work-safety-check-item.dto';
import { Type } from 'class-transformer';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import { WORK_PLAN_CHECK_ITEM_MAX_LENGTH } from '../../../constants/MongoConstraintConstants';

export class CreateWorkSafetyCheckListDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<WorkSafetyCheckListDocument> {
  @ApiProperty({
    description: '점검사항 구분',
    required: true,
    nullable: false,
  })
  @IsString()
  category: string;
  @ApiProperty({
    description: `작업계획서 점검사항 점검항목`,
    required: true,
    nullable: false,
    type: () => [CreateWorkSafetyCheckItemDto],
  })
  @Type(() => CreateWorkSafetyCheckItemDto)
  @ArrayMinSize(0)
  @ArrayMaxSize(WORK_PLAN_CHECK_ITEM_MAX_LENGTH)
  @IsArray()
  @ValidateNested({ each: true })
  items: Array<CreateWorkSafetyCheckItemDto>;
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      category: string;
      items: Array<CreateWorkSafetyCheckItemDto>;
    },
  ) {
    super(props);
    if (props) {
      this.category = props.category;
      this.items = props.items;
    }
  }
}
