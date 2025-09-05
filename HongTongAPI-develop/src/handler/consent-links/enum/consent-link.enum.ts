/**
 * NEED_PASSWORD_SET: 비밀번호 세팅 필요한 상태 (비밀번호x) createAccount
 * ACCOUNT_INITIALIZED: 가입한 계정에 비밀번호 세팅 되었을 때 certificatePhoneAndSetPassword
 * PROFILE_SETTING_INITIALIZED: 프로필 생성 했을 때
 * PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE: 관리자 페이지에서 신규 유저를 등록했을 때
 * TERMS_OF_SERVICE_AGREEMENT: 정보동의 했을 때
 * TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE: 관리자 페이지에서 등록한 신규 유저가 정보동의 했을 때
 * REGISTER_INITIALIZED_NOW_ATTENDANCE: 근로자 목록 관리에서 등록한 유저중 당일 출근승인으로 등록했고 서명이 등록 안된 경우.
 * SIGNATURE_INITIALIZED_AND_COMPLETED: 서명 초기화 (가입완료)
 */
export enum ConsentLinkStateEnum {
  'SENDING' = 'SENDING',
  'ARRIVED' = 'ARRIVED',
  'SENDING_FAILURE' = 'SENDING_FAILURE',
  'EXPIRED' = 'EXPIRED',
}
export enum ConsentLinkStateEnumForSwagger {
  'SENDING' = '전송됨.',
  'ARRIVED' = '전송된 메시지 받아서 클릭 함.',
  'SENDING_FAILURE' = '전송 실패.',
  'EXPIRED' = '메시지 전송에 성공했으나 받지 않았거나 만료됨',
}
export enum ConsentLinkStateEnumIndex {
  'SENDING',
  'ARRIVED',
  'SENDING_FAILURE',
  'EXPIRED',
}
