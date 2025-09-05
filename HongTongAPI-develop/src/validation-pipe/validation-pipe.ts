import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

@Injectable()
export class CustomValidationPipe implements PipeTransform {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }
    // Convert boolean-like strings to boolean
    value = this.transformBooleans(value, metatype);

    const object = plainToInstance(metatype, value);
    const errors = await validate(object);
    if (errors.length > 0) {
      throw new BadRequestException('Validation failed');
    }
    return object;
  }

  // eslint-disable-next-line @typescript-eslint/ban-types
  private toValidate(metatype: Function): boolean {
    // eslint-disable-next-line @typescript-eslint/ban-types
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }

  // eslint-disable-next-line @typescript-eslint/ban-types
  private transformBooleans(value: any, metatype: Function) {
    if (typeof value !== 'object') {
      return value;
    }

    const booleanFields = this.getBooleanFields(metatype);
    booleanFields.forEach((field) => {
      if (value[field] !== undefined) {
        value[field] = this.toBoolean(value[field]);
      }
    });

    return value;
  }

  // eslint-disable-next-line @typescript-eslint/ban-types
  private getBooleanFields(metatype: Function | any): string[] {
    // Reflect metadata to get boolean fields
    const booleanFields = [];
    const keys = Object.keys(new metatype());
    keys.forEach((key) => {
      if (Reflect.getMetadata('design:type', new metatype(), key) === Boolean) {
        booleanFields.push(key);
      }
    });
    return booleanFields;
  }

  private toBoolean(value: any): boolean {
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return Boolean(value);
  }
}
