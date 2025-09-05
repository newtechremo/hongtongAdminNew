import {
  TossPaymentMethodTypeRecord,
  TossPaymentStatusType,
} from '../constants/toss-payment-type-constants';
import {
  ITossTransactionAmountDto,
  ITossTransactionCurrencyDto,
  ITossTransactionCustomerKeyDto,
  ITossTransactionDto,
  ITossTransactionMethodDto,
  ITossTransactionMIdDto,
  ITossTransactionOrderIdDto,
  ITossTransactionPaymentKeyDto,
  ITossTransactionReceiptUrlDto,
  ITossTransactionStatusDto,
  ITossTransactionTransactionAtDto,
  ITossTransactionTransactionKeyDto,
  ITossTransactionUseEscrowDto,
  TTossTransactionAmount,
  TTossTransactionCurrency,
  TTossTransactionCustomerKey,
  TTossTransactionMethod,
  TTossTransactionMId,
  TTossTransactionOrderId,
  TTossTransactionPaymentKey,
  TTossTransactionReceiptUrl,
  TTossTransactionStatus,
  TTossTransactionTransactionAt,
  TTossTransactionTransactionKey,
  TTossTransactionUseEscrow,
} from '../constants/toss-transaction-constants';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsNumber,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';
import { TossPaymentStatusTypes } from './toss-payment.dto';

export class TossTransactionMIdDto implements ITossTransactionMIdDto {
  @ApiProperty({
    description: `상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(14)
  mid: TTossTransactionMId;
}

export class TossTransactionTransactionKeyDto
  implements ITossTransactionTransactionKeyDto
{
  @ApiProperty({
    description: `거래의 키 값입니다. 한 결제 건의 승인 거래와 취소 거래를 구분하는 데 사용됩니다.${lineBreakFromMD}
    최대 길이는 64자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(64)
  transactionKey: TTossTransactionTransactionKey;
}

export class TossTransactionPaymentKeyDto
  implements ITossTransactionPaymentKeyDto
{
  @ApiProperty({
    description: `결제의 키 값입니다. 최대 길이는 200자입니다.${lineBreakFromMD}
     결제를 식별하는 역할로, 중복되지 않는 고유한 값입니다. 결제 데이터 관리를 위해 반드시 저장해야 합니다.${lineBreakFromMD}
     결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(200)
  paymentKey: TTossTransactionPaymentKey;
}

export class TossTransactionOrderIdDto implements ITossTransactionOrderIdDto {
  @ApiProperty({
    description: `주문 ID입니다. 최소 길이는 6자, 최대 길이는 64자입니다.${lineBreakFromMD}
    주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용합니다. 결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(6)
  @MaxLength(64)
  orderId: TTossTransactionOrderId;
}

export class TossTransactionMethodDto implements ITossTransactionMethodDto {
  @ApiProperty({
    description: `결제수단입니다.${lineBreakFromMD}
아래 표의 값중 하나 입니다.${lineBreakFromMD}
${generateGFMTable([['결제 수단'], Object.keys(TossPaymentMethodTypeRecord)])}
${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
)}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossPaymentMethodTypeRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentMethodTypeRecord))
  method: TTossTransactionMethod;
}

export class TossTransactionCustomerKeyDto
  implements ITossTransactionCustomerKeyDto
{
  @ApiProperty({
    description: `고객 ID입니다. 빌링키와 연결됩니다. 가맹점에서 직접 생성하고 관리하는 값입니다.
${lineBreakFromMD}다른 사용자가 이 값을 알게 되면 악의적으로 사용될 수 있습니다.${lineBreakFromMD}
자동 증가하는 숫자 또는 이메일・전화번호・사용자 아이디와 같이 유추가 가능한 값은 안전하지 않습니다.
${lineBreakFromMD}${generateLink(
      'UUID',
      'https://ko.wikipedia.org/wiki/%EB%B2%94%EC%9A%A9_%EA%B3%A0%EC%9C%A0_%EC%8B%9D%EB%B3%84%EC%9E%90',
    )} 와 같이 충분히 무작위적인 고유 값으로 생성해주세요.
${lineBreakFromMD}영문 대소문자, 숫자, 특수문자 -, _, =, ., @ 를 최소 1개 이상 포함한 최소 2자 이상 최대 300자 이하의 문자열이어야 합니다.

* customerKey는 ${generateLink(
      '클라이언트 키',
      'https://docs.tosspayments.com/guides/get-started/preparations#api-%ED%82%A4-%EC%9D%B4%ED%95%B4%ED%95%98%EA%B8%B0',
    )}와 다릅니다. 클라이언트 키는 연동을 위한 기본 키로 브라우저에서 SDK를 연동할 때 '클라이언트'를 식별하며, 토스페이먼츠에서 제공합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(300)
  customerKey: TTossTransactionCustomerKey;
}

export class TossTransactionUseEscrowDto
  implements ITossTransactionUseEscrowDto
{
  @ApiProperty({
    description: `${generateLink(
      '에스크로',
      'https://docs.tosspayments.com/resources/glossary/escrow',
    )} 사용 여부입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  useEscrow: TTossTransactionUseEscrow;
}

export class TossTransactionReceiptUrlDto
  implements ITossTransactionReceiptUrlDto
{
  @ApiProperty({
    description: `거래 영수증을 확인할 수 있는 주소입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUrl()
  receiptUrl: TTossTransactionReceiptUrl;
}

export class TossTransactionStatusDto implements ITossTransactionStatusDto {
  @ApiProperty({
    description: `결제 처리 상태입니다. 아래와 같은 상태 값을 가질 수 있습니다. 상태 변화 흐름이 궁금하다면 ${generateLink(
      '흐름도',
      'https://docs.tosspayments.com/common/webhook#payment_status_changed',
    )}를 살펴보세요.

- READY: 결제를 생성하면 가지게 되는 초기 상태입니다. 인증 전까지는 READY 상태를 유지합니다.

- IN_PROGRESS: 결제수단 정보와 해당 결제수단의 소유자가 맞는지 인증을 마친 상태입니다. ${generateLink(
      '결제 승인 API',
      'https://docs.tosspayments.com/reference#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8',
    )}를 호출하면 결제가 완료됩니다.

- WAITING_FOR_DEPOSIT: 가상계좌 결제 흐름에만 있는 상태로, 결제 고객이 발급된 가상계좌에 입금하는 것을 기다리고 있는 상태입니다.

- DONE: 인증된 결제수단 정보, 고객 정보로 요청한 결제가 승인된 상태입니다.

- CANCELED: 승인된 결제가 취소된 상태입니다.

- PARTIAL_CANCELED: 승인된 결제가 부분 취소된 상태입니다.

- ABORTED: 결제 승인이 실패한 상태입니다.

- EXPIRED: 결제 유효 시간 30분이 지나 거래가 취소된 상태입니다. IN_PROGRESS 상태에서 결제 승인 API를 호출하지 않으면 EXPIRED가 됩니다.
${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentStatusTypes))
  status: TTossTransactionStatus;
}
export class TossTransactionTransactionAtDto
  implements ITossTransactionTransactionAtDto
{
  @ApiProperty({
    description: `거래가 처리된 시점의 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  transactionAt: TTossTransactionTransactionAt;
}
export class TossTransactionCurrencyDto implements ITossTransactionCurrencyDto {
  @ApiProperty({
    description: `결제할 때 사용한 통화입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  currency: TTossTransactionCurrency;
}
export class TossTransactionAmountDto implements ITossTransactionAmountDto {
  @ApiProperty({
    description: `결제한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  amount: TTossTransactionAmount;
}
export class TossTransactionDto implements ITossTransactionDto {
  @ApiProperty({
    description: `상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(14)
  mid: TTossTransactionMId;
  @ApiProperty({
    description: `거래의 키 값입니다. 한 결제 건의 승인 거래와 취소 거래를 구분하는 데 사용됩니다.${lineBreakFromMD}
    최대 길이는 64자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(64)
  transactionKey: TTossTransactionTransactionKey;
  @ApiProperty({
    description: `결제의 키 값입니다. 최대 길이는 200자입니다.${lineBreakFromMD}
     결제를 식별하는 역할로, 중복되지 않는 고유한 값입니다. 결제 데이터 관리를 위해 반드시 저장해야 합니다.${lineBreakFromMD}
     결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(200)
  paymentKey: TTossTransactionPaymentKey;
  @ApiProperty({
    description: `주문 ID입니다. 최소 길이는 6자, 최대 길이는 64자입니다.${lineBreakFromMD}
    주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용합니다. 결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(6)
  @MaxLength(64)
  orderId: TTossTransactionOrderId;
  @ApiProperty({
    description: `결제수단입니다.${lineBreakFromMD}
아래 표의 값중 하나 입니다.${lineBreakFromMD}
${generateGFMTable([['결제 수단'], Object.keys(TossPaymentMethodTypeRecord)])}
${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
)}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossPaymentMethodTypeRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentMethodTypeRecord))
  method: TTossTransactionMethod;
  @ApiProperty({
    description: `고객 ID입니다. 빌링키와 연결됩니다. 가맹점에서 직접 생성하고 관리하는 값입니다.
${lineBreakFromMD}다른 사용자가 이 값을 알게 되면 악의적으로 사용될 수 있습니다.${lineBreakFromMD}
자동 증가하는 숫자 또는 이메일・전화번호・사용자 아이디와 같이 유추가 가능한 값은 안전하지 않습니다.
${lineBreakFromMD}${generateLink(
      'UUID',
      'https://ko.wikipedia.org/wiki/%EB%B2%94%EC%9A%A9_%EA%B3%A0%EC%9C%A0_%EC%8B%9D%EB%B3%84%EC%9E%90',
    )} 와 같이 충분히 무작위적인 고유 값으로 생성해주세요.
${lineBreakFromMD}영문 대소문자, 숫자, 특수문자 -, _, =, ., @ 를 최소 1개 이상 포함한 최소 2자 이상 최대 300자 이하의 문자열이어야 합니다.

* customerKey는 ${generateLink(
      '클라이언트 키',
      'https://docs.tosspayments.com/guides/get-started/preparations#api-%ED%82%A4-%EC%9D%B4%ED%95%B4%ED%95%98%EA%B8%B0',
    )}와 다릅니다. 클라이언트 키는 연동을 위한 기본 키로 브라우저에서 SDK를 연동할 때 '클라이언트'를 식별하며, 토스페이먼츠에서 제공합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(300)
  customerKey: TTossTransactionCustomerKey;
  @ApiProperty({
    description: `${generateLink(
      '에스크로',
      'https://docs.tosspayments.com/resources/glossary/escrow',
    )} 사용 여부입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  useEscrow: TTossTransactionUseEscrow;
  @ApiProperty({
    description: `거래 영수증을 확인할 수 있는 주소입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUrl()
  receiptUrl: TTossTransactionReceiptUrl;
  @ApiProperty({
    description: `결제 처리 상태입니다. 아래와 같은 상태 값을 가질 수 있습니다. 상태 변화 흐름이 궁금하다면 ${generateLink(
      '흐름도',
      'https://docs.tosspayments.com/common/webhook#payment_status_changed',
    )}를 살펴보세요.

- READY: 결제를 생성하면 가지게 되는 초기 상태입니다. 인증 전까지는 READY 상태를 유지합니다.

- IN_PROGRESS: 결제수단 정보와 해당 결제수단의 소유자가 맞는지 인증을 마친 상태입니다. ${generateLink(
      '결제 승인 API',
      'https://docs.tosspayments.com/reference#%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8',
    )}를 호출하면 결제가 완료됩니다.

- WAITING_FOR_DEPOSIT: 가상계좌 결제 흐름에만 있는 상태로, 결제 고객이 발급된 가상계좌에 입금하는 것을 기다리고 있는 상태입니다.

- DONE: 인증된 결제수단 정보, 고객 정보로 요청한 결제가 승인된 상태입니다.

- CANCELED: 승인된 결제가 취소된 상태입니다.

- PARTIAL_CANCELED: 승인된 결제가 부분 취소된 상태입니다.

- ABORTED: 결제 승인이 실패한 상태입니다.

- EXPIRED: 결제 유효 시간 30분이 지나 거래가 취소된 상태입니다. IN_PROGRESS 상태에서 결제 승인 API를 호출하지 않으면 EXPIRED가 됩니다.
${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentStatusTypes))
  status: TossPaymentStatusType;
  @ApiProperty({
    description: `거래가 처리된 시점의 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  transactionAt: TTossTransactionTransactionAt;
  @ApiProperty({
    description: `결제할 때 사용한 통화입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  currency: TTossTransactionCurrency;
  @ApiProperty({
    description: `결제한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EA%B1%B0%EB%9E%98',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  amount: TTossTransactionAmount;
}
