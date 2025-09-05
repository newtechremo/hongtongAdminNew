import { CreateAuthTemporaryAuthorizationCodeDto } from '../dto/create-auth-temporary-authorization-code.dto';
import { AuthTemporaryAuthorizationCode } from '../entities/auth-temporary-authorization-code.entity';
import { User } from '../../users/entities/user.entity';
import { AUTHORIZATION_PURPOSE_ENUM } from '../enum/authorization-purpose.enum';

export type TSendAuthorizationSMSResult = Promise<{
  user: User | null;
  // admin: Admin | null;
  authorizationCode: AuthTemporaryAuthorizationCode | null;
} | null>;

export interface ISendAuthorizationSMS {
  (
    params: CreateAuthTemporaryAuthorizationCodeDto,
    purpose: AUTHORIZATION_PURPOSE_ENUM,
  ): TSendAuthorizationSMSResult;
}

export interface IAuthTemporaryAuthorizationCodeService {
  sendAuthorizationSMS: ISendAuthorizationSMS;
}
