import { isArray, isJSON } from 'class-validator';
import { BadRequestException } from '@nestjs/common';
import { BAD_REQUEST_RESPONSE_MESSAGE } from '../constants/ErrorDescriptionConstants';
import { ClassConstructor, plainToInstance } from 'class-transformer';

export const transformWrapper = (
  constructorType: NumberConstructor | BooleanConstructor | DateConstructor,
) => {
  return ({ value }) => {
    if (value === null || value === undefined) return;
    try {
      if (isJSON(value)) {
        if (isArray(JSON.parse(value))) {
          return JSON.parse(value).map((item: any) => constructorType(item));
        }
        const transformValue = constructorType(JSON.parse(value));
        return transformValue;
      }
      if (constructorType === Boolean) {
        return transformWrapperControllerBoolean(value);
      }
      const transformValue = constructorType(value);
      return transformValue;
    } catch (e) {
      throw e;
    }
  };
};

export const transformWrapperControllerBoolean = (value: any | null) => {
  if (value === null || value === undefined) return;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
};
export const transformJSON = (metaData: ClassConstructor<any>) => {
  return ({ key, value }) => {
    if (!isJSON(value)) {
      throw new BadRequestException({
        message: `${BAD_REQUEST_RESPONSE_MESSAGE} invalid ${key}. notes must be a json string`,
      });
    }
    return plainToInstance(metaData, JSON.parse(value));
  };
};
