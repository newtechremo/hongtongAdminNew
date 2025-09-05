import {
  ITossDiscountAmountDto,
  ITossDiscountDto,
} from '../constants/toss-discount-constants';
import { IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class TossDiscountAmountDto implements ITossDiscountAmountDto {
  @ApiProperty({
    description: `카드사의 즉시 할인 프로모션을 적용한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsInt()
  amount: number;
}
export class TossDiscountDto implements ITossDiscountDto {
  @ApiProperty({
    description: `카드사의 즉시 할인 프로모션을 적용한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsInt()
  amount: number;
}
