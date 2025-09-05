import { MessageBaseDto } from '../dto/message.dto';
import { ApiProperty } from '@nestjs/swagger';

export class RemoSocketBaseSuccessResponse {
  @ApiProperty({
    description: '내용과 메시지 transactionUUID 담은 간략한 메시지',
    required: true,
    nullable: false,
  })
  message: MessageBaseDto;
}
