import { PageNation } from '../../../base/pageNation';
import { ApiProperty } from '@nestjs/swagger';
import { HIDDEN_STATE, PERMISSION_STATE } from '../../../settings/QuotaManager';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class FindTongPlaceOrContractorBackOfficeQueryDto extends PageNation {
  @ApiProperty({
    description: `검색용 키워드.${lineBreakFromMD}
      현장 검색 API 에서는 현장 이름, 현장 번호로 검색.${lineBreakFromMD}
      시공사 검색 API 에서는 시공사 이름, 시공사 전화번호, 시공사 핸드폰번호로 검색.${lineBreakFromMD}
      빈 문자열은 전체 검색`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  keyword?: string;
  @ApiProperty({
    description: `현장 검색 API 에서는 검색할 현장 승인 상태 필터. ${lineBreakFromMD}
      시공사 검색 API 에서는 검색할 시공사 승인 상태 필터.${lineBreakFromMD}
      전체 검색은 아예 세팅안해서 보내면 됨(required false)`,
    required: false,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @IsOptional()
  @IsEnum(PERMISSION_STATE)
  allowState?: PERMISSION_STATE;

  @ApiProperty({
    description: `현장 검색 API 에서만 동작하며 전체 ${HIDDEN_STATE.ALL},숨김 ${HIDDEN_STATE.HIDDEN},보임 ${HIDDEN_STATE.VISIBLE} 필터.${lineBreakFromMD}
    true 이면 숨김데이터만 false 이면 숨김 아닌 데이터만.
    전체 검색은 아예 세팅안해서 보내거나 ${HIDDEN_STATE.ALL} 세팅하면 됨(required false)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(HIDDEN_STATE)
  hiddenState?: HIDDEN_STATE;
}
