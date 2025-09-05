import { TossFailureDto } from '../dto/toss-failure.dto';

export type TTossCashReceiptType = '소득공제' | '지출증빙';
export type TTossCashReceiptReceiptKey = string;
export type TTossCashReceiptOrderId = string;
export type TTossCashReceiptOrderName = string;
export type TTossCashReceiptBusinessNumber = string;
export type TTossCashReceiptTransactionType = 'CONFIRM' | 'CANCEL';
export type TTossCashReceiptIssueNumber = string;
export type TTossCashReceiptIssueStatus =
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'FAILED';
export type TTossCashReceiptFailure = TossFailureDto;
export type TTossCashReceiptCustomerIdentityNumber = string;
export type TTossCashReceiptRequestedAt = string;
export type TTossCashReceiptReceiptUrl = string;
export type TTossCashReceiptAmount = number;
export type TTossCashReceiptTaxFreeAmount = number;
/**
 * Toss CashReceipt 객체 현금영수증의 종류입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptTypeDto {
  /**
   * 현금영수증의 종류입니다. 소득공제, 지출증빙 중 하나입니다.
   */
  type: TTossCashReceiptType;
}
/**
 * Toss CashReceipt 객체 현금영수증의 키 값입니다..
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptReceiptKeyDto {
  /**
   * 현금영수증의 키 값입니다. 최대 길이는 200자입니다.
   */
  receiptKey: TTossCashReceiptReceiptKey;
}
/**
 * Toss CashReceipt 객체 현금영수증 발급 번호입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptIssueNumberDto {
  /**
   * 현금영수증 발급 번호입니다. 최대 길이는 9자입니다.
   */
  issueNumber: TTossCashReceiptIssueNumber;
}
/**
 * Toss CashReceipt 객체 발행된 현금영수증을 확인할 수 있는 주소입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptReceiptUrlDto {
  /**
   * 발행된 현금영수증을 확인할 수 있는 주소입니다.
   */
  receiptUrl: TTossCashReceiptReceiptUrl;
}
/**
 * Toss CashReceipt 객체 현금영수증 처리된 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptAmountDto {
  /**
   * 현금영수증 처리된 금액입니다.
   */
  amount: TTossCashReceiptAmount;
}
/**
 * Toss CashReceipt 면세 처리된 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptTaxFreeAmountDto {
  /**
   * 면세 처리된 금액입니다.
   */
  taxFreeAmount: TTossCashReceiptTaxFreeAmount;
}

/**
 * 여기서부터
 */
/**
 * Toss CashReceipt 주문 ID 입니다
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptOrderIdDto {
  /**
   * 주문 ID 입니다. 최소 길이는 6자, 최대 길이는 64자입니다.
   *
   * 주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용합니다.
   *
   * 결제 데이터 관리를 위해 반드시 저장해야 합니다. 중복되지 않는 고유한 값을 발급해야 합니다.
   *
   * 결제 상태가 변해도 값이 유지됩니다.
   */
  orderId: TTossCashReceiptOrderId;
}
/**
 * Toss CashReceipt 주문명입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptOrderNameDto {
  /**
   * 주문명입니다. 예를 들면 생수 외 1건 같은 형식입니다. 최대 길이는 100자입니다.
   */
  orderName: TTossCashReceiptOrderName;
}
/**
 * Toss CashReceipt 현금영수증을 발급한 사업자등록번호입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptBusinessNumberDto {
  /**
   * 현금영수증을 발급한 사업자등록번호입니다. 길이는 10자입니다.
   */
  businessNumber: TTossCashReceiptBusinessNumber;
}
/**
 * Toss CashReceipt 현금영수증 발급 종류입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptTransactionTypeDto {
  /**
   * 현금영수증 발급 종류입니다. 현금영수증 발급(CONFIRM)·취소(CANCEL) 건을 구분합니다.
   */
  transactionType: TTossCashReceiptTransactionType;
}
/**
 * Toss CashReceipt 현금영수증 발급 상태입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptIssueStatusDto {
  /**
   * 현금영수증 발급 상태입니다.
   * 발급 승인 여부는 요청 후 1-2일 뒤 조회할 수 있습니다.
   *
   * IN_PROGRESS, COMPLETED, FAILED 중 하나입니다.
   *
   * 각 상태의 자세한 설명은 CashReceipt 객체에서 확인할 수 있습니다.
   */
  issueStatus: TTossCashReceiptIssueStatus;
}
/**
 * Toss CashReceipt 결제 실패 객체입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptFailureDto {
  /**
   * 결제 실패 객체입니다.
   * 오류 타입을 보여주는 code 와 에러 메시지를 보여주는 message 필드가 있습니다.
   */
  failure: TTossCashReceiptFailure | null;
}
/**
 * Toss CashReceipt 현금영수증 발급에 필요한 소비자 인증수단입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptCustomerIdentityNumberDto {
  /**
   * 현금영수증 발급에 필요한 소비자 인증수단입니다. 현금영수증을 발급한 주체를 식별합니다.
   *
   * 최대 길이는 30자입니다.
   *
   * 현금영수증 종류에 따라 휴대폰 번호, 주민등록번호, 사업자등록번호, 현금영수증 카드 번호 등을 입력할 수 있습니다.
   */
  customerIdentityNumber: TTossCashReceiptCustomerIdentityNumber;
}
/**
 * Toss CashReceipt 현금영수증 발급 혹은 취소를 요청한 날짜와 시간 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCashReceiptRequestedAtDto {
  /**
   * 현금영수증 발급 혹은 취소를 요청한 날짜와 시간 정보입니다.
   *
   * yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.
   *
   * (e.g. 2022-01-01T00:00:00+09:00)
   */
  requestedAt: TTossCashReceiptRequestedAt;
}
export interface ITossCashReceiptDto
  extends ITossCashReceiptTypeDto,
    ITossCashReceiptReceiptKeyDto,
    ITossCashReceiptIssueNumberDto,
    ITossCashReceiptReceiptUrlDto,
    ITossCashReceiptAmountDto,
    ITossCashReceiptTaxFreeAmountDto,
    ITossCashReceiptOrderIdDto,
    ITossCashReceiptOrderNameDto,
    ITossCashReceiptBusinessNumberDto,
    ITossCashReceiptTransactionTypeDto,
    ITossCashReceiptIssueStatusDto,
    ITossCashReceiptFailureDto,
    ITossCashReceiptCustomerIdentityNumberDto,
    ITossCashReceiptRequestedAtDto {}
// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface ITossCashReceiptInPaymentDto
  extends Omit<
    ITossCashReceiptDto,
    | 'orderId'
    | 'orderName'
    | 'businessNumber'
    | 'transactionType'
    | 'issueStatus'
    | 'failure'
    | 'customerIdentityNumber'
    | 'requestedAt'
  > {}
export const TossCashReceiptTypeRecord: Record<TTossCashReceiptType, string> =
  Object.freeze({
    소득공제: '',
    지출증빙: '',
  });
export const TossCashReceiptTransactionTypeRecord: Record<
  TTossCashReceiptTransactionType,
  string
> = Object.freeze({
  CONFIRM: '',
  CANCEL: '',
});
export const TossCashReceiptIssueStatusRecord: Record<
  TTossCashReceiptIssueStatus,
  string
> = Object.freeze({
  IN_PROGRESS: '',
  COMPLETED: '',
  FAILED: '',
});
