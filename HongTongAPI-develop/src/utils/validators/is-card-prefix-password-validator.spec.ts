import { genNumberStringTwoPad } from '../StringUtil';
import { validate } from 'class-validator';
import {
  isCardPrefixPassword,
  IsCardPrefixPassword,
} from './is-card-prefix-password.validator';

describe(`${IsCardPrefixPassword.name} spec`, () => {
  const validCardPrefixPasswordParams = Array.from(
    { length: 100 },
    genNumberStringTwoPad,
  );
  describe(`${IsCardPrefixPassword.name} spec`, () => {
    describe('Decorator spec', () => {
      class MyClass {
        firstName: string;
        @IsCardPrefixPassword()
        lastName: string;
      }
      const inValidIsPrefixPasswordString = `${validCardPrefixPasswordParams[0]}+${validCardPrefixPasswordParams[0]}`;
      const validIsPrefixPasswordString = `${validCardPrefixPasswordParams[0]}`;
      it('if firstName is not empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = validIsPrefixPasswordString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });

      it('if firstName is empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.lastName = validIsPrefixPasswordString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });
      it('if firstName is not empty and lastLame is not empty then it should fail', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = inValidIsPrefixPasswordString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(1);
        });
      });
      it('if firstName is not empty and lastLame is null then it should fail', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = null;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(1);
        });
      });
      it('if firstName is not empty and lastLame is undefined then it should fail', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = undefined;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(1);
        });
      });
    });
    describe('function spec', () => {
      it('should return true', () => {
        validCardPrefixPasswordParams.forEach((password) => {
          const validIsCardPrefixPasswordString = `${password}`;
          expect(isCardPrefixPassword(validIsCardPrefixPasswordString)).toBe(
            true,
          );
        });
      });
      it('should return false when null or undefined and invalid string', () => {
        expect(isCardPrefixPassword(null)).toBe(false);
        expect(isCardPrefixPassword(undefined)).toBe(false);
        expect(isCardPrefixPassword({})).toBe(false);
        expect(
          isCardPrefixPassword(validCardPrefixPasswordParams[0] + '+'),
        ).toBe(false);
        const inValidIsCardPrefixPasswordString = `${validCardPrefixPasswordParams[0]}+${validCardPrefixPasswordParams[0]}`;
        expect(isCardPrefixPassword(inValidIsCardPrefixPasswordString)).toBe(
          false,
        );
      });
    });
  });
});
