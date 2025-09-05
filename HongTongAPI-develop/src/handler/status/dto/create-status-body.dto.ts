import { HealthStatusEnum } from '../enums/health-status-enum';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { transformWrapper } from '../../../utils/transformWrapper';
import { StatusFilesType } from '../entities/status.entity';

export class CreateStatusBodyDto {
  @ApiProperty({
    description: `서버 상태${lineBreakFromMD}${generateGFMTable(
      [['key', 'description']].concat(
        getKenAndValueArrayFromEnum(HealthStatusEnum),
      ),
    )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEnum(HealthStatusEnum)
  healthStatus: HealthStatusEnum;
  @ApiProperty({
    description: `서버 상태 제목.(점검중이면 점검내용 등)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  title?: string;
  @ApiProperty({
    description: `서버 상태 설명 내용.(점검중이면 점검내용 등)`,
    required: true,
    nullable: false,
  })
  @IsString()
  description: string;
  @ApiProperty({
    description: `점검인지 아니면 현장통 시스템 일반 공지인지 여부. 일반공지 일 때 true 이며 default 는 true.
    그리고 이 값이 true 일 때 healthStatus 는 null 이다.`,
    required: true,
    nullable: false,
  })
  @IsOptional()
  @Transform(transformWrapper(Boolean), { toClassOnly: true })
  @IsBoolean()
  isNormalAnnouncement?: boolean;
  @ApiProperty({
    description: '핫픽스, 정기 점검등 작업 시작 시간',
    required: false,
    nullable: true,
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString()
  issuedAt?: Date;
  @ApiProperty({
    description: '핫픽스, 정기 점검등 작업 종료 얘정 시간',
    required: false,
    nullable: true,
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString()
  estimatedCompletionTime?: Date;
  @ApiProperty({
    description: `${HealthStatusEnum.InMaintenanceMode} 나 ${HealthStatusEnum.ApplyingHotfix} 의 경우
     작업이 첫 Status 생성보다 길어질 때 연장 생성시 사용.${lineBreakFromMD}
     처음 생성한 Status 의 UUID.`,
    required: false,
    nullable: true,
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID(4)
  parentStatusUUID?: string;

  @ApiProperty({
    description: `공지사항 첨부 파일 url 리스트. 5 개 제한`,
    required: false,
    nullable: false,
    type: 'file',
    items: {
      type: 'string',
      format: 'binary',
    },
    isArray: true,
  })
  files?: string[] | StatusFilesType;
}

export class CreateStatusDto extends CreateStatusBodyDto {
  @ApiProperty({
    description: `서버 상태 작성한 관리자의 name`,
    required: true,
    nullable: false,
  })
  @IsString()
  authorName: string;
}
