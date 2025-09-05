export const i18nMessages = {
  'ko-KR': {
    riskAssessmentFCMTitle: `[위험성 평가] 확인`,
    riskAssessmentFCMBody: `위험성 평가 확인이 필요합니다.`,
    method: {
      getAuthorizationSmsText: (authorizationCode: string) =>
        `가입을 위한 본인 인증 번호입니다. ${authorizationCode}`,
      getAuthorizationSmsTextForModifyProfile: (authorizationCode: string) =>
        `프로필 수정을 위한 본인 인증 번호입니다. ${authorizationCode}`,
      getAuthorizationSmsTextForResetPassword: (authorizationCode: string) =>
        `비밀번호를 재설정을 위한 본인 인증 번호입니다. ${authorizationCode}`,
      getAuthorizationEmailTitleForResetPassword: () =>
        `비밀번호를 재설정을 위한 본인 인증 번호입니다.`,
      getSignUpSubjectHongTong: () => `현장통 가입을 위한 링크입니다.`,
      sendSingUpLinkHongTong: (link: string, password: string) =>
        `${link}\n비밀번호 ${password}`,
    },
  },
  'en-US': {
    riskAssessmentFCMTitle: `[위험성 평가] 확인`,
    riskAssessmentFCMBody: `위험성 평가 확인이 필요합니다.`,
    method: {
      getAuthorizationSmsText: (authorizationCode: string) =>
        `This is the verification code for registration. ${authorizationCode}`,
      getAuthorizationSmsTextForModifyProfile: (authorizationCode: string) =>
        `This is the verification code for profile modification. ${authorizationCode}`,
      getAuthorizationSmsTextForResetPassword: (authorizationCode: string) =>
        `This is the verification code for reset password. ${authorizationCode}`,
      getAuthorizationEmailTitleForResetPassword: () =>
        `This is the verification code for reset password.`,
      getSignUpSubjectHongTong: () => `Link to join hong tong.`,
      sendSingUpLinkHongTong: (link: string, password: string) =>
        `${link}\npassword ${password}`,
    },
  },
};
