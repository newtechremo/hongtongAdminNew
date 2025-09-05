import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional, Length } from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import { SEARCH_PERMISSION_USER_TYPE } from '../enum/search-user-type';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';

export class GetContractorPermissionQueryDto extends PageNation {
  @ApiProperty({
    description: '출근 현황 조회할 시공사 uuid',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  contractorUUID: string;
  @ApiProperty({
    description: `관리자, 근로자 필터 ${generateGFMTable([
      ['키', '설명'],
      ...getKenAndValueArrayFromEnum(SEARCH_PERMISSION_USER_TYPE),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsOptional()
  @IsUUID(4)
  searchUserType?: SEARCH_PERMISSION_USER_TYPE;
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

export class GetPartnerCompanyPermissionQueryDto extends PageNation {
  @ApiProperty({
    description: '출근 현황 조회할 협력사 uuid',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID: string;
  @ApiProperty({
    description: `관리자, 근로자 필터 ${generateGFMTable([
      ['키', '설명'],
      ...getKenAndValueArrayFromEnum(SEARCH_PERMISSION_USER_TYPE),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsOptional() // 출근현황 조회에서는 필수
  @IsUUID(4)
  searchUserType?: SEARCH_PERMISSION_USER_TYPE;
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

export class GetTongPlacePermissionQueryDto extends PageNation {
  @ApiProperty({
    description: '출근 현황 조회할 현장 uuid',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: `관리자, 근로자 필터 ${generateGFMTable([
      ['키', '설명'],
      ...getKenAndValueArrayFromEnum(SEARCH_PERMISSION_USER_TYPE),
    ])}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsOptional()
  @IsUUID(4)
  searchUserType?: SEARCH_PERMISSION_USER_TYPE;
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
