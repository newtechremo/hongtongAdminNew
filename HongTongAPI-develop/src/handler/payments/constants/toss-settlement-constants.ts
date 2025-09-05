import { TossPaymentMethodType } from './toss-payment-type-constants';
import { TossCardDto } from '../dto/toss-card.dto';
import { TossEasyPayDto } from '../dto/toss-easypay.dto';
import { TossGiftCertificateDto } from '../dto/toss-gift-certificate.dto';
import { TossMobilePhoneDto } from '../dto/toss-mobile-phone.dto';
import { TossTransferDto } from '../dto/toss-transfer.dto';
import { TossVirtualAccountDto } from '../dto/toss-virtual-account.dto';
import { TossCancelPaymentDto } from '../dto/toss-cancel-payment.dto';
import { TossFeeDto } from '../dto/toss-fee.dto';

export type TTossSettlementMId = string;
export type TTossSettlementPaymentKey = string;
export type TTossSettlementTransactionKey = string;
export type TTossSettlementOrderId = string;
export type TTossSettlementCurrency = string;
export type TTossSettlementMethod = TossPaymentMethodType;
export type TTossSettlementAmount = number;
export type TTossSettlementInterestFee = number;
export type TTossSettlementFees = Array<TossFeeDto>;
export type TTossSettlementSupplyAmount = number;
export type TTossSettlementVat = number;
export type TTossSettlementPayOutAmount = number;
export type TTossSettlementApprovedAt = string;
export type TTossSettlementSoldDate = string;
export type TTossSettlementPaidOutDate = string;
export type TTossSettlementCard = TossCardDto | null;
export type TTossSettlementEasyPay = TossEasyPayDto | null;
export type TTossSettlementGiftCertificate = TossGiftCertificateDto | null;
export type TTossSettlementMobilePhone = TossMobilePhoneDto | null;
export type TTossSettlementTransfer = TossTransferDto | null;
export type TTossSettlementVirtualAccount = TossVirtualAccountDto | null;
export type TTossSettlementCancel = TossCancelPaymentDto | null;
/**
 * Toss Settlement 객체 상점아이디(MID)입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementMIdDto {
  /**
   * 상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.
   */
  mid: TTossSettlementMId;
}
/**
 * Toss Settlement 객체 결제의 키 값입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementPaymentKeyDto {
  /**
   * 결제의 키 값입니다. 최대 길이는 200자입니다. 결제를 식별하는 역할로, 중복되지 않는 고유한 값입니다.
   *
   * 결제 데이터 관리를 위해 반드시 저장해야 합니다. 결제 상태가 변해도 값이 유지됩니다.
   */
  paymentKey: TTossSettlementPaymentKey;
}
/**
 * Toss Settlement 객체 거래의 키 값입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementTransactionKeyDto {
  /**
   * 거래의 키 값입니다. 한 결제 건의 승인 거래와 취소 거래를 구분하는 데 사용됩니다.
   *
   * 최대 길이는 64자입니다.
   */
  transactionKey: TTossSettlementTransactionKey;
}
/**
 * Toss Settlement 객체 주문 ID 입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementOrderIdDto {
  /**
   * 주문 ID 입니다. 최소 길이는 6자, 최대 길이는 64자입니다.
   *
   * 주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용합니다.
   *
   * 결제 상태가 변해도 값이 유지됩니다.
   */
  orderId: TTossSettlementOrderId;
}
/**
 * Toss Settlement 객체 결제할 때 사용한 통화입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementCurrencyDto {
  /**
   * 결제할 때 사용한 통화입니다.
   */
  currency: TTossSettlementCurrency;
}
/**
 * Toss Settlement 객체 결제수단입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementMethodDto {
  /**
   * 결제수단입니다.
   *
   * 카드, 가상계좌, 간편결제, 휴대폰, 계좌이체, 문화상품권, 도서문화상품권, 게임문화상품권 중 하나입니다.
   */
  method: TTossSettlementMethod;
}
/**
 * Toss Settlement 객체 결제한 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementAmountDto {
  /**
   * 결제한 금액입니다.
   */
  amount: TTossSettlementAmount;
}
/**
 * Toss Settlement 객체 할부 수수료 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementInterestFeeDto {
  /**
   * 할부 수수료 금액입니다.
   */
  interestFee: TTossSettlementInterestFee;
}
/**
 * Toss Settlement 객체 결제 수수료의 상세 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementFeesDto {
  /**
   * 결제 수수료의 상세 정보입니다. 수수료 상세 정보가 담긴 객체가 배열로 들어옵니다.
   */
  fees: TTossSettlementFees;
}
/**
 * Toss Settlement 객체 결제 수수료의 공급가액입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementSupplyAmountDto {
  /**
   * 결제 수수료의 공급가액입니다.
   */
  supplyAmount: TTossSettlementSupplyAmount;
}
/**
 * Toss Settlement 객체 결제 수수료 부가세입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementVatDto {
  /**
   * 결제 수수료 부가세입니다.
   */
  vat: TTossSettlementVat;
}
/**
 * Toss Settlement 객체 지급 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementPayOutAmountDto {
  /**
   * 지급 금액입니다. 결제 금액 amount 에서 수수료인 fee 를 제외한 금액입니다.
   */
  payOutAmount: TTossSettlementPayOutAmount;
}
/**
 * Toss Settlement 객체 거래가 승인된 시점의 날짜와 시간 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementApprovedAtDto {
  /**
   * 거래가 승인된 시점의 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.
   *
   * (e.g. 2022-01-01T00:00:00+09:00)
   */
  approvedAt: TTossSettlementApprovedAt;
}
/**
 * Toss Settlement 객체 지급 금액의 정산 기준이 되는 정산 매출일입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementSoldDateDto {
  /**
   * 지급 금액의 정산 기준이 되는 정산 매출일입니다.
   * 상점의 정산 주기에 따라 달라집니다. yyyy-MM-dd 형식입니다. (e.g. 2022-01-01)
   *
   * * 정산 기록 조회하기에서 정산 매출일을 더 자세히 설명합니다.
   */
  soldDate: TTossSettlementSoldDate;
}
/**
 * Toss Settlement 객체 지급 금액을 상점에 지급할 정산 지급일입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementPaidOutDateDto {
  /**
   * 지급 금액을 상점에 지급할 정산 지급일입니다.
   *
   * 상점의 정산 기준일과 정산 주기에 따라 달라집니다. yyyy-MM-dd 형식입니다. (e.g. 2022-01-01)
   *
   * * 정산 기록 조회하기에서 정산 지급일을 더 자세히 설명합니다.
   */
  paidOutDate: TTossSettlementPaidOutDate;
}
/**
 * Toss Settlement 객체 카드로 결제하면 제공되는 카드 관련 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementCardDto {
  /**
   * 카드로 결제하면 제공되는 카드 관련 정보입니다.
   */
  card: TTossSettlementCard;
}
/**
 * Toss Settlement 객체 간편결제 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementEasyPayDto {
  /**
   * 간편결제 정보입니다. 고객이 선택한 결제수단에 따라 amount, discountAmount가 달라집니다.
   *
   * 간편결제 응답 확인 가이드를 참고하세요.
   */
  easyPay: TTossSettlementEasyPay;
}
/**
 * Toss Settlement 객체 상품권으로 결제하면 제공되는 상품권 결제 관련 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementGiftCertificateDto {
  /**
   * 상품권으로 결제하면 제공되는 상품권 결제 관련 정보입니다.
   */
  giftCertificate: TTossSettlementGiftCertificate;
}
/**
 * Toss Settlement 객체 휴대폰으로 결제하면 제공되는 휴대폰 결제 관련 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementMobilePhoneDto {
  /**
   * 휴대폰으로 결제하면 제공되는 휴대폰 결제 관련 정보입니다.
   */
  mobilePhone: TTossSettlementMobilePhone;
}
/**
 * Toss Settlement 객체 계좌이체로 결제했을 때 이체 정보가 담기는 객체입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementTransferDto {
  /**
   * 계좌이체로 결제했을 때 이체 정보가 담기는 객체입니다.
   */
  transfer: TTossSettlementTransfer;
}
/**
 * Toss Settlement 객체 가상계좌로 결제하면 제공되는 가상계좌 관련 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementVirtualAccountDto {
  /**
   * 가상계좌로 결제하면 제공되는 가상계좌 관련 정보입니다.
   */
  virtualAccount: TTossSettlementVirtualAccount;
}
/**
 * Toss Settlement 객체 수수료 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0}
 */
export interface ITossSettlementCancelDto {
  /**
   * 결제 취소 이력이 담기는 객체입니다.
   */
  cancel: TTossSettlementCancel;
}

export interface ITossSettlementDto
  extends ITossSettlementMIdDto,
    ITossSettlementPaymentKeyDto,
    ITossSettlementTransactionKeyDto,
    ITossSettlementOrderIdDto,
    ITossSettlementCurrencyDto,
    ITossSettlementMethodDto,
    ITossSettlementAmountDto,
    ITossSettlementInterestFeeDto,
    ITossSettlementFeesDto,
    ITossSettlementSupplyAmountDto,
    ITossSettlementVatDto,
    ITossSettlementPayOutAmountDto,
    ITossSettlementApprovedAtDto,
    ITossSettlementSoldDateDto,
    ITossSettlementPaidOutDateDto,
    ITossSettlementCardDto,
    ITossSettlementEasyPayDto,
    ITossSettlementGiftCertificateDto,
    ITossSettlementMobilePhoneDto,
    ITossSettlementTransferDto,
    ITossSettlementVirtualAccountDto,
    ITossSettlementCancelDto {}
