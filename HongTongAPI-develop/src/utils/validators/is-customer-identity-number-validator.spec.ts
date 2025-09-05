import {
  genNumberStringFourPad,
  genNumberStringThreePad,
  genNumberStringTwoPad,
} from '../StringUtil';
import { validate } from 'class-validator';
import {
  isCustomerIdentityNumber,
  IsCustomerIdentityNumber,
} from './is-customer-identity-number.validator';

describe(`${IsCustomerIdentityNumber.name} spec`, () => {
  const validDayParams = Array.from(
    { length: 32 },
    genNumberStringTwoPad,
  ).slice(1, 31);
  const validMonthParams = Array.from(
    { length: 13 },
    genNumberStringTwoPad,
  ).slice(1, 12);
  const validYearParams = Array.from({ length: 100 }, genNumberStringTwoPad);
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
  describe(`${IsCustomerIdentityNumber.name} spec`, () => {
    describe('Decorator spec', () => {
      class MyClass {
        firstName: string;
        @IsCustomerIdentityNumber()
        lastName: string;
      }
      const inValidIsCardExpirationYearAndMonthAndDayString = `${validMonthParams[0]}+${validYearParams[0]}${validDayParams[0]}`;
      const validIsCardExpirationYearAndMonthAndDayString = `${validYearParams[0]}${validMonthParams[0]}${validDayParams[0]}`;
      const inValidIsBusinessRegistrationNumberString = `${validFirstSerialNumberCode[0]}+${validCorporationCategoryCodeParams[0]}${validCorporationSecondSerialNumberCodeParams[0]}`;
      const validIsBusinessRegistrationNumberString = `${validFirstSerialNumberCode[0]}${validCorporationCategoryCodeParams[0]}${validCorporationSecondSerialNumberCodeParams[0]}${validCorporationValidationNumber[0]}`;
      it('if firstName is not empty and lastLame is not empty then it should succeed', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = validIsCardExpirationYearAndMonthAndDayString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });

      it('if firstName is empty and lastLame is valid CardExpiration string then it should succeed', async () => {
        const model = new MyClass();
        model.lastName = validIsCardExpirationYearAndMonthAndDayString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });
      it('if firstName is empty and lastLame is is valid BusinessRegistrationNumber string  then it should succeed', async () => {
        const model = new MyClass();
        model.lastName = validIsBusinessRegistrationNumberString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(0);
        });
      });
      it('if firstName is not empty and lastLame is not empty then it should fail', async () => {
        const model = new MyClass();
        model.firstName = 'hell no world';
        model.lastName = inValidIsCardExpirationYearAndMonthAndDayString;
        return validate(model).then((errors) => {
          expect(errors.length).toEqual(1);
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
        validDayParams.forEach((day) => {
          validMonthParams.forEach((month) => {
            validYearParams.forEach((year) => {
              const validIsCardExpirationYearString = `${year}${month}${day}`;
              expect(
                isCustomerIdentityNumber(validIsCardExpirationYearString),
              ).toBe(true);
            });
          });
        });
      });
      it('should return true(BusinessRegistrationNumber)', () => {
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
                          isCustomerIdentityNumber(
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
        expect(isCustomerIdentityNumber(null)).toBe(false);
        expect(isCustomerIdentityNumber(undefined)).toBe(false);
        expect(isCustomerIdentityNumber({})).toBe(false);
        expect(isCustomerIdentityNumber(validYearParams[0])).toBe(false);
        expect(isCustomerIdentityNumber(validMonthParams[0])).toBe(false);
        const inValidIsCardExpirationYearString = `${validMonthParams[0]}+${validYearParams[0]}`;
        expect(
          isCustomerIdentityNumber(inValidIsCardExpirationYearString),
        ).toBe(false);
      });
    });
  });
});
