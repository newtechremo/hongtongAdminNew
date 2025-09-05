import { SensMessageTypeV2 } from '../types/SensType';
import { PickType } from '@nestjs/swagger';
import { ISensSendSMSRequestBodyTypeV2 } from '../interfaces/SensV2';

export class SendSmsDto implements ISensSendSMSRequestBodyTypeV2 {
  type: 'SMS' | 'LMS' | 'MMS' | 'sms' | 'lms' | 'mms';
  countryCode: string;
  content: string;
  from: string;
  messages: [SensMessageTypeV2];
}
export class SendSmsParamsDto extends PickType(SendSmsDto, [
  'type',
  'countryCode',
  'content',
  'from',
]) {
  to: string;
}
