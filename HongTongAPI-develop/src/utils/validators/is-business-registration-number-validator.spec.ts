import {
  genNumberStringFourPad,
  genNumberStringThreePad,
  genNumberStringTwoPad,
} from '../StringUtil';
import {
  isBusinessRegistrationNumber,
  IsBusinessRegistrationNumber,
} from './is-business-registration-number.validator';
import { validate } from 'class-validator';

describe(`${IsBusinessRegistrationNumber.name} spec`, () => {
  const validFirstSerialNumberCode = Array.from(
    { length: 1001 },
    genNumberStringThreePad,
  ).slice(101, 1000);
  const validCorporationCategoryCodeParams = Array.from(
    { length: 101 },
    genNumberStringTwoPad,
  ).slice(1, 100);
  const validCorporationSecondSerialNumberCodeParams = Array.from(
    { length: 10001 },
    genNumberStringFourPad,
  ).slice(1, 10000);
  const validCorporationValidationNumber = Array.from({ length: 10 }, (k, v) =>
    v.toString(),
  );
  describe(`${IsBusinessRegistrationNumber.name} spec`, () => {
    describe('Decorator spec', () => {
      class MyClass {
        firstName: string;
        @IsBusinessRegistrationNumber()
        lastName: string;
      }
      const inValidIsBusinessRegistrationNumberString = `${validFirstSerialNumberCode[0]}+${validCorporationCategoryCodeParams[0]}${validCorporationSecondSerialNumberCodeParams[0]}`;
      const validIsBusinessRegistrationNumberString = `${validFirstSerialNumberCode[0]}${validCorporationCategoryCodeParams[0]}${validCorporationSecondSerialNumberCodeParams[0]}${validCorporationValidationNumber[0]}`;
      it('if firstName is not empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = validIsBusinessRegistrationNumberString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });

      it('if firstName is empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.lastName = validIsBusinessRegistrationNumberString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });
      it('if firstName is not empty and lastLame is not empty then it should fail', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = inValidIsBusinessRegistrationNumberString;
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
        validFirstSerialNumberCode
          .slice(0, 10)
          .forEach((firstSerialNumberCode) => {
            validCorporationCategoryCodeParams
              .slice(0, 10)
              .forEach((categoryCode) => {
                validCorporationSecondSerialNumberCodeParams
                  .slice(0, 10)
                  .forEach((secondSerialNumberCode) => {
                    validCorporationValidationNumber.forEach(
                      (validationNumber) => {
                        const validBusinessRegistrationString = `${firstSerialNumberCode}${categoryCode}${secondSerialNumberCode}${validationNumber}`;
                        expect(
                          isBusinessRegistrationNumber(
                            validBusinessRegistrationString,
                          ),
                        ).toBe(true);
                      },
                    );
                  });
              });
          });
      });
      it('should return false when null or undefined and invalid string', () => {
        expect(isBusinessRegistrationNumber(null)).toBe(false);
        expect(isBusinessRegistrationNumber(undefined)).toBe(false);
        expect(isBusinessRegistrationNumber({})).toBe(false);
        expect(
          isBusinessRegistrationNumber(validFirstSerialNumberCode[0]),
        ).toBe(false);
        expect(
          isBusinessRegistrationNumber(
            validCorporationSecondSerialNumberCodeParams[0],
          ),
        ).toBe(false);
        const inValidIsCardExpirationYearString = `${validCorporationSecondSerialNumberCodeParams[0]}+${validCorporationCategoryCodeParams[0]}`;
        expect(
          isBusinessRegistrationNumber(inValidIsCardExpirationYearString),
        ).toBe(false);
      });
    });
  });
});
