import { TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode } from './toss-core-api-error-code-constants';

/**
 * Toss Brand Pay SDK 메서드 실행에서 발생할 수 있는 에러코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EB%B8%8C%EB%9E%9C%EB%93%9C%ED%8E%98%EC%9D%B4-sdk-%EC%97%90%EB%9F%AC}
 */
export type TTossBrandPaySDKErrorCode =
  | 'USER_CANCEL'
  | 'NEED_AGREEMENT_WITH_TERMS'
  | 'INVALID_TERMS'
  | 'AUTH_REQUEST_MAXIMUM_CALL_EXCEEDED'
  | 'AUTH_REQUEST_FAILED'
  | 'NOT_EXISTED_PAYMENT_METHOD'
  | 'NEED_MERCHANT_ONE_TOUCH_SETTING';
/**
 * Toss Brand Pay 미동의 약관 조회 API 에서 발생할 수 있는 BadRequestException(http status code 400) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#미동의-약관-조회}
 */
export type TTossBrandPayAPISearchUnPermittedTermsOfServiceBadRequestExceptionCode =
  'INVALID_REQUEST' | 'INVALID_REQUIRED_PARAM' | 'NOT_SUPPORTED_TERM_SCOPE';
/**
 * Toss Brand Pay 약관 동의 API 에서 발생할 수 있는 BadRequestException(http status code 400) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%95%BD%EA%B4%80-%EB%8F%99%EC%9D%98}
 */
export type TTossBrandPayAPIAgreeTermsOfServiceBadRequestExceptionCode =
  | 'REQUIRED_TERMS'
  | 'INVALID_REQUEST'
  | 'INVALID_REQUIRED_PARAM'
  | 'NOT_SUPPORTED_TERM_SCOPE';
/**
 * Toss Brand Pay Access Token 발급 API 에서 발생할 수 있는 BadRequestException(http status code 400) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#access-token-%EB%B0%9C%EA%B8%89}
 */
export type TTossBrandPayAPIIssueAccessTokenRequestBadRequestExceptionCode =
  | 'INVALID_PHONE'
  | 'INVALID_REQUEST'
  | 'ALREADY_REGISTERED_CUSTOMER_CI'
  | 'NOT_SUPPORTED_AGE';
/**
 * Toss Brand Pay Access Token 발급 API 에서 발생할 수 있는 UnAuthorizedException(http status code 401) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#access-token-%EB%B0%9C%EA%B8%89}
 */
export type TTossBrandPayAPIIssueAccessTokenRequestUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss Brand Pay Access Token 발급 API 에서 발생할 수 있는 ForbiddenException(http status code 403) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#access-token-%EB%B0%9C%EA%B8%89}
 */
export type TTossBrandPayAPIIssueAccessTokenRequestForbiddenExceptionCode =
  | 'FORBIDDEN_REQUEST'
  | 'FORBIDDEN_CONSECUTIVE_REQUEST'
  | 'NOT_UPDATE_AUTHORIZATION_CODE'
  | 'EXPIRED_AUTHORIZATION_CODE'
  | 'NOT_MATCHES_ENROLLED_CUSTOMER_KEY'
  | 'REQUIRED_DORMANT_VERIFICATION';
/**
 * Toss Brand Pay Access Token 발급 API 에서 발생할 수 있는 NotFoundException(http status code 404) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#access-token-%EB%B0%9C%EA%B8%89}
 */
export type TTossBrandPayAPIIssueAccessTokenRequestNotFoundExceptionCode =
  | 'NOT_FOUND_CUSTOMER'
  | 'NOT_FOUND_CUSTOMER_SESSION'
  | 'NOT_FOUND_AUTHORIZATION_CODE';
/**
 * Toss Brand Pay Access Token 발급 API 에서 발생할 수 있는 InternalServerErrorException(http status code 500) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#access-token-%EB%B0%9C%EA%B8%89}
 */
export type TTossBrandPayAPIIssueAccessTokenRequestInternalServerExceptionCode =
  'FAILED_DB_PROCESSING';
/**
 * Toss Brand Pay SecretKey 로 결제수단 조회 API 에서 발생할 수 있는 NotFoundException(http status code 404) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#secretkey%EB%A1%9C-%EA%B2%B0%EC%A0%9C%EC%88%98%EB%8B%A8-%EC%A1%B0%ED%9A%8C}
 */
export type TTossBrandPayAPISearchMethodWithSecretKeyNotFoundExceptionCode =
  'NOT_FOUND_CUSTOMER';
/**
 * Toss Brand Pay 카드 결제수단 삭제 API 에서 발생할 수 있는 NotFoundException(http status code 404) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%EA%B2%B0%EC%A0%9C%EC%88%98%EB%8B%A8-%EC%82%AD%EC%A0%9C}
 */
export type TTossBrandPayAPIDeleteCardMethodNotFoundExceptionCode =
  | 'NOT_FOUND_METHOD'
  | 'NOT_FOUND_PAYMENT_METHOD'
  | 'NOT_FOUND_CUSTOMER_SESSION';
/**
 * Toss Brand Pay 카드 결제수단 삭제 API 에서 발생할 수 있는 InternalServerErrorException(http status code 500) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%EA%B2%B0%EC%A0%9C%EC%88%98%EB%8B%A8-%EC%82%AD%EC%A0%9C}
 */
export type TTossBrandPayAPIDeleteCardMethodInternalServerExceptionCode =
  | 'FAILED_CARD_COMPANY'
  | 'UNKNOWN_ERROR';
/**
 * Toss Brand Pay 계좌 결제수단 삭제 API 에서 발생할 수 있는 BadRequestException(http status code 400) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B3%84%EC%A2%8C-%EA%B2%B0%EC%A0%9C%EC%88%98%EB%8B%A8-%EC%82%AD%EC%A0%9C}
 */
export type TTossBrandPayAPIDeleteAccountMethodRequestBadRequestExceptionCode =
  | 'MAINTAINED_METHOD'
  | 'INVALID_REQUEST';
/**
 * Toss Brand Pay 결제 승인 API 에서 발생할 수 있는 BadRequestException(http status code 400) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8-1}
 */
export type TTossBrandPayAPIApprovePaymentBadRequestExceptionCode =
  | 'INVALID_REQUEST'
  | 'INVALID_CARD_INSTALLMENT_PLAN'
  | 'INVALID_UNREGISTERED_SUBMALL'
  | 'EXCEED_MAX_ONE_DAY_WITHDRAW_AMOUNT'
  | 'INVALID_API_KEY'
  | 'INVALID_CARD_NUMBER';
/**
 * Toss Brand Pay 결제 승인 API 에서 발생할 수 있는 ForbiddenException(http status code 403) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8-1}
 */
export type TTossBrandPayAPIApprovePaymentForbiddenExceptionCode =
  | 'FORBIDDEN_REQUEST'
  | 'REJECT_ACCOUNT_PAYMENT'
  | 'REJECT_CARD_PAYMENT'
  | 'EXCEED_MAX_ONE_DAY_AMOUNT'
  | 'SUSPECTED_PHISHING_PAYMENT';
/**
 * Toss Brand Pay 결제 승인 API 에서 발생할 수 있는 NotFoundException(http status code 404) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8-1}
 */
export type TTossBrandPayAPIApprovePaymentNotFoundExceptionCode =
  | 'NOT_FOUND_PAYMENT_SESSION';
/**
 * Toss Brand Pay 결제 승인 API 에서 발생할 수 있는 InternalServerErrorException(http status code 500) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8-1}
 */
export type TTossBrandPayAPIApprovePaymentInternalServerExceptionCode =
  | 'FAILED_PAYMENT_INTERNAL_SYSTEM_PROCESSING'
  | 'FAILED_OPEN_BANKING_PROCESSING';
/**
 * Toss Brand Pay 자동결제 실행 API 에서 발생할 수 있는 BadRequestException(http status code 400) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8B%A4%ED%96%89}
 */
export type TTossBrandPayAPIAutoRenewExecuteBadRequestExceptionCode =
  | 'BELOW_MINIMUM_AMOUNT'
  | 'DUPLICATED_ORDER_ID'
  | 'EXCEED_MAX_ONE_DAY_WITHDRAW_AMOUNT'
  | 'INVALID_ACCOUNT_INFO_RE_REGISTER'
  | 'INVALID_CARD_EXPIRATION'
  | 'INVALID_CARD_INFO_RE_REGISTER'
  | 'INVALID_CARD_INSTALLMENT_AMOUNT'
  | 'INVALID_CARD_LOST_OR_STOLEN'
  | 'INVALID_CARD_NUMBER'
  | 'INVALID_LEGAL_REGISTERED_ACCOUNT'
  | 'INVALID_REJECT_CARD'
  | 'INVALID_REQUEST'
  | 'INVALID_STOPPED_ACCOUNT'
  | 'INVALID_STOPPED_CARD'
  | 'MAINTAINED_METHOD'
  | 'NOT_SUPPORTED_METHOD'
  | 'PROVIDER_ERROR'
  | 'RESTRICTED_TRANSFER_ACCOUNT'
  | 'INVALID_REQUIRED_PARAM'
  | 'NOT_SUPPORTED_BILLING_MERCHANT'
  | 'REQUIRED_BILLING_TERMS';
/**
 * Toss Brand Pay 자동결제 실행 API 에서 발생할 수 있는 ForbiddenException(http status code 403) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8B%A4%ED%96%89}
 */
export type TTossBrandPayAPIAutoRenewExecuteForbiddenExceptionCode =
  | 'EXCEED_MAX_ONE_DAY_AMOUNT'
  | 'FAILED_PAYMENT_CONFIRM'
  | 'FORBIDDEN_DORMANT_OR_WITHDRAWAL_CUSTOMER'
  | 'INVALID_PASSWORD'
  | 'REJECT_ACCOUNT_PAYMENT'
  | 'REJECT_CARD_COMPANY'
  | 'REJECT_CARD_PAYMENT'
  | 'SUSPECTED_PHISHING_PAYMENT';
/**
 * Toss Brand Pay 자동결제 실행 API 에서 발생할 수 있는 NotFoundException(http status code 404) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8B%A4%ED%96%89}
 */
export type TTossBrandPayAPIAutoRenewExecuteNotFoundExceptionCode =
  | 'NOT_FOUND_CUSTOMER'
  | 'NOT_FOUND_METHOD'
  | 'NOT_FOUND_METHOD_OWNERSHIP';
/**
 * Toss Brand Pay 자동결제 실행 API 에서 발생할 수 있는 InternalServerErrorException(http status code 500) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8B%A4%ED%96%89}
 */
export type TTossBrandPayAPIAutoRenewExecuteInternalServerExceptionCode =
  | 'FAILED_CARD_COMPANY'
  | 'FAILED_DB_PROCESSING'
  | 'FAILED_SYSTEM_CHECK_TIME'
  | 'UNKNOWN_PAYMENT_ERROR';
/**
 * Toss Brand Pay 회원 탈퇴 처리 API 에서 발생할 수 있는 BadRequestException(http status code 400) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%9A%8C%EC%9B%90-%ED%83%88%ED%87%B4-%EC%B2%98%EB%A6%AC}
 */
export type TTossBrandPayAPIUnlinkBadRequestExceptionCode =
  | 'INVALID_ACCESS_TOKEN';
/**
 * Toss Brand Pay 회원 탈퇴 처리 API 에서 발생할 수 있는 ForbiddenException(http status code 403) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%9A%8C%EC%9B%90-%ED%83%88%ED%87%B4-%EC%B2%98%EB%A6%AC}
 */
export type TTossBrandPayAPIUnlinkForbiddenExceptionCode = 'EXPIRED_TOKEN';
/**
 * Toss Brand Pay 회원 탈퇴 처리 API 에서 발생할 수 있는 NotFoundException(http status code 404) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%9A%8C%EC%9B%90-%ED%83%88%ED%87%B4-%EC%B2%98%EB%A6%AC}
 */
export type TTossBrandPayAPIUnlinkNotFoundExceptionCode = 'NOT_FOUND_CUSTOMER';
/**
 * Toss Brand Pay 회원 탈퇴 처리 API 에서 발생할 수 있는 InternalServerErrorException(http status code 500) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%ED%9A%8C%EC%9B%90-%ED%83%88%ED%87%B4-%EC%B2%98%EB%A6%AC}
 */
export type TTossBrandPayAPIUnlinkInternalServerExceptionCode = 'UNKNOWN_ERROR';
/**
 * Toss Brand Pay 카드 혜택 조회 API 에서 발생할 수 있는 UnAuthorizedException(http status code 401) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EC%B9%B4%EB%93%9C-%ED%98%9C%ED%83%9D-%EC%A1%B0%ED%9A%8C}
 */
export type TTossBrandPayAPISearchCardBenefitUnAuthorizedExceptionCode =
  TTossCoreAPIApprovePaymentUnAuthorizedExceptionCode;
/**
 * Toss Brand Pay 계좌 혜택 조회 API 에서 발생할 수 있는 NotFoundException(http status code 404) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EA%B3%84%EC%A2%8C-%ED%98%9C%ED%83%9D-%EC%A1%B0%ED%9A%8C}
 */
export type TTossBrandPayAPISearchAccountBenefitNotFoundExceptionCode =
  | 'NOT_FOUND_MERCHANT';

/**
 * Toss Brand Pay API 에서 발생할 수 있는 모든 BadRequestException(http status code 400) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EB%B8%8C%EB%9E%9C%EB%93%9C%ED%8E%98%EC%9D%B4-api-%EB%B3%84-%EC%97%90%EB%9F%AC}
 */
export type TTossBrandPayAPIAllBadRequestExceptionCode =
  TTossBrandPayAPISearchUnPermittedTermsOfServiceBadRequestExceptionCode &
    TTossBrandPayAPIAgreeTermsOfServiceBadRequestExceptionCode &
    TTossBrandPayAPIIssueAccessTokenRequestBadRequestExceptionCode &
    TTossBrandPayAPIDeleteAccountMethodRequestBadRequestExceptionCode &
    TTossBrandPayAPIApprovePaymentBadRequestExceptionCode &
    TTossBrandPayAPIAutoRenewExecuteBadRequestExceptionCode &
    TTossBrandPayAPIUnlinkBadRequestExceptionCode;
/**
 * Toss Brand Pay API 에서 발생할 수 있는 모든 UnAuthorizedException(http status code 401) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EB%B8%8C%EB%9E%9C%EB%93%9C%ED%8E%98%EC%9D%B4-api-%EB%B3%84-%EC%97%90%EB%9F%AC}
 */
export type TTossBrandPayAPIAllUnAuthorizedExceptionCode =
  TTossBrandPayAPIIssueAccessTokenRequestUnAuthorizedExceptionCode &
    TTossBrandPayAPISearchCardBenefitUnAuthorizedExceptionCode;
/**
 * Toss Brand Pay API 에서 발생할 수 있는 모든 ForbiddenException(http status code 403) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EB%B8%8C%EB%9E%9C%EB%93%9C%ED%8E%98%EC%9D%B4-api-%EB%B3%84-%EC%97%90%EB%9F%AC}
 */
export type TTossBrandPayAPIAllForbiddenExceptionCode =
  TTossBrandPayAPIIssueAccessTokenRequestForbiddenExceptionCode &
    TTossBrandPayAPIApprovePaymentForbiddenExceptionCode &
    TTossBrandPayAPIAutoRenewExecuteForbiddenExceptionCode &
    TTossBrandPayAPIUnlinkForbiddenExceptionCode;
/**
 * Toss Brand Pay API 에서 발생할 수 있는 모든 NotFoundException(http status code 404) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EB%B8%8C%EB%9E%9C%EB%93%9C%ED%8E%98%EC%9D%B4-api-%EB%B3%84-%EC%97%90%EB%9F%AC}
 */
export type TTossBrandPayAPIAllNotFoundExceptionCode =
  TTossBrandPayAPIIssueAccessTokenRequestNotFoundExceptionCode &
    TTossBrandPayAPISearchMethodWithSecretKeyNotFoundExceptionCode &
    TTossBrandPayAPIDeleteCardMethodNotFoundExceptionCode &
    TTossBrandPayAPIApprovePaymentNotFoundExceptionCode &
    TTossBrandPayAPIAutoRenewExecuteNotFoundExceptionCode &
    TTossBrandPayAPIUnlinkNotFoundExceptionCode &
    TTossBrandPayAPISearchAccountBenefitNotFoundExceptionCode;
/**
 * Toss Brand Pay API 에서 발생할 수 있는 모든 InternalServerErrorException(http status code 500) 코드 입니다.
 *
 * {@link https://docs.tosspayments.com/reference/error-codes#%EB%B8%8C%EB%9E%9C%EB%93%9C%ED%8E%98%EC%9D%B4-api-%EB%B3%84-%EC%97%90%EB%9F%AC}
 */
export type TTossBrandPayAPIAllInternalServerExceptionCode =
  TTossBrandPayAPIIssueAccessTokenRequestInternalServerExceptionCode &
    TTossBrandPayAPIDeleteCardMethodInternalServerExceptionCode &
    TTossBrandPayAPIApprovePaymentInternalServerExceptionCode &
    TTossBrandPayAPIAutoRenewExecuteInternalServerExceptionCode &
    TTossBrandPayAPIUnlinkInternalServerExceptionCode;

export type TTossBrandPayAPIAllExceptionCode =
  TTossBrandPayAPIAllBadRequestExceptionCode &
    TTossBrandPayAPIAllUnAuthorizedExceptionCode &
    TTossBrandPayAPIAllForbiddenExceptionCode &
    TTossBrandPayAPIAllNotFoundExceptionCode &
    TTossBrandPayAPIAllInternalServerExceptionCode;

export const TossBrandPayHttpExceptionRecord: Record<
  400 | 401 | 403 | 404 | 500,
  Record<TTossBrandPayAPIAllExceptionCode, string>
> = Object.freeze({
  400: Object.freeze({
    INVALID_REQUEST: 'The bad request.',
    INVALID_REQUIRED_PARAM: 'The required parameter is missing.',
    NOT_SUPPORTED_TERM_SCOPE: 'The term scope combination is not valid',
    REQUIRED_TERMS: 'Please agree to all required terms',
    INVALID_PHONE:
      "It doesn't fit the phone number format. Phone numbers cannot contain special characters.",
    ALREADY_REGISTERED_CUSTOMER_CI:
      'This information has already been signed up.',
    NOT_SUPPORTED_AGE: 'Only available to customers over the age of 14.',
    MAINTAINED_METHOD: 'Under maintenance.',
    INVALID_CARD_INSTALLMENT_PLAN:
      'The installment month information is incorrect.',
    INVALID_UNREGISTERED_SUBMALL: 'Not registered PG sub-mall business number.',
    EXCEED_MAX_ONE_DAY_WITHDRAW_AMOUNT:
      'You have exceeded the one-day withdrawal limit.',
    INVALID_API_KEY: 'Incorrect secret key.',
    INVALID_CARD_NUMBER: 'Please check your card number again.',
    BELOW_MINIMUM_AMOUNT:
      'Payment can be made from 100 won or more by credit card, and 200 won or more for account.',
    DUPLICATED_ORDER_ID:
      'This is a duplicate order id that has already been approved or canceled. Please proceed with a different order id.',
    INVALID_ACCOUNT_INFO_RE_REGISTER:
      'Invalid account. Please re-register the account and try again.',
    INVALID_CARD_EXPIRATION:
      'Please check the card expiration date information again.',
    INVALID_CARD_INFO_RE_REGISTER:
      'Invalid card. Please re-register the card and try again.',
    INVALID_CARD_INSTALLMENT_AMOUNT: 'The installment amount is incorrect.',
    INVALID_CARD_LOST_OR_STOLEN: 'This is a lost or stolen card',
    INVALID_LEGAL_REGISTERED_ACCOUNT: 'This is an legal registered account.',
    INVALID_REJECT_CARD: 'Refer to card issuer/decline.',
    INVALID_STOPPED_ACCOUNT: 'This is a suspended account.',
    INVALID_STOPPED_CARD: 'This is a suspended card.',
    NOT_SUPPORTED_METHOD: 'This payment method is not supported.',
    PROVIDER_ERROR:
      'This is temporary error. Please try again in a few minutes.',
    RESTRICTED_TRANSFER_ACCOUNT:
      'You can withdraw from this bank account after 12 hours from initial register. For related policies, please contact your bank.',
    NOT_SUPPORTED_BILLING_MERCHANT:
      'This merchant is not registered to use billing payments.',
    REQUIRED_BILLING_TERMS: 'Please agree to billing terms.',
    INVALID_ACCESS_TOKEN: 'Invalid `accessToken`.',
  }),
  401: Object.freeze({
    UNAUTHORIZED_KEY: 'Unauthorized secretKey or clientKey.',
  }),
  403: Object.freeze({
    FORBIDDEN_REQUEST: 'Not allowed request',
    FORBIDDEN_CONSECUTIVE_REQUEST:
      'Repetitive requests are not allowed. Please try again in a few minutes.',
    NOT_UPDATE_AUTHORIZATION_CODE: 'You do not update authorization code.',
    EXPIRED_AUTHORIZATION_CODE: 'The authorization code had been expired.',
    NOT_MATCHES_ENROLLED_CUSTOMER_KEY:
      'The enrolled customer key and the accessToken request customer key do not match.',
    REQUIRED_DORMANT_VERIFICATION:
      'Account has been dormant due to long-term non-use of service. Please verify your identity and try again.',
    REJECT_ACCOUNT_PAYMENT: 'Payment declined due to insufficient balance.',
    REJECT_CARD_PAYMENT:
      'Payment failed due to limit exceeded or insufficient balance.',
    EXCEED_MAX_ONE_DAY_AMOUNT: 'You have exceeded your daily limit.',
    SUSPECTED_PHISHING_PAYMENT:
      'Payment rejected due to suspected phishing scam.',
    FAILED_PAYMENT_CONFIRM: 'Payment approval failed.',
    FORBIDDEN_DORMANT_OR_WITHDRAWAL_CUSTOMER:
      'You are a dormant customer or a member who has been withdrawn.',
    INVALID_PASSWORD: 'Incorrect password',
    REJECT_CARD_COMPANY: 'Payment confirm is rejected',
    EXPIRED_TOKEN: 'The token had been expired.',
  }),
  404: Object.freeze({
    NOT_FOUND_CUSTOMER: 'There is no valid customer information.',
    NOT_FOUND_CUSTOMER_SESSION: 'No customer sessions were found.',
    NOT_FOUND_AUTHORIZATION_CODE:
      'The authorization code value could not be found.',
    NOT_FOUND_METHOD: 'Not found payment method',
    NOT_FOUND_PAYMENT_METHOD: 'This payment method does not exist.',
    NOT_FOUND_PAYMENT_SESSION:
      'Payment session does not exist because the session time has expired.',
    NOT_FOUND_METHOD_OWNERSHIP: '',
    NOT_FOUND_MERCHANT: 'There is no valid customer information.',
  }),
  500: Object.freeze({
    FAILED_DB_PROCESSING:
      'A DB error occurred while processing with an invalid request value.\n',
    FAILED_CARD_COMPANY: '',
    UNKNOWN_ERROR:
      'An unknown error occurred. Please try again in a few minutes.',
    FAILED_PAYMENT_INTERNAL_SYSTEM_PROCESSING:
      'Payment has not been completed. please try again.',
    FAILED_OPEN_BANKING_PROCESSING:
      'The open banking communication failure. Please try again in a few minutes.\n',
    FAILED_SYSTEM_CHECK_TIME:
      'It is time to check the system. Please try again in a few minutes.',
    UNKNOWN_PAYMENT_ERROR:
      'Payment failed. If the same problem occurs, please contact your bank or credit card company.',
  }),
});
