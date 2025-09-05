/**
 * Toss Receipt 객체 발행된 영수증 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossReceiptDto {
  /**
   * 고객에게 제공할 수 있는 결제수단별 영수증입니다.
   * 카드 결제는 매출전표, 가상계좌는 무통장 거래 명세서, 계좌이체・휴대폰・상품권 결제는 결제 거래 내역 확인서가 제공됩니다.
   */
  url: string;
}
