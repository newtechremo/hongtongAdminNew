import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

export const corporationFirstSerialNumberCodeRegExpString =
  '((?!100$)([1-9][0-9][0-9]))';
export const corporationCategoryCodeRegExpString = '(0[1-9]|[1-9][0-9])';
export const corporationSecondSerialNumberCodeRegExpString =
  '((?!0000$)([0-9][0-9][0-9][0-9]))';
export const corporationValidationNumberRegExpString = '([0-9])';

export const businessRegistrationNumberRegExpString = `^${corporationFirstSerialNumberCodeRegExpString}${corporationCategoryCodeRegExpString}${corporationSecondSerialNumberCodeRegExpString}${corporationValidationNumberRegExpString}$`;
export function isBusinessRegistrationNumber(
  value: any,
  validationOptions?: ValidationOptions,
): Promise<boolean> | boolean {
  const asPromise =
    validationOptions &&
    validationOptions.context &&
    validationOptions.context.promise;
  if (value === null || value === undefined || 'string' !== typeof value)
    return asPromise ? Promise.resolve(false) : false;
  const regexp = new RegExp(businessRegistrationNumberRegExpString, 'g');
  const result = regexp.test(value.toString());
  return asPromise ? Promise.resolve(result) : result;
}
export function IsBusinessRegistrationNumber(
  validationOptions?: ValidationOptions,
) {
  return function (object: NonNullable<unknown>, propertyName: string) {
    registerDecorator({
      name: 'IsBusinessRegistrationNumber',
      target: object.constructor,
      async: true,
      propertyName: propertyName,
      constraints: [new RegExp(businessRegistrationNumberRegExpString, 'g')],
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
          return isBusinessRegistrationNumber(args.value, validationOptions);
        },
        defaultMessage(args?: ValidationArguments): string {
          return `${propertyName} is Invalid. ${propertyName} should be business registration number format string(${args.constraints.toString()}). reference link is https://www.110.go.kr/data/faqView.do?num=62198&curPage=10&scType=&scText=`;
        },
      },
    });
  };
}
