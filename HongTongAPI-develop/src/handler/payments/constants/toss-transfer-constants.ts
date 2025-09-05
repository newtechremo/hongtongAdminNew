import { TTossMobilePhoneSettlementStatus } from './toss-mobile-phone-constants';
import {
  TossVirtualAccountSettlementStatusRecord,
  TTossBankAndSecuritiesCompanyCode,
} from './toss-virtual-account-contants';

export type TTossTransferBankCode = TTossBankAndSecuritiesCompanyCode;
export type TTossTransferSettlementStatus = TTossMobilePhoneSettlementStatus;
export const TTossTransferSettlementStatusRecord: Record<
  TTossTransferSettlementStatus,
  any
> = TossVirtualAccountSettlementStatusRecord;
/**
 * Toss Transfer 은행 숫자 코드입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossTransferBankCodeDto {
  /**
   * 은행 숫자 코드입니다. 은행 코드와 증권사 코드를 참고하세요.
   */
  bankCode: TTossTransferBankCode;
}
/**
 * Toss Transfer 정산 상태입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossTransferSettlementStatusDto {
  /**
   * 정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.
   */
  settlementStatus: TTossTransferSettlementStatus;
}
export interface ITossTransferDto
  extends ITossTransferBankCodeDto,
    ITossTransferSettlementStatusDto {}
