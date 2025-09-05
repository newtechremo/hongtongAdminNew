import { ApiProperty } from '@nestjs/swagger';
import {
  isBoolean,
  IsBoolean,
  isNumber,
  IsNumber,
  IsString,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isString } from 'lodash';

export const AgreementResultTypeEnum = {
  number: 'number',
  boolean: 'boolean',
  string: 'string',
} as const;
export type AgreementResultType = keyof typeof AgreementResultTypeEnum;

@ValidatorConstraint({ name: 'valueValidator', async: true })
export class ValueValidator implements ValidatorConstraintInterface {
  constructor(private errMessage: string) {}

  validate(payload: any, args: ValidationArguments) {
    if (payload instanceof AgreementSectorNumberItemResult) {
      if (!isNumber(payload.value)) {
        this.errMessage = `AgreementSectorNumberItemResult value must be a number`;
        return false;
      }
    } else if (payload instanceof AgreementSectorStringItemResult) {
      if (!isString(payload.value)) {
        this.errMessage = `AgreementSectorStringItemResult value must be a string`;
        return false;
      }
    } else if (payload instanceof AgreementSectorBooleanItemResult) {
      if (!isBoolean(payload.value)) {
        this.errMessage = `AgreementSectorBooleanItemResult value must be a boolean`;
        return false;
      }
    }
    return true;
  }

  defaultMessage(args?: ValidationArguments): string {
    return this.errMessage;
  }
}

export class AgreementSectorItemResult {
  @ApiProperty({
    description:
      '문서의 동의 결과 값(숫자면 number, boolean 이면 boolean, 문자열이면 string',
    required: true,
    nullable: false,
  })
  value: any;

  constructor(params?: { value: any }) {
    if (params) {
      this.value = params.value;
    }
  }
}

export class AgreementSectorNumberItemResult extends AgreementSectorItemResult {
  @ApiProperty({
    description: '문서의 동의 결과 값',
    required: true,
    nullable: false,
  })
  @IsNumber()
  value: number;

  constructor(params?: { value: number }) {
    super(params);
    if (params) {
      this.value = params.value * 1;
    }
  }
}

export class AgreementSectorStringItemResult extends AgreementSectorItemResult {
  @ApiProperty({
    description: '문서의 동의 결과 값',
    required: true,
    nullable: false,
  })
  @IsString()
  value: string;

  constructor(params?: { value: string }) {
    super(params);
  }
}

export class AgreementSectorBooleanItemResult extends AgreementSectorItemResult {
  @ApiProperty({
    description: '문서의 동의 결과 값',
    required: true,
    nullable: false,
  })
  @IsBoolean()
  value: boolean;

  constructor(params?: { value: boolean }) {
    super(params);
  }
}
