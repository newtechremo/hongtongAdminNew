import {
  isObject,
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import { isString } from 'lodash';

export function isAndroidNotificationData(
  value: any,
  validationOptions?: ValidationOptions,
): Promise<boolean> | boolean {
  const asPromise =
    validationOptions &&
    validationOptions.context &&
    validationOptions.context.promise;

  if (!isObject(value)) return asPromise ? Promise.resolve(false) : false;
  let isValid = true;
  Object.values(value).forEach((elem) => {
    if (!isString(elem)) {
      isValid = false;
    }
  });
  return asPromise ? Promise.resolve(isValid) : isValid;
}

export function IsAndroidNotificationData(
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'IsAndroidNotificationData',
      target: object.constructor,
      async: true,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(
          value: any,
          args?: ValidationArguments,
        ): Promise<boolean> | boolean {
          if (!isObject(value)) return false;
          return isAndroidNotificationData(args.value, validationOptions);
        },
        defaultMessage(args?: ValidationArguments): string {
          return `Invalid data. android.data must be a object that is contain only string values`;
        },
      },
    });
  };
}
