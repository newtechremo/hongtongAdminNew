import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, Length } from 'class-validator';
import { PageNation } from '../../../base/pageNation';

export class GetContractorTeamQueryDto extends PageNation {
  @ApiProperty({
    description: 'team을 검색할 시공사 uuid.',
    required: false,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  contractorUUID: string;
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

export class GetPartnerCompanyTeamQueryDto extends PageNation {
  @ApiProperty({
    description: 'team을 검색할 협력사 uuid.',
    required: false,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID: string;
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

export class GetTongPlaceTeamQueryDto extends PageNation {
  @ApiProperty({
    description: 'team을 검색할 현장 uuid.',
    required: false,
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
