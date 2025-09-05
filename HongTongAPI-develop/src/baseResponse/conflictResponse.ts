import { ApiProperty } from '@nestjs/swagger';
import { lineBreakFromMD } from '../utils/MarkDownUtils';
import { ConflictException } from '@nestjs/common';

export class ConflictResponse {
  @ApiProperty({
    description: `${ConflictException.name} 발생 이유 나타내는 메시지.${lineBreakFromMD}
    Unique해야 하는 값이 중복되었을 때 발생한다.`,
    required: true,
    nullable: false,
  })
  message: string;
}
