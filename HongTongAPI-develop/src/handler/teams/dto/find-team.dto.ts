import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID, IsString } from 'class-validator';

export class FindTeamDto {
  @ApiProperty({
    description: `팀 uuid`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  teamUUID?: string;
  @ApiProperty({
    description: `팀 사업자 등록 번호`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `팀 이름`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  name?: string;
}
