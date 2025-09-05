import {
  isCardExpirationMonth,
  IsCardExpirationMonth,
  isCardExpirationYear,
  IsCardExpirationYear,
  isCardExpirationYearAndMonth,
  IsCardExpirationYearAndMonth,
} from './is-card-expiration-year.validator';
import { genNumberStringTwoPad } from '../StringUtil';
import { validate } from 'class-validator';

describe(`${IsCardExpirationYearAndMonth.name} spec`, () => {
  const validMonthParams = Array.from(
    { length: 13 },
    genNumberStringTwoPad,
  ).slice(1, 12);
  const validYearParams = Array.from({ length: 100 }, genNumberStringTwoPad);
  describe(`${IsCardExpirationYearAndMonth.name} spec`, () => {
    describe('Decorator spec', () => {
      class MyClass {
        firstName: string;
        @IsCardExpirationYearAndMonth()
        lastName: string;
      }
      const inValidIsCardExpirationYearAndMonthString = `${validMonthParams[0]}+${validYearParams[0]}`;
      const validIsCardExpirationYearAndMonthString = `${validMonthParams[0]}/${validYearParams[0]}`;
      it('if firstName is not empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = validIsCardExpirationYearAndMonthString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });

      it('if firstName is empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.lastName = validIsCardExpirationYearAndMonthString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });
      it('if firstName is not empty and lastLame is not empty then it should fail', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = inValidIsCardExpirationYearAndMonthString;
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
        validMonthParams.forEach((month) => {
          validYearParams.forEach((year) => {
            const validIsCardExpirationYearString = `${month}/${year}`;
            expect(
              isCardExpirationYearAndMonth(validIsCardExpirationYearString),
            ).toBe(true);
          });
        });
      });
      it('should return false when null or undefined and invalid string', () => {
        expect(isCardExpirationYearAndMonth(null)).toBe(false);
        expect(isCardExpirationYearAndMonth(undefined)).toBe(false);
        expect(isCardExpirationYearAndMonth({})).toBe(false);
        expect(isCardExpirationYearAndMonth(validYearParams[0])).toBe(false);
        expect(isCardExpirationYearAndMonth(validMonthParams[0])).toBe(false);
        const inValidIsCardExpirationYearString = `${validMonthParams[0]}+${validYearParams[0]}`;
        expect(
          isCardExpirationYearAndMonth(inValidIsCardExpirationYearString),
        ).toBe(false);
      });
    });
  });
  describe(`${IsCardExpirationYear.name} spec`, () => {
    describe('Decorator spec', () => {
      class MyClass {
        firstName: string;
        @IsCardExpirationYear()
        lastName: string;
      }
      const inValidIsCardExpirationYearString = `+${validYearParams[0]}`;
      const validIsCardExpirationYearString = `${validYearParams[0]}`;
      it('if firstName is not empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = validIsCardExpirationYearString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });

      it('if firstName is empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.lastName = validIsCardExpirationYearString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });
      it('if firstName is not empty and lastLame is not empty then it should fail', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = inValidIsCardExpirationYearString;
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
        validYearParams.forEach((year) => {
          expect(isCardExpirationYear(year)).toBe(true);
        });
      });
      it('should return false when null or undefined and invalid string', () => {
        expect(isCardExpirationYear(null)).toBe(false);
        expect(isCardExpirationYear(undefined)).toBe(false);
        expect(isCardExpirationYear({})).toBe(false);
        expect(isCardExpirationYear(validYearParams[0] + '+')).toBe(false);
        expect(isCardExpirationYear(validMonthParams[0] + '+')).toBe(false);
        const inValidIsCardExpirationYearString = `${validMonthParams[0]}+${validYearParams[0]}`;
        expect(
          isCardExpirationYearAndMonth(inValidIsCardExpirationYearString),
        ).toBe(false);
      });
    });
  });
  describe(`${IsCardExpirationMonth.name} spec`, () => {
    describe('Decorator spec', () => {
      class MyClass {
        firstName: string;
        @IsCardExpirationMonth()
        lastName: string;
      }
      const inValidIsCardExpirationMonthString = `+${validMonthParams[0]}`;
      const validIsCardExpirationMonthString = `${validMonthParams[0]}`;
      it('if firstName is not empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = validIsCardExpirationMonthString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });

      it('if firstName is empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.lastName = validIsCardExpirationMonthString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });
      it('if firstName is not empty and lastLame is not empty then it should fail', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = inValidIsCardExpirationMonthString;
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
        validMonthParams.forEach((year) => {
          expect(isCardExpirationMonth(year)).toBe(true);
        });
      });
      it('should return false when null or undefined and invalid string', () => {
        expect(isCardExpirationMonth(null)).toBe(false);
        expect(isCardExpirationMonth(undefined)).toBe(false);
        expect(isCardExpirationMonth({})).toBe(false);
        expect(isCardExpirationMonth(validYearParams[0] + '+')).toBe(false);
        expect(isCardExpirationMonth(validMonthParams[0] + '+')).toBe(false);
        const inValidIsCardExpirationYearString = `${validMonthParams[0]}+${validYearParams[0]}`;
        expect(isCardExpirationMonth(inValidIsCardExpirationYearString)).toBe(
          false,
        );
      });
    });
  });
});
