import {
  TossVirtualAccountSettlementStatusRecord,
  TTossVirtualAccountSettlementStatus,
} from './toss-virtual-account-contants';

export type TTossMobilePhoneSettlementStatus =
  TTossVirtualAccountSettlementStatus;
export const TTossMobilePhoneSettlementStatusRecord: Record<
  TTossMobilePhoneSettlementStatus,
  any
> = TossVirtualAccountSettlementStatusRecord;
/**
 *
 * Toss Mobile Phone 객체의 결제에 사용한 휴대폰 번호입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossMobilePhoneCustomerMobilePhoneDto {
  /**
   * 결제에 사용한 휴대폰 번호입니다
   */
  customerMobilePhone: string;
}
/**
 *
 * Toss Mobile Phone 객체의 정산 상태입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossMobilePhoneSettlementStatusDto {
  /**
   *
   * 정산 상태입니다.
   * 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.
   */
  settlementStatus: TTossMobilePhoneSettlementStatus;
}
/**
 *
 * Toss Mobile Phone 객체의 휴대폰 결제 내역 영수증을 확인할 수 있는 주소입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossMobilePhoneReceiptURLDto {
  /**
   * 휴대폰 결제 내역 영수증을 확인할 수 있는 주소입니다.
   */
  receiptUrl: string;
}
/**
 *
 * Toss Mobile Phone 객체 인터페이스입니다. TossPayment.mobilePhone 에 세팅됩니다.
 * 휴대폰으로 결제하면 제공되는 휴대폰 결제 관련 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossMobilePhoneDto
  extends ITossMobilePhoneCustomerMobilePhoneDto,
    ITossMobilePhoneSettlementStatusDto,
    ITossMobilePhoneReceiptURLDto {}
