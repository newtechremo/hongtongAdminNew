import { FCMMulticastMessage } from './fcm-module-base.dto';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  ValidateNested,
} from 'class-validator';

export class CreateFcmTransactionDto<T> {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(1000)
  @ValidateNested({ each: true })
  messages: Array<FCMMulticastMessage<T>>;

  @IsBoolean()
  isRetryTransaction: boolean;
  constructor(params?: {
    messages?: Array<FCMMulticastMessage<T>>;
    isRetryTransaction?: boolean;
  }) {
    if (params) {
      if (params.messages) this.messages = params.messages;
      if (params.isRetryTransaction)
        this.isRetryTransaction = params.isRetryTransaction;
    }
  }
}
