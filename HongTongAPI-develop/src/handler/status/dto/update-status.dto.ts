import { ApiProperty, PickType } from '@nestjs/swagger';
import { CreateStatusBodyDto } from './create-status-body.dto';
import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateStatusDto extends PickType(CreateStatusBodyDto, [
  'issuedAt',
  'estimatedCompletionTime',
]) {
  @ApiProperty({
    description: `서버 상태 설명 내용.(점검중이면 점검내용 등)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  description: string;
  @ApiProperty({
    description: `서버 상태 설명 내용.(점검중이면 점검내용 등)`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsBoolean()
  isClosed: boolean;
  @ApiProperty({
    description: `수정 할 서버 상태 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID()
  statusUUID: string;
}
