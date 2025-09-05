import {
  TossDiscountCardDto,
  TossInterestFreeCardDto,
} from '../dto/toss-card.dto';

export type TTossCardPromotionDiscountCards = Array<TossDiscountCardDto>;
export type TTossCardPromotionInterestFreeCards =
  Array<TossInterestFreeCardDto>;

export interface ITossCardPromotionDiscountCards {
  discountCards: TTossCardPromotionDiscountCards;
}
export interface ITossCardPromotionInterestFreeCards {
  interestFreeCards: TTossCardPromotionInterestFreeCards;
}

export interface ITossCardPromotionDto
  extends ITossCardPromotionDiscountCards,
    ITossCardPromotionInterestFreeCards {}
