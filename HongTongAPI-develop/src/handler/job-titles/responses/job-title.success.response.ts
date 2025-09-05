import { ApiProperty } from '@nestjs/swagger';
import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { JOB_TITLE_CATEGORY } from '../enum/job-title-category.enum';

export class JobTitleDefaultSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `직책`,
    required: false,
    nullable: true,
  })
  position: string;
  @ApiProperty({
    description: `직종`,
    required: false,
    nullable: true,
  })
  occupation: string;
  @ApiProperty({
    description: `직책/직종 카테고리${generateGFMTable([
      ['값', '설명'],
      ...getKenAndValueArrayFromEnum(JOB_TITLE_CATEGORY),
    ])}`,
    required: true,
    nullable: false,
  })
  category: JOB_TITLE_CATEGORY;
  @ApiProperty({
    description: `기본 job title 여부`,
    required: true,
    nullable: false,
  })
  default: boolean;
  @ApiProperty({
    description: `엑셀 version`,
    required: true,
    nullable: false,
  })
  version: number;
}

export class SearchJobTitleSuccessResponse {
  @ApiProperty({
    description: `검색된 job title list`,
    required: true,
    nullable: false,
    type: () => [JobTitleDefaultSuccessResponse],
  })
  jobTitle: JobTitleDefaultSuccessResponse[];
  @ApiProperty({
    description: `count`,
    required: true,
    nullable: false,
  })
  count: number;
}
