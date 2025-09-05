import { USER_STATE } from '../enum/user-state.enum';

export interface IUser {
  phone: string;
  password?: string;
  locale: string;
  state: USER_STATE;
  deviceToken?: string;
  appleDeviceToken?: string;
  webDeviceToken?: string;
}
