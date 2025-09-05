import { ModifyRiskAssessmentMongoDBDocumentBaseDto } from './update-document.dto';
import { WorkSafetyCheckItemDocument } from '../schemas/work-safety-check-item.schema';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType } from '../../../types/dto/document/risk-assessment-document';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { transformWrapper } from '../../../utils/transformWrapper';

export class WorkSafetyCheckItemContentDescriptionDto {
  @ApiProperty({
    description:
      '안전조치 텍스트. 개선대책 들어가는 곳은 counterMeasureDescription 애 세팅',
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  safetyActionDescription?: string;
  @ApiProperty({
    description:
      '개선대책 텍스트. 안전조치 들어가는 곳은 safetyActionDescription 애 세팅',
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  counterMeasureDescription?: string;
  constructor(props?: {
    safetyActionDescription?: string;
    counterMeasureDescription?: string;
  }) {
    if (props) {
      if (props.safetyActionDescription)
        this.safetyActionDescription = props.safetyActionDescription;
      if (props.counterMeasureDescription)
        this.counterMeasureDescription = props.counterMeasureDescription;
    }
  }
}
export class CreateWorkSafetyCheckItemDto extends ModifyRiskAssessmentMongoDBDocumentBaseDto<WorkSafetyCheckItemDocument> {
  @ApiProperty({
    description: '점검사항 설명 텍스트.',
    required: true,
    nullable: false,
  })
  @IsString()
  description: string;
  @ApiProperty({
    description: `적정 수준. 적정 수준을 사용하는 곳에서만 세팅하도록 한다.${lineBreakFromMD}
    appropriateness 가 true 이면 나머지 세팅하지 않고 false 이면  safetyActionDescription 을 입력 한다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  appropriateness?: boolean;
  @ApiProperty({
    description:
      '점검사항 종류에 따라 안전조치 텍스트 들어가는 곳은 safetyActionDescription 에 세팅. 개선대책 들어가는 곳은 counterMeasureDescription 애 세팅',
    required: true,
    nullable: false,
    type: () => WorkSafetyCheckItemContentDescriptionDto,
  })
  @Type(() => WorkSafetyCheckItemContentDescriptionDto)
  @ValidateNested()
  contentDescription: WorkSafetyCheckItemContentDescriptionDto;
  constructor(
    props?: ModifyRiskAssessmentMongoDBDocumentBaseDtoPropsType & {
      description: string;
      appropriateness?: boolean;
      contentDescription: WorkSafetyCheckItemContentDescriptionDto;
    },
  ) {
    super(props);
    if (props) {
      this.description = props.description;
      this.appropriateness = props.appropriateness;
      this.contentDescription = props.contentDescription;
    }
  }
}
