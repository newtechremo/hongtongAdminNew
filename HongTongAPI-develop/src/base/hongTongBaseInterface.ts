import { TRole } from '../guard/dto/role-guard.dto';
import { ATTENDANCE_NOTE } from '../handler/attendances/enum/attendance-note.enum';
import {
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  EMERGENCY_CONTACT_RELATION_ENUM,
  ONE_TIME_ALCOHOL_DRINK_ENUM,
  WEEKLY_DRINKING_ENUM,
} from '../handler/profiles/enum/profile.enum';
import { GENDER_ENUM, PERMISSION_STATE } from '../settings/QuotaManager';

export interface IPermission {
  state: PERMISSION_STATE;
  role: TRole;
}

export interface IPermissionProfile {
  state: PERMISSION_STATE;
  affiliation?: string; // 소속
  phone: string;
  locale: string;
  name?: string;
  birthDay?: Date;
  gender?: GENDER_ENUM;
  nationality?: string;
  address?: string;
  addressDetail?: string;
  representativeIndustry?: string;
  career?: number;
  emergencyContactName?: string;
  emergencyContactGender?: GENDER_ENUM;
  emergencyContactRelation?: EMERGENCY_CONTACT_RELATION_ENUM;
  emergencyContactPhone?: string;
  emergencyContactLocale?: string;
  bloodType?: BLOOD_TYPE_ENUM;
  dailySmoking?: DAILY_SMOKING_ENUM;
  weeklyDrinking?: WEEKLY_DRINKING_ENUM;
  oneTimeAlcoholDrink?: ONE_TIME_ALCOHOL_DRINK_ENUM;
  careerDisclosureStatus?: boolean;
  highestBloodPressure?: number;
  lowestBloodPressure?: number;
  underlyingDiseases?: boolean;
  profileImg?: string;
  profileImg_thumbnail?: string;
  signature?: string;
  signature_thumbnail?: string;
}

export interface IAttendance {
  attendanceDateLocal: Date;
  attendanceTime: Date;
  attendanceDateUTC: Date;
  leaveWorkTime: Date;
  leaveWorkDateUTC: Date;
  affiliatedCompany: string; // 소속회사
  note: ATTENDANCE_NOTE; // 무사고, 시스템 퇴근 비고
  attendanceApproved: boolean;
  isFirstAttendance: boolean;
  role: TRole;
}

export interface IAttendanceInfo {
  firstAttendanceTime: Date;
  lastAttendanceTime: Date;
  affiliatedCompany: string; // 소속회사
  attendanceApproved: boolean;
  isFirstAttendance: boolean;
  role: TRole;
}

export interface IAttendanceCount {
  targetDay: Date;
  targetDayUTC: Date;
  counting: number;
  administratorCounting: number;
  commonMemberCounting: number;
  firstAttendanceAdministratorCounting: number;
  firstAttendanceCommonMemberCounting: number;
  elderlyAdministratorCounting: number;
  elderlyCommonMemberCounting: number;
  leaveWorkCounting: number;
  leaveWorkAdministratorCounting: number;
  leaveWorkCommonMemberCounting: number;
  leaveWorkAdministratorAccidentCounting: number;
  leaveWorkCommonMemberAccidentCounting: number;
}
