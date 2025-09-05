import { IsBoolean, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FindOneFcmTransactionBaseDto {
  @ApiProperty({
    description: 'FCM 전송 Transaction UUID(PK)',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  uuid: string;
  constructor(params?: { uuid: string }) {
    if (params) {
      this.uuid = params.uuid;
    }
  }
}

export class FindOneRetryFCMTransactionDto extends FindOneFcmTransactionBaseDto {
  @IsBoolean()
  isRetryTransaction: boolean;
  constructor(params?: { uuid: string; isRetryTransaction: boolean }) {
    super(params);
    if (params) {
      this.isRetryTransaction = params.isRetryTransaction;
    }
  }
}
