import { validate } from 'class-validator';
import { IsHongTongPassword } from './passwordValidator';

class Test {
  @IsHongTongPassword()
  value: any;
}

describe(`hongTongPassword`, () => {
  describe(`return true`, () => {
    it(`should return true 6 number string`, async () => {
      const value = new Test();
      value.value = '123456';

      const errors = await validate(value);
      expect(errors).toHaveLength(0);
    });
    it(`should return true string password`, async () => {
      const value = new Test();
      value.value = 'remo1234!';

      const errors = await validate(value);
      expect(errors).toHaveLength(0);
    });
  });
  describe(`return false`, () => {
    it(`should return validation error when password is number`, async () => {
      const value = new Test();
      value.value = 123456;

      const errors = await validate(value);
      expect(errors.length).toBeGreaterThan(0);
    });
    it(`should return validation error when string number password not length 6`, async () => {
      const value = new Test();
      value.value = '00000000';

      const errors = await validate(value);
      expect(errors.length).toBeGreaterThan(0);
    });
    it(`should return validation error when strong password length under 8`, async () => {
      const value = new Test();
      value.value = 'remo12!';

      const errors = await validate(value);
      expect(errors.length).toBeGreaterThan(0);
    });
    it(`should return validation error when strong password not include a-z`, async () => {
      const value = new Test();
      value.value = 'REMO123!';

      const errors = await validate(value);
      expect(errors.length).toBeGreaterThan(0);
    });
    it(`should return validation error when strong password not include number`, async () => {
      const value = new Test();
      value.value = 'REMOremo!';

      const errors = await validate(value);
      expect(errors.length).toBeGreaterThan(0);
    });
    it(`should return validation error when strong password not include symbol`, async () => {
      const value = new Test();
      value.value = 'remo1234remo';

      const errors = await validate(value);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
