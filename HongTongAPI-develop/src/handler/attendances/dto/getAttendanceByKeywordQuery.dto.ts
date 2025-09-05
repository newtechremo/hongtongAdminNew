import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsDateString,
  IsString,
  Length,
  IsUUID,
  IsArray,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../enum/attendance-search-user-type.enum';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { SORT_DIRECTION_ENUM } from '../../../settings/QuotaManager';

export enum SEARCH_ATTENDANCE_SORTING_KEY {
  'attendanceTime' = 'attendanceTime',
  'role' = 'role',
  'team' = 'team',
  'note' = 'note',
}
export type searchAttendanceSortingKeyType =
  keyof typeof SEARCH_ATTENDANCE_SORTING_KEY;

export class GetAttendanceDefaultQueryDto extends PageNation {
  @ApiProperty({
    description: `관리자, 근로자 필터 ${generateGFMTable([
      ['키', '설명'],
      ...getKenAndValueArrayFromEnum(SEARCH_ATTENDANCE_USER_TYPE),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsString()
  searchUserType: SEARCH_ATTENDANCE_USER_TYPE;
  @ApiProperty({
    description: `targetDay (toISOString)`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  targetDay: Date;
  @ApiProperty({
    description: `팀 필터.${lineBreakFromMD}
    /v1/team/search-resource-team 로 나오는 값들을 필터로 생성하면 된다.${lineBreakFromMD}
    팀 전체보기의 경우 teamUUID 값 입력x`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsArray()
  teamUUID?: string[];
  @ApiProperty({
    description: '검색에 사용할 키워드',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
  @ApiProperty({
    description: '시공사 필터. 시공사 출근 상세 조회시 필요하다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: '협력사 필터. 협력사 출근 상세 조회시 필요하다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: '사고 발생 등록된 출근 여부',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  attendanceAccident?: boolean;

  @ApiProperty({
    description: `검색에 사용할 정렬 키. 키를 지정하지 않는다면 최신 생성 순으로 정렬된다.`,
    required: false,
    nullable: false,
    enum: SEARCH_ATTENDANCE_SORTING_KEY,
  })
  @IsOptional()
  @IsEnum(SEARCH_ATTENDANCE_SORTING_KEY)
  @IsString()
  sortingKey?: searchAttendanceSortingKeyType;
  @ApiProperty({
    description: `검색에 사용할 정렬 키로 정렬할 방향. 키 지정시에는 무조건 보내야함.${lineBreakFromMD}
      최신 날짜로 sorting 할 경우는 sortDirection을 DESC로 하면 된다.`,
    required: false,
    nullable: false,
    enum: SORT_DIRECTION_ENUM,
  })
  @IsOptional()
  @IsEnum(SORT_DIRECTION_ENUM)
  sortDirection?: SORT_DIRECTION_ENUM;
  @ApiProperty({
    description: '승인된 출근 조회 여부',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  attendanceApproved?: boolean;
}
