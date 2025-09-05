import { PickType } from '@nestjs/swagger';
import { UserSignInSuccessResponse } from './user.success.response';

export class RefreshAccessTokenSuccessResponse extends PickType(
  UserSignInSuccessResponse,
  ['accessToken'],
) {}
