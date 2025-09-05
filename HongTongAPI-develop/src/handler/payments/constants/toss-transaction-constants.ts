import {
  TossPaymentMethodType,
  TossPaymentStatusType,
} from './toss-payment-type-constants';

export type TTossTransactionMId = string;
export type TTossTransactionTransactionKey = string;
export type TTossTransactionPaymentKey = string;
export type TTossTransactionOrderId = string;
export type TTossTransactionMethod = TossPaymentMethodType;
export type TTossTransactionCustomerKey = string;
export type TTossTransactionUseEscrow = boolean;
export type TTossTransactionReceiptUrl = string;
export type TTossTransactionStatus = TossPaymentStatusType;
export type TTossTransactionTransactionAt = string;
export type TTossTransactionCurrency = string;
export type TTossTransactionAmount = number;

/**
 * Toss Transaction 객체 상점아이디(MID)입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionMIdDto {
  /**
   * 상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.
   */
  mid: TTossTransactionMId;
}
/**
 * Toss Transaction 객체 거래의 키 값입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionTransactionKeyDto {
  /**
   * 거래의 키 값입니다.
   *
   * 한 결제 건의 승인 거래와 취소 거래를 구분하는 데 사용됩니다. 최대 길이는 64자입니다.
   */
  transactionKey: TTossTransactionTransactionKey;
}
/**
 * Toss Transaction 객체 결제의 키 값입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionPaymentKeyDto {
  /**
   * 결제의 키 값입니다. 최대 길이는 200자입니다.
   *
   * 결제를 식별하는 역할로, 중복되지 않는 고유한 값입니다.
   *
   * 결제 데이터 관리를 위해 반드시 저장해야 합니다. 결제 상태가 변해도 값이 유지됩니다.
   */
  paymentKey: TTossTransactionPaymentKey;
}
/**
 * Toss Transaction 객체 주문 ID 입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionOrderIdDto {
  /**
   * 주문 ID 입니다. 최소 길이는 6자, 최대 길이는 64자입니다.
   *
   * 주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용합니다.
   *
   * 결제 상태가 변해도 값이 유지됩니다.
   */
  orderId: TTossTransactionOrderId;
}
/**
 * Toss Transaction 객체 결제수단입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionMethodDto {
  /**
   *
   * 결제수단입니다.
   *
   * 카드, 가상계좌, 간편결제, 휴대폰, 계좌이체, 문화상품권, 도서문화상품권, 게임문화상품권 중 하나입니다.
   */
  method: TTossTransactionMethod;
}
/**
 * Toss Transaction 객체 고객 ID 입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionCustomerKeyDto {
  /**
   * 고객 ID 입니다. 빌링키와 연결됩니다. 가맹점에서 직접 생성하고 관리하는 값입니다.
   *
   * 다른 사용자가 이 값을 알게 되면 악의적으로 사용될 수 있습니다.
   *
   * 자동 증가하는 숫자 또는 이메일・전화번호・사용자 아이디와 같이 유추가 가능한 값은 안전하지 않습니다.
   *
   * UUID와 같이 충분히 무작위적인 고유 값으로 생성해주세요.
   *
   * 영문 대소문자, 숫자, 특수문자 -, _, =, ., @ 를 최소 1개 이상 포함한 최소 2자 이상 최대 300자 이하의 문자열이어야 합니다.
   *
   * * customerKey는 클라이언트 키와 다릅니다. 클라이언트 키는 연동을 위한 기본 키로 브라우저에서 SDK를 연동할 때 '클라이언트'를 식별하며, 토스페이먼츠에서 제공합니다.
   */
  customerKey: TTossTransactionCustomerKey;
}
/**
 * Toss Transaction 객체 에스크로 사용 여부입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionUseEscrowDto {
  /**
   * 에스크로 사용 여부입니다.
   */
  useEscrow: TTossTransactionUseEscrow;
}
/**
 * Toss Transaction 객체 거래 영수증을 확인할 수 있는 주소입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionReceiptUrlDto {
  /**
   * 거래 영수증을 확인할 수 있는 주소입니다.
   */
  receiptUrl: TTossTransactionReceiptUrl;
}
/**
 * Toss Transaction 객체 결제 처리 상태입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionStatusDto {
  /**
   * 결제 처리 상태입니다.
   *
   * 아래와 같은 상태 값을 가질 수 있습니다. 상태 변화 흐름이 궁금하다면 흐름도를 살펴보세요.
   *
   * - READY: 결제를 생성하면 가지게 되는 초기 상태입니다. 인증 전까지는 READY 상태를 유지합니다.
   *
   * - IN_PROGRESS: 결제수단 정보와 해당 결제수단의 소유자가 맞는지 인증을 마친 상태입니다. 결제 승인 API를 호출하면 결제가 완료됩니다.
   *
   * - WAITING_FOR_DEPOSIT: 가상계좌 결제 흐름에만 있는 상태로, 결제 고객이 발급된 가상계좌에 입금하는 것을 기다리고 있는 상태입니다.
   *
   * - DONE: 인증된 결제수단 정보, 고객 정보로 요청한 결제가 승인된 상태입니다.
   *
   * - CANCELED: 승인된 결제가 취소된 상태입니다.
   *
   * - PARTIAL_CANCELED: 승인된 결제가 부분 취소된 상태입니다.
   *
   * - ABORTED: 결제 승인에 실패한 상태입니다.
   *
   * - EXPIRED: 요청된 결제의 유효 시간 30분이 지나 거래가 취소된 상태입니다. IN_PROGRESS 상태에서 결제 승인 API를 호출하지 않으면 EXPIRED가 됩니다.
   */
  status: TTossTransactionStatus;
}
/**
 * Toss Transaction 객체 거래가 처리된 시점의 날짜와 시간 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionTransactionAtDto {
  /**
   * 거래가 처리된 시점의 날짜와 시간 정보입니다.
   *
   * yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.
   */
  transactionAt: TTossTransactionTransactionAt;
}
/**
 * Toss Transaction 객체 결제할 때 사용한 통화입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionCurrencyDto {
  /**
   * 결제할 때 사용한 통화입니다.
   */
  currency: TTossTransactionCurrency;
}
/**
 * Toss Transaction 객체 결제한 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98}
 */
export interface ITossTransactionAmountDto {
  /**
   * 결제한 금액입니다.
   */
  amount: TTossTransactionAmount;
}

export interface ITossTransactionDto
  extends ITossTransactionMIdDto,
    ITossTransactionTransactionKeyDto,
    ITossTransactionPaymentKeyDto,
    ITossTransactionOrderIdDto,
    ITossTransactionMethodDto,
    ITossTransactionCustomerKeyDto,
    ITossTransactionUseEscrowDto,
    ITossTransactionReceiptUrlDto,
    ITossTransactionStatusDto,
    ITossTransactionTransactionAtDto,
    ITossTransactionCurrencyDto,
    ITossTransactionAmountDto {}
