import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsEnum,
  IsMongoId,
  isNumber,
  isNumberString,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Types } from 'mongoose';
import { lineBreakFromMD } from '../utils/MarkDownUtils';

export const DEFAULT_PAGE_ITEM_COUNT = 20;
export const DEFAULT_PAGE_NO = 1;
export type PageNationPropsType = { count?: number; page?: number };
export class PageNation {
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

  constructor(props?: PageNationPropsType) {
    if (props) {
      if (isNumber(props.count)) this.count = props.count;
      if (isNumber(props.page)) this.page = props.page;
      if (isNumberString(props.count))
        this.count = parseInt(props.count.toString(10));
      if (isNumberString(props.page))
        this.page = parseInt(props.page.toString(10));
    }
  }
}

export type CursorDirectionEnumType = keyof typeof CursorDirectionEnum;
export enum CursorDirectionEnum {
  'before' = 'before',
  'after' = 'after',
}
export type MongoCursorBaseDtoConstructionType = {
  _id: Types.ObjectId | string;
  direction?: CursorDirectionEnum;
};
export class MongoCursorBaseDto {
  @ApiProperty({
    description: `첫 페이지 검색 후 나온 결과의 마지막 데이터의 _id.`,
    required: true,
    nullable: false,
  })
  @Type(() => Types.ObjectId)
  @IsMongoId()
  _id: Types.ObjectId;
  @ApiProperty({
    description: `cursor 사용 시 조회 방향. 사용하는 API의 리스트 데이터의 기본 정렬방향을 확인하고 사용한다.
    최신 데이터 정렬기준으로는 다음과 같다.${lineBreakFromMD}
    before(호출될 상황:리스트에서 *상단 닿기*)의 경우는 커서보다 최신 데이터,${lineBreakFromMD}
    after(호출될 상황:리스트에서 *하단 닿기*)의 경우는 커서보다 과거 데이터 조회 이다.${lineBreakFromMD}
    과거데이터부터 정렬된 기준으로는 다음과 같다.${lineBreakFromMD}
    before(호출될 상황:리스트에서 *하단 닿기*)의 경우는 커서보다 최신 데이터,${lineBreakFromMD}
    after(호출될 상황:리스트에서 *상단 닿기*)의 경우는 커서보다 과거 데이터 조회 이다.${lineBreakFromMD}`,
    required: false,
    nullable: false,
    enum: CursorDirectionEnum,
  })
  @IsOptional()
  @IsEnum(CursorDirectionEnum)
  direction?: CursorDirectionEnum;

  constructor(props?: MongoCursorBaseDtoConstructionType) {
    if (props) {
      if (typeof props._id === 'string')
        this._id = new Types.ObjectId(props._id);
      else this._id = props._id;
      if (props.direction) this.direction = props.direction;
    }
  }
}
export class MongoCursorWithCreatedAtDto extends MongoCursorBaseDto {
  @ApiProperty({
    description: `첫 페이지 검색 후 나온 커서 데이터의 createdAt.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  createdAt?: Date;

  constructor(
    props?: MongoCursorBaseDtoConstructionType & {
      createdAt?: Date | string;
    },
  ) {
    super(props);
    if (props) {
      if (!props.createdAt) return;
      if (typeof props.createdAt === 'string')
        this.createdAt = new Date(props.createdAt);
      else this.createdAt = props.createdAt;
    }
  }
}
export class MongoCursorWithUpdatedAtDto extends MongoCursorBaseDto {
  @ApiProperty({
    description: `첫 페이지 검색 후 나온 커서 데이터의 updatedAt.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  updatedAt?: Date;

  constructor(
    props?: MongoCursorBaseDtoConstructionType & { updatedAt?: Date | string },
  ) {
    super(props);
    if (props) {
      if (!props.updatedAt) return;
      if (typeof props.updatedAt === 'string')
        this.updatedAt = new Date(props.updatedAt);
      else this.updatedAt = props.updatedAt;
    }
  }
}
