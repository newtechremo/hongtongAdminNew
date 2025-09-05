import ValidatorJS from 'validator';
import { IsLocaleMobile } from './localeValidator';
import { validate } from 'class-validator';

class Test {
  @IsLocaleMobile()
  value: ValidatorJS.MobilePhoneLocale;
}

describe('IsLocaleMobile', () => {
  it('should return true', async () => {
    const value = new Test();
    value.value = 'ko-KR';

    const errors = await validate(value);
    expect(errors).toHaveLength(0);
  });
  it('should return validation error', async () => {
    const value = new Test();
    value.value = 'KO-kr' as any;

    const errors = await validate(value);
    expect(errors.length).toBeGreaterThan(0);
  });
});
