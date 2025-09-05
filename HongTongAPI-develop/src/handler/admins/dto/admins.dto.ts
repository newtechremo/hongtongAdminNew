import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class DAUQueryDto {
  @ApiProperty({
    description: '구하고자 하는 날짜, YYYY-MM-DD로 입력한다',
    required: true,
    nullable: false,
  })
  @IsString()
  date: string;
}
export class DAUPeriodDto {
  @ApiProperty({
    description:
      '시작일, 기본값은 7daysAgo. YYYY-MM-DD, NdaysAgo, yesterday, or today로 입력한다',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  startDate?: string = '7daysAgo';

  @ApiProperty({
    description: '종료일, 기본값은 today.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  endDate?: string = 'today';
}

export class MAUQueryDto {
  @ApiProperty({
    description: '연도, 기본값은 2024년.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  year?: string = '2024';

  @ApiProperty({
    description: '월, 기본값은 1월. 01 ~ 12로 입력한다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  month?: string = '01';
}
//기간 동안의 월간 접속자 확인 함수 dto
export class MAUPeriodDto {
  @ApiProperty({
    description:
      '시작일. YYYY-MM-DD 형태로 입력한다. DD가 1일이 아닌 경우 내부에서 1일로 세팅함',
    required: true,
    nullable: false,
  })
  startDate: string;

  @ApiProperty({
    description:
      '종료일. YYYY-MM-DD 형태로 입력한다. DD가 말일이 아닌 경우 내부에서 말일로 세팅함',
    required: true,
    nullable: false,
  })
  endDate: string;
}

export class YAUQueryDto {
  @ApiProperty({
    description: '연도, 기본값은 2024년.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  year?: string = '2024';
}

//기간 동안의 연간 접속자 확인 함수 dto
export class YAUPeriodDto {
  @ApiProperty({
    description: '시작 연도',
    required: true,
    nullable: false,
  })
  startYear: string;

  @ApiProperty({
    description: '종료 연도',
    required: true,
    nullable: false,
  })
  endYear: string;
}

// class validator로 외부 api 결과 체크
export class CheckGoogleAPIResponsesDto {
  @ApiProperty({
    description: `google analytics API response type 확인하는 DTO`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => checkDataRowDto)
  @IsArray()
  @ValidateNested({ each: true })
  rows?: checkDataRowDto[];
}

export class checkDataRowDto {
  @ApiProperty({
    description: `dimensionValues[] array 확인`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @Type(() => checkDimensionValuesDto)
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  dimensionValues?: checkDimensionValuesDto[];

  @ApiProperty({
    description: `metricValues[] array 확인`,
    required: true,
    nullable: false,
  })
  @Type(() => checkMetricValuesDto)
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  metricValues: checkMetricValuesDto[];
}

export class checkDimensionValuesDto {
  @ApiProperty({
    description: `dimensionValues[] 내부 values 타입 확인`,
    required: true,
    nullable: false,
  })
  @IsString()
  value: string;
}

export class checkMetricValuesDto {
  @ApiProperty({
    description: `metricValues[] 내부 values 타입 확인`,
    required: true,
    nullable: false,
  })
  @IsString()
  value: string;
}
