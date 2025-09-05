export const sheetName = {
  'ko-KR': {
    PERSONAL_INFORMATION: '개인정보수집이용및제공동의서',
    TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT: '교육이수및보호구수령서',
    SAFETY_MANAGEMENT_PLEDGE: '안전관리서약서',
    HEALTH_QUESTIONNAIRE: '건강문진표',
  },
} as const;
export const sheetNameMap = {
  'ko-KR': {
    개인정보수집이용및제공동의서: 'PERSONAL_INFORMATION',
    교육이수및보호구수령서: 'TRAINING_COMPLETION_AND_SAFETY_GEAR_RECEIPT',
    안전관리서약서: 'SAFETY_MANAGEMENT_PLEDGE',
    건강문진표: 'HEALTH_QUESTIONNAIRE',
  },
} as const;
export type SheetNameKoKrType = keyof (typeof sheetNameMap)['ko-KR'];
