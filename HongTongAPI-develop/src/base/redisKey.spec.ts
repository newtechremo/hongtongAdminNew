import { AuthorizationRedisKey, RootRedisKey, UserRedisKey } from './redisKey';

describe(`RedisKeyBase spec`, () => {
  let root;
  let userKey;
  let authKey;
  beforeEach(() => {
    root = new RootRedisKey('');
    userKey = new UserRedisKey('users');
    authKey = new AuthorizationRedisKey('authorization');
  });
  it(`addChildPath spec`, () => {
    const rootAddUser = root.addChildPath(userKey);
    expect(rootAddUser).toBeDefined();
    expect(rootAddUser).toBeInstanceOf(RootRedisKey);
    const rootAddUserChild = rootAddUser.getChildPath('users');
    expect(rootAddUserChild).toBeInstanceOf(UserRedisKey);
  });
  it(`getChildPath spec`, () => {
    const rootUserAuth = root.addChildPath(userKey.addChildPath(authKey));
    expect(rootUserAuth).toBeDefined();
    expect(rootUserAuth).toBeInstanceOf(RootRedisKey);
    const rootChild = rootUserAuth.getChildPath('users');
    const rootUserChild = rootChild.getChildPath('authorization');
    expect(rootChild).toBeInstanceOf(UserRedisKey);
    expect(rootChild.childPathMap.authorization).toBeDefined();
    expect(rootUserChild).toBeInstanceOf(AuthorizationRedisKey);
  });
  it(`getChildMap spec`, () => {
    root.addChildPath(userKey.addChildPath(authKey));
    const rootChildMap = root.getChildMap();
    expect(rootChildMap).toBeDefined();
  });
  it(`getKeys spec`, async () => {
    const expectUserKey = {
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
    expect(userKey.getKeys('GET')).toEqual(expectUserKey.GET);
    expect(userKey.getKeys('POST')).toEqual(expectUserKey.POST);
    expect(userKey.getKeys('PATCH')).toEqual(expectUserKey.PATCH);
  });
});
