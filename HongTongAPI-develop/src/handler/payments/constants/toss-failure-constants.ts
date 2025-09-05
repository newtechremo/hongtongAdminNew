import { TTossCoreAPIAllExceptionCode } from './toss-core-api-error-code-constants';
import { TTossBrandPayAPIAllExceptionCode } from './toss-brand-pay-api-error-code-constants';

export type TTossFailureCodeType = TTossCoreAPIAllExceptionCode &
  TTossBrandPayAPIAllExceptionCode;
export type TTossFailureMessageType = string;

export interface ITossFailureCodeDto {
  code: TTossFailureCodeType;
}
export interface ITossFailureMessageDto {
  message: TTossFailureMessageType;
}

export interface ITossFailureDto
  extends ITossFailureCodeDto,
    ITossFailureMessageDto {}
