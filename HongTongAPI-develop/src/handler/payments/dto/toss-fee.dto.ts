import {
  ITossFeeDto,
  ITossFeeFeeDto,
  ITossFeeTypeDto,
  TossFeeTypeRecord,
  TTossFeeFee,
  TTossFeeType,
} from '../constants/toss-fee-constants';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { IsIn, IsNumber, IsString } from 'class-validator';

export class TossFeeTypeDto implements ITossFeeTypeDto {
  @ApiProperty({
    description: `수수료의 세부 타입입니다.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...Object.entries(TossFeeTypeRecord),
    ])}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossFeeTypeRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossFeeTypeRecord))
  type: TTossFeeType;
}
export class TossFeeFeeDto implements ITossFeeFeeDto {
  @ApiProperty({
    description: `수수료 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  fee: TTossFeeFee;
}
export class TossFeeDto implements ITossFeeDto {
  @ApiProperty({
    description: `수수료의 세부 타입입니다.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      ...Object.entries(TossFeeTypeRecord),
    ])}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossFeeTypeRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossFeeTypeRecord))
  type: TTossFeeType;
  @ApiProperty({
    description: `수수료 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  fee: TTossFeeFee;
}
