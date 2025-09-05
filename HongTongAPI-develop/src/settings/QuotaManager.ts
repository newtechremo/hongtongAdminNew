import { USER_TYPE } from '../handler/users/enum/user-type.enum';

export enum RESOURCE_ENUM {
  '/' = '',
  '/v1' = 'v1',
  '/status' = 'status',
  '/auth-temporary-authorization-code' = 'auth-temporary-authorization-code',
  '/users' = 'users',
  '/profiles' = 'profiles',
  '/payments' = 'payments',
  '/contractors' = 'contractors',
  '/partner-companies' = 'partner-companies',
  '/teams' = 'team',
  '/tong-places' = 'tong-places',
  '/approve' = 'approve',
  '/contractor-permissions' = 'contractor-permissions',
  '/partner-company-permissions' = 'partner-company-permissions',
  '/team-permissions' = 'team-permissions',
  '/tong-place-permissions' = 'tong-place-permissions',
  '/contractor-attendances' = 'contractor-attendances',
  '/partner-company-attendances' = 'partner-company-attendances',
  '/team-attendances' = 'team-attendances',
  '/tong-place-attendances' = 'tong-place-attendances',
  '/contractor-permission-profiles' = 'contractor-permission-profiles',
  '/partner-company-permission-profiles' = 'partner-company-permission-profiles',
  '/team-permission-profiles' = 'team-permission-profiles',
  '/tong-place-permission-profiles' = 'tong-place-permission-profiles',
  '/contractor-attendance-counts' = 'contractor-attendance-counts',
  '/partner-company-attendance-counts' = 'partner-company-attendance-counts',
  '/team-attendance-counts' = 'team-attendance-counts',
  '/tong-place-attendance-counts' = 'tong-place-attendance-counts',
  '/attendance-counts' = 'attendance-counts',
  '/attendance-accidents' = 'attendance-accidents',
  '/job-titles' = 'job-titles',
  '/contractor-job-titles' = 'contractor-job-titles',
  '/tong-place-job-titles' = 'tong-place-job-titles',
  '/contractor-attendance-infos' = 'contractor-attendance-infos',
  '/partner-company-attendance-infos' = 'partner-company-attendance-infos',
  '/tong-place-attendance-infos' = 'tong-place-attendance-infos',
  '/consortiums' = 'consortiums',
  '/subscribe-plans' = 'subscribe-plans',
  '/approval-lines' = 'approval-lines',
  '/documents' = 'documents',
  '/documents/contractors' = 'documents/contractors',
  '/documents/partner-companies' = 'documents/partner-companies',
  '/documents/tong-places' = 'documents/tong-places',
  '/safety-educations' = 'safety-educations',
  '/announcements' = 'announcements',
  '/files' = 'files',
  '/employee-feedback' = 'employee-feedback',
  '/emergency-sirens' = 'emergency-sirens',
  '/consent-links' = 'consent-links',
  '/create-tong-places-transactions' = 'create-tong-places-transactions',
  '/national-holli-days' = 'national-holli-days',
  '/admins' = 'admins',
  '/admins/referral-codes' = 'admins/referral-codes',
  '/sales-managers/referral-codes' = 'sales-managers/referral-codes',
}

export enum SIGNUP_METHOD {
  remo = 'remo',
  kakao = 'kakao',
  google = 'google',
  facebook = 'facebook',
  apple = 'apple',
}

export enum GENDER_ENUM {
  MAN = 'MAN',
  WOMAN = 'WOMAN',
}
export enum HIDDEN_STATE {
  ALL = 'ALL',
  HIDDEN = 'HIDDEN',
  VISIBLE = 'VISIBLE',
}
export enum PERMISSION_STATE {
  REQUESTED = 'REQUESTED',
  ALLOWED = 'ALLOWED',
  DISALLOWED = 'DISALLOWED',
}
export enum INITIALIZATION_STATE {
  CREATED = 0,
  JOB_TITLE_INITIALIZED = 1,
  TEAM_INITIALIZED = 2,
  RISK_ASSESSMENT_INITIALIZED = 3,
  SAFETY_EDUCATION_INITIALIZED = 4,
  ALL_INITIALIZED = 5,
}
export enum SORT_DIRECTION_ENUM {
  'ASC' = 'ASC',
  'DESC' = 'DESC',
}

export type RESOURCE = keyof typeof RESOURCE_ENUM | string;
export type Quota = {
  limit: number;
  ttl: number;
};
export type UserQuotaInfo = Record<USER_TYPE, Quota>;
export type PermissionStateType = keyof typeof PERMISSION_STATE;
