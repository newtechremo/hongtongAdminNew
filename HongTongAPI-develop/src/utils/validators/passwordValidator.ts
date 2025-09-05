import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
  isStrongPassword,
  isNumberString,
} from 'class-validator';

export function isHongTongPassword(
  value: any,
  validationOptions?: ValidationOptions,
): Promise<boolean> | boolean {
  const asPromise =
    validationOptions &&
    validationOptions.context &&
    validationOptions.context.promise;
  if (value === null || value === undefined || typeof value !== 'string')
    return asPromise ? Promise.resolve(false) : false;
  const strongPasswordOption = {
    minLength: 8,
    minUppercase: 0,
    minLowercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  };
  const strong = isStrongPassword(value, strongPasswordOption);
  const isSixDigitNumeric = isNumberString(value);
  if (isSixDigitNumeric) {
    if (value.length !== 6) {
      return asPromise ? Promise.resolve(false) : false;
    }
  }
  return asPromise
    ? Promise.resolve(isSixDigitNumeric || strong)
    : isSixDigitNumeric || strong;
}

export function IsHongTongPassword(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'IsHongTongPassword',
      target: object.constructor,
      async: true,
      propertyName: propertyName,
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
          return isHongTongPassword(args.value, validationOptions);
        },
        defaultMessage(args?: ValidationArguments): string {
          return `Invalid password. Password must be a 6-digit numeric string or a strong password.`;
        },
      },
    });
  };
}
