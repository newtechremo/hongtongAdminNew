import { PageNation } from '../../../base/pageNation';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';
import {
  getKenAndValueArrayFromEnum,
  getKeysFromEnum,
} from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';

export class SearchCreateTongPlaceTransactionQueryDto extends PageNation {
  // @ApiProperty({
  //   description: `검색용 키워드. 0 ~ 1000 자 제한.`,
  //   required: false,
  //   nullable: false,
  // })
  // @IsOptional()
  // @IsString()
  // @Length(0, 1000)
  // keyword?: string;
  @ApiProperty({
    description: `시공사 운영자가 리스트를 확인할 때 시공사 UUID.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `백오피스에서 요청 보내는 경우만 true 로 보내고 그 외에는 안보내거나 false 로 보낸다.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  isAdmin?: boolean;
  @ApiProperty({
    description: `현장 허용 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsIn(getKeysFromEnum(PERMISSION_STATE), { each: true })
  @IsEnum(PERMISSION_STATE)
  state?: PERMISSION_STATE[];
}
