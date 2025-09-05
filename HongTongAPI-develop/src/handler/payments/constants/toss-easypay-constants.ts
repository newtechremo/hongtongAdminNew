export type TTossEasyPayProviderTranslateKorean =
  | '토스페이'
  | '네이버페이'
  | '삼성페이'
  | '애플페이'
  | '엘페이'
  | '카카오페이'
  | '핀페이'
  | '페이코'
  | 'SSG페이';
export type TTossEasyPayProviderTranslateEnglish =
  | 'TOSSPAY'
  | 'NAVERPAY'
  | 'SAMSUNGPAY'
  | 'APPLEPAY'
  | 'LPAY'
  | 'KAKAOPAY'
  | 'PINPAY'
  | 'PAYCO'
  | 'SSG';
export type TTossEasyPayProviderName = TTossEasyPayProviderTranslateKorean &
  TTossEasyPayProviderTranslateEnglish;
export const TossEasyPayProviderNameRecord: Record<
  TTossEasyPayProviderName,
  TTossEasyPayProviderName
> = Object.freeze({
  TOSSPAY: '토스페이',
  NAVERPAY: '네이버페이',
  SAMSUNGPAY: '삼성페이',
  APPLEPAY: '애플페이',
  LPAY: '엘페이',
  KAKAOPAY: '카카오페이',
  PINPAY: '핀페이',
  PAYCO: '페이코',
  SSG: 'SSG페이',
  토스페이: 'TOSSPAY',
  네이버페이: 'NAVERPAY',
  삼성페이: 'SAMSUNGPAY',
  애플페이: 'APPLEPAY',
  엘페이: 'LPAY',
  카카오페이: 'KAKAOPAY',
  핀페이: 'PINPAY',
  페이코: 'PAYCO',
  SSG페이: 'SSG',
});
/**
 * Toss EasyPay 선택한 간편결제사 코드입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossEasyPayProviderDto {
  /**
   * 선택한 간편결제사 코드입니다.
   */
  provider: TTossEasyPayProviderName;
}
/**
 * Toss EasyPay 간편결제 서비스에 등록된 계좌 혹은 현금성 포인트로 결제한 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossEasyPayAmountDto {
  /**
   * 간편결제 서비스에 등록된 계좌 혹은 현금성 포인트로 결제한 금액입니다.
   */
  amount: number;
}
/**
 * Toss EasyPay 간편결제 서비스의 적립 포인트나 쿠폰 등으로 즉시 할인된 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossEasyPayDiscountAmountDto {
  /**
   * 간편결제 서비스의 적립 포인트나 쿠폰 등으로 즉시 할인된 금액입니다.
   */
  discountAmount: number;
}

/**
 * 간편결제 정보입니다.
 *
 * 고객이 선택한 결제수단에 따라 amount, discountAmount가 달라집니다.
 *
 * 간편결제 응답 확인 가이드를 참고하세요.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossEasyPayDto
  extends ITossEasyPayProviderDto,
    ITossEasyPayAmountDto,
    ITossEasyPayDiscountAmountDto {}
