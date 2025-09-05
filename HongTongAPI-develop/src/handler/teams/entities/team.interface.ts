import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';

export interface ITeam {
  name: string;
  default: boolean;
  isTemplate: boolean;
  address?: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  email?: string;
  tel?: string;
  phone?: string;
  locale?: string;
  businessRegisterNumber?: string;
  dunsNumber?: string;
  timeZoneLocale: TIME_ZONE;
  logoImg?: string;
  businessRegisterNumberImg?: string;
}
