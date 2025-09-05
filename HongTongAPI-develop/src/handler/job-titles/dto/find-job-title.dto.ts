import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { JOB_TITLE_CATEGORY } from '../enum/job-title-category.enum';

export class FindJobTitleDto {
  @ApiProperty({
    description: `jobTitleUUID`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  jobTitleUUID?: string;
  @ApiProperty({
    description: `직책`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  position?: string;
  @ApiProperty({
    description: `직종`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  occupation?: string;
  @ApiProperty({
    description: `직책/직종 카테고리${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(JOB_TITLE_CATEGORY),
    ])}`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(JOB_TITLE_CATEGORY)
  category?: JOB_TITLE_CATEGORY;
}
