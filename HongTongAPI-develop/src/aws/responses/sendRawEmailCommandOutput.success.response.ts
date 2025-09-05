import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ResponseMetadata } from '@smithy/types/dist-types/response';

export class SendEmailCommandMetaData implements ResponseMetadata {
  @ApiPropertyOptional({
    description: '이 작업에 대해 마지막으로 받은 HTTP 응답의 상태 코드입니다.',
    type: Number,
  })
  httpStatusCode?: number;

  @ApiPropertyOptional({
    description:
      '이 작업을 위해 마지막으로 전송된 요청의 고유 식별자입니다. 디버깅을 돕기 위해 AWS 서비스 팀이 자주 요청합니다.',
    type: String,
  })
  requestId?: string;

  @ApiPropertyOptional({
    description:
      '마지막 요청에 대한 보조 식별자입니다. 디버깅 용도로 사용됩니다.',
    type: String,
  })
  extendedRequestId?: string;

  @ApiPropertyOptional({
    description:
      '마지막 요청에 대한 3차 식별자입니다. 디버깅 용도로 사용됩니다.',
    type: String,
  })
  cfId?: string;

  @ApiPropertyOptional({
    description: '이 작업이 시도된 횟수입니다.',
    type: Number,
  })
  attempts?: number;

  @ApiPropertyOptional({
    description: '재시도 간 대기 시간에 소요된 전체 시간(밀리초)입니다.',
    type: Number,
  })
  totalRetryDelay?: number;
}
export class SendEmailCommandMetaDataResponse {
  @ApiProperty({
    description: '이 요청에 대한 메타데이터입니다.',
    type: () => SendEmailCommandMetaData,
  })
  $metadata: SendEmailCommandMetaData;
}

export class SendRawEmailCommandOutputSuccessResponse extends SendEmailCommandMetaDataResponse {
  @ApiProperty({
    description: 'SendRawEmail 작업에서 반환된 고유 메시지 식별자입니다.',
    type: String,
  })
  MessageId: string | undefined;
}
