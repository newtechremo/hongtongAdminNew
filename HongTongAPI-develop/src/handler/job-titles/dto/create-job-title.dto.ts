import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  JOB_TITLE_CATEGORY,
  JOB_TITLE_CREATOR,
} from '../enum/job-title-category.enum';

export class CreateJobTitleDto {
  constructor(params?: {
    category?: JOB_TITLE_CATEGORY;
    position?: string;
    occupation?: string;
    default?: boolean;
    version?: number;
    contractorUUID?: string;
    tongPlaceUUID?: string;
  }) {
    if (params) {
      this.category = params.category;
      this.position = params.position;
      this.occupation = params.occupation;
      this.default = params.default;
      this.version = params.version;
      this.contractorUUID = params.contractorUUID;
      this.tongPlaceUUID = params.tongPlaceUUID;
    }
  }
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
    required: true,
    nullable: false,
  })
  @IsEnum(JOB_TITLE_CATEGORY)
  category: JOB_TITLE_CATEGORY;
  @ApiProperty({
    description: `기본 job title 여부.${lineBreakFromMD}
    job title을 새로 만드는 경우라면 false로 세팅해 주면 된다`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsBoolean()
  default: boolean;
  @ApiProperty({
    description: `엑셀 version`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsNumber()
  version: number;

  @ApiProperty({
    description: `시공사 uuid (시공사 소속 job title 생성할시 입력)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string | null;
  @ApiProperty({
    description: `현장 uuid (현장 소속 job title 생성할시 입력)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  tongPlaceUUID?: string | null;
}

export class JobTitleCreator {
  @ApiProperty({
    description: `job title 생성하는 resource ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(JOB_TITLE_CREATOR),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsEnum(JOB_TITLE_CREATOR)
  @IsString()
  creator: JOB_TITLE_CREATOR;
}
