import { CreateTongPlacePermissionDto } from '../../permissions/dto/create-permission.dto';
import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { CreateAccountDto } from '../../users/dto/create-account.dto';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

export class UpsertTongPlacePermissionDto extends CreateTongPlacePermissionDto {
  @ApiProperty({
    description: `수정 될 프로필 전화번호.(수정할 경우만 세팅해서 보내도록 한다.)${lineBreakFromMD}
      Profile 과 permission Profile 의 전화번호가 수정되고 계정 전화번호 수정은 안된다.`,
    required: false,
    nullable: false,
    type: () => CreateAccountDto,
  })
  @IsOptional()
  @ValidateNested()
  phone?: CreateAccountDto;
  @ApiProperty({
    description: '유저 권한 프로필에 있는 유저이름 수정 파라미터.',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  userName?: string;
  @ApiProperty({
    description:
      '출근 통계에 포함, 미포함 여부(Viewer Role 세팅) 세팅 파라미터 false 이면 미포함(Viewer 권한 생성), true 이면 포함(Viewer 권한 있으면 삭제. 없으면 그냥 없음).',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  isIncludeAttendanceAggregation?: boolean;
  @ApiProperty({
    description: 'TongPlacePermissionProfile에 세팅할 contractorUUID',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  contractorUUID?: string;
  @ApiProperty({
    description: 'TongPlacePermissionProfile에 세팅할 partnerCompanyUUID',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @IsUUID(4)
  partnerCompanyUUID?: string;
}
