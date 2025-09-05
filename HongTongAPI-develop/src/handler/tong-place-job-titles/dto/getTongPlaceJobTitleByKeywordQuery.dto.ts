import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, Length } from 'class-validator';
import { PageNation } from '../../../base/pageNation';

export class GetTongPlaceJobTitleQueryDto extends PageNation {
  @ApiProperty({
    description:
      'job title을 검색할 현장 uuid. (협력사의 경우 따로 직책/직종이 없어 현장의 직책/직종을 사용한다.)',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '검색에 사용할 키워드',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  keyword?: string;
}
