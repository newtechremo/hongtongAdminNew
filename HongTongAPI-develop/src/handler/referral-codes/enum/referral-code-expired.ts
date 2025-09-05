export const REFERRAL_CODE_EXPIRED_OFFSET_ENUM = {
  day: 'day',
  week: 'week',
  month: 'month',
  year: 'year',
} as const;
export type ReferralCodeExpiredOffsetEnumType =
  keyof typeof REFERRAL_CODE_EXPIRED_OFFSET_ENUM;
