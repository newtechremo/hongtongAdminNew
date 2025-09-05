import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';

export interface IContractor {
  name: string;
  address?: string;
  addressDetail?: string;
  initializationState: number;
  longitude?: number;
  latitude?: number;
  email?: string;
  tel?: string;
  phone?: string;
  locale?: string;
  businessRegisterNumber: string;
  dunsNumber?: string;
  timeZoneLocale: TIME_ZONE;
  logoImg?: string;
  businessRegisterNumberImg?: string;
}
