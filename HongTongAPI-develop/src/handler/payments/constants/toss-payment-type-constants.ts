import { TossCancelPaymentDto } from '../dto/toss-cancel-payment.dto';
import { TossCardDto } from '../dto/toss-card.dto';
import { TossVirtualAccountDto } from '../dto/toss-virtual-account.dto';
import { TossMobilePhoneDto } from '../dto/toss-mobile-phone.dto';
import { TossGiftCertificateDto } from '../dto/toss-gift-certificate.dto';
import { TossTransferDto } from '../dto/toss-transfer.dto';
import { TossReceiptDto } from '../dto/toss-receipt.dto';
import { TossCheckoutDto } from '../dto/toss-checkout.dto';
import { TossEasyPayDto } from '../dto/toss-easypay.dto';
import { makeISO3166Alpha2Record } from '../../../utils/StringUtil';
import { TossFailureDto } from '../dto/toss-failure.dto';
import {
  TossCashReceiptDto,
  TossCashReceiptInPaymentDto,
} from '../dto/toss-cash-receipt.dto';
import { TossDiscountDto } from '../dto/toss-discount.dto';

export const TOSS_PAYMENT_API_HOST = 'api.tosspayments.com';
export const TOSS_PAYMENT_API_VERSION = 'v1';
export type ISO3166Alpha2Type =
  | 'AA'
  | 'AB'
  | 'AC'
  | 'AD'
  | 'AE'
  | 'AF'
  | 'AG'
  | 'AH'
  | 'AI'
  | 'AJ'
  | 'AK'
  | 'AL'
  | 'AM'
  | 'AN'
  | 'AO'
  | 'AP'
  | 'AQ'
  | 'AR'
  | 'AS'
  | 'AT'
  | 'AU'
  | 'AV'
  | 'AW'
  | 'AX'
  | 'AY'
  | 'AZ'
  | 'BA'
  | 'BB'
  | 'BC'
  | 'BD'
  | 'BE'
  | 'BF'
  | 'BG'
  | 'BH'
  | 'BI'
  | 'BJ'
  | 'BK'
  | 'BL'
  | 'BM'
  | 'BN'
  | 'BO'
  | 'BP'
  | 'BQ'
  | 'BR'
  | 'BS'
  | 'BT'
  | 'BU'
  | 'BV'
  | 'BW'
  | 'BX'
  | 'BY'
  | 'BZ'
  | 'CA'
  | 'CB'
  | 'CC'
  | 'CD'
  | 'CE'
  | 'CF'
  | 'CG'
  | 'CH'
  | 'CI'
  | 'CJ'
  | 'CK'
  | 'CL'
  | 'CM'
  | 'CN'
  | 'CO'
  | 'CP'
  | 'CQ'
  | 'CR'
  | 'CS'
  | 'CT'
  | 'CU'
  | 'CV'
  | 'CW'
  | 'CX'
  | 'CY'
  | 'CZ'
  | 'DA'
  | 'DB'
  | 'DC'
  | 'DD'
  | 'DE'
  | 'DF'
  | 'DG'
  | 'DH'
  | 'DI'
  | 'DJ'
  | 'DK'
  | 'DL'
  | 'DM'
  | 'DN'
  | 'DO'
  | 'DP'
  | 'DQ'
  | 'DR'
  | 'DS'
  | 'DT'
  | 'DU'
  | 'DV'
  | 'DW'
  | 'DX'
  | 'DY'
  | 'DZ'
  | 'EA'
  | 'EB'
  | 'EC'
  | 'ED'
  | 'EE'
  | 'EF'
  | 'EG'
  | 'EH'
  | 'EI'
  | 'EJ'
  | 'EK'
  | 'EL'
  | 'EM'
  | 'EN'
  | 'EO'
  | 'EP'
  | 'EQ'
  | 'ER'
  | 'ES'
  | 'ET'
  | 'EU'
  | 'EV'
  | 'EW'
  | 'EX'
  | 'EY'
  | 'EZ'
  | 'FA'
  | 'FB'
  | 'FC'
  | 'FD'
  | 'FE'
  | 'FF'
  | 'FG'
  | 'FH'
  | 'FI'
  | 'FJ'
  | 'FK'
  | 'FL'
  | 'FM'
  | 'FN'
  | 'FO'
  | 'FP'
  | 'FQ'
  | 'FR'
  | 'FS'
  | 'FT'
  | 'FU'
  | 'FV'
  | 'FW'
  | 'FX'
  | 'FY'
  | 'FZ'
  | 'GA'
  | 'GB'
  | 'GC'
  | 'GD'
  | 'GE'
  | 'GF'
  | 'GG'
  | 'GH'
  | 'GI'
  | 'GJ'
  | 'GK'
  | 'GL'
  | 'GM'
  | 'GN'
  | 'GO'
  | 'GP'
  | 'GQ'
  | 'GR'
  | 'GS'
  | 'GT'
  | 'GU'
  | 'GV'
  | 'GW'
  | 'GX'
  | 'GY'
  | 'GZ'
  | 'HA'
  | 'HB'
  | 'HC'
  | 'HD'
  | 'HE'
  | 'HF'
  | 'HG'
  | 'HH'
  | 'HI'
  | 'HJ'
  | 'HK'
  | 'HL'
  | 'HM'
  | 'HN'
  | 'HO'
  | 'HP'
  | 'HQ'
  | 'HR'
  | 'HS'
  | 'HT'
  | 'HU'
  | 'HV'
  | 'HW'
  | 'HX'
  | 'HY'
  | 'HZ'
  | 'IA'
  | 'IB'
  | 'IC'
  | 'ID'
  | 'IE'
  | 'IF'
  | 'IG'
  | 'IH'
  | 'II'
  | 'IJ'
  | 'IK'
  | 'IL'
  | 'IM'
  | 'IN'
  | 'IO'
  | 'IP'
  | 'IQ'
  | 'IR'
  | 'IS'
  | 'IT'
  | 'IU'
  | 'IV'
  | 'IW'
  | 'IX'
  | 'IY'
  | 'IZ'
  | 'JA'
  | 'JB'
  | 'JC'
  | 'JD'
  | 'JE'
  | 'JF'
  | 'JG'
  | 'JH'
  | 'JI'
  | 'JJ'
  | 'JK'
  | 'JL'
  | 'JM'
  | 'JN'
  | 'JO'
  | 'JP'
  | 'JQ'
  | 'JR'
  | 'JS'
  | 'JT'
  | 'JU'
  | 'JV'
  | 'JW'
  | 'JX'
  | 'JY'
  | 'JZ'
  | 'KA'
  | 'KB'
  | 'KC'
  | 'KD'
  | 'KE'
  | 'KF'
  | 'KG'
  | 'KH'
  | 'KI'
  | 'KJ'
  | 'KK'
  | 'KL'
  | 'KM'
  | 'KN'
  | 'KO'
  | 'KP'
  | 'KQ'
  | 'KR'
  | 'KS'
  | 'KT'
  | 'KU'
  | 'KV'
  | 'KW'
  | 'KX'
  | 'KY'
  | 'KZ'
  | 'LA'
  | 'LB'
  | 'LC'
  | 'LD'
  | 'LE'
  | 'LF'
  | 'LG'
  | 'LH'
  | 'LI'
  | 'LJ'
  | 'LK'
  | 'LL'
  | 'LM'
  | 'LN'
  | 'LO'
  | 'LP'
  | 'LQ'
  | 'LR'
  | 'LS'
  | 'LT'
  | 'LU'
  | 'LV'
  | 'LW'
  | 'LX'
  | 'LY'
  | 'LZ'
  | 'MA'
  | 'MB'
  | 'MC'
  | 'MD'
  | 'ME'
  | 'MF'
  | 'MG'
  | 'MH'
  | 'MI'
  | 'MJ'
  | 'MK'
  | 'ML'
  | 'MM'
  | 'MN'
  | 'MO'
  | 'MP'
  | 'MQ'
  | 'MR'
  | 'MS'
  | 'MT'
  | 'MU'
  | 'MV'
  | 'MW'
  | 'MX'
  | 'MY'
  | 'MZ'
  | 'NA'
  | 'NB'
  | 'NC'
  | 'ND'
  | 'NE'
  | 'NF'
  | 'NG'
  | 'NH'
  | 'NI'
  | 'NJ'
  | 'NK'
  | 'NL'
  | 'NM'
  | 'NN'
  | 'NO'
  | 'NP'
  | 'NQ'
  | 'NR'
  | 'NS'
  | 'NT'
  | 'NU'
  | 'NV'
  | 'NW'
  | 'NX'
  | 'NY'
  | 'NZ'
  | 'OA'
  | 'OB'
  | 'OC'
  | 'OD'
  | 'OE'
  | 'OF'
  | 'OG'
  | 'OH'
  | 'OI'
  | 'OJ'
  | 'OK'
  | 'OL'
  | 'OM'
  | 'ON'
  | 'OO'
  | 'OP'
  | 'OQ'
  | 'OR'
  | 'OS'
  | 'OT'
  | 'OU'
  | 'OV'
  | 'OW'
  | 'OX'
  | 'OY'
  | 'OZ'
  | 'PA'
  | 'PB'
  | 'PC'
  | 'PD'
  | 'PE'
  | 'PF'
  | 'PG'
  | 'PH'
  | 'PI'
  | 'PJ'
  | 'PK'
  | 'PL'
  | 'PM'
  | 'PN'
  | 'PO'
  | 'PP'
  | 'PQ'
  | 'PR'
  | 'PS'
  | 'PT'
  | 'PU'
  | 'PV'
  | 'PW'
  | 'PX'
  | 'PY'
  | 'PZ'
  | 'QA'
  | 'QB'
  | 'QC'
  | 'QD'
  | 'QE'
  | 'QF'
  | 'QG'
  | 'QH'
  | 'QI'
  | 'QJ'
  | 'QK'
  | 'QL'
  | 'QM'
  | 'QN'
  | 'QO'
  | 'QP'
  | 'QQ'
  | 'QR'
  | 'QS'
  | 'QT'
  | 'QU'
  | 'QV'
  | 'QW'
  | 'QX'
  | 'QY'
  | 'QZ'
  | 'RA'
  | 'RB'
  | 'RC'
  | 'RD'
  | 'RE'
  | 'RF'
  | 'RG'
  | 'RH'
  | 'RI'
  | 'RJ'
  | 'RK'
  | 'RL'
  | 'RM'
  | 'RN'
  | 'RO'
  | 'RP'
  | 'RQ'
  | 'RR'
  | 'RS'
  | 'RT'
  | 'RU'
  | 'RV'
  | 'RW'
  | 'RX'
  | 'RY'
  | 'RZ'
  | 'SA'
  | 'SB'
  | 'SC'
  | 'SD'
  | 'SE'
  | 'SF'
  | 'SG'
  | 'SH'
  | 'SI'
  | 'SJ'
  | 'SK'
  | 'SL'
  | 'SM'
  | 'SN'
  | 'SO'
  | 'SP'
  | 'SQ'
  | 'SR'
  | 'SS'
  | 'ST'
  | 'SU'
  | 'SV'
  | 'SW'
  | 'SX'
  | 'SY'
  | 'SZ'
  | 'TA'
  | 'TB'
  | 'TC'
  | 'TD'
  | 'TE'
  | 'TF'
  | 'TG'
  | 'TH'
  | 'TI'
  | 'TJ'
  | 'TK'
  | 'TL'
  | 'TM'
  | 'TN'
  | 'TO'
  | 'TP'
  | 'TQ'
  | 'TR'
  | 'TS'
  | 'TT'
  | 'TU'
  | 'TV'
  | 'TW'
  | 'TX'
  | 'TY'
  | 'TZ'
  | 'UA'
  | 'UB'
  | 'UC'
  | 'UD'
  | 'UE'
  | 'UF'
  | 'UG'
  | 'UH'
  | 'UI'
  | 'UJ'
  | 'UK'
  | 'UL'
  | 'UM'
  | 'UN'
  | 'UO'
  | 'UP'
  | 'UQ'
  | 'UR'
  | 'US'
  | 'UT'
  | 'UU'
  | 'UV'
  | 'UW'
  | 'UX'
  | 'UY'
  | 'UZ'
  | 'VA'
  | 'VB'
  | 'VC'
  | 'VD'
  | 'VE'
  | 'VF'
  | 'VG'
  | 'VH'
  | 'VI'
  | 'VJ'
  | 'VK'
  | 'VL'
  | 'VM'
  | 'VN'
  | 'VO'
  | 'VP'
  | 'VQ'
  | 'VR'
  | 'VS'
  | 'VT'
  | 'VU'
  | 'VV'
  | 'VW'
  | 'VX'
  | 'VY'
  | 'VZ'
  | 'WA'
  | 'WB'
  | 'WC'
  | 'WD'
  | 'WE'
  | 'WF'
  | 'WG'
  | 'WH'
  | 'WI'
  | 'WJ'
  | 'WK'
  | 'WL'
  | 'WM'
  | 'WN'
  | 'WO'
  | 'WP'
  | 'WQ'
  | 'WR'
  | 'WS'
  | 'WT'
  | 'WU'
  | 'WV'
  | 'WW'
  | 'WX'
  | 'WY'
  | 'WZ'
  | 'XA'
  | 'XB'
  | 'XC'
  | 'XD'
  | 'XE'
  | 'XF'
  | 'XG'
  | 'XH'
  | 'XI'
  | 'XJ'
  | 'XK'
  | 'XL'
  | 'XM'
  | 'XN'
  | 'XO'
  | 'XP'
  | 'XQ'
  | 'XR'
  | 'XS'
  | 'XT'
  | 'XU'
  | 'XV'
  | 'XW'
  | 'XX'
  | 'XY'
  | 'XZ'
  | 'YA'
  | 'YB'
  | 'YC'
  | 'YD'
  | 'YE'
  | 'YF'
  | 'YG'
  | 'YH'
  | 'YI'
  | 'YJ'
  | 'YK'
  | 'YL'
  | 'YM'
  | 'YN'
  | 'YO'
  | 'YP'
  | 'YQ'
  | 'YR'
  | 'YS'
  | 'YT'
  | 'YU'
  | 'YV'
  | 'YW'
  | 'YX'
  | 'YY'
  | 'YZ'
  | 'ZA'
  | 'ZB'
  | 'ZC'
  | 'ZD'
  | 'ZE'
  | 'ZF'
  | 'ZG'
  | 'ZH'
  | 'ZI'
  | 'ZJ'
  | 'ZK'
  | 'ZL'
  | 'ZM'
  | 'ZN'
  | 'ZO'
  | 'ZP'
  | 'ZQ'
  | 'ZR'
  | 'ZS'
  | 'ZT'
  | 'ZU'
  | 'ZV'
  | 'ZW'
  | 'ZX'
  | 'ZY'
  | 'ZZ';

export type TTossPaymentCountry = ISO3166Alpha2Type;
export const TossPaymentCountryRecord: Record<ISO3166Alpha2Type, string> =
  makeISO3166Alpha2Record();
/**
 * TossPayment API 키 에러 코드.(HTTP 상태코드는 별개임)
 *
 * - INVALID_CLIENT_KEY  잘못된 클라이언트 연동 정보 입니다.  클라이언트 키 값을 다시 확인해주세요.
 * - INVALID_API_KEY  잘못된 시크릿 키 연동 정보 입니다.  클라이언트 키와 매칭된 시크릿 키를 사용하고 있는지 확인하세요.
 * - UNAUTHORIZED_KEY  인증되지 않은 시크릿 키 혹은 클라이언트 키 입니다.  클라이언트 키와 매칭된 시크릿 키를 사용하고 있는지 확인하세요. 시크릿 키 인코딩을 다시 확인하세요.
 * - INCORRECT_BASIC_AUTH_FORMAT  잘못된 요청입니다. : 를 포함해 인코딩해주세요.  시크릿 키 인코딩을 다시 확인하세요.
 *
 * {@link https://docs.tosspayments.com/reference/using-api/api-keys#api-%ED%82%A4-%EC%97%90%EB%9F%AC}
 */
export type TossPaymentAPIKeyErrorCodeType =
  | 'INVALID_CLIENT_KEY'
  | 'INVALID_API_KEY'
  | 'UNAUTHORIZED_KEY'
  | 'INCORRECT_BASIC_AUTH_FORMAT';

/**
 * TossPayment API 키 에러 코드.(HTTP 상태코드는 별개임)
 *
 * - PAYMENT_STATUS_CHANGED 결제 상태 변경 이벤트입니다. 모든 결제수단에 사용 가능합니다.
 * - DEPOSIT_CALLBACK 가상계좌 입금 및 입금 취소 이벤트입니다.
 * - PAYOUT_STATUS_CHANGED 서브몰 지급대행 성공 또는 실패 이벤트입니다.
 * - METHOD_UPDATED 브랜드페이 고객 결제수단 변경 이벤트입니다.
 * - CUSTOMER_STATUS_CHANGED 브랜드페이 고객 상태 변경 이벤트입니다.
 *
 * {@link https://docs.tosspayments.com/common/webhook#1-%EB%93%B1%EB%A1%9D%ED%95%98%EA%B3%A0-%EC%8B%B6%EC%9D%80-%EC%9B%B9%ED%9B%85-%EC%9D%B4%EB%B2%A4%ED%8A%B8-%ED%83%80%EC%9E%85%EC%9D%84-%EC%95%8C%EC%95%84%EB%B3%B4%EC%84%B8%EC%9A%94}
 */
export type TossPaymentWebHookEventType =
  | 'PAYMENT_STATUS_CHANGED'
  | 'DEPOSIT_CALLBACK'
  | 'PAYOUT_STATUS_CHANGED'
  | 'METHOD_UPDATED'
  | 'CUSTOMER_STATUS_CHANGED';
/**
 * TossPayment 웹훅 이벤트 중 PAYMENT_STATUS_CHANGED 에서 발생할 수 있는 이벤트 코드.
 *
 * - READY 결제창 실행 직후의 상태.
 * - IN_PROGRESS Ready 이후 결제 인증완료 된 이후의 상태.
 * - EXPIRED Ready 이후 결제 인증 완료 안된상태로 유효시간이 만료된 상태.
 * - DONE IN_PROGRESS 이후 결제 승인 성공한 상태.
 * - ABORTED IN_PROGRESS 이후 승인 실패한 상태.
 * - CANCELED DONE 이후 결제 취소한 상태.
 * - PARTIAL_CANCELED DONE 이후 결제 부분 취소한 상태.
 *
 * {@link https://docs.tosspayments.com/common/webhook#payment_status_changed}
 */
export type TossPaymentPaymentStatusChangedEventType =
  | 'READY'
  | 'IN_PROGRESS'
  | 'EXPIRED'
  | 'DONE'
  | 'ABORTED'
  | 'CANCELED'
  | 'PARTIAL_CANCELED';
/**
 * TossPayment 웹훅 이벤트 중 DEPOSIT_CALLBACK 에서 발생할 수 있는 이벤트 코드.
 *
 * - READY 결제창 실행 직후의 상태.
 * - WAITING_FOR_DEPOSIT Ready 가상계좌 발급 상태 혹은 발급된 가상계좌로 입금 기한이 만료된 상태.
 * - DONE IN_PROGRESS WAITING_FOR_DEPOSIT 이후 입금 완료된 상태. 단 입금 오류시 다시 WAITING_FOR_DEPOSIT 상태로 변경 될 수 있음.
 * - ABORTED IN_PROGRESS 이후 승인 실패한 상태.
 * - CANCELED DONE 이후 결제 취소한 상태 혹은 WAITING_FOR_DEPOSIT 상태에서 취소한 상태.
 * - PARTIAL_CANCELED DONE 이후 결제 부분 취소한 상태.
 *
 * {@link https://docs.tosspayments.com/common/webhook#deposit_callback}
 */
export type TossPaymentDepositCallbackEventType =
  | 'READY'
  | 'IN_PROGRESS'
  | 'EXPIRED'
  | 'DONE'
  | 'ABORTED'
  | 'CANCELED'
  | 'PARTIAL_CANCELED';
/**
 * @deprecated TossPayment 웹훅 이벤트 중 PAYOUT_STATUS_CHANGED 에서 발생할 수 있는 이벤트 코드.
 *
 * 더이상 신규로 사용 안되는 API 이므로 상세한 설명은 링크로 대신한다.
 * 지급대행 요청 상태가 COMPLETED, FAILED로 변경되면 웹훅이 전송됩니다.
 * - {@link https://docs.tosspayments.com/reference#payoutdto-status}
 * - {@link https://docs.tosspayments.com/common/webhook#payout_status_changed}
 */
export type TossPaymentPayoutStatusChangedEventType = 'COMPLETED' | 'FAILED';
/**
 * TossPayment 웹훅 이벤트 중 METHOD_UPDATED 에서 발생할 수 있는 이벤트 코드.
 *
 * - ENABLED 결제수단이 등록되어 사용할 수 있게 된 상태.
 * - DISABLED 결제수단이 삭제되어 사용할 수 없게 된 상태.
 * - ALIAS_UPDATED 등록되어 있는 결제수단의 별명이 변경된 상태.
 *
 * {@link https://docs.tosspayments.com/common/webhook#method_updated}
 */
export type TossPaymentMethodUpdatedEventType =
  | 'ENABLED'
  | 'DISABLED'
  | 'ALIAS_UPDATED';
/**
 * TossPayment 웹훅 이벤트 중 DEPOSIT_CALLBACK 에서 발생할 수 있는 이벤트 코드.
 *
 * - CREATED 간편결제에 가입한 상태.
 * - REMOVED 간편결제에 탈퇴한 상태.
 * - PASSWORD_CHANGED 비밀번호를 변경한 상태.
 * - ONE_TOUCH_ACTIVATED 원터치결제를 활성화한 상태.
 * - ONE_TOUCH_DEACTIVATED 원터치결제를 비활성화한 상태.
 *
 * {@link https://docs.tosspayments.com/common/webhook#customer_status_changed}
 */
export type TossPaymentCustomerStatusChangedEventType =
  | 'CREATED'
  | 'REMOVED'
  | 'PASSWORD_CHANGED'
  | 'ONE_TOUCH_ACTIVATED'
  | 'ONE_TOUCH_DEACTIVATED';
export type TossPaymentAPIKeyErrorStatusCodeType = 400 | 401;
/**
 * TossPayment API 키 에러.
 *
 * {@link https://docs.tosspayments.com/reference/using-api/api-keys#api-%ED%82%A4-%EC%97%90%EB%9F%AC}
 *
 *   상태 코드	에러 코드	에러 메시지	해결 방법
 *
 * - 400  INVALID_CLIENT_KEY  잘못된 클라이언트 연동 정보 입니다.  클라이언트 키 값을 다시 확인해주세요.
 *
 * - 400  INVALID_API_KEY  잘못된 시크릿 키 연동 정보 입니다.  클라이언트 키와 매칭된 시크릿 키를 사용하고 있는지 확인하세요.
 *
 * - 401  UNAUTHORIZED_KEY  인증되지 않은 시크릿 키 혹은 클라이언트 키 입니다.  클라이언트 키와 매칭된 시크릿 키를 사용하고 있는지 확인하세요. 시크릿 키 인코딩을 다시 확인하세요.
 *
 * - 401  INCORRECT_BASIC_AUTH_FORMAT  잘못된 요청입니다. : 를 포함해 인코딩해주세요.  시크릿 키 인코딩을 다시 확인하세요.
 */
export const TossPaymentAPIErrors: Record<
  TossPaymentAPIKeyErrorCodeType,
  TossPaymentAPIKeyErrorStatusCodeType
> = Object.freeze({
  INVALID_CLIENT_KEY: 400,
  INVALID_API_KEY: 400,
  UNAUTHORIZED_KEY: 401,
  INCORRECT_BASIC_AUTH_FORMAT: 401,
});
export type TTossPaymentType = 'NORMAL' | 'BILLING' | 'BRANDPAY';

export type TossPaymentMethodType =
  | '카드'
  | '가상계좌'
  | '간편결제'
  | '휴대폰'
  | '계좌이체'
  | '문화상품권'
  | '도서문화상품권'
  | '게임문화상품권';
export const TossPaymentMethodTypeRecord: Record<
  TossPaymentMethodType,
  string
> = Object.freeze({
  카드: '',
  가상계좌: '',
  간편결제: '',
  휴대폰: '',
  계좌이체: '',
  문화상품권: '',
  도서문화상품권: '',
  게임문화상품권: '',
});
export type TossPaymentStatusType =
  | TossPaymentPaymentStatusChangedEventType
  | TossPaymentDepositCallbackEventType;

/**
 * Toss Payment 객체 버전 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentVersionDto {
  /**
   * ISO 8601 Date String 중 yyyy-MM-dd 포맷. 2022-06-08 버전부터 사용. 이전 버전의 경우는 시멘틱 버저닝룰.
   */
  version: string;
}

/**
 *
 * Toss Payment 객체의 결제의 키 값입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentPaymentKeyDto {
  /**
   * 결제의 키 값입니다. 최대 길이는 200자입니다. 결제를 식별하는 역할로, 중복되지 않는 고유한 값입니다. 결제 데이터 관리를 위해 반드시 저장해야 합니다. 결제 상태가 변해도 값이 유지됩니다. 결제 승인, 결제 조회, 결제 취소 API에 사용합니다.
   */
  paymentKey: string;
}

/**
 *
 * Toss Payment 객체의 결제 타입 정보입니다. NORMAL(일반결제), BILLING(자동결제), BRANDPAY(브랜드페이) 중 하나입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentTypeDto {
  /**
   * 결제 타입 정보입니다. NORMAL(일반결제), BILLING(자동결제), BRANDPAY(브랜드페이) 중 하나입니다.
   */
  type: TTossPaymentType;
}
/**
 *
 * Toss Payment 객체의 주문 ID입니다. 최소 길이는 6자, 최대 길이는 64자입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentOrderIdDto {
  /**
   * 주문 ID 입니다. 최소 길이는 6자, 최대 길이는 64자입니다.
   * 주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용한 값입니다.
   * 결제 데이터 관리를 위해 반드시 저장해야 합니다.
   * 중복되지 않는 고유한 값을 발급해야 합니다. 결제 상태가 변해도 값이 유지됩니다.
   */
  orderId: string;
}
/**
 *
 * Toss Payment 객체의 주문명입니다. 예를 들면 생수 외 1건 같은 형식입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentOrderNameDto {
  /**
   * 주문명입니다. 예를 들면 생수 외 1건 같은 형식입니다. 최대 길이는 100자입니다.
   */
  orderName: string;
}

/**
 *
 * Toss Payment 객체의 상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentMIdDto {
  /**
   * 상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.
   */
  mId: string;
}
/**
 *
 * Toss Payment 객체의 결제할 때 사용한 통화입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentCurrencyDto {
  /**
   * 결제할 때 사용한 통화입니다.
   */
  currency: string;
}
/**
 *
 * Toss Payment 객체의 결제수단입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentMethodDto {
  /**
   * 결제수단입니다. 카드, 가상계좌, 간편결제, 휴대폰, 계좌이체, 문화상품권, 도서문화상품권, 게임문화상품권 중 하나입니다.
   */
  method: TossPaymentMethodType;
}
/**
 *
 * Toss Payment 객체의 총 결제 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentTotalAmountDto {
  /**
   * 총 결제 금액입니다. 결제가 취소되는 등 결제 상태가 변해도 최초에 결제된 결제 금액으로 유지됩니다.
   */
  totalAmount: number;
}
/**
 *
 * Toss Payment 객체의 취소할 수 있는 금액(잔고)입니다. 이 값은 결제 취소나 부분 취소가 되고 나서 남은 값입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentBalanceAmountDto {
  /**
   * 취소할 수 있는 금액(잔고)입니다. 이 값은 결제 취소나 부분 취소가 되고 나서 남은 값입니다. 결제 상태 변화에 따라 vat, suppliedAmount, taxFreeAmount, taxExemptionAmount와 함께 값이 변합니다.
   */
  balanceAmount: number;
}

/**
 *
 * Toss Payment 객체의 결제 처리 상태입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentStatusDto {
  /**
   * 결제 처리 상태입니다. 아래와 같은 상태 값을 가질 수 있습니다. 상태 변화 흐름이 궁금하다면 흐름도를 살펴보세요.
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
   * - ABORTED: 결제 승인이 실패한 상태입니다.
   *
   * - EXPIRED: 결제 유효 시간 30분이 지나 거래가 취소된 상태입니다. IN_PROGRESS 상태에서 결제 승인 API를 호출하지 않으면 EXPIRED가 됩니다.
   */
  status: TossPaymentStatusType;
}
/**
 *
 * Toss Payment 객체의 결제가 일어난 날짜와 시간 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentRequestedAtDto {
  /**
   * 결제가 일어난 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.
   *
   * (e.g. 2022-01-01T00:00:00+09:00)
   */
  requestedAt: string;
}
/**
 *
 * Toss Payment 객체의 결제 승인이 일어난 날짜와 시간 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentApprovedAtDto {
  /**
   * 결제 승인이 일어난 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.
   *
   * (e.g. 2022-01-01T00:00:00+09:00)
   */
  approvedAt: string;
}

/**
 * Toss Payment 객체의 에스크로 사용 여부입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentUseEscrowDto {
  /**
   * 에스크로 사용 여부입니다.
   */
  useEscrow: boolean;
}
/**
 * Toss Payment 객체의 마지막 거래의 키 값입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentLastTransactionKeyDto {
  /**
   * 마지막 거래의 키 값입니다. 한 결제 건의 승인 거래와 취소 거래를 구분하는 데 사용됩니다.
   * 예를 들어 결제 승인 후 부분 취소를 두 번 했다면 마지막 부분 취소 거래의 키 값이 할당됩니다.
   * 최대 길이는 64자입니다.
   */
  lastTransactionKey: string | null;
}
/**
 * Toss Payment 객체의 공급가액입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentSuppliedAmountDto {
  /**
   * 공급가액입니다. 결제 취소 및 부분 취소가 되면 공급가액도 일부 취소되어 값이 바뀝니다.
   */
  suppliedAmount: number;
}
/**
 * Toss Payment 객체의 부가세입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentVATDto {
  /**
   * 부가세입니다. 결제 취소 및 부분 취소가 되면 부가세도 일부 취소되어 값이 바뀝니다. (결제 금액 amount - 면세 금액 taxFreeAmount) / 11 후 소수점 첫째 자리에서 반올림해서 계산합니다.
   *
   * (e.g. 결제 금액이 10,000원이고, 면세 금액이 3,000원이라면 부가세는 (10000-3000)/11 = 636.3636..을 반올림한 값 636원입니다.)
   *
   * 더 자세한 내용은 세금 처리하기에서 살펴보세요.
   */
  vat: number;
}
/**
 * Toss Payment 객체의 문화비(도서, 공연 티켓, 박물관·미술관 입장권 등) 지출 여부입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentCultureExpenseDto {
  /**
   * 문화비(도서, 공연 티켓, 박물관·미술관 입장권 등) 지출 여부입니다. 계좌이체, 가상계좌 결제에만 적용됩니다.
   *
   * * 카드 결제는 항상 false로 돌아옵니다. 카드 결제 문화비는 카드사에 문화비 소득공제 전용 가맹점번호로 등록하면 자동으로 처리됩니다.
   */
  cultureExpense: boolean;
}
/**
 * Toss Payment 객체의 결제 금액 중 면세 금액입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentTaxFreeAmountDto {
  /**
   * 결제 금액 중 면세 금액입니다. 결제 취소 및 부분 취소가 되면 면세 금액도 일부 취소되어 값이 바뀝니다.
   *
   * * 일반 상점일 때는 면세 금액으로 0이 돌아옵니다. 면세 상점, 복합 과세 상점일 때만 면세 금액이 돌아옵니다.
   * 더 자세한 내용은 세금 처리하기에서 살펴보세요.
   */
  taxFreeAmount: number;
}
/**
 * Toss Payment 객체의 과세를 제외한 결제 금액(컵 보증금 등)입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentTaxExemptionAmountDto {
  /**
   * 과세를 제외한 결제 금액(컵 보증금 등)입니다. 이 값은 결제 취소 및 부분 취소가 되면 과세 제외 금액도 일부 취소되어 값이 바뀝니다.
   *
   * * 과세 제외 금액이 있는 카드 결제는 부분 취소가 안 됩니다.
   */
  taxExemptionAmount: number;
}
/**
 * Toss Payment 객체의 부분 취소 가능 여부입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentIsPartialCancelableDto {
  /**
   * 부분 취소 가능 여부입니다. 이 값이 false 이면 전액 취소만 가능합니다.
   */
  isPartialCancelable: boolean;
}
/**
 * Toss Payment 객체의 결제 취소 이력이 담기는 배열입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentCancelsDto {
  /**
   * 결제 취소 이력이 담기는 배열입니다.
   */
  cancels: Array<TossCancelPaymentDto> | null;
}
/**
 * Toss Payment 객체의 카드로 결제하면 제공되는 카드 관련 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentCardDto {
  /**
   * 카드로 결제하면 제공되는 카드 관련 정보입니다.
   */
  card: TossCardDto | null;
}
/**
 * Toss Payment 객체의 가상계좌로 결제하면 제공되는 가상계좌 관련 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossVirtualAccountDto {
  /**
   * 가상계좌로 결제하면 제공되는 가상계좌 관련 정보입니다.
   */
  virtualAccount: TossVirtualAccountDto | null;
}
/**
 * Toss Payment 객체의 가상계좌 웹훅이 정상적인 요청인지 검증하는 값입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentSecretDto {
  /**
   * 가상계좌 웹훅이 정상적인 요청인지 검증하는 값입니다.
   * 이 값이 가상계좌 웹훅 이벤트 본문으로 돌아온 secret 과 같으면 정상적인 요청입니다.
   * 최대 길이는 50자입니다.
   */
  secret: string | null;
}
/**
 * Toss Payment 객체의 휴대폰으로 결제하면 제공되는 휴대폰 결제 관련 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentMobilePhoneDto {
  /**
   * 휴대폰으로 결제하면 제공되는 휴대폰 결제 관련 정보입니다.
   */
  mobilePhone: TossMobilePhoneDto | null;
}
/**
 * Toss Payment 객체의 상품권으로 결제하면 제공되는 상품권 결제 관련 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentGiftCertificateDto {
  /**
   * 상품권으로 결제하면 제공되는 상품권 결제 관련 정보입니다.
   */
  giftCertificate: TossGiftCertificateDto | null;
}
/**
 * Toss Payment 객체의 계좌이체로 결제했을 때 이체 정보가 담기는 객체입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentTransferDto {
  /**
   * 계좌이체로 결제했을 때 이체 정보가 담기는 객체입니다.
   */
  transfer: TossTransferDto | null;
}
/**
 * Toss Payment 객체의 Toss Receipt 객체의 발행된 영수증 정보가 담기는 객체입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentReceiptDto {
  /**
   * 발행된 영수증 정보가 담기는 객체입니다.
   */
  receipt: TossReceiptDto | null;
}
/**
 * Toss Payment 객체의 Toss Checkout 객체의 결제창 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentCheckoutDto {
  /**
   * 결제창 정보가 담기는 객체입니다.
   */
  checkout: TossCheckoutDto | null;
}
/**
 * Toss Payment 객체의 Toss EasyPay 간편결제 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentEasyPayDto {
  /**
   * 간편결제 정보입니다.
   * 고객이 선택한 결제수단에 따라 amount, discountAmount 가 달라집니다.
   * 간편결제 응답 확인 가이드를 참고하세요.
   */
  easyPay: TossEasyPayDto | null;
}
/**
 * Toss Payment 객체의 결제한 국가입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentCountryDto {
  /**
   * 결제한 국가입니다. ISO-3166의 두 자리 국가 코드 형식입니다.
   */
  country: TTossPaymentCountry;
}

/**
 * Toss Payment 객체의 결제 승인에 실패하면 응답으로 받는 에러 객체입니다.
 * 실패한 결제를 조회할 때 확인할 수 있습니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentFailureDto {
  /**
   * 결제 승인에 실패하면 응답으로 받는 에러 객체입니다. 실패한 결제를 조회할 때 확인할 수 있습니다.
   */
  failure: TossFailureDto | null;
}
/**
 * Toss Payment 객체의 현금영수증 정보입니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentCashReceiptDto {
  /**
   * 현금영수증 정보입니다.
   */
  cashReceipt: TossCashReceiptInPaymentDto | null;
}
/**
 * Toss Payment 객체의 현금영수증 발행 및 취소 이력이 담기는 배열로 순서가 보장되지 않습니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentCashReceiptsDto {
  /**
   * 현금영수증 발행 및 취소 이력이 담기는 배열로 순서가 보장되지 않습니다.
   *
   * 예를 들어 결제 후 부분 취소가 여러 번 일어나면 모든 결제 및 부분 취소 건에 대한 현금영수증을 담고 있습니다.
   *
   * 계좌이체는 결제 즉시 현금영수증 정보를 확인할 수 있습니다.
   *
   * 가상계좌는 고객이 입금을 완료하면 현금영수증 정보를 확인할 수 있습니다.
   *
   * * 결제가 이미 승인된 후 현금영수증 발급 요청 API로 발급한 현금영수증은 먼저 처리된 결제 정보와 연결되지 않아 값이 null입니다. 현금영수증 조회 API로 조회해주세요. 자세한 내용은 현금영수증 발급 및 취소 가이드에서 확인해주세요.
   */
  cashReceipts: Array<TossCashReceiptDto> | null;
}
/**
 * Toss Payment 객체의 카드사의 즉시 할인 프로모션 정보입니다. 즉시 할인 프로모션이 적용됐을 때만 생성됩니다.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossPaymentDiscountDto {
  /**
   * 카드사의 즉시 할인 프로모션 정보입니다. 즉시 할인 프로모션이 적용됐을 때만 생성됩니다.
   */
  discount: TossDiscountDto | null;
}
export interface ITossPaymentDto
  extends ITossPaymentVersionDto,
    ITossPaymentPaymentKeyDto,
    ITossPaymentTypeDto,
    ITossPaymentOrderIdDto,
    ITossPaymentOrderNameDto,
    ITossPaymentMIdDto,
    ITossPaymentCurrencyDto,
    ITossPaymentMethodDto,
    ITossPaymentTotalAmountDto,
    ITossPaymentBalanceAmountDto,
    ITossPaymentStatusDto,
    ITossPaymentRequestedAtDto,
    ITossPaymentApprovedAtDto,
    ITossPaymentUseEscrowDto,
    ITossPaymentLastTransactionKeyDto,
    ITossPaymentSuppliedAmountDto,
    ITossPaymentVATDto,
    ITossPaymentCultureExpenseDto,
    ITossPaymentTaxFreeAmountDto,
    ITossPaymentTaxExemptionAmountDto,
    ITossPaymentCancelsDto,
    ITossPaymentIsPartialCancelableDto,
    ITossPaymentCardDto,
    ITossVirtualAccountDto,
    ITossPaymentSecretDto,
    ITossPaymentMobilePhoneDto,
    ITossPaymentGiftCertificateDto,
    ITossPaymentTransferDto,
    ITossPaymentReceiptDto,
    ITossPaymentCheckoutDto,
    ITossPaymentEasyPayDto,
    ITossPaymentCountryDto,
    ITossPaymentFailureDto,
    ITossPaymentCashReceiptDto,
    ITossPaymentCashReceiptsDto,
    ITossPaymentDiscountDto {}
