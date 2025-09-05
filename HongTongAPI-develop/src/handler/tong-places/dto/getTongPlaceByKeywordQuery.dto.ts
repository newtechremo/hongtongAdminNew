import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import { getKeysFromEnum } from '../../../utils/EnumUtil';
import {
  PERMISSION_STATE,
  SORT_DIRECTION_ENUM,
} from '../../../settings/QuotaManager';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { TongPlaceStateEnum } from '../enum/tong-place-state.enum';
import { Transform } from 'class-transformer';

export type searchOrganizationAllowStateParamType =
  | keyof typeof PERMISSION_STATE
  | 'ALL';
export type searchOrganizationStateParamType =
  | keyof typeof TongPlaceStateEnum
  | 'ALL';

export enum SEARCH_TONG_PLACE_SORTING_KEY {
  'createdAt' = 'createdAt',
  'name' = 'name',
  'allowState' = 'allowState',
}
export type searchSortingKeyType = keyof typeof SEARCH_TONG_PLACE_SORTING_KEY;
export class GetTongPlaceQueryDto extends PageNation {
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
    description: `검색에 포함 될 현장의 AllowState. ALL 이면 상태와 상관없이 전부 검색${generateGFMTable(
      [['현장의 승인 상태'], getKeysFromEnum(PERMISSION_STATE).concat('ALL')],
    )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsIn(getKeysFromEnum(PERMISSION_STATE).concat('ALL'))
  @IsString()
  allowState?: searchOrganizationAllowStateParamType;
  @ApiProperty({
    description: `현장의 공사 진행 상태.${lineBreakFromMD}
    처음 공사 시작일 과 공사 마감일이 설정 안된 상태는 ${
      TongPlaceStateEnum.NOT_STARTED
    } 이다.${lineBreakFromMD}
    constructionStartDate(공사 시작 날짜)부터 constructionEndDate(공사 마감 날짜) 까지는 ${
      TongPlaceStateEnum.IN_OPERATION
    } 이다.${lineBreakFromMD}
    constructionEndDate 가 지난 경우는 ${
      TongPlaceStateEnum.COMPLETED
    } 상태이고${lineBreakFromMD}
    중간에 중단 요청을 한경우는 ${
      TongPlaceStateEnum.STOPPED
    } 이다.${lineBreakFromMD}
    ALL은 모든 상태의 현장을 검색.${lineBreakFromMD}
    ${generateGFMTable([
      ['가능한 상태.'],
      getKeysFromEnum(TongPlaceStateEnum).concat('ALL'),
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsIn(getKeysFromEnum(TongPlaceStateEnum).concat('ALL'), { each: true })
  @IsArray()
  state?: searchOrganizationStateParamType[];
  @ApiProperty({
    description: `검색에 사용할 정렬 키. 키를 지정하지 않는다면 최신 생성 순으로 정렬된다.`,
    required: false,
    nullable: false,
    enum: SEARCH_TONG_PLACE_SORTING_KEY,
  })
  @IsOptional()
  @IsEnum(SEARCH_TONG_PLACE_SORTING_KEY)
  @IsString()
  sortingKey?: searchSortingKeyType;
  @ApiProperty({
    description: `검색에 사용할 정렬 키로 정렬할 방향. 키 지정시에는 무조건 보내야함.${lineBreakFromMD}
      최신 날짜로 sorting 할 경우는 sortDirection을 DESC로 하면 된다.${lineBreakFromMD}
      sortingKey가 allowState인 경우 REQUESTED, ALLOWED, DISALLOWED 순으로 조회시 'ASC'`,
    required: false,
    nullable: false,
    enum: SORT_DIRECTION_ENUM,
  })
  @IsOptional()
  @IsEnum(SORT_DIRECTION_ENUM)
  sortDirection?: SORT_DIRECTION_ENUM;
}
