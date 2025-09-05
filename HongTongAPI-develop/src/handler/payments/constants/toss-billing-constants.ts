import { TossCardInBillingDto } from '../dto/toss-card.dto';

export type TTossBillingMId = string;
export type TTossBillingCustomerKey = string;
export type TTossBillingAuthenticatedAt = string;
export type TTossBillingMethod = '카드';
export type TTossBillingBillingKey = string;
export type TTossBillingCard = TossCardInBillingDto;
/**
 * Toss Billing 객체 상점아이디(MID)입니다.
 *
 * {@link https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4}
 */
export interface ITossBillingMIdDto {
  /**
   * 상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.
   */
  mid: TTossBillingMId;
}
/**
 * Toss Billing 객체 고객 ID 입니다. 빌링키와 연결됩니다.
 *
 * {@link https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4}
 */
export interface ITossBillingCustomerKeyDto {
  /**
   * 고객 ID입니다. 빌링키와 연결됩니다.
   *
   * 가맹점에서 직접 생성하고 관리하는 값입니다. 다른 사용자가 이 값을 알게 되면 악의적으로 사용될 수 있습니다.
   *
   * 자동 증가하는 숫자 또는 이메일・전화번호・사용자 아이디와 같이 유추가 가능한 값은 안전하지 않습니다.
   *
   * UUID와 같이 충분히 무작위적인 고유 값으로 생성해주세요.
   *
   * 영문 대소문자, 숫자, 특수문자 -, _, =, ., @ 를 최소 1개 이상 포함한 최소 2자 이상 최대 300자 이하의 문자열이어야 합니다.
   *
   * * customerKey는 클라이언트 키와 다릅니다. 클라이언트 키는 연동을 위한 기본 키로 브라우저에서 SDK를 연동할 때 '클라이언트'를 식별하며, 토스페이먼츠에서 제공합니다.
   */
  customerKey: TTossBillingCustomerKey;
}
/**
 * Toss Billing 객체 결제수단이 인증된 시점의 날짜와 시간 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4}
 */
export interface ITossBillingAuthenticatedAtDto {
  /**
   * 결제수단이 인증된 시점의 날짜와 시간 정보입니다.
   *
   * yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다. (e.g. 2022-01-01T00:00:00+09:00)
   */
  authenticatedAt: TTossBillingAuthenticatedAt;
}
/**
 * Toss Billing 객체 결제수단입니다.
 *
 * {@link https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4}
 */
export interface ITossBillingMethodDto {
  /**
   * 결제수단입니다. 현재 자동결제는 카드만 지원하기 때문에 카드로 값이 고정되어 돌아옵니다.
   */
  method: TTossBillingMethod;
}
/**
 * Toss Billing 객체 자동결제에서 카드 정보 대신 사용되는 값입니다.
 *
 * {@link https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4}
 */
export interface ITossBillingBillingKeyDto {
  /**
   * 자동결제에서 카드 정보 대신 사용되는 값입니다. customerKey와 연결됩니다. 최대 길이는 200자입니다.
   */
  billingKey: TTossBillingBillingKey;
}
/**
 * Toss Billing 객체 발급된 빌링키와 연결된 카드 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4}
 */
export interface ITossBillingCardDto {
  /**
   * 발급된 빌링키와 연결된 카드 정보입니다.
   */
  card: TTossBillingCard;
}
export interface ITossBillingDto
  extends ITossBillingMIdDto,
    ITossBillingCustomerKeyDto,
    ITossBillingAuthenticatedAtDto,
    ITossBillingMethodDto,
    ITossBillingBillingKeyDto,
    ITossBillingCardDto {}
