import { AUTHORIZATION_PURPOSE_ENUM } from '../enum/authorization-purpose.enum';

export interface IAuthTemporaryAuthorizationCode {
  phone?: string;
  email?: string;
  code: string;
  purpose: AUTHORIZATION_PURPOSE_ENUM;
  certifiedAt?: Date;
  expired: Date;
}
