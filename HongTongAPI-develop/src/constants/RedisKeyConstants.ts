import {
  AuthorizationRedisKey,
  MulterRedisKey,
  RootRedisKey,
  UserRedisKey,
} from '../base/redisKey';

export enum RedisKeyEnum {
  user = 'users',
  authorizations = 'authorizations',
  multer = 'multer',
}

export const rootKey = new RootRedisKey('');
export const userKey = new UserRedisKey(RedisKeyEnum.user);
export const authorizationKey = new AuthorizationRedisKey(
  RedisKeyEnum.authorizations,
);
export const multerKey = new MulterRedisKey(RedisKeyEnum.multer);
