import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import {
  PERMISSION_STATE,
  PermissionStateType,
} from '../../../settings/QuotaManager';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';

export class GetContractorQueryDto extends PageNation {
  @ApiProperty({
    description: '검색에 사용할 키워드',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
  @ApiProperty({
    description: `시공사 허용 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: false,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @IsString()
  @IsEnum(PERMISSION_STATE)
  allowState?: PermissionStateType;
}
