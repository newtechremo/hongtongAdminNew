export enum EmergencySettingsMode {
  NONE = 'NONE',
  WEEK_DAYS_ONLY = 'WEEK_DAYS_ONLY',
  ALL_DAYS = 'ALL_DAYS',
}
export enum EmergencySettingsModeForSwagger {
  NONE = '미선택 모드로 ALL_DAYS 와 동일하게 모든 일 발동 가능 모드, index = 0',
  WEEK_DAYS_ONLY = '평일만 가능한 모드, index = 1',
  ALL_DAYS = '주말 공휴일 포함 모드, index = 2',
}
export const EmergencySettingsModeNumber = {
  NONE: 0,
  WEEK_DAYS_ONLY: 1,
  ALL_DAYS: 2,
} as const;
