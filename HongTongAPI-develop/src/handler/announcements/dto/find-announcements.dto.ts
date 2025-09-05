import {
  DEFAULT_PAGE_ITEM_COUNT,
  DEFAULT_PAGE_NO,
  PageNation,
} from '../../../base/pageNation';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  AnnouncementType,
  AnnouncementTypeEnum,
  AnnouncementTypeSwaggerEnum,
} from '../enum/announcement-type.enum';

export class SearchAnnouncementsParamsDto {
  @ApiProperty({
    description: `시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class SearchAnnouncementsByPageNationQueryDto extends PageNation {
  @ApiProperty({
    description: `현장 UUID(현장에 대해서만 조회할 때 세팅)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  tongPlaceUUID?: string;
  @ApiProperty({
    description: `검색어(제목) 비어있거나 안보내면 전체 검색`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  keyword?: string;
  @ApiProperty({
    description: `검색할 전달사항 종류(안보내면 전체검색) 종류는 아래와 같다.${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
    ])}`,
    required: false,
    nullable: false,
    enum: AnnouncementTypeEnum,
  })
  @IsOptional()
  @IsEnum(AnnouncementTypeEnum)
  announcementType?: AnnouncementType;
}

export class SearchAnnouncementsByCursorQueryDto extends OmitType(PageNation, [
  'page',
]) {
  @ApiProperty({
    description: `현장 UUID(현장에 대해서만 조회할 때 세팅)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  tongPlaceUUID?: string;
  @ApiProperty({
    description: `검색어(제목) 비어있거나 안보내면 전체 검색`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiProperty({
    description: `첫 페이지 검색 후 나온 결과의 마지막 데이터의 _id.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsMongoId()
  cursor?: string;
  @ApiProperty({
    description: `검색할 전달사항 종류(안보내면 전체검색) 종류는 아래와 같다.${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
    ])}`,
    required: false,
    nullable: false,
    enum: AnnouncementTypeEnum,
  })
  @IsOptional()
  @IsEnum(AnnouncementTypeEnum)
  announcementType?: AnnouncementType;
}

export class SearchAnnouncementsByPageNationDto {
  @ApiProperty({
    description: '가지고 올 아이템 갯수(default 20개)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_ITEM_COUNT,
  })
  count?: number;
  @ApiProperty({
    description: '가지고 올 아이템 페이지(default 1)',
    required: false,
    nullable: true,
    default: DEFAULT_PAGE_NO,
  })
  page?: number;
  @ApiProperty({
    description: `시공사 UUID`,
    required: true,
    nullable: false,
  })
  contractorUUID: string;
  @ApiProperty({
    description: `현장 UUID(현장에 대해서만 조회할 때 세팅)`,
    required: false,
    nullable: false,
  })
  tongPlaceUUID?: string;
  @ApiProperty({
    description: `검색어(제목) 비어있거나 안보내면 전체 검색`,
    required: true,
    nullable: false,
  })
  keyword: string;
  @ApiProperty({
    description: `검색할 전달사항 종류(안보내면 전체검색) 종류는 아래와 같다.${lineBreakFromMD}
    ${generateGFMTable([
      ['value', 'description'],
      ...getKenAndValueArrayFromEnum(AnnouncementTypeSwaggerEnum),
    ])}`,
    required: false,
    nullable: false,
    enum: AnnouncementTypeEnum,
  })
  announcementType?: AnnouncementType;
}

export class SearchAnnouncementsByCursorDto extends OmitType(
  SearchAnnouncementsByPageNationDto,
  ['page'],
) {
  @ApiProperty({
    description: `첫 페이지 검색 후 나온 결과의 마지막 데이터의 _id.`,
    required: false,
    nullable: false,
  })
  cursor?: string;
}
