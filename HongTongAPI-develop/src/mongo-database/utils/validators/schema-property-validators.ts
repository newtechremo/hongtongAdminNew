import { isUUID } from 'class-validator';

export const uuidValidator = {
  validator: function (v: string) {
    return isUUID(v, 4);
  },
  message: (props: any) => `${props.value} is not a valid uuid version 4`,
} as const;

export const arrayLengthValidator = <T>(maxLength: number) => {
  return {
    validator: function (v: T[]) {
      return v.length <= maxLength; // Define your validation logic here
    },
    message: (props: any) =>
      `${props.value} exceeds the maximum length of ${maxLength}`, // Error message if validation fails
  };
};
export const arrayMinMaxLengthValidator = <T>(
  minLength: number,
  maxLength: number,
) => {
  return {
    validator: function (v: T[]) {
      return v.length <= maxLength && v.length >= minLength; // Define your validation logic here
    },
    message: (props: any) =>
      `${props.value} has reached a minimum length of less than ${minLength} or a maximum length of ${maxLength}.`, // Error message if validation fails
  };
};
