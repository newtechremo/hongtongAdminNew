import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

export const cardExpirationMonthRegExpString = '^(0[1-9]|1[0-2])$';
export const cardExpirationYearRegExpString = '^([0-9][0-9])$';

export const cardExpirationMonthYearRegExpString =
  '^(0[1-9]|1[0-2])' + '/' + '([0-9][0-9])$';

export function isCardExpirationYear(
  value: any,
  validationOptions?: ValidationOptions,
): Promise<boolean> | boolean {
  const asPromise =
    validationOptions &&
    validationOptions.context &&
    validationOptions.context.promise;
  if (value === null || value === undefined || 'string' !== typeof value)
    return asPromise ? Promise.resolve(false) : false;
  const regexp = new RegExp(cardExpirationYearRegExpString, 'g');
  const result = regexp.test(value.toString());
  return asPromise ? Promise.resolve(result) : result;
}
export function IsCardExpirationYear(validationOptions?: ValidationOptions) {
  return function (object: NonNullable<unknown>, propertyName: string) {
    registerDecorator({
      name: 'IsCardExpirationYear',
      target: object.constructor,
      async: true,
      propertyName: propertyName,
      constraints: [new RegExp(cardExpirationYearRegExpString, 'g')],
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
          return isCardExpirationYear(args.value, validationOptions);
        },
        defaultMessage(args?: ValidationArguments): string {
          return `${propertyName} is Invalid. ${propertyName} should be MM/YY format string(${args.constraints.toString()}).`;
        },
      },
    });
  };
}
export function isCardExpirationMonth(
  value: any,
  validationOptions?: ValidationOptions,
): Promise<boolean> | boolean {
  const asPromise =
    validationOptions &&
    validationOptions.context &&
    validationOptions.context.promise;
  if (value === null || value === undefined || 'string' !== typeof value)
    return asPromise ? Promise.resolve(false) : false;
  const regexp = new RegExp(cardExpirationMonthRegExpString, 'g');
  const result = regexp.test(value.toString());
  return asPromise ? Promise.resolve(result) : result;
}
export function IsCardExpirationMonth(validationOptions?: ValidationOptions) {
  return function (object: NonNullable<unknown>, propertyName: string) {
    registerDecorator({
      name: 'IsCardExpirationMonth',
      target: object.constructor,
      async: true,
      propertyName: propertyName,
      constraints: [new RegExp(cardExpirationMonthRegExpString, 'g')],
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
          return isCardExpirationMonth(args.value, validationOptions);
        },
        defaultMessage(args?: ValidationArguments): string {
          return `${propertyName} is Invalid. ${propertyName} should be MM/YY format string(${args.constraints.toString()}).`;
        },
      },
    });
  };
}
export function isCardExpirationYearAndMonth(
  value: any,
  validationOptions?: ValidationOptions,
): Promise<boolean> | boolean {
  const asPromise =
    validationOptions &&
    validationOptions.context &&
    validationOptions.context.promise;
  if (value === null || value === undefined || 'string' !== typeof value)
    return asPromise ? Promise.resolve(false) : false;
  const regexp = new RegExp(cardExpirationMonthYearRegExpString, 'g');
  const result = regexp.test(value.toString());
  return asPromise ? Promise.resolve(result) : result;
}
export function IsCardExpirationYearAndMonth(
  validationOptions?: ValidationOptions,
) {
  return function (object: NonNullable<unknown>, propertyName: string) {
    registerDecorator({
      name: 'IsCardExpirationYearAndMonth',
      target: object.constructor,
      async: true,
      propertyName: propertyName,
      constraints: [new RegExp(cardExpirationMonthYearRegExpString, 'g')],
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
          return isCardExpirationYearAndMonth(args.value, validationOptions);
        },
        defaultMessage(args?: ValidationArguments): string {
          return `${propertyName} is Invalid. ${propertyName} should be MM/YY format string(${args.constraints.toString()}).`;
        },
      },
    });
  };
}
