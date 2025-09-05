import { GENDER_ENUM } from '../../../settings/QuotaManager';
import {
  BLOOD_TYPE_ENUM,
  DAILY_SMOKING_ENUM,
  EMERGENCY_CONTACT_RELATION_ENUM,
  ONE_TIME_ALCOHOL_DRINK_ENUM,
  WEEKLY_DRINKING_ENUM,
} from '../enum/profile.enum';

export interface IProfile {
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
  emergencyContactPhoneLocale?: string;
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
