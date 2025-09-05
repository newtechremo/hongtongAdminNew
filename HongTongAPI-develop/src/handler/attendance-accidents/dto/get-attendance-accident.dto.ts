import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import { generateGFMTable } from '../../../utils/MarkDownUtils';
import { SEARCH_ATTENDANCE_USER_TYPE } from '../../attendances/enum/attendance-search-user-type.enum';

export class GetAttendanceAccidentQueryDto extends PageNation {
  @ApiProperty({
    description: `관리자, 근로자 필터 ${generateGFMTable([
      ['키', '설명'],
      ...getKenAndValueArrayFromEnum(SEARCH_ATTENDANCE_USER_TYPE),
    ])}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  searchUserType?: SEARCH_ATTENDANCE_USER_TYPE;
  @ApiProperty({
    description: `targetDay (toISOString)`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  targetDay: Date;
  @ApiProperty({
    description: '시공사 필터. 시공사 출근 상세 조회시 필요하다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: '협력사 필터. 협력사 출근 상세 조회시 필요하다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: '팀 필터. 협력사 사고자 목록 조회시 필요하다.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  teamUUID?: string;
}
