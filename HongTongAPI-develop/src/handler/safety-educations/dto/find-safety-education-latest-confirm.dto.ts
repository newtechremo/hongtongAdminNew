import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNumberString,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  SAFETY_EDUCATION_CATEGORY,
  SAFETY_EDUCATION_CATEGORY_SWAGGER,
} from '../enum/safety-education-category.enum';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

export class FindSafetyEducationLatestConfirmParamsDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `조횡에 사용할 넘어간 월 수. 1 ~ 12 개월까지`,
    required: true,
    nullable: false,
  })
  @IsNumberString()
  monthCount: number;
}

export class GetOverMonthSafetyEducationLatestConfirmQueryDto extends PageNation {
  @ApiProperty({
    description: `삭제된 문서 포함 여부.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  withDeleted?: boolean;
}

export class GetOverMonthSafetyEducationLatestConfirmDto extends PageNation {
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlace;
  @ApiProperty({
    description: `조회할 안전교육 종류.${lineBreakFromMD}
    ${generateGFMTable([
      ['값', '설명'],
      ...getKenAndValueArrayFromEnum(SAFETY_EDUCATION_CATEGORY_SWAGGER),
    ])}`,
    required: false,
    nullable: false,
    enum: SAFETY_EDUCATION_CATEGORY_SWAGGER,
  })
  educationCategory: SAFETY_EDUCATION_CATEGORY;
  @ApiProperty({
    description: `조회에 사용할 넘어간 월 수. 1 ~ 12 개월까지`,
    required: true,
    nullable: false,
  })
  monthCount: number;
  @ApiProperty({
    description: `1개월 계산에 사용할 Date`,
    required: true,
    nullable: false,
  })
  confirmedAt: Date;
  @ApiProperty({
    description: `삭제된 문서 포함 여부.`,
    required: false,
    nullable: false,
  })
  withDeleted?: boolean;
}
