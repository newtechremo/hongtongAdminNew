import { TossRefundReceiveAccountDto } from '../dto/toss-virtual-account.dto';

export type TTossAccountType = '일반' | '고정';
export type TTossKFTCBankCode =
  | '039'
  | '034'
  | '012'
  | '032'
  | '045'
  | '064'
  | '088'
  | '048'
  | '027'
  | '020'
  | '071'
  | '050'
  | '037'
  | '035'
  | '090'
  | '092'
  | '081'
  | '054'
  | '003'
  | '004'
  | '031'
  | '002'
  | '011'
  | '023'
  | '007';
export type TTossBankCode =
  | '39'
  | '34'
  | '12'
  | '32'
  | '45'
  | '64'
  | '88'
  | '48'
  | '27'
  | '20'
  | '71'
  | '50'
  | '37'
  | '35'
  | '90'
  | '92'
  | '81'
  | '54'
  | '03'
  | '06'
  | '31'
  | '02'
  | '11'
  | '23'
  | '07';
export type TTossKFTCSecuritiesCompanyCode =
  | '261'
  | '267'
  | '287'
  | '238'
  | '290'
  | '240'
  | '291'
  | '278'
  | '209'
  | '280'
  | '288'
  | '264'
  | '-'
  | '271'
  | '294'
  | '270'
  | '262'
  | '243'
  | '269'
  | '263'
  | '279'
  | '218'
  | '227'
  | '292'
  | '247'
  | '266';
export type TTossSecuritiesCompanyCode =
  | 'S8'
  | 'SE'
  | 'SK'
  | 'S5'
  | 'SM'
  | 'S3'
  | 'SN'
  | 'S2'
  | 'S0'
  | 'SJ'
  | 'SQ'
  | 'SB'
  | '-'
  | 'ST'
  | 'SR'
  | 'SH'
  | 'S9'
  | 'S6'
  | 'SG'
  | 'SA'
  | 'SI'
  | 'S4'
  | 'SP'
  | 'SO'
  | 'SL'
  | 'SD';
export type TTossBankAndSecuritiesCompanyCode = TTossBankCode &
  TTossSecuritiesCompanyCode;
export type TTossBankTranslateKorean =
  | '경남'
  | '광주'
  | '단위농협'
  | '부산'
  | '새마을'
  | '산림'
  | '신한'
  | '신협'
  | '씨티'
  | '우리'
  | '우체국'
  | '저축'
  | '전북'
  | '제주'
  | '카카오'
  | '토스'
  | '하나'
  | '홍콩상하이은행'
  | '기업'
  | '국민'
  | '대구'
  | '산업'
  | '농협'
  | 'SC제일'
  | '수협';
export type TTossBankTranslateEnglish =
  | 'KYONGNAMBANK'
  | 'GWANGJUBANK'
  | 'LOCALNONGHYEOP'
  | 'BUSANBANK'
  | 'SAEMAUL'
  | 'SANLIM'
  | 'SHINHAN'
  | 'SHINHYEOP'
  | 'CITI'
  | 'WOORI'
  | 'POST'
  | 'SAVINGBANK'
  | 'JEONBUKBANK'
  | 'JEJUBANK'
  | 'KAKAOBANK'
  | 'TOSSBANK'
  | 'HANA'
  | 'HSBC'
  | 'IBK'
  | 'KOOKMIN'
  | 'DAEGUBANK'
  | 'KDBBANK'
  | 'NONGHYEOP'
  | 'SC'
  | 'SUHYEOP';
export type TTossSecuritiesCompanyTranslateKorean =
  | '교보증권'
  | '대신증권'
  | '메리츠증권'
  | '미래에셋증권'
  | '부국'
  | '삼성증권'
  | '신영증권'
  | '신한금융투자'
  | '유안타증권'
  | '유진투자증권'
  | '카카오페이증권'
  | '키움증권'
  | '토스머니'
  | '토스증권'
  | '펀드온라인코리아'
  | '하나금융투자'
  | '하이투자증권'
  | '한국투자증권'
  | '한화투자증권'
  | '현대차증권'
  | 'DB금융투자'
  | 'KB증권'
  | 'KTB투자증권'
  | 'LIG투자'
  | 'NH투자증권'
  | 'SK증권';
export type TTossSecuritiesCompanyTranslateEnglish =
  | 'KYOBO_SECURITIES'
  | 'DAISHIN_SECURITIES'
  | 'MERITZ_SECURITIES'
  | 'MIRAE_ASSET_SECURITIES'
  | 'BOOKOOK_SECURITIES'
  | 'SAMSUNG_SECURITIES'
  | 'SHINYOUNG_SECURITIES'
  | 'SHINHAN_INVESTMENT'
  | 'YUANTA_SECURITES'
  | 'EUGENE_INVESTMENT_AND_SECURITIES'
  | 'KAKAOPAY_SECURITIES'
  | 'KIWOOM'
  | 'TOSS_MONEY'
  | 'TOSS_SECURITIES'
  | 'KOREA_FOSS_SECURITIES'
  | 'HANA_INVESTMENT_AND_SECURITIES'
  | 'HI_INVESTMENT_AND_SECURITIES'
  | 'KOREA_INVESTMENT_AND_SECURITIES'
  | 'HANHWA_INVESTMENT_AND_SECURITIES'
  | 'HYUNDAI_MOTOR_SECURITIES'
  | 'DB_INVESTMENT_AND_SECURITIES'
  | 'KB_SECURITIES'
  | 'DAOL_INVESTMENT_AND_SECURITIES'
  | 'LIG_INVESTMENT_AND_SECURITIES'
  | 'NH_INVESTMENT_AND_SECURITIES'
  | 'SK_SECURITIES';
export type TTossBankAndSecuritiesCompanyTranslateKorean =
  TTossBankTranslateKorean & TTossSecuritiesCompanyTranslateKorean;
export type TTossVirtualAccountRefundStatus =
  | 'NONE'
  | 'PENDING'
  | 'FAILED'
  | 'PARTIAL_FAILED'
  | 'COMPLETED';
export type TTossVirtualAccountSettlementStatus = 'INCOMPLETED' | 'COMPLETED';

export const TossVirtualAccountSettlementStatusRecord: Record<
  TTossVirtualAccountSettlementStatus,
  any
> = Object.freeze({
  INCOMPLETED: '',
  COMPLETED: '',
});
export const TossVirtualAccountRefundStatusRecord: Record<
  TTossVirtualAccountRefundStatus,
  any
> = Object.freeze({
  NONE: '',
  PENDING: '',
  FAILED: '',
  PARTIAL_FAILED: '',
  COMPLETED: '',
});
export const TossAccountTypes: Record<TTossAccountType, any> = Object.freeze({
  일반: '',
  고정: '',
});

export const TossBankCodeTranslateKoreanRecord: Record<
  TTossBankCode,
  TTossBankTranslateKorean
> = Object.freeze({
  '39': '경남',
  '34': '광주',
  '12': '단위농협',
  '32': '부산',
  '45': '새마을',
  '64': '산림',
  '88': '신한',
  '48': '신협',
  '27': '씨티',
  '20': '우리',
  '71': '우체국',
  '50': '저축',
  '37': '전북',
  '35': '제주',
  '90': '카카오',
  '92': '토스',
  '81': '하나',
  '54': '홍콩상하이은행',
  '03': '기업',
  '06': '국민',
  '31': '대구',
  '02': '산업',
  '11': '농협',
  '23': 'SC제일',
  '07': '수협',
});
export const TossKFTCBankCodeTranslateKoreanRecord: Record<
  TTossKFTCBankCode,
  TTossBankTranslateKorean
> = Object.freeze({
  '039': '경남',
  '034': '광주',
  '012': '단위농협',
  '032': '부산',
  '045': '새마을',
  '064': '산림',
  '088': '신한',
  '048': '신협',
  '027': '씨티',
  '020': '우리',
  '071': '우체국',
  '050': '저축',
  '037': '전북',
  '035': '제주',
  '090': '카카오',
  '092': '토스',
  '081': '하나',
  '054': '홍콩상하이은행',
  '003': '기업',
  '004': '국민',
  '031': '대구',
  '002': '산업',
  '011': '농협',
  '023': 'SC제일',
  '007': '수협',
});
export const TossBankCodeTranslateEnglishRecord: Record<
  TTossBankCode,
  TTossBankTranslateEnglish
> = Object.freeze({
  '39': 'KYONGNAMBANK',
  '34': 'GWANGJUBANK',
  '12': 'LOCALNONGHYEOP',
  '32': 'BUSANBANK',
  '45': 'SAEMAUL',
  '64': 'SANLIM',
  '88': 'SHINHAN',
  '48': 'SHINHYEOP',
  '27': 'CITI',
  '20': 'WOORI',
  '71': 'POST',
  '50': 'SAVINGBANK',
  '37': 'JEONBUKBANK',
  '35': 'JEJUBANK',
  '90': 'KAKAOBANK',
  '92': 'TOSSBANK',
  '81': 'HANA',
  '54': 'HSBC',
  '03': 'IBK',
  '06': 'KOOKMIN',
  '31': 'DAEGUBANK',
  '02': 'KDBBANK',
  '11': 'NONGHYEOP',
  '23': 'SC',
  '07': 'SUHYEOP',
});
export const TossKFTCBankCodeTranslateEnglishRecord: Record<
  TTossKFTCBankCode,
  TTossBankTranslateEnglish
> = Object.freeze({
  '039': 'KYONGNAMBANK',
  '034': 'GWANGJUBANK',
  '012': 'LOCALNONGHYEOP',
  '032': 'BUSANBANK',
  '045': 'SAEMAUL',
  '064': 'SANLIM',
  '088': 'SHINHAN',
  '048': 'SHINHYEOP',
  '027': 'CITI',
  '020': 'WOORI',
  '071': 'POST',
  '050': 'SAVINGBANK',
  '037': 'JEONBUKBANK',
  '035': 'JEJUBANK',
  '090': 'KAKAOBANK',
  '092': 'TOSSBANK',
  '081': 'HANA',
  '054': 'HSBC',
  '003': 'IBK',
  '004': 'KOOKMIN',
  '031': 'DAEGUBANK',
  '002': 'KDBBANK',
  '011': 'NONGHYEOP',
  '023': 'SC',
  '007': 'SUHYEOP',
});
export const TossSecuritiesCompanyCodeTranslateKoreanRecord: Record<
  TTossSecuritiesCompanyCode,
  TTossSecuritiesCompanyTranslateKorean
> = Object.freeze({
  S8: '교보증권',
  SE: '대신증권',
  SK: '메리츠증권',
  S5: '미래에셋증권',
  SM: '부국',
  S3: '삼성증권',
  SN: '신영증권',
  S2: '신한금융투자',
  S0: '유안타증권',
  SJ: '유진투자증권',
  SQ: '카카오페이증권',
  SB: '키움증권',
  '-': '토스머니',
  ST: '토스증권',
  SR: '펀드온라인코리아',
  SH: '하나금융투자',
  S9: '하이투자증권',
  S6: '한국투자증권',
  SG: '한화투자증권',
  SA: '현대차증권',
  SI: 'DB금융투자',
  S4: 'KB증권',
  SP: 'KTB투자증권',
  SO: 'LIG투자',
  SL: 'NH투자증권',
  SD: 'SK증권',
});
export const TossKFTCSecuritiesCompanyCodeTranslateKoreanRecord: Record<
  TTossKFTCSecuritiesCompanyCode,
  TTossSecuritiesCompanyTranslateKorean
> = Object.freeze({
  '261': '교보증권',
  '267': '대신증권',
  '287': '메리츠증권',
  '238': '미래에셋증권',
  '290': '부국',
  '240': '삼성증권',
  '291': '신영증권',
  '278': '신한금융투자',
  '209': '유안타증권',
  '280': '유진투자증권',
  '288': '카카오페이증권',
  '264': '키움증권',
  '-': '토스머니',
  '271': '토스증권',
  '294': '펀드온라인코리아',
  '270': '하나금융투자',
  '262': '하이투자증권',
  '243': '한국투자증권',
  '269': '한화투자증권',
  '263': '현대차증권',
  '279': 'DB금융투자',
  '218': 'KB증권',
  '227': 'KTB투자증권',
  '292': 'LIG투자',
  '247': 'NH투자증권',
  '266': 'SK증권',
});
export const TossSecuritiesCompanyCodeTranslateEnglishRecord: Record<
  TTossSecuritiesCompanyCode,
  TTossSecuritiesCompanyTranslateEnglish
> = Object.freeze({
  S8: 'KYOBO_SECURITIES',
  SE: 'DAISHIN_SECURITIES',
  SK: 'MERITZ_SECURITIES',
  S5: 'MIRAE_ASSET_SECURITIES',
  SM: 'BOOKOOK_SECURITIES',
  S3: 'SAMSUNG_SECURITIES',
  SN: 'SHINYOUNG_SECURITIES',
  S2: 'SHINHAN_INVESTMENT',
  S0: 'YUANTA_SECURITES',
  SJ: 'EUGENE_INVESTMENT_AND_SECURITIES',
  SQ: 'KAKAOPAY_SECURITIES',
  SB: 'KIWOOM',
  '-': 'TOSS_MONEY',
  ST: 'TOSS_SECURITIES',
  SR: 'KOREA_FOSS_SECURITIES',
  SH: 'HANA_INVESTMENT_AND_SECURITIES',
  S9: 'HI_INVESTMENT_AND_SECURITIES',
  S6: 'KOREA_INVESTMENT_AND_SECURITIES',
  SG: 'HANHWA_INVESTMENT_AND_SECURITIES',
  SA: 'HYUNDAI_MOTOR_SECURITIES',
  SI: 'DB_INVESTMENT_AND_SECURITIES',
  S4: 'KB_SECURITIES',
  SP: 'DAOL_INVESTMENT_AND_SECURITIES',
  SO: 'LIG_INVESTMENT_AND_SECURITIES',
  SL: 'NH_INVESTMENT_AND_SECURITIES',
  SD: 'SK_SECURITIES',
});
export const TossKFTCSecuritiesCompanyCodeTranslateEnglishRecord: Record<
  TTossKFTCSecuritiesCompanyCode,
  TTossSecuritiesCompanyTranslateEnglish
> = Object.freeze({
  '261': 'KYOBO_SECURITIES',
  '267': 'DAISHIN_SECURITIES',
  '287': 'MERITZ_SECURITIES',
  '238': 'MIRAE_ASSET_SECURITIES',
  '290': 'BOOKOOK_SECURITIES',
  '240': 'SAMSUNG_SECURITIES',
  '291': 'SHINYOUNG_SECURITIES',
  '278': 'SHINHAN_INVESTMENT',
  '209': 'YUANTA_SECURITES',
  '280': 'EUGENE_INVESTMENT_AND_SECURITIES',
  '288': 'KAKAOPAY_SECURITIES',
  '264': 'KIWOOM',
  '-': 'TOSS_MONEY',
  '271': 'TOSS_SECURITIES',
  '294': 'KOREA_FOSS_SECURITIES',
  '270': 'HANA_INVESTMENT_AND_SECURITIES',
  '262': 'HI_INVESTMENT_AND_SECURITIES',
  '243': 'KOREA_INVESTMENT_AND_SECURITIES',
  '269': 'HANHWA_INVESTMENT_AND_SECURITIES',
  '263': 'HYUNDAI_MOTOR_SECURITIES',
  '279': 'DB_INVESTMENT_AND_SECURITIES',
  '218': 'KB_SECURITIES',
  '227': 'DAOL_INVESTMENT_AND_SECURITIES',
  '292': 'LIG_INVESTMENT_AND_SECURITIES',
  '247': 'NH_INVESTMENT_AND_SECURITIES',
  '266': 'SK_SECURITIES',
});
export const TossBankAndSecuritiesCompanyRecord: Record<
  TTossBankAndSecuritiesCompanyCode,
  TTossBankAndSecuritiesCompanyTranslateKorean
> = Object.freeze(
  Object.assign(
    {},
    TossBankCodeTranslateKoreanRecord,
    TossSecuritiesCompanyCodeTranslateKoreanRecord,
  ),
);
/**
 * Toss Payment 가상계좌 객체 타입 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountAccountType {
  /**
   * 가상계좌 타입을 나타냅니다. 일반, 고정 중 하나입니다.
   */
  accountType: TTossAccountType;
}
/**
 * Toss Payment 가상계좌 객체 발급된 계좌번호 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountAccountNumber {
  /**
   * 발급된 계좌번호입니다. 최대 길이는 20자입니다.
   */
  accountNumber: string;
}
/**
 * Toss Payment 가상계좌 객체 은행 숫자 코드 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountBankCode {
  /**
   * 가상계좌 은행 숫자 코드입니다. 은행 코드와 증권사 코드를 참고하세요.
   */
  bankCode: TTossBankAndSecuritiesCompanyCode;
}
/**
 * Toss Payment 가상계좌 객체 발급한 고객 이름 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountCustomerName {
  /**
   * 가상계좌를 발급한 고객 이름입니다. 최대 길이는 100자입니다.
   */
  customerName: string;
}
/**
 * Toss Payment 가상계좌 객체 입금 기한 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountDueDate {
  /**
   * 입금 기한입니다. yyyy-MM-dd'T'HH:mm:ss ISO 8601 형식을 사용합니다.
   */
  dueDate: string;
}
/**
 * Toss Payment 가상계좌 객체 환불 처리 상태 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountRefundStatus {
  /**
   * 환불 처리 상태입니다. 아래와 같은 상태 값을 가질 수 있습니다.
   *
   * - NONE: 환불 요청이 없는 상태입니다.
   *
   * - PENDING: 환불을 처리 중인 상태입니다.
   *
   * - FAILED: 환불에 실패한 상태입니다.
   *
   * - PARTIAL_FAILED: 부분 환불에 실패한 상태입니다.
   *
   * - COMPLETED: 환불이 완료된 상태입니다.
   */
  refundStatus: TTossVirtualAccountRefundStatus;
}
/**
 * Toss Payment 가상계좌 객체 만료 여부 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountExpired {
  /**
   * 가상계좌의 만료 여부입니다.
   */
  expired: boolean;
}
/**
 * Toss Payment 가상계좌 객체 정산 상태 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountSettlementStatus {
  /**
   * 정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.
   */
  settlementStatus: TTossVirtualAccountSettlementStatus;
}
/**
 * Toss Payment 가상계좌 객체 제위젯 가상계좌 환불 정보 입력 기능으로 받은 고객의 환불 계좌 정보 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossRefundReceiveAccount
  extends ITossVirtualAccountAccountNumber,
    ITossVirtualAccountBankCode {
  holderName: string;
}
/**
 * Toss Payment 가상계좌 객체 결제위젯 가상계좌 환불 정보 입력 기능으로 받은 고객의 환불 계좌 정보 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountRefundReceiveAccount {
  /**
   * 결제위젯 가상계좌 환불 정보 입력 기능으로 받은 고객의 환불 계좌 정보입니다. 은행 코드(bankCode), 계좌번호(accountNumber), 예금주 정보(holderName)가 담긴 객체입니다.
   *
   * * 구매자의 환불계좌 정보는 결제창을 띄운 시점부터 30분 동안만 조회할 수 있습니다. 이후에는 값이 내려가지 않습니다. 더 자세한 내용은 결제 취소 가이드를 참고하세요.
   */
  refundReceiveAccount: TossRefundReceiveAccountDto | null;
}
export interface ITossVirtualAccountDto
  extends ITossVirtualAccountAccountType,
    ITossVirtualAccountAccountNumber,
    ITossVirtualAccountBankCode,
    ITossVirtualAccountCustomerName,
    ITossVirtualAccountDueDate,
    ITossVirtualAccountRefundStatus,
    ITossVirtualAccountExpired,
    ITossVirtualAccountSettlementStatus,
    ITossVirtualAccountRefundReceiveAccount {}
