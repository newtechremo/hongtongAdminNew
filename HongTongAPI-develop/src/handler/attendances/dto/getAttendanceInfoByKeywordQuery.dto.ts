import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  Length,
  IsUUID,
  IsDateString,
} from 'class-validator';
import { PageNation } from '../../../base/pageNation';

export class GetAttendanceInfoDefaultQueryDto extends PageNation {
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
    description: '시공사 필터. 시공사 출퇴근 내역 상세 조회시 필요하다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: '협력사 필터. 협력사 출퇴근 내역 상세 조회시 필요하다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `attendance count를 조회할 시작 날짜 (UTC-0). 마지막 출근 날짜 필터`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  startDate?: Date;
  @ApiProperty({
    description: `attendance count를 조회할 종료 날짜 (UTC-0). 마지막 출근 날짜 필터`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  endDate?: Date;
  @ApiProperty({
    description: '첫 출근 시작일',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  firstAttendanceStartDate?: Date;
  @ApiProperty({
    description: '첫 출근 마지막일',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsDateString()
  firstAttendanceEndDate?: Date;
}
