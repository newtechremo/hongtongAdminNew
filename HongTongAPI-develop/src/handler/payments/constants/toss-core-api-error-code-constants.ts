/**
 * TossSDK 에러코드 입니다.
 * requestPayment() 메서드로 결제 요청에 실패했을 때 failUrl로 전달되는 에러 목록입니다.
 * failUrl 설명은 결제위젯 JavaScript SDK 문서를 참고하세요.
 * {@link https://docs.tosspayments.com/reference/error-codes#failurl로-전달되는-에러}
 */
export type TTossFailUrlErrorCode =
  | 'PAY_PROCESS_CANCELED'
  | 'PAY_PROCESS_ABORTED'
  | 'REJECT_CARD_COMPANY';
/**
 * TossSDK 에러코드 입니다.
 * 결제위젯 SDK, 브랜드페이 SDK, 결제창 SDK에서 제공하는 메서드 실행에 실패했을 때 발생하는 에러 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C%EA%B3%B5%ED%86%B5-sdk-%EC%97%90%EB%9F%AC}
 */
export type TTossCommonPaymentErrorCode =
  | 'BELOW_ZERO_AMOUNT'
  | 'DUPLICATED_ORDER_ID'
  | 'EXCEED_MAX_DUE_DATE'
  | 'EXCEED_MAX_VALID_HOURS'
  | 'FORBIDDEN_REQUEST'
  | 'INCORRECT_FAIL_URL_FORMAT'
  | 'INCORRECT_SUCCESS_URL_FORMAT'
  | 'INVALID_BANK'
  | 'INVALID_CARD_COMPANY'
  | 'INVALID_CARD_INSTALLMENT_PLANS_WITH_MAX_AND_SINGLE'
  | 'INVALID_CUSTOMER_KEY'
  | 'INVALID_DATE'
  | 'INVALID_EASY_PAY'
  | 'INVALID_EMAIL'
  | 'INVALID_FLOW_MODE_PARAMETERS'
  | 'INVALID_MINOR_UNIT_FOR_CURRENCY'
  | 'INVALID_ORDER_ID'
  | 'INVALID_ORDER_NAME'
  | 'INVALID_PARAMETER'
  | 'INVALID_PHONE'
  | 'INVALID_SUCCESS_URL'
  | 'INVALID_URL'
  | 'INVALID_VALID_HOURS_WITH_DUE_DATE_AND_SINGLE'
  | 'PAY_PROCESS_CANCELED'
  | 'USER_CANCEL'
  | 'REJECT_PAYMENT_METHOD'
  | 'REQUIRED_POSTAL_CODE'
  | 'INSUFFICIENT_PRIVILEGES';
/**
 * TossSDK 에러코드 입니다.
 * 결제위젯 SDK 메서드 실행에 실패했을 때 발생하는 에러 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C%EC%9C%84%EC%A0%AF-sdk-%EC%97%90%EB%9F%AC}
 */
export type TTossPaymentWidgetSDKErrorCode =
  | 'INVALID_AMOUNT_VALUE'
  | 'INVALID_CURRENCY'
  | 'INVALID_SELECTOR'
  | 'NEED_AGREEMENT_WITH_REQUIRED_TERMS'
  | 'NEED_CARD_PAYMENT_DETAIL'
  | 'NEED_REFUND_ACCOUNT_DETAIL'
  | 'EXCEED_DEPOSIT_AMOUNT_LIMIT'
  | 'PROVIDER_STATUS_UNHEALTHY';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 승인 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8}
 */
export type TTossCoreAPIApprovePaymentBadRequestExceptionCode =
  | 'ALREADY_PROCESSED_PAYMENT'
  | 'PROVIDER_ERROR'
  | 'EXCEED_MAX_CARD_INSTALLMENT_PLAN'
  | 'INVALID_REQUEST'
  | 'NOT_ALLOWED_POINT_USE'
  | 'INVALID_API_KEY'
  | 'INVALID_REJECT_CARD'
  | 'BELOW_MINIMUM_AMOUNT'
  | 'INVALID_CARD_EXPIRATION'
  | 'INVALID_STOPPED_CARD'
  | 'EXCEED_MAX_DAILY_PAYMENT_COUNT'
  | 'NOT_SUPPORTED_INSTALLMENT_PLAN_CARD_OR_MERCHANT'
  | 'INVALID_CARD_INSTALLMENT_PLAN'
  | 'NOT_SUPPORTED_MONTHLY_INSTALLMENT_PLAN'
  | 'EXCEED_MAX_PAYMENT_AMOUNT'
  | 'NOT_FOUND_TERMINAL_ID'
  | 'INVALID_AUTHORIZE_AUTH'
  | 'INVALID_CARD_LOST_OR_STOLEN'
  | 'RESTRICTED_TRANSFER_ACCOUNT'
  | 'INVALID_CARD_NUMBER'
  | 'INVALID_UNREGISTERED_SUBMALL'
  | 'NOT_REGISTERED_BUSINESS'
  | 'EXCEED_MAX_ONE_DAY_WITHDRAW_AMOUNT'
  | 'EXCEED_MAX_ONE_TIME_WITHDRAW_AMOUNT'
  | 'CARD_PROCESSING_ERROR'
  | 'EXCEED_MAX_AMOUNT'
  | 'INVALID_ACCOUNT_INFO_RE_REGISTER'
  | 'NOT_AVAILABLE_PAYMENT'
  | 'UNAPPROVED_ORDER_ID';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 승인 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8}
 */
export type TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode =
  'UNAUTHORIZED_KEY';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 승인 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8}
 */
export type TTossCoreAPIApprovePaymentForbiddenExceptionCode =
  | 'REJECT_ACCOUNT_PAYMENT'
  | 'REJECT_CARD_PAYMENT'
  | 'REJECT_CARD_COMPANY'
  | 'FORBIDDEN_REQUEST'
  | 'REJECT_TOSSPAY_INVALID_ACCOUNT'
  | 'EXCEED_MAX_AUTH_COUNT'
  | 'EXCEED_MAX_ONE_DAY_AMOUNT'
  | 'NOT_AVAILABLE_BANK'
  | 'INVALID_PASSWORD'
  | 'INCORRECT_BASIC_AUTH_FORMAT'
  | 'FDS_ERROR';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 승인 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8}
 */
export type TTossCoreAPIApprovePaymentNotFoundExceptionCode =
  | 'NOT_FOUND_PAYMENT'
  | 'NOT_FOUND_PAYMENT_SESSION';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 승인 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8}
 */
export type TTossCoreAPIApprovePaymentInternalServerExceptionCode =
  | 'FAILED_PAYMENT_INTERNAL_SYSTEM_PROCESSING'
  | 'FAILED_INTERNAL_SYSTEM_PROCESSING'
  | 'UNKNOWN_PAYMENT_ERROR';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 조회 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#결제-조회}
 */
export type TTossCoreAPISearchPaymentUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 조회 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#결제-조회}
 */
export type TTossCoreAPISearchPaymentForbiddenExceptionCode =
  | 'FORBIDDEN_CONSECUTIVE_REQUEST'
  | 'INCORRECT_BASIC_AUTH_FORMAT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 조회 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#결제-조회}
 */
export type TTossCoreAPISearchPaymentNotFoundExceptionCode =
  | 'NOT_FOUND_PAYMENT'
  | 'NOT_FOUND';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 조회 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#결제-조회}
 */
export type TTossCoreAPISearchPaymentInternalServerExceptionCode =
  | 'FAILED_PAYMENT_INTERNAL_SYSTEM_PROCESSING';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 취소 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%B7%A8%EC%86%8C}
 */
export type TTossCoreAPICancelPaymentBadRequestExceptionCode =
  | 'ALREADY_CANCELED_PAYMENT'
  | 'INVALID_REFUND_ACCOUNT_INFO'
  | 'EXCEED_CANCEL_AMOUNT_DISCOUNT_AMOUNT'
  | 'INVALID_REQUEST'
  | 'INVALID_REFUND_ACCOUNT_NUMBER'
  | 'INVALID_BANK'
  | 'NOT_MATCHES_REFUNDABLE_AMOUNT'
  | 'PROVIDER_ERROR'
  | 'REFUND_REJECTED'
  | 'ALREADY_REFUND_PAYMENT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 취소 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%B7%A8%EC%86%8C}
 */
export type TTossCoreAPICancelPaymentUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 취소 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%B7%A8%EC%86%8C}
 */
export type TTossCoreAPICancelPaymentForbiddenExceptionCode =
  | 'NOT_CANCELABLE_AMOUNT'
  | 'FORBIDDEN_CONSECUTIVE_REQUEST'
  | 'FORBIDDEN_REQUEST'
  | 'NOT_CANCELABLE_PAYMENT'
  | 'EXCEED_MAX_REFUND_DUE'
  | 'NOT_ALLOWED_PARTIAL_REFUND_WAITING_DEPOSIT'
  | 'NOT_ALLOWED_PARTIAL_REFUND'
  | 'NOT_AVAILABLE_BANK'
  | 'INCORRECT_BASIC_AUTH_FORMAT'
  | 'NOT_CANCELABLE_PAYMENT_FOR_DORMANT_USER';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 취소 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%B7%A8%EC%86%8C}
 */
export type TTossCoreAPICancelPaymentNotFoundExceptionCode =
  'NOT_FOUND_PAYMENT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 결제 취소 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%B7%A8%EC%86%8C}
 */
export type TTossCoreAPICancelPaymentInternalServerExceptionCode =
  | 'FAILED_INTERNAL_SYSTEM_PROCESSING'
  | 'FAILED_REFUND_PROCESS'
  | 'FAILED_METHOD_HANDLING_CANCEL'
  | 'FAILED_PARTIAL_REFUND'
  | 'COMMON_ERROR'
  | 'FAILED_PAYMENT_INTERNAL_SYSTEM_PROCESSING';
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 번호 결제 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#카드-번호-결제}
 */
export type TTossCoreAPICardNoPaymentBadRequestExceptionCode =
  | 'INVALID_CARD_EXPIRATION'
  | 'INVALID_CARD_NUMBER'
  | 'INVALID_CARD_PASSWORD'
  | 'INVALID_CARD_IDENTITY'
  | 'INVALID_STOPPED_CARD'
  | 'INVALID_REJECT_CARD'
  | 'INVALID_BIRTH_DAY_FORMAT'
  | 'NOT_SUPPORTED_CARD_TYPE'
  | 'NOT_REGISTERED_CARD_COMPANY'
  | 'INVALID_REQUEST'
  | 'NOT_SUPPORTED_MONTHLY_INSTALLMENT_PLAN'
  | 'INVALID_CARD_INSTALLMENT_PLAN'
  | 'NOT_SUPPORTED_INSTALLMENT_PLAN_CARD_OR_MERCHANT'
  | 'INVALID_EMAIL'
  | 'BELOW_MINIMUM_AMOUNT'
  | 'DUPLICATED_ORDER_ID'
  | 'INVALID_ORDER_ID'
  | 'NOT_ALLOWED_POINT_USE';
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 번호 결제 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#카드-번호-결제}
 */
export type TTossCoreAPICardNoPaymentUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 번호 결제 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#카드-번호-결제}
 */
export type TTossCoreAPICardNoPaymentForbiddenExceptionCode =
  | 'REJECT_CARD_PAYMENT'
  | 'EXCEED_MAX_AUTH_COUNT'
  | 'REJECT_ACCOUNT_PAYMENT'
  | 'REJECT_CARD_COMPANY'
  | 'INCORRECT_BASIC_AUTH_FORMAT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 번호 결제 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#카드-번호-결제}
 */
export type TTossCoreAPICardNoPaymentInternalServerExceptionCode =
  | 'FAILED_INTERNAL_SYSTEM_PROCESSING'
  | 'FAILED_DB_PROCESSING'
  | 'FAILED_PAYMENT_INTERNAL_SYSTEM_PROCESSING'
  | 'FAILED_CARD_COMPANY_RESPONSE';
/**
 * Toss 코어 API 에러코드 입니다.
 * 가상계좌 발급 요청 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B0%80%EC%83%81%EA%B3%84%EC%A2%8C-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIVirtualAccountRegisterRequestBadRequestExceptionCode =
  | 'DUPLICATED_ORDER_ID'
  | 'INVALID_REQUEST'
  | 'INVALID_REGISTRATION_NUMBER_TYPE'
  | 'INVALID_DATE'
  | 'INVALID_BANK'
  | 'EXCEED_MAX_DUE_DATE';
/**
 * Toss 코어 API 에러코드 입니다.
 * 가상계좌 발급 요청 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B0%80%EC%83%81%EA%B3%84%EC%A2%8C-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIVirtualAccountRegisterRequestUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에러코드 입니다.
 * 가상계좌 발급 요청 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B0%80%EC%83%81%EA%B3%84%EC%A2%8C-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIVirtualAccountRegisterRequestForbiddenExceptionCode =
  | 'INCORRECT_BASIC_AUTH_FORMAT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 가상계좌 발급 요청 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B0%80%EC%83%81%EA%B3%84%EC%A2%8C-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIVirtualAccountRegisterRequestInternalServerExceptionCode =
  'FAILED_INTERNAL_SYSTEM_PROCESSING' | 'FAILED_DB_PROCESSING';
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 자동결제 빌링키 발급 요청 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EB%B9%8C%EB%A7%81%ED%82%A4-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPICardAutoRenewBillingKeyRegisterRequestBadRequestExceptionCode =

    | 'INVALID_CARD_NUMBER'
    | 'NOT_SUPPORTED_CARD_TYPE'
    | 'INVALID_CARD_PASSWORD'
    | 'INVALID_CARD_EXPIRATION'
    | 'INVALID_CARD_IDENTITY'
    | 'INVALID_STOPPED_CARD'
    | 'INVALID_BIRTH_DAY_FORMAT'
    | 'NOT_REGISTERED_CARD_COMPANY'
    | 'INVALID_EMAIL'
    | 'NOT_SUPPORTED_METHOD'
    | 'INVALID_REQUEST';
export type TTossCoreAPICardAutoRenewBillingKeyRegisterRequestUnAuthorizedExceptionCode =
  'INCORRECT_BASIC_AUTH_FORMAT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 자동결제 빌링키 발급 요청 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EB%B9%8C%EB%A7%81%ED%82%A4-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPICardAutoRenewBillingKeyRegisterRequestForbiddenExceptionCode =
  'EXCEED_MAX_AUTH_COUNT' | 'REJECT_CARD_COMPANY' | 'REJECT_ACCOUNT_PAYMENT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 자동결제 빌링키 발급 요청 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EB%B9%8C%EB%A7%81%ED%82%A4-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPICardAutoRenewBillingKeyRegisterRequestInternalServerExceptionCode =
  'COMMON_ERROR';
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 자동결제 승인 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8}
 */
export type TTossCoreAPICardAutoRenewPaymentBadRequestExceptionCode =
  | 'INVALID_STOPPED_CARD'
  | 'INVALID_REJECT_CARD'
  | 'INVALID_CARD_EXPIRATION'
  | 'INVALID_CARD_NUMBER'
  | 'INVALID_BILL_KEY_REQUEST'
  | 'NOT_SUPPORTED_CARD_TYPE'
  | 'DUPLICATED_ORDER_ID'
  | 'NOT_SUPPORTED_INSTALLMENT_PLAN_CARD_OR_MERCHANT'
  | 'INVALID_CARD_INSTALLMENT_PLAN'
  | 'NOT_MATCHES_CUSTOMER_KEY'
  | 'INVALID_REQUEST'
  | 'BELOW_MINIMUM_AMOUNT'
  | 'NOT_REGISTERED_CARD_COMPANY'
  | 'NOT_SUPPORTED_MONTHLY_INSTALLMENT_PLAN';
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 자동결제 승인 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8}
 */
export type TTossCoreAPICardAutoRenewPaymentUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 자동결제 승인 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8}
 */
export type TTossCoreAPICardAutoRenewPaymentForbiddenExceptionCode =
  | 'REJECT_CARD_PAYMENT'
  | 'REJECT_ACCOUNT_PAYMENT'
  | 'REJECT_CARD_COMPANY'
  | 'EXCEED_MAX_AUTH_COUNT'
  | 'INCORRECT_BASIC_AUTH_FORMAT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 카드 자동결제 승인 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8}
 */
export type TTossCoreAPICardAutoRenewPaymentInternalServerExceptionCode =
  | 'FAILED_INTERNAL_SYSTEM_PROCESSING'
  | 'FAILED_DB_PROCESSING'
  | 'FAILED_CARD_COMPANY_RESPONSE';
/**
 * Toss 코어 API 에러코드 입니다.
 * 거래 조회 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B1%B0%EB%9E%98-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchTransactionBadRequestExceptionCode =
  | 'INVALID_DATE'
  | 'INVALID_TRANSACTION_KEY';
/**
 * Toss 코어 API 에러코드 입니다.
 * 거래 조회 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B1%B0%EB%9E%98-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchTransactionUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에러코드 입니다.
 * 거래 조회 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B1%B0%EB%9E%98-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchTransactionForbiddenExceptionCode =
  | 'INCORRECT_BASIC_AUTH_FORMAT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 수동 정산 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%88%98%EB%8F%99-%EC%A0%95%EC%82%B0}
 */
export type TTossCoreAPIManuallySettlementBadRequestExceptionCode =
  | 'INVALID_REQUEST';
/**
 * Toss 코어 API 에러코드 입니다.
 * 수동 정산 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%88%98%EB%8F%99-%EC%A0%95%EC%82%B0}
 */
export type TTossCoreAPIManuallySettlementForbiddenExceptionCode =
  | 'FORBIDDEN_REQUEST';
/**
 * Toss 코어 API 에러코드 입니다.
 * 수동 정산 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%88%98%EB%8F%99-%EC%A0%95%EC%82%B0}
 */
export type TTossCoreAPIManuallySettlementNotFoundExceptionCode =
  | 'NOT_FOUND_PAYMENT'
  | 'NOT_FOUND'
  | 'NOT_FOUND_METHOD';
/**
 * Toss 코어 API 에러코드 입니다.
 * 현금영수증 발급 취소 요청 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EB%B0%9C%EA%B8%89-%EC%B7%A8%EC%86%8C-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIIssueCashReceiptCancelRequestForbiddenExceptionCode =
  | 'FORBIDDEN_REQUEST';
/**
 * Toss 코어 API 에러코드 입니다.
 * 현금영수증 발급 취소 요청 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EB%B0%9C%EA%B8%89-%EC%B7%A8%EC%86%8C-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIIssueCashReceiptCancelRequestNotFoundExceptionCode =
  | 'NOT_FOUND_RECEIPT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 현금영수증 발급 취소 요청 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EB%B0%9C%EA%B8%89-%EC%B7%A8%EC%86%8C-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIIssueCashReceiptCancelRequestInternalServerExceptionCode =
  'FAILED_INTERNAL_SYSTEM_PROCESSING';
/**
 * Toss 코어 API 에러코드 입니다.
 * 현금영수증 조회 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchCashReceiptRequestBadRequestExceptionCode =
  | 'API_VERSION_UPDATE_NEEDED'
  | 'INVALID_BUSINESS_NUMBER'
  | 'INVALID_REQUIRED_PARAM';
/**
 * Toss 코어 API 에러코드 입니다.
 * 현금영수증 조회 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchCashReceiptRequestUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에러코드 입니다.
 * 현금영수증 조회 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchCashReceiptRequestForbiddenExceptionCode =
  'INCORRECT_BASIC_AUTH_FORMAT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 현금영수증 API 에서 발생할 수 있는 현금영수증 국세청 에러코드 목록입니다.
 * 같은 코드에 여러 상태가 메시지로 구분되는 형태입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EA%B5%AD%EC%84%B8%EC%B2%AD-%EC%97%90%EB%9F%AC}
 */
export type TTossCoreAPICashReceiptNTSErrorCode = 'NTS_ERROR';
/**
 * Toss 코어 API 에러코드 입니다.
 * 서브몰 등록 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%84%9C%EB%B8%8C%EB%AA%B0-%EB%93%B1%EB%A1%9D}
 */
export type TTossCoreAPIRegisterSubMallBadRequestExceptionCode =
  | 'ACCOUNT_OWNER_CHECK_FAILED'
  | 'INVALID_ACCOUNT_NUMBER'
  | 'ALREADY_EXIST_SUBMALL'
  | 'INVALID_REQUEST'
  | 'INVALID_BANK';
/**
 * Toss 코어 API 에러코드 입니다.
 * 서브몰 조회 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%84%9C%EB%B8%8C%EB%AA%B0-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchSubMallBadRequestExceptionCode = 'INVALID_BANK';
/**
 * Toss 코어 API 에러코드 입니다.
 * 서브몰 수정 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%84%9C%EB%B8%8C%EB%AA%B0-%EC%88%98%EC%A0%95}
 */
export type TTossCoreAPIModifySubMallBadRequestExceptionCode =
  | 'ACCOUNT_OWNER_CHECK_FAILED'
  | 'INVALID_REQUEST'
  | 'INVALID_BANK'
  | 'INVALID_ACCOUNT_NUMBER';
/**
 * Toss 코어 API 에러코드 입니다.
 * 서브몰 수정 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%84%9C%EB%B8%8C%EB%AA%B0-%EC%88%98%EC%A0%95}
 */
export type TTossCoreAPIModifySubMallNotFoundExceptionCode = 'NOT_FOUND';
/**
 * Toss 코어 API 에러코드 입니다.
 * 서브몰 수정 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%84%9C%EB%B8%8C%EB%AA%B0-%EC%88%98%EC%A0%95}
 */
export type TTossCoreAPIModifySubMallInternalServerExceptionCode =
  'COMMON_ERROR';
/**
 * Toss 코어 API 에러코드 입니다.
 * 서브몰 삭제 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%84%9C%EB%B8%8C%EB%AA%B0-%EC%82%AD%EC%A0%9C}
 */
export type TTossCoreAPIDeleteSubMallUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에러코드 입니다.
 * 서브몰 삭제 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%84%9C%EB%B8%8C%EB%AA%B0-%EC%82%AD%EC%A0%9C}
 */
export type TTossCoreAPIDeleteSubMallForbiddenExceptionCode =
  'INCORRECT_BASIC_AUTH_FORMAT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 서브몰 삭제 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%84%9C%EB%B8%8C%EB%AA%B0-%EC%82%AD%EC%A0%9C}
 */
export type TTossCoreAPIDeleteSubMallNotFoundExceptionCode = 'NOT_FOUND';
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급 가능한 잔액 조회 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89-%EA%B0%80%EB%8A%A5%ED%95%9C-%EC%9E%94%EC%95%A1-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchPayableBalanceBadRequestExceptionCode =
  | 'INVALID_DATE'
  | 'INVALID_REQUEST';
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급 가능한 잔액 조회 API 에서 발생할 수 있는 http status code 401 번 UnAuthorized 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89-%EA%B0%80%EB%8A%A5%ED%95%9C-%EC%9E%94%EC%95%A1-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchPayableBalanceUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급 가능한 잔액 조회 API 에서 발생할 수 있는 http status code 403 번 Forbidden 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89-%EA%B0%80%EB%8A%A5%ED%95%9C-%EC%9E%94%EC%95%A1-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchPayableBalanceForbiddenExceptionCode =
  | 'INCORRECT_BASIC_AUTH_FORMAT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급 가능한 잔액 조회 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89-%EA%B0%80%EB%8A%A5%ED%95%9C-%EC%9E%94%EC%95%A1-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPISearchPayableBalanceInternalServerExceptionCode =
  | 'COMMON_ERROR';
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급대행 요청 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89%EB%8C%80%ED%96%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIPaymentProcessingRequestBadRequestExceptionCode =
  | 'INVALID_PAYABLE_DATE'
  | 'NOT_ENOUGH_AMOUNT'
  | 'DUPLICATED_REQUEST'
  | 'NOT_ALLOWED_HOLIDAY'
  | 'INVALID_REQUEST'
  | 'BELOW_ZERO_AMOUNT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급대행 요청 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89%EB%8C%80%ED%96%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIPaymentProcessingRequestNotFoundExceptionCode =
  | 'NOT_FOUND_SUBMALL'
  | 'NOT_FOUND_PAYMENT';
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급대행 요청 API 에서 발생할 수 있는 http status code 500 번 InternalServer 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89%EB%8C%80%ED%96%89-%EC%9A%94%EC%B2%AD}
 */
export type TTossCoreAPIPaymentProcessingRequestInternalServerExceptionCode =
  | 'COMMON_ERROR';
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급대행 요청 취소 API 에서 발생할 수 있는 http status code 400 번 BadRequest 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89%EB%8C%80%ED%96%89-%EC%9A%94%EC%B2%AD-%EC%B7%A8%EC%86%8C}
 */
export type TTossCoreAPIPaymentProcessingCancelRequestBadRequestExceptionCode =
  | 'DUPLICATED_REQUEST'
  | 'INVALID_REQUEST';
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급대행 요청 취소 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89%EB%8C%80%ED%96%89-%EC%9A%94%EC%B2%AD-%EC%B7%A8%EC%86%8C}
 */
export type TTossCoreAPIPaymentProcessingCancelRequestNotFoundExceptionCode =
  | 'PAYOUT_NOT_FOUND';
/**
 * Toss 코어 API 에러코드 입니다.
 * 지급대행 단건 조회 API 에서 발생할 수 있는 http status code 404 번 NotFound 에러코드 목록입니다.
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%A7%80%EA%B8%89%EB%8C%80%ED%96%89-%EB%8B%A8%EA%B1%B4-%EC%A1%B0%ED%9A%8C}
 */
export type TTossCoreAPIFindOnePaymentProcessingRequestNotFoundExceptionCode =
  | 'PAYOUT_NOT_FOUND';

/**
 * Toss 코어 API 에서 발생할 수 있는 모든 BadRequest(http status code 400) 에러코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%97%90%EB%9F%AC-%EC%BD%94%EB%93%9C}
 */
export type TTossCoreAPIAllBadRequestException =
  TTossCoreAPIApprovePaymentBadRequestExceptionCode &
    TTossCoreAPICancelPaymentBadRequestExceptionCode &
    TTossCoreAPICardNoPaymentBadRequestExceptionCode &
    TTossCoreAPIManuallySettlementBadRequestExceptionCode &
    TTossCoreAPISearchTransactionBadRequestExceptionCode &
    TTossCoreAPIModifySubMallBadRequestExceptionCode &
    TTossCoreAPIVirtualAccountRegisterRequestBadRequestExceptionCode &
    TTossCoreAPICardAutoRenewBillingKeyRegisterRequestBadRequestExceptionCode &
    TTossCoreAPICardAutoRenewPaymentBadRequestExceptionCode &
    TTossCoreAPISearchCashReceiptRequestBadRequestExceptionCode &
    TTossCoreAPIRegisterSubMallBadRequestExceptionCode &
    TTossCoreAPISearchSubMallBadRequestExceptionCode &
    TTossCoreAPISearchPayableBalanceBadRequestExceptionCode &
    TTossCoreAPIPaymentProcessingRequestBadRequestExceptionCode &
    TTossCoreAPIPaymentProcessingCancelRequestBadRequestExceptionCode;
/**
 * Toss 코어 API 에서 발생할 수 있는 모든 UnAuthorized(http status code 401) 에러코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%97%90%EB%9F%AC-%EC%BD%94%EB%93%9C}
 */
export type TTossCoreAPIAllUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode &
    TTossCoreAPISearchPaymentUnAuthorizedExceptionCode &
    TTossCoreAPICancelPaymentUnAuthorizedExceptionCode &
    TTossCoreAPICardNoPaymentUnAuthorizedExceptionCode &
    TTossCoreAPIVirtualAccountRegisterRequestUnAuthorizedExceptionCode &
    TTossCoreAPICardAutoRenewBillingKeyRegisterRequestUnAuthorizedExceptionCode &
    TTossCoreAPICardAutoRenewPaymentUnAuthorizedExceptionCode &
    TTossCoreAPISearchTransactionUnAuthorizedExceptionCode &
    TTossCoreAPISearchCashReceiptRequestUnAuthorizedExceptionCode &
    TTossCoreAPIDeleteSubMallUnAuthorizedExceptionCode &
    TTossCoreAPISearchPayableBalanceUnAuthorizedExceptionCode;
/**
 * Toss 코어 API 에서 발생할 수 있는 모든 Forbidden(http status code 403) 에러코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%97%90%EB%9F%AC-%EC%BD%94%EB%93%9C}
 */
export type TTossCoreAPIAllForbiddenExceptionCode =
  TTossCoreAPIApprovePaymentForbiddenExceptionCode &
    TTossCoreAPISearchPaymentForbiddenExceptionCode &
    TTossCoreAPICancelPaymentForbiddenExceptionCode &
    TTossCoreAPICardNoPaymentForbiddenExceptionCode &
    TTossCoreAPIVirtualAccountRegisterRequestForbiddenExceptionCode &
    TTossCoreAPICardAutoRenewBillingKeyRegisterRequestForbiddenExceptionCode &
    TTossCoreAPICardAutoRenewPaymentForbiddenExceptionCode &
    TTossCoreAPISearchTransactionForbiddenExceptionCode &
    TTossCoreAPIManuallySettlementForbiddenExceptionCode &
    TTossCoreAPIIssueCashReceiptCancelRequestForbiddenExceptionCode &
    TTossCoreAPISearchCashReceiptRequestForbiddenExceptionCode &
    TTossCoreAPIDeleteSubMallForbiddenExceptionCode &
    TTossCoreAPISearchPayableBalanceForbiddenExceptionCode;
/**
 * Toss 코어 API 에서 발생할 수 있는 모든 NotFound(http status code 404) 에러코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%97%90%EB%9F%AC-%EC%BD%94%EB%93%9C}
 */
export type TTossCoreAPIAllNotFoundExceptionCode =
  TTossCoreAPIApprovePaymentNotFoundExceptionCode &
    TTossCoreAPISearchPaymentNotFoundExceptionCode &
    TTossCoreAPICancelPaymentNotFoundExceptionCode &
    TTossCoreAPIManuallySettlementNotFoundExceptionCode &
    TTossCoreAPIIssueCashReceiptCancelRequestNotFoundExceptionCode &
    TTossCoreAPIModifySubMallNotFoundExceptionCode &
    TTossCoreAPIDeleteSubMallNotFoundExceptionCode &
    TTossCoreAPIPaymentProcessingRequestNotFoundExceptionCode &
    TTossCoreAPIPaymentProcessingCancelRequestNotFoundExceptionCode &
    TTossCoreAPIFindOnePaymentProcessingRequestNotFoundExceptionCode;
/**
 * Toss 코어 API 에서 발생할 수 있는 모든 InternalServer(http status code 500) 에러코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%97%90%EB%9F%AC-%EC%BD%94%EB%93%9C}
 */
export type TTossCoreAPIAllInternalServerExceptionCode =
  TTossCoreAPIApprovePaymentInternalServerExceptionCode &
    TTossCoreAPISearchPaymentInternalServerExceptionCode &
    TTossCoreAPICancelPaymentInternalServerExceptionCode &
    TTossCoreAPICardNoPaymentInternalServerExceptionCode &
    TTossCoreAPIVirtualAccountRegisterRequestInternalServerExceptionCode &
    TTossCoreAPICardAutoRenewBillingKeyRegisterRequestInternalServerExceptionCode &
    TTossCoreAPICardAutoRenewPaymentInternalServerExceptionCode &
    TTossCoreAPIIssueCashReceiptCancelRequestInternalServerExceptionCode &
    TTossCoreAPIModifySubMallInternalServerExceptionCode &
    TTossCoreAPISearchPayableBalanceInternalServerExceptionCode &
    TTossCoreAPIPaymentProcessingRequestInternalServerExceptionCode;
export type TTossCoreAPIAllExceptionCode = TTossCoreAPIAllBadRequestException &
  TTossCoreAPIAllUnAuthorizedExceptionCode &
  TTossCoreAPIAllForbiddenExceptionCode &
  TTossCoreAPIAllNotFoundExceptionCode &
  TTossCoreAPIAllInternalServerExceptionCode;
export const TossCoreAPIHttpExceptionRecord: Record<
  400 | 401 | 403 | 404 | 500,
  Record<TTossCoreAPIAllExceptionCode, string>
> = Object.freeze({
  400: Object.freeze({
    ACCOUNT_OWNER_CHECK_FAILED:
      'Failed to get account holder. Please check your bank code and account number.',
    ALREADY_CANCELED_PAYMENT: 'The payment has already been canceled.',
    ALREADY_CLOSE_ACCOUNT: 'This account has already been closed.',
    ALREADY_COMPLETED_PAYMENT:
      'This is a payment that has already been completed.',
    ALREADY_EXIST_SUBMALL: 'This sub-mall is already exists.',
    ALREADY_PROCESSED_PAYMENT:
      'This is a payment that has already been processed.',
    ALREADY_REFUND_PAYMENT: 'The payment has already been refunded.',
    ALREADY_REFUNDING_PAYMENT: 'The payment is already being refunded.',
    API_VERSION_UPDATE_NEEDED:
      'To use the api need to upgrade version to [VERSION]. You can update api version at Tosspayment Developer Center(https://developers.tosspayments.com)',
    BELOW_MINIMUM_AMOUNT:
      'Payment can be made from 100 won or more by credit card, and 200 won or more for account.',
    BELOW_ZERO_AMOUNT: 'The amount must be greater than 0.',
    DUPLICATED_CASH_RECEIPT:
      'This is a duplicate request that has already been issued.',
    DUPLICATED_ORDER_ID:
      'This is a duplicate order id that has already been approved or canceled. Please proceed with a different order id.',
    DUPLICATED_REQUEST: 'This is a duplicate request.',
    EXCEED_MAX_AMOUNT: 'The transaction amount limit has been exceeded.',
    EXCEED_MAX_CARD_INSTALLMENT_PLAN:
      'You have exceeded the maximum number of installment months that can be set.',
    EXCEED_MAX_DAILY_PAYMENT_COUNT:
      'You have exceeded the number of daily payments.',
    EXCEED_MAX_DUE_DATE:
      'You have exceeded the maximum expiry period for your virtual account.',
    EXCEED_MAX_ONE_DAY_WITHDRAW_AMOUNT:
      'You have exceeded the one-day withdrawal limit.',
    EXCEED_MAX_ONE_TIME_WITHDRAW_AMOUNT:
      'You have exceeded the one-time withdrawal limit.',
    EXCEED_MAX_PAYMENT_AMOUNT:
      'You have exceeded the amount you can pay per day.',
    EXCEED_MAX_QUERY_LIMIT:
      'You have exceeded the maximum number of query limit.',
    EXCEED_MAX_VALID_HOURS:
      'The maximum validity time of the virtual account has been exceeded.',
    EXCEED_MIN_CARD_INSTALLMENT_PLAN:
      'The minimum installment month must be set to at least 1 month.',
    EXCEED_UNKNOWN_CASE: 'A threashold exceeds',
    INCORRECT_FAIL_URL_FORMAT: 'Invalid format: failUrl',
    INCORRECT_SUCCESS_URL_FORMAT: 'Invalid format: successUrl',
    INVALID_ACCOUNT_NOT_CORRECT_BANK:
      'The account you entered is not a bank account.',
    INVALID_ACCOUNT_NUMBER: 'Account number is incorrect.',
    INVALID_ACCOUNT_NUMBER_OR_UNAVAILABLE:
      'Wrong account number or account unavailable.',
    INVALID_API_KEY: 'Incorrect secret key.',
    INVALID_AUTHORIZE_AUTH: 'Incorrect authentication.',
    INVALID_AUTHORIZE_AUTH_TYPE_GIFT_CERTIFICATE:
      'This is an invalid gift certificate payment authentication type.',
    INVALID_BANK: 'It is an Invalid bank.',
    INVALID_BILL_KEY_REQUEST:
      'Billing key authentication has not been completed or is an invalid billing transaction.',
    INVALID_BILLING_AUTH: 'Invalid billing authentication.',
    INVALID_BIRTH_DAY_FORMAT:
      'The birth date format must be in 6 length of yyMMdd format.',
    INVALID_BUSINESS_NUMBER: 'The business registration number is incorrect.',
    INVALID_CARD: 'Card input information is incorrect.',
    INVALID_CARD_COMPANY: 'It is an invalid card company.',
    INVALID_CARD_EXPIRATION:
      'Please check the card expiration date information again.',
    INVALID_CARD_IDENTITY:
      'The entered resident registration number/business number does not match the cardholder information.',
    INVALID_CARD_INSTALLMENT_AMOUNT: 'The installment amount is incorrect.',
    INVALID_CARD_INSTALLMENT_PLANS_WITH_MAX_AND_SINGLE:
      'cardInstallmentPlan and maxCardInstallmentPlan cannot be used together.',
    INVALID_CARD_NUMBER: 'Please check your card number again.',
    INVALID_CARD_PASSWORD: 'Please check the card information again.',
    INVALID_CASH_RECEIPT_INFO: 'Cash receipt information is incorrect.',
    INVALID_CLIENT_KEY: 'Incorrect client key.',
    INVALID_CURRENCY: 'Invalid currency value.',
    INVALID_CUSTOMER_KEY:
      'customerKey must be at least 2 and maximum 20 upper and lower case alphabets, numbers, special characters (-, _, =, ., @).',
    INVALID_DATE: 'The date data is invalid.',
    INVALID_EASY_PAY: 'The easy payment input information is incorrect.',
    INVALID_EMAIL: "It doesn't match the email address format.",
    INVALID_FLOW_MODE_PARAMETERS:
      'If you want to open the payment authentication window first, the credit card company code, bank code, or easy payment method must be delivered together.',
    INVALID_IDENTIFICATION_TYPE: 'This is an invalid authentication type',
    INVALID_ISO_DATE_FORMAT:
      'The format is incorrect. The time format must conform to ISO 8601 format.',
    INVALID_ORDER_ID:
      'The order id must be at least 6 and maximum 64 upper and lower case alphabets, numbers, special characters (-, _, =).',
    INVALID_ORDER_NAME: 'The order name must be 100 characters or less.',
    INVALID_PAGING_KEY: 'Bad paging key.',
    INVALID_PASSWORD: 'Payment password does not match.',
    INVALID_PAYABLE_DATE: 'The payment date is incorrect.',
    INVALID_PAYMENT_KEY: 'Invalid payment key.',
    INVALID_REFUND_ACCOUNT_INFO:
      'Refund account number and account holder name do not match.',
    INVALID_REFUND_ACCOUNT_NUMBER: 'Incorrect refund account number.',
    INVALID_REFUND_AMOUNT: 'Incorrect refund amount.',
    INVALID_REJECT_CARD: 'Refer to card issuer/decline.',
    INVALID_REQUEST: 'The bad request.',
    INVALID_REQUIRED_PARAM: 'The installment amount is incorrect.',
    INVALID_STOPPED_CARD: 'This is a suspended card.',
    INVALID_SUBMALL_ID:
      'This submall ID is not valid. Please enter 20 letters or less in alphabets or numbers.',
    INVALID_SUCCESS_URL: 'The successUrl value is a required value.',
    INVALID_TEST_CODE: 'Invalid test code',
    INVALID_UNREGISTERED_SUBMALL:
      'The PG sub-merchant is not registered yet OR payment authentication method of the card issuer is required for the PG',
    INVALID_URL: 'url must be in address format including http and https.',
    INVALID_URL_FORMAT: 'Invalid URL format.',
    INVALID_VALID_HOURS_WITH_DUE_DATE_AND_SINGLE:
      'validHours and dueDate cannot be used together.',
    INVALID_VIRTUAL_ACCOUNT_TYPE: 'Invalid virtual account type.',
    MAINTAINED_METHOD: 'The method is being maintained now',
    NOT_ALLOWED_HOLIDAY: 'Public holidays cannot be selected as payment dates.',
    NOT_ALLOWED_INSTALLMENT_BELOW_AMOUNT:
      'This card cannot be used for installment transactions less than KRW 10000.',
    NOT_ALLOWED_POINT_USE:
      'Card point payment failed because the card cannot be used points.',
    NOT_ENOUGH_AMOUNT: 'The payable amount has been exceeded.',
    NOT_FOUND_TERMINAL_ID:
      'There is no Terminal Id. Please contact Toss Payments.',
    NOT_MATCH_PAYEE_NAME: "The payee's name is inconsistent.",
    NOT_MATCHES_CUSTOMER_KEY:
      'The billing authentication customer key and the payment request customer key do not match.',
    NOT_MATCHES_REFUNDABLE_AMOUNT: 'Balance results do not match.',
    NOT_REGISTERED_BUSINESS: 'Unregsitered business registration number',
    NOT_REGISTERED_SUBMALL: 'PG sub-mall business number is not registered.',
    NOT_SUPPORTED_CARD_TYPE: 'This card type is not supported.',
    NOT_SUPPORTED_CARRIER: 'Unsupported carrier.',
    NOT_SUPPORTED_METHOD: 'This payment method is not supported.',
    NOT_SUPPORTED_MONTHLY_INSTALLMENT_PLAN:
      'This card does not support installment or interest-free installment.',
    NOT_SUPPORTED_PROCESS: 'This operation is not supported.',
    NOT_SUPPORTED_USD:
      'The selected card or payment method cannot be paid in dollars.',
    PAY_PROCESS_ABORTED: 'Payment has been canceled or has not been processed.',
    PAY_PROCESS_CANCELED: 'Payment has been canceled by the customer.',
    REFUND_REJECTED:
      'The refund has been rejected. Please contact the respective payment provider.',
    REQUIRED_ACCOUNT_KEY:
      'For fixed accounts, a customer key value is required.',
    REQUIRED_AMOUNT: 'Amount value is required.',
    USER_ACCOUNT_ON_HOLD: 'Account is on hold.',
  }),
  401: Object.freeze({
    UNAUTHORIZED_KEY: 'This is an unauthenticated secret key or client key.',
    INCORRECT_BASIC_AUTH_FORMAT: 'Bad Request. Should be encoding include :',
  }),
  403: Object.freeze({
    EXCEED_MAX_AUTH_COUNT:
      'The maximum number of authentications has been exceeded. Please contact your credit card company.',
    EXCEED_MAX_REFUND_AMOUNT:
      'This merchant have exceeded your daily or monthly refundable amount.',
    EXCEED_MAX_REFUND_DUE: 'The refundable period has been exceeded.',
    FORBIDDEN_CONSECUTIVE_REQUEST:
      'Repetitive requests are not allowed. Please try again in a few minutes.',
    FORBIDDEN_REQUEST: 'This request is not allowed.',
    NOT_ALLOWED_CHANGING_ACCOUNT:
      'It is not possible to change the information of the account that has already been deposited or returned.',
    NOT_ALLOWED_PARTIAL_REFUND:
      'Partial refunds are not available for reasons such as escrow or cash payment.',
    NOT_ALLOWED_PARTIAL_REFUND_WAITING_DEPOSIT:
      'Partial refunds are not available while pending deposit.',
    NOT_ALLOWED_REFUND_BANK: 'Not a refundable bank.',
    NOT_AVAILABLE_BANK: 'Not bank service time.',
    NOT_CANCELABLE_AMOUNT: 'This is a non-cancelable amount.',
    NOT_CANCELABLE_PAYMENT: 'This is a non-cancelable payment.',
    NOT_SUPPORTED_REFUND: 'Not a refundable merchant.',
    REJECT_ACCOUNT_PAYMENT: 'Payment failed due to insufficient balance',
    REJECT_CARD_COMPANY: 'Payment confirm is rejected',
  }),
  404: Object.freeze({
    NOT_FOUND: 'This information does not exist.',
    NOT_FOUND_BILLING:
      'Billing payment authentication information that does not exist.',
    NOT_FOUND_HTTP_METHOD: 'This HTTP method does not allowed.',
    NOT_FOUND_MERCHANT: 'The merchant does not exist.',
    NOT_FOUND_MERCHANT_INTEGRATION:
      'The integration information does not exist.',
    NOT_FOUND_METHOD: 'This payment method does not exist.',
    NOT_FOUND_METHOD_IN_GROUP:
      'This payment method does not exist in the same group',
    NOT_FOUND_METHOD_OWNERSHIP: 'This method ownership is not correct.',
    NOT_FOUND_PAYMENT: 'The payment does not exist.',
    NOT_FOUND_PAYMENT_SESSION:
      'Payment session does not exist because the session time has expired.',
    NOT_FOUND_SUBMALL: 'This sub-mall does not exist.',
    PAYOUT_NOT_FOUND: 'The payout does not exist.',
  }),
  500: Object.freeze({
    // 여기서부터.
    FAILED_BILL_KEY_AUTH_CREATION:
      'Key generation failed during billing payment verification. Please try again in a few minutes.',
    FAILED_BILLING_AUTO_CANCEL:
      'A temporary error occurred while billing auth cancellation.',
    FAILED_DB_PROCESSING:
      'A DB error occurred while processing with an invalid request value.',
    FAILED_HASH_DATA_CREATION: 'An error occurred while generating hash data.',
    FAILED_INTERNAL_SYSTEM_PROCESSING:
      'Internal system processing operation has failed. Please try again in a few minutes.',
    FAILED_METHOD_HANDLING:
      'There was a temporary error in processing the payment method you selected during checkout.',
    FAILED_METHOD_HANDLING_CANCEL:
      'A temporary error occurred while processing cancellation.',
    FAILED_PAYMENT_INTERNAL_SYSTEM_PROCESSING:
      'Provider error. The error message received from provider will be displayed.',
    FAILED_REFUND_PROCESS:
      'The refund request failed due to a delay in the bank response time or a temporary error.',
    COMMON_ERROR:
      'A temporary error has occurred. Please try again in a few minutes.',
    UNKNOWN_ERROR:
      'An unknown error occurred. Please try again in a few minutes.',
  }),
});
