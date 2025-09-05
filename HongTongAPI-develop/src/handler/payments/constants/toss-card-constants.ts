import {
  TossCardCodeEnum,
  TossCardForeignCodeEnum,
  TossCardKoreanCodeEnum,
} from '../enum/toss-card-code.enum';
import {
  TossCardForeignTranslateEnglishEnum,
  TossCardForeignTranslateKoreanEnum,
  TossCardKoreanTranslateEnglishEnum,
  TossCardKoreanTranslateKoreanEnum,
} from '../enum/toss-card-translate.enum';
import {
  TossPaymentCardOwnerTypeEnum,
  TossPaymentCardTypeEnum,
} from '../enum/toss-card-type.enum';
import { TossCardStatusEnum } from '../enum/toss-card-status.enum';

export type TTossPaymentCardType = keyof typeof TossPaymentCardTypeEnum;

export type TTossPaymentCardOwnerType =
  keyof typeof TossPaymentCardOwnerTypeEnum;

export type TTossPaymentCardAcquireStatus = keyof typeof TossCardStatusEnum;
export type TTossPaymentInterestPayer = 'BUYER' | 'CARD_COMPANY' | 'MERCHANT';
export type TTossCardKoreanCode = keyof typeof TossCardKoreanCodeEnum;
export type TTossCardForeignCode = keyof typeof TossCardForeignCodeEnum;

export type TTossCardForeignTranslateKorean =
  keyof typeof TossCardForeignTranslateKoreanEnum;
export type TTossCardForeignTranslateEnglish =
  keyof typeof TossCardForeignTranslateEnglishEnum;
export type TTossCardKoreanTranslateKorean =
  keyof typeof TossCardKoreanTranslateKoreanEnum;
export type TTossCardKoreanTranslateEnglish =
  keyof typeof TossCardKoreanTranslateEnglishEnum;
export type TTossCardCode = keyof typeof TossCardCodeEnum;
export type TTossCardKoreanTranslateKoreanRecord = Record<
  TTossCardKoreanCode,
  TTossCardKoreanTranslateKorean | TTossCardKoreanTranslateEnglish
>;
export type TTossCardKoreanTranslateEnglishRecord = Record<
  TTossCardKoreanCode,
  TTossCardKoreanTranslateEnglish
>;
export type TTossCardForeignTranslateKoreanRecord = Record<
  TTossCardForeignCode,
  TTossCardForeignTranslateKorean
>;
export type TTossCardForeignTranslateEnglishRecord = Record<
  TTossCardForeignCode,
  TTossCardForeignTranslateEnglish
>;
export type TTossDiscountCardDiscountAmount = number;
export type TTossDiscountCardBalance = number;
export type TTossDiscountCardDiscountCode = number;
export type TTossDiscountCardDueDate = string;
export type TTossDiscountCardMinimumPaymentAmount = number;
export type TTossDiscountCardMaximumPaymentAmount = number;
export type TTossInterestFreeCardDueDate = TTossDiscountCardDueDate;
export type TTossInterestFreeCardInstallmentFreeMonths = Array<number>;
export type TTossInterestFreeCardMinimumPaymentAmount = number;
export interface ITossCardAmount {
  amount: number;
}
export interface ITossCardIssuerCode {
  issuerCode: TTossCardCode;
}

export interface ITossCardAcquireCode {
  acquirerCode: TTossCardCode | null;
}
export interface ITossNumber {
  number: string;
}
export interface ITossCardInstallmentPlanMonths {
  installmentPlanMonths: number;
}
export interface ITossCardApproveNo {
  approveNo: string;
}
export interface ITossCardUseCardPoint {
  useCardPoint: boolean;
}
export interface ITossCardCardType {
  cardType: TTossPaymentCardType;
}
export interface ITossCardOwnerType {
  ownerType: TTossPaymentCardOwnerType;
}
export interface ITossCardAcquireStatus {
  acquireStatus: TTossPaymentCardAcquireStatus;
}
export interface ITossCardIsInterestFree {
  isInterestFree: boolean;
}
export interface ITossCardInterestPayer {
  interestPayer: TTossPaymentInterestPayer | null;
}

export interface ITossCardDto
  extends ITossCardAmount,
    ITossCardIssuerCode,
    ITossCardAcquireCode,
    ITossNumber,
    ITossCardInstallmentPlanMonths,
    ITossCardApproveNo,
    ITossCardUseCardPoint,
    ITossCardCardType,
    ITossCardOwnerType,
    ITossCardAcquireStatus,
    ITossCardIsInterestFree,
    ITossCardInterestPayer {}

export interface ITossDiscountCardCompanyCode {
  companyCode: TTossCardCode;
}
export interface ITossDiscountCardDiscountAmount {
  discountAmount: TTossDiscountCardDiscountAmount;
}
export interface ITossDiscountCardBalance {
  balance: TTossDiscountCardBalance;
}
export interface ITossDiscountCardDiscountCode {
  discountCode: TTossDiscountCardDiscountCode;
}
export interface ITossDiscountCardDueDate {
  dueDate: TTossDiscountCardDueDate;
}
export interface ITossDiscountCardMinimumPaymentAmount {
  minimumPaymentAmount: TTossDiscountCardMinimumPaymentAmount;
}
export interface ITossDiscountCardMaximumPaymentAmount {
  maximumPaymentAmount: TTossDiscountCardMaximumPaymentAmount;
}
export interface ITossDiscountCardDto
  extends ITossDiscountCardCompanyCode,
    ITossDiscountCardDiscountAmount,
    ITossDiscountCardBalance,
    ITossDiscountCardDiscountCode,
    ITossDiscountCardDueDate,
    ITossDiscountCardMinimumPaymentAmount,
    ITossDiscountCardMaximumPaymentAmount {}

export interface ITossInterestFreeCardCompanyCode {
  companyCode: TTossCardCode;
}
export interface ITossInterestFreeCardDueDate {
  dueDate: TTossInterestFreeCardDueDate;
}
export interface ITossInterestFreeCardInstallmentFreeMonths {
  installmentFreeMonths: Array<number>;
}
export interface ITossInterestFreeCardMinimumPaymentAmount {
  minimumPaymentAmount: TTossInterestFreeCardMinimumPaymentAmount;
}

export interface ITossInterestFreeCardDto
  extends ITossInterestFreeCardCompanyCode,
    ITossInterestFreeCardDueDate,
    ITossInterestFreeCardInstallmentFreeMonths,
    ITossInterestFreeCardMinimumPaymentAmount {}
