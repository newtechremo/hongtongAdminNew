export type TTossDiscountAmountType = number;
/**
 * Toss Discount 객체의 카드사의 즉시 할인 프로모션을 적용한 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossDiscountAmountDto {
  /**
   * 카드사의 즉시 할인 프로모션을 적용한 금액입니다.
   */
  amount: TTossDiscountAmountType;
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface ITossDiscountDto extends ITossDiscountAmountDto {}
