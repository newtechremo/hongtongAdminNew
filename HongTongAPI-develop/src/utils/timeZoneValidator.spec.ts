import { IsTimeZone, validate } from 'class-validator';
import { TIME_ZONE } from '../handler/tong-places/enum/tong-place-time-zone';
import { IsTimeZoneLocale } from './timeZoneValidator';

class Test {
  @IsTimeZoneLocale()
  value: string;
}

class ClassValidatorTimeZone {
  @IsTimeZone()
  value: string;
}

describe('IsTimeZone', () => {
  it(`should return true`, async () => {
    const value = new Test();
    value.value = TIME_ZONE['Asia/Seoul'];

    const errors = await validate(value);
    expect(errors).toHaveLength(0);
  });
  it(`should return validation error`, async () => {
    const value = new Test();
    value.value = 'Aasia/Seoul';

    const errors = await validate(value);
    expect(errors.length).toBeGreaterThan(0);
  });
  it(`should return true`, async () => {
    const timeZone = Object.keys(TIME_ZONE) as Array<keyof typeof TIME_ZONE>;
    for (let i = 0; i < timeZone.length; i++) {
      const value = new ClassValidatorTimeZone();
      value.value = timeZone[i];

      const errors = await validate(value);
      expect(errors).toHaveLength(0);
    }
  });
});
