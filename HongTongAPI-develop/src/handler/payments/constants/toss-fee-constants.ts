export type TTossFeeType =
  | 'BASE'
  | 'INSTALLMENT_DISCOUNT'
  | 'INSTALLMENT'
  | 'POINT_SAVING'
  | 'ETC';
export type TTossFeeFee = number;
/**
 * Toss Fee 객체 수수료의 세부 타입입니다.
 *
 * {@link https://docs.tosspayments.com/reference#settlement-%EA%B0%9D%EC%B2%B4}
 */
export interface ITossFeeTypeDto {
  /**
   * 수수료의 세부 타입입니다.
   */
  type: TTossFeeType;
}
/**
 * Toss Fee 객체 수수료 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference#settlement-%EA%B0%9D%EC%B2%B4}
 */
export interface ITossFeeFeeDto {
  /**
   * 수수료 금액입니다.
   */
  fee: TTossFeeFee;
}

export interface ITossFeeDto extends ITossFeeTypeDto, ITossFeeFeeDto {}
export const TossFeeTypeRecord: Record<TTossFeeType, string> = Object.freeze({
  BASE: '기본 수수료',
  INSTALLMENT_DISCOUNT:
    '카드사 혹은 토스페이먼츠가 부담하는 무이자 할부 수수료',
  INSTALLMENT: '상점이 부담하는 무이자 할부 수수료',
  POINT_SAVING: '카드사 포인트 적립 수수료',
  ETC: '기타 수수료',
});
