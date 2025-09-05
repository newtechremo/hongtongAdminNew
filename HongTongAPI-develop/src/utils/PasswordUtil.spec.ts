import { comparePassword, encryptPassword } from './PasswordUtil';

describe('PasswordUtil spec', () => {
  it('should return encrypted password', async () => {
    const src = 'hello';
    const encrypted = await encryptPassword(src);
    expect(encrypted).toBeDefined();
    expect(encrypted).not.toEqual(src);
  });
  it('should return encrypted password', async () => {
    const src = 'hello';
    const encrypted = await encryptPassword(src);
    const isValidPassword = await comparePassword(src, encrypted);
    expect(isValidPassword).toBeDefined();
    expect(isValidPassword).toEqual(true);
    const otherSrc = 'baby';
    const isInValidPassword = await comparePassword(otherSrc, encrypted);
    expect(isInValidPassword).toBeDefined();
    expect(isInValidPassword).toEqual(false);
  });
});
