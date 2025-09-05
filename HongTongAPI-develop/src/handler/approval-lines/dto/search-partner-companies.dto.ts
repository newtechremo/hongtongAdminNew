import { ApiProperty } from '@nestjs/swagger';
import {
  DEFAULT_PAGE_ITEM_COUNT,
  DEFAULT_PAGE_NO,
  PageNation,
} from '../../../base/pageNation';
import { IsOptional, IsString, Length } from 'class-validator';

export class SearchPartnerCompaniesForCreateApproveLineParamsDto {
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
}
export class SearchPartnerCompaniesForCreateApproveLineQueryDto extends PageNation {
  @ApiProperty({
    description: '검색에 사용할 키워드(협력사 이름 검색)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
}

export class SearchPartnerCompaniesForCreateApproveLineDto {
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: '검색에 사용할 키워드(협력사 이름 검색)',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
  @ApiProperty({
    description: '가지고 올 아이템 갯수(default 20개)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_ITEM_COUNT,
  })
  @IsOptional()
  count?: number;
  @ApiProperty({
    description: '가지고 올 아이템 페이지(default 1)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_NO,
  })
  @IsOptional()
  page?: number;
}
