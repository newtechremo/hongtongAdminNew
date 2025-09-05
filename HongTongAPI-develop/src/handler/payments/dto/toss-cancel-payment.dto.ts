import {
  IsDateString,
  IsInt,
  IsNumber,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';

/**
 * Toss Cancel Payment 객체 결제를 취소한 금액 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentCancelAmountDto {
  /**
   * 결제를 취소한 금액입니다.
   */
  cancelAmount: number;
}
export class TossCancelPaymentCancelAmountDto
  implements ITossCancelPaymentCancelAmountDto
{
  @IsNumber()
  @Min(1000)
  cancelAmount: number;
}
/**
 * Toss Cancel Payment 객체 결제를 취소한 이유 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentCancelReasonDto {
  /**
   * 결제를 취소한 이유입니다. 최대 길이는 200자입니다.
   */
  cancelReason: string;
}
export class TossCancelPaymentCancelReasonDto
  implements ITossCancelPaymentCancelReasonDto
{
  @IsNumber()
  @MaxLength(200)
  cancelReason: string;
}
/**
 * Toss Cancel Payment 객체 취소된 금액 중 면세 금액 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentCancelTaxFreeAmountDto {
  /**
   * 취소된 금액 중 면세 금액입니다.
   */
  taxFreeAmount: number;
}
export class TossCancelPaymentCancelTaxFreeAmountDto
  implements ITossCancelPaymentCancelTaxFreeAmountDto
{
  @IsInt()
  @Min(0)
  taxFreeAmount: number;
}
/**
 * Toss Cancel Payment 객체 취소된 금액 중 과세 제외 금액(컵 보증금 등) Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentCancelTaxExemptionAmountDto {
  /**
   * 취소된 금액 중 과세 제외 금액(컵 보증금 등)입니다.
   */
  taxExemptionAmount: number;
}
export class TossCancelPaymentCancelTaxExemptionAmountDto
  implements ITossCancelPaymentCancelTaxExemptionAmountDto
{
  @IsInt()
  @Min(0)
  taxExemptionAmount: number;
}
/**
 * Toss Cancel Payment 객체 결제 취소 후 환불 가능한 잔액 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentCancelRefundableAmountDto {
  /**
   * 결제 취소 후 환불 가능한 잔액입니다.
   */
  refundableAmount: number;
}
export class TossCancelPaymentCancelRefundableAmountDto
  implements ITossCancelPaymentCancelRefundableAmountDto
{
  @IsNumber()
  @Min(0)
  refundableAmount: number;
}
/**
 * Toss Cancel Payment 객체 간편결제 서비스의 포인트, 쿠폰, 즉시할인과 같은 적립식 결제수단에서 취소된 금액 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentCancelEasyPayDiscountAmountDto {
  /**
   * 간편결제 서비스의 포인트, 쿠폰, 즉시할인과 같은 적립식 결제수단에서 취소된 금액입니다.
   */
  easyPayDiscountAmount: number;
}
export class TossCancelPaymentCancelEasyPayDiscountAmountDto
  implements ITossCancelPaymentCancelEasyPayDiscountAmountDto
{
  @IsNumber()
  @Min(0)
  easyPayDiscountAmount: number;
}
/**
 * Toss Cancel Payment 객체 취소일 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentCanceledAtDto {
  /**
   * 결제 취소가 일어난 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.
   *
   * (e.g. 2022-01-01T00:00:00+09:00)
   */
  canceledAt: string;
}
export class TossCancelPaymentCanceledAtDto
  implements ITossCancelPaymentCanceledAtDto
{
  @IsDateString()
  canceledAt: string;
}
/**
 * Toss Cancel Payment 객체 취소 건의 키 값 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentTransactionKeyDto {
  /**
   * 취소 건의 키 값입니다. 여러 건의 취소 거래를 구분하는 데 사용됩니다. 최대 길이는 64자입니다.
   */
  transactionKey: string;
}
export class TossCancelPaymentTransactionKeyDto
  implements ITossCancelPaymentTransactionKeyDto
{
  @IsString()
  @MaxLength(64)
  transactionKey: string;
}
/**
 * Toss Cancel Payment 객체 취소 건의 현금영수증 키 값 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentReceiptKeyDto {
  /**
   * 취소 건의 현금영수증 키 값입니다. 최대 길이는 200자입니다.
   */
  receiptKey: string;
}
export class TossCancelPaymentReceiptKeyDto
  implements ITossCancelPaymentReceiptKeyDto
{
  @IsString()
  @MaxLength(200)
  receiptKey: string;
}
/**
 * Toss Cancel Payment 객체 Dto 인터페이스.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export interface ITossCancelPaymentDto
  extends ITossCancelPaymentCancelAmountDto,
    ITossCancelPaymentCancelReasonDto,
    ITossCancelPaymentCancelTaxFreeAmountDto,
    ITossCancelPaymentCancelTaxExemptionAmountDto,
    ITossCancelPaymentCancelRefundableAmountDto,
    ITossCancelPaymentCancelEasyPayDiscountAmountDto,
    ITossCancelPaymentCanceledAtDto,
    ITossCancelPaymentTransactionKeyDto,
    ITossCancelPaymentReceiptKeyDto {}

/**
 * Toss Cancel Payment Dto.
 *
 * {@link https://docs.tosspayments.com/reference}
 */
export class TossCancelPaymentDto implements ITossCancelPaymentDto {
  @ApiProperty({
    description: `결제를 취소한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @Min(1000)
  cancelAmount: number;
  @ApiProperty({
    description: `결제를 취소한 이유입니다. 최대 길이는 200자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @MaxLength(200)
  cancelReason: string;
  @ApiProperty({
    description: `결제 취소가 일어난 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.${lineBreakFromMD}
(e.g. 2022-01-01T00:00:00+09:00)
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  canceledAt: string;
  @ApiProperty({
    description: `간편결제 서비스의 포인트, 쿠폰, 즉시할인과 같은 ${generateLink(
      '적립식 결제수단',
      'https://docs.tosspayments.com/common/easypay-response#%EA%B0%84%ED%8E%B8%EA%B2%B0%EC%A0%9C-%EA%B2%B0%EC%A0%9C%EC%88%98%EB%8B%A8-%ED%83%80%EC%9E%85',
    )}에서 취소된 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @Min(0)
  easyPayDiscountAmount: number;
  @ApiProperty({
    description: `취소 건의 현금영수증 키 값입니다. 최대 길이는 200자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(200)
  receiptKey: string;
  @ApiProperty({
    description: `결제 취소 후 환불 가능한 잔액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @Min(0)
  refundableAmount: number;
  @ApiProperty({
    description: `취소된 금액 중 과세 제외 금액(컵 보증금 등)입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsInt()
  @Min(0)
  taxExemptionAmount: number;
  @ApiProperty({
    description: `취소된 금액 중 면세 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsInt()
  @Min(0)
  taxFreeAmount: number;
  @ApiProperty({
    description: `취소 건의 키 값입니다. 여러 건의 취소 거래를 구분하는 데 사용됩니다. 최대 길이는 64자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(64)
  transactionKey: string;
}
