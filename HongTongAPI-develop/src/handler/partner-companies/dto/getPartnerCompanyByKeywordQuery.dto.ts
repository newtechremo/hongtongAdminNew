import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, Length } from 'class-validator';
import { PageNation } from '../../../base/pageNation';

export class GetPartnerCompanyQueryDto extends PageNation {
  @ApiProperty({
    description:
      'partner company 를 검색할 Contractor uuid. tongPlaceUUID 파라미터를 세팅할 떄는 세팅하지 않는다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description:
      'partner company 를 검색할 tong place uuid. contractorUUID 파라미터를 세팅할 때는 세팅하지 않는다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  tongPlaceUUID?: string;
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
