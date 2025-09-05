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
export type UserStateType = keyof typeof USER_STATE;
export enum USER_STATE {
  NEED_PASSWORD_SET = 'NEED_PASSWORD_SET',
  ACCOUNT_INITIALIZED = 'ACCOUNT_INITIALIZED',
  PROFILE_SETTING_INITIALIZED = 'PROFILE_SETTING_INITIALIZED',
  PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE = 'PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE',
  TERMS_OF_SERVICE_AGREEMENT = 'TERMS_OF_SERVICE_AGREEMENT',
  TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE = 'TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE',
  SIGNATURE_INITIALIZED_AND_COMPLETED = 'SIGNATURE_INITIALIZED_AND_COMPLETED',
  REMOVED = 'REMOVED',
}

export enum USER_STATE_SWAGGER {
  NEED_PASSWORD_SET = 'users/create-account api를 통과한 상태(핸드폰 번호로만 가입이 되어 비밀번호가 없다.)로 비밀번호 세팅이 필요한 상태',
  ACCOUNT_INITIALIZED = '비밀번호 세팅까지 완료된 상태로 users/profile-initialize api로 넘어가면 된다.',
  PROFILE_SETTING_INITIALIZED = '유저 프로필까지 생성된 상태로 이용약관 동의여부 users/terms-of-service-agreement api로 넘어가면 된다.',
  PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE = '[당일 출근 신규 등록자] 유저 프로필까지 생성된 상태로 이용약관 동의여부 users/terms-of-service-agreement api로 넘어가면 된다.',
  TERMS_OF_SERVICE_AGREEMENT = '이용약관 동의여부가 완료된 상태로 users/signature-initialize api로 넘어가면 된다.',
  TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE = '[당일 출근 신규 등록자] 이용약관 동의여부가 완료된 상태로 users/signature-initialize api로 넘어가면 된다.',
  SIGNATURE_INITIALIZED_AND_COMPLETED = '서명 등록 완료 & 계정 생성 완료',
  REMOVED = '탈퇴한 유저',
}

export enum USER_STATE_NUMBER {
  NEED_PASSWORD_SET = 0,
  ACCOUNT_INITIALIZED = 1,
  PROFILE_SETTING_INITIALIZED = 2,
  PROFILE_SETTING_INITIALIZED_WITH_ATTENDANCE = 2,
  TERMS_OF_SERVICE_AGREEMENT = 3,
  TERMS_OF_SERVICE_AGREEMENT_WITH_ATTENDANCE = 3,
  SIGNATURE_INITIALIZED_AND_COMPLETED = 4,
  REMOVED = 5,
}

export const userStateToNumber = (userState: UserStateType) => {
  return USER_STATE_NUMBER[userState];
};
