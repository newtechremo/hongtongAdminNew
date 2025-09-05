import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class FindContractorDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `시공사 사업자 등록 번호`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `시공사 이름`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  name?: string;
}

export class FindOneContractorPermissionParamDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `user uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}

export class FindOwnerParticipatedTongPlacePermissionListParamDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `참여 현장 목록 조회할 대상 User uuid`,
    required: false,
    nullable: true,
  })
  @IsUUID(4)
  @IsString()
  userUUID: string;
}

export class FindCountWithContractorDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export enum DateRangeKeywordEnum {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}
export class SetDateRangeWithKeywordDto {
  @ApiProperty({
    description: `시작 날짜 (UTC-0)`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: `일간 / 주간 / 월간 구분하는 키워드`,
    required: true,
    nullable: false,
  })
  @IsEnum(DateRangeKeywordEnum)
  dateRangeKeyword: DateRangeKeywordEnum;
}
