import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import { isBusinessRegistrationNumber } from './is-business-registration-number.validator';

export const customerIdentityNumberMonthRegExpString = '(0[1-9]|1[0-2])';
export const customerIdentityNumberYearRegExpString = '([0-9][0-9])';
export const customerIdentityNumberDayRegExpString =
  '(0[1-9]|1[0-9]|2[0-9]|3[0-1])';

export const customerIdentityRegExpString = `^${customerIdentityNumberYearRegExpString}${customerIdentityNumberMonthRegExpString}${customerIdentityNumberDayRegExpString}$`;
export function isCustomerIdentityNumber(
  value: any,
  validationOptions?: ValidationOptions,
): Promise<boolean> | boolean {
  const asPromise =
    validationOptions &&
    validationOptions.context &&
    validationOptions.context.promise;
  if (value === null || value === undefined || 'string' !== typeof value)
    return asPromise ? Promise.resolve(false) : false;
  const regexp = new RegExp(customerIdentityRegExpString, 'g');
  const result = regexp.test(value.toString());
  if (!result) {
    /**
     * 사용자 식별번호가 아닌 경우에는 사업자 등록번호일 수 있음.
     * 올바른 사업자 등록번호인지 까지 검사하고 넘긴다.
     */
    return isBusinessRegistrationNumber(value, validationOptions);
  }
  return asPromise ? Promise.resolve(result) : result;
}
export function IsCustomerIdentityNumber(
  validationOptions?: ValidationOptions,
) {
  return function (object: NonNullable<unknown>, propertyName: string) {
    registerDecorator({
      name: 'IsCustomerIdentityNumber',
      target: object.constructor,
      async: true,
      propertyName: propertyName,
      constraints: [new RegExp(customerIdentityRegExpString, 'g')],
      options: validationOptions,
      validator: {
        validate(
          value: any,
          args?: ValidationArguments,
        ): Promise<boolean> | boolean {
          if (
            value === null ||
            value === undefined ||
            'string' !== typeof value
          )
            return false;
          return isCustomerIdentityNumber(args.value, validationOptions);
        },
        defaultMessage(args?: ValidationArguments): string {
          return `${propertyName} is Invalid. ${propertyName} should be YYMMDD format string(${args.constraints.toString()}).`;
        },
      },
    });
  };
}
