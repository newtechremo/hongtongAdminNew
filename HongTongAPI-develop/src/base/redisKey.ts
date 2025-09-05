import { Method } from 'axios';
type ChildPathMapType = Record<string, RedisKeyBase>;
export type AuthorizationGetRequestRedisKeyType = 'authorizationCode';
export type UserGetRequestRedisKeyType = 'phone' | 'uuid';
export type MulterGetRequestRedisKeyType = 'fileSize';

export abstract class RedisKeyBase {
  constructor(private readonly baseURL) {}

  childPathMap: ChildPathMapType = {};
  abstract keys: Record<
    Partial<Method> | string,
    | Record<
        AuthorizationGetRequestRedisKeyType &
          UserGetRequestRedisKeyType &
          MulterGetRequestRedisKeyType,
        any
      >
    | string[]
  >;
  addChildPath(params: RedisKeyBase) {
    this.childPathMap[params.baseURL] = params;
    return this;
  }

  getChildPath(params: string): RedisKeyBase | null {
    return this.childPathMap[params];
  }

  getChildMap() {
    return this.childPathMap;
  }
  getKeys(method: Method) {
    return this.keys[method];
  }
}

export class RootRedisKey extends RedisKeyBase {
  keys = {};
}

export class AuthorizationRedisKey extends RedisKeyBase {
  keys = {
    GET: {
      authorizationCode: 'authorizationCode',
    },
    POST: {
      authorizationCode: 'authorizationCode',
    },
    PATCH: {
      authorizationCode: 'authorizationCode',
    },
  };
}

export class UserRedisKey extends RedisKeyBase {
  keys = {
    GET: {
      phone: 'phone',
      uuid: 'uuid',
    },
    POST: {
      phone: 'phone',
      uuid: 'uuid',
    },
    PUT: [],
    DELETE: [],
    PATCH: {
      phone: 'phone',
      uuid: 'uuid',
    },
  };
}

export class MulterRedisKey extends RedisKeyBase {
  keys = {
    GET: {
      fileSize: 'fileSize',
    },
    POST: {
      fileSize: 'fileSize',
    },
    PUT: [],
    DELETE: [],
    PATCH: [],
  };
}
