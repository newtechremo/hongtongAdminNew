import {
  ITossEasyPayAmountDto,
  ITossEasyPayDiscountAmountDto,
  ITossEasyPayDto,
  ITossEasyPayProviderDto,
  TossEasyPayProviderNameRecord,
  TTossEasyPayProviderName,
} from '../constants/toss-easypay-constants';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { IsIn, IsNumber, IsString, Min } from 'class-validator';

export class TossEasyPayProviderDto implements ITossEasyPayProviderDto {
  @ApiProperty({
    description: `선택한 ${generateLink(
      '간편결제사 코드',
      'https://docs.tosspayments.com/reference/codes#%EA%B0%84%ED%8E%B8%EA%B2%B0%EC%A0%9C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}입니다.${lineBreakFromMD}
     ${generateGFMTable([['코드'], Object.keys(TossEasyPayProviderNameRecord)])}
     
     ${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: TossEasyPayProviderNameRecord,
  })
  @IsString()
  @IsIn(Object.keys(TossEasyPayProviderNameRecord))
  provider: TTossEasyPayProviderName;
}
export class TossEasyPayAmountDto implements ITossEasyPayAmountDto {
  @ApiProperty({
    description: `간편결제 서비스에 등록된 계좌 혹은 현금성 포인트로 결제한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: TossEasyPayProviderNameRecord,
  })
  @IsNumber()
  @Min(0)
  amount: number;
}
export class TossEasyPayDisAmountDto implements ITossEasyPayDiscountAmountDto {
  @ApiProperty({
    description: `간편결제 서비스의 적립 포인트나 쿠폰 등으로 즉시 할인된 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: TossEasyPayProviderNameRecord,
  })
  @IsNumber()
  @Min(0)
  discountAmount: number;
}

export class TossEasyPayDto implements ITossEasyPayDto {
  @ApiProperty({
    description: `선택한 ${generateLink(
      '간편결제사 코드',
      'https://docs.tosspayments.com/reference/codes#%EA%B0%84%ED%8E%B8%EA%B2%B0%EC%A0%9C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}입니다.${lineBreakFromMD}
    ${generateGFMTable([['코드'], Object.keys(TossEasyPayProviderNameRecord)])}
${generateLink('Reference Link', 'https://docs.tosspayments.com/reference')}`,
    required: true,
    nullable: false,
    enum: TossEasyPayProviderNameRecord,
  })
  @IsString()
  @IsIn(Object.keys(TossEasyPayProviderNameRecord))
  provider: TTossEasyPayProviderName;
  @ApiProperty({
    description: `간편결제 서비스에 등록된 계좌 혹은 현금성 포인트로 결제한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: TossEasyPayProviderNameRecord,
  })
  @IsNumber()
  @Min(0)
  amount: number;
  @ApiProperty({
    description: `간편결제 서비스의 적립 포인트나 쿠폰 등으로 즉시 할인된 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: TossEasyPayProviderNameRecord,
  })
  @IsNumber()
  @Min(0)
  discountAmount: number;
}
