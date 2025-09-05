import {
  TossVirtualAccountSettlementStatusRecord,
  TTossVirtualAccountSettlementStatus,
} from './toss-virtual-account-contants';

export type TTossGiftCertificateSettlementStatus =
  TTossVirtualAccountSettlementStatus;
export const TTossGiftCertificateSettlementStatusRecord: Record<
  TTossGiftCertificateSettlementStatus,
  any
> = TossVirtualAccountSettlementStatusRecord;
/**
 * Toss GiftCertificate 객체(상품권)의 결제 승인번호입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossGiftCertificateApproveNoDto {
  /**
   * 결제 승인번호입니다. 최대 길이는 8자입니다.
   */
  approveNo: string;
}
/**
 * Toss GiftCertificate 객체(상품권) 정산 상태입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossGiftCertificateSettlementStatusDto {
  /**
   * 정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.
   */
  settlementStatus: TTossGiftCertificateSettlementStatus;
}

export interface ITossGiftCertificateDto
  extends ITossGiftCertificateApproveNoDto,
    ITossGiftCertificateSettlementStatusDto {}
