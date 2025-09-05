import { ConfigService } from '@nestjs/config';
import { AuthTemporaryAuthorizationCodeService } from '../handler/auth-temporary-authorization-code/auth-temporary-authorization-code.service';
import { redisProviders } from '../redis/redis.provider';
import { RedisService } from '../redis/redis.service';

export const authTemporaryAuthorizationCodesProviders = [
  AuthTemporaryAuthorizationCodeService,
  ...redisProviders,
  ConfigService,
  RedisService,
];
