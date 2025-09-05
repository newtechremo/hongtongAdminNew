import { getKenAndValueArrayFromEnum, getKeysFromEnum } from './EnumUtil';

describe('EnumUtil spec', () => {
  enum TEST_ENUM {
    ADMIN = 'ADMIN',
    COMMON_MEMBER = 'COMMON_MEMBER',
    PREMIUM_MEMBER = 'PREMIUM_MEMBER',
    CENTER_ADMIN = 'CENTER_ADMIN',
  }
  it('getKenAndValueArrayFromEnum should return [key, value] data', () => {
    const expectResult = [
      ['ADMIN', 'ADMIN'],
      ['COMMON_MEMBER', 'COMMON_MEMBER'],
      ['PREMIUM_MEMBER', 'PREMIUM_MEMBER'],
      ['CENTER_ADMIN', 'CENTER_ADMIN'],
    ];
    const data = getKenAndValueArrayFromEnum(TEST_ENUM);
    expect(data).toBeDefined();
    expect(data.length).toBe(4);
    expect(data).toEqual(expectResult);
  });
  it('getKeysFromEnum should return key data', () => {
    const expectResult = [
      'ADMIN',
      'COMMON_MEMBER',
      'PREMIUM_MEMBER',
      'CENTER_ADMIN',
    ];
    const data = getKeysFromEnum(TEST_ENUM);
    expect(data).toBeDefined();
    expect(data.length).toBe(4);
    expect(data).toEqual(expectResult);
  });
});
