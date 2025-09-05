import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

export const cardPrefixPasswordRegExpString = '^([0-9][0-9])$';

export function isCardPrefixPassword(
  value: any,
  validationOptions?: ValidationOptions,
): Promise<boolean> | boolean {
  const asPromise =
    validationOptions &&
    validationOptions.context &&
    validationOptions.context.promise;
  if (value === null || value === undefined || 'string' !== typeof value)
    return asPromise ? Promise.resolve(false) : false;
  const regexp = new RegExp(cardPrefixPasswordRegExpString, 'g');
  const result = regexp.test(value.toString());
  return asPromise ? Promise.resolve(result) : result;
}
export function IsCardPrefixPassword(validationOptions?: ValidationOptions) {
  return function (object: NonNullable<unknown>, propertyName: string) {
    registerDecorator({
      name: 'IsCardPrefixPassword',
      target: object.constructor,
      async: true,
      propertyName: propertyName,
      constraints: [new RegExp(cardPrefixPasswordRegExpString, 'g')],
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
          return isCardPrefixPassword(args.value, validationOptions);
        },
        defaultMessage(args?: ValidationArguments): string {
          return `${propertyName} is Invalid. ${propertyName} should be dd format string(${args.constraints.toString()}).`;
        },
      },
    });
  };
}
