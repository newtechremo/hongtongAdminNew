import {
  ITossCashReceiptAmountDto,
  ITossCashReceiptBusinessNumberDto,
  ITossCashReceiptCustomerIdentityNumberDto,
  ITossCashReceiptDto,
  ITossCashReceiptFailureDto,
  ITossCashReceiptInPaymentDto,
  ITossCashReceiptIssueNumberDto,
  ITossCashReceiptIssueStatusDto,
  ITossCashReceiptOrderIdDto,
  ITossCashReceiptOrderNameDto,
  ITossCashReceiptReceiptKeyDto,
  ITossCashReceiptReceiptUrlDto,
  ITossCashReceiptRequestedAtDto,
  ITossCashReceiptTaxFreeAmountDto,
  ITossCashReceiptTransactionTypeDto,
  ITossCashReceiptTypeDto,
  TossCashReceiptIssueStatusRecord,
  TossCashReceiptTransactionTypeRecord,
  TossCashReceiptTypeRecord,
  TTossCashReceiptAmount,
  TTossCashReceiptBusinessNumber,
  TTossCashReceiptCustomerIdentityNumber,
  TTossCashReceiptIssueNumber,
  TTossCashReceiptIssueStatus,
  TTossCashReceiptOrderId,
  TTossCashReceiptOrderName,
  TTossCashReceiptReceiptKey,
  TTossCashReceiptReceiptUrl,
  TTossCashReceiptRequestedAt,
  TTossCashReceiptTaxFreeAmount,
  TTossCashReceiptTransactionType,
  TTossCashReceiptType,
} from '../constants/toss-cash-receipt-constants';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  IsDateString,
  IsIn,
  IsNumber,
  IsString,
  IsUrl,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { TossFailureDto } from './toss-failure.dto';

export class TossCashReceiptTypeDto implements ITossCashReceiptTypeDto {
  @ApiProperty({
    description: `현금영수증의 종류입니다. *소득공제*, *지출증빙* 중 하나입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossCashReceiptTypeRecord),
  })
  @IsString()
  type: TTossCashReceiptType;
}

export class TossCashReceiptReceiptKeyDto
  implements ITossCashReceiptReceiptKeyDto
{
  @ApiProperty({
    description: `현금영수증의 키 값입니다. 최대 길이는 200자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(200)
  receiptKey: TTossCashReceiptReceiptKey;
}

export class TossCashReceiptIssueNumberDto
  implements ITossCashReceiptIssueNumberDto
{
  @ApiProperty({
    description: `현금영수증 발급 번호입니다. 최대 길이는 9자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(9)
  issueNumber: TTossCashReceiptIssueNumber;
}

export class TossCashReceiptUrlDto implements ITossCashReceiptReceiptUrlDto {
  @ApiProperty({
    description: `발행된 현금영수증을 확인할 수 있는 주소입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUrl()
  receiptUrl: TTossCashReceiptReceiptUrl;
}

export class TossCashReceiptAmountDto implements ITossCashReceiptAmountDto {
  @ApiProperty({
    description: `현금영수증 처리된 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  amount: TTossCashReceiptAmount;
}

export class TossCashReceiptTaxFreeAmountDto
  implements ITossCashReceiptTaxFreeAmountDto
{
  @ApiProperty({
    description: `면세 처리된 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  taxFreeAmount: TTossCashReceiptTaxFreeAmount;
}
export class TossCashReceiptOrderIdDto implements ITossCashReceiptOrderIdDto {
  @ApiProperty({
    description: `주문 ID입니다. 최소 길이는 6자, 최대 길이는 64자입니다.${lineBreakFromMD}
주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용합니다.${lineBreakFromMD}
결제 데이터 관리를 위해 반드시 저장해야 합니다. 중복되지 않는 고유한 값을 발급해야 합니다.${lineBreakFromMD}
결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  orderId: TTossCashReceiptOrderId;
}
export class TossCashReceiptOrderNameDto
  implements ITossCashReceiptOrderNameDto
{
  @ApiProperty({
    description: `주문명입니다. 예를 들면 생수 외 1건 같은 형식입니다. 최대 길이는 100자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(100)
  orderName: TTossCashReceiptOrderName;
}
export class TossCashReceiptBusinessNumberDto
  implements ITossCashReceiptBusinessNumberDto
{
  @ApiProperty({
    description: `현금영수증을 발급한 사업자등록번호입니다. 길이는 10자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(10)
  businessNumber: TTossCashReceiptBusinessNumber;
}
export class TossCashReceiptTransactionTypeDto
  implements ITossCashReceiptTransactionTypeDto
{
  @ApiProperty({
    description: `현금영수증 발급 종류입니다. 현금영수증 발급(CONFIRM)·취소(CANCEL) 건을 구분합니다.${lineBreakFromMD}
${generateGFMTable([
  ['종류'],
  Object.keys(TossCashReceiptTransactionTypeRecord),
])}${lineBreakFromMD}
${generateLink('Reference Link', 'https://docs.tosspayments.com/reference')}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossCashReceiptTransactionTypeRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossCashReceiptTransactionTypeRecord))
  transactionType: TTossCashReceiptTransactionType;
}
export class TossCashReceiptIssueStatusDto
  implements ITossCashReceiptIssueStatusDto
{
  @ApiProperty({
    description: `현금영수증 발급 상태입니다. 발급 승인 여부는 요청 후 1-2일 뒤 조회할 수 있습니다.${lineBreakFromMD}
IN_PROGRESS, COMPLETED, FAILED 중 하나입니다.${lineBreakFromMD}
각 상태의 자세한 설명은 ${generateLink(
      'CashReceipt 객체',
      'https://docs.tosspayments.com/reference#cashreceiptresultdto-issuestatus',
    )}에서 확인할 수 있습니다.${lineBreakFromMD}
${generateGFMTable([
  ['발급 상태'],
  Object.keys(TossCashReceiptIssueStatusRecord),
])}${lineBreakFromMD}
${generateLink('Reference Link', 'https://docs.tosspayments.com/reference')}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossCashReceiptIssueStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossCashReceiptIssueStatusRecord))
  issueStatus: TTossCashReceiptIssueStatus;
}
export class TossCashReceiptFailureDto implements ITossCashReceiptFailureDto {
  @ApiProperty({
    description: `결제 실패 객체입니다. 오류 타입을 보여주는 code 와 에러 메시지를 보여주는 message 필드가 있습니다.${lineBreakFromMD}
${generateLink('Reference Link', 'https://docs.tosspayments.com/reference')}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  failure: TossFailureDto | null;
}
export class TossCashReceiptCustomerIdentityNumberDto
  implements ITossCashReceiptCustomerIdentityNumberDto
{
  @ApiProperty({
    description: `현금영수증 발급에 필요한 소비자 인증수단입니다.${lineBreakFromMD}
    현금영수증을 발급한 주체를 식별합니다. 최대 길이는 30자입니다.${lineBreakFromMD}
    현금영수증 종류에 따라 휴대폰 번호, 주민등록번호, 사업자등록번호, 현금영수증 카드 번호 등을 입력할 수 있습니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(30)
  customerIdentityNumber: TTossCashReceiptCustomerIdentityNumber;
}
export class TossCashReceiptRequestedAtDto
  implements ITossCashReceiptRequestedAtDto
{
  @ApiProperty({
    description: `현금영수증 발급 혹은 취소를 요청한 날짜와 시간 정보입니다.${lineBreakFromMD}
     yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다. (e.g. 2022-01-01T00:00:00+09:00)${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  requestedAt: TTossCashReceiptRequestedAt;
}
export class TossCashReceiptDto implements ITossCashReceiptDto {
  @ApiProperty({
    description: `주문 ID입니다. 최소 길이는 6자, 최대 길이는 64자입니다.${lineBreakFromMD}
주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용합니다.${lineBreakFromMD}
결제 데이터 관리를 위해 반드시 저장해야 합니다. 중복되지 않는 고유한 값을 발급해야 합니다.${lineBreakFromMD}
결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  orderId: string;
  @ApiProperty({
    description: `주문명입니다. 예를 들면 생수 외 1건 같은 형식입니다. 최대 길이는 100자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(100)
  orderName: string;
  @ApiProperty({
    description: `현금영수증을 발급한 사업자등록번호입니다. 길이는 10자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(10)
  businessNumber: string;
  @ApiProperty({
    description: `현금영수증 발급 종류입니다. 현금영수증 발급(CONFIRM)·취소(CANCEL) 건을 구분합니다.${lineBreakFromMD}
${generateGFMTable([
  ['발급 종류'],
  Object.keys(TossCashReceiptTransactionTypeRecord),
])}${lineBreakFromMD}
${generateLink('Reference Link', 'https://docs.tosspayments.com/reference')}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossCashReceiptTransactionTypeRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossCashReceiptTransactionTypeRecord))
  transactionType: TTossCashReceiptTransactionType;
  @ApiProperty({
    description: `현금영수증 발급 상태입니다. 발급 승인 여부는 요청 후 1-2일 뒤 조회할 수 있습니다.${lineBreakFromMD}
IN_PROGRESS, COMPLETED, FAILED 중 하나입니다.${lineBreakFromMD}
각 상태의 자세한 설명은 ${generateLink(
      'CashReceipt 객체',
      'https://docs.tosspayments.com/reference#cashreceiptresultdto-issuestatus',
    )}에서 확인할 수 있습니다.${lineBreakFromMD}
${generateGFMTable([
  ['발급 상태'],
  Object.keys(TossCashReceiptIssueStatusRecord),
])}${lineBreakFromMD}
${generateLink('Reference Link', 'https://docs.tosspayments.com/reference')}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossCashReceiptIssueStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossCashReceiptIssueStatusRecord))
  issueStatus: TTossCashReceiptIssueStatus;
  @ApiProperty({
    description: `결제 실패 객체입니다. 오류 타입을 보여주는 code 와 에러 메시지를 보여주는 message 필드가 있습니다.${lineBreakFromMD}
${generateLink('Reference Link', 'https://docs.tosspayments.com/reference')}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  failure: TossFailureDto | null;
  @ApiProperty({
    description: `현금영수증 발급에 필요한 소비자 인증수단입니다.${lineBreakFromMD}
    현금영수증을 발급한 주체를 식별합니다. 최대 길이는 30자입니다.${lineBreakFromMD}
    현금영수증 종류에 따라 휴대폰 번호, 주민등록번호, 사업자등록번호, 현금영수증 카드 번호 등을 입력할 수 있습니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(30)
  customerIdentityNumber: string;
  @ApiProperty({
    description: `현금영수증 발급 혹은 취소를 요청한 날짜와 시간 정보입니다.${lineBreakFromMD}
     yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다. (e.g. 2022-01-01T00:00:00+09:00)${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  requestedAt: string;
  @ApiProperty({
    description: `현금영수증의 종류입니다. *소득공제*, *지출증빙* 중 하나입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossCashReceiptTypeRecord),
  })
  @IsString()
  type: TTossCashReceiptType;
  @ApiProperty({
    description: `현금영수증의 키 값입니다. 최대 길이는 200자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(200)
  receiptKey: TTossCashReceiptReceiptKey;
  @ApiProperty({
    description: `현금영수증 발급 번호입니다. 최대 길이는 9자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(9)
  issueNumber: TTossCashReceiptIssueNumber;
  @ApiProperty({
    description: `발행된 현금영수증을 확인할 수 있는 주소입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUrl()
  receiptUrl: TTossCashReceiptReceiptUrl;
  @ApiProperty({
    description: `현금영수증 처리된 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  amount: TTossCashReceiptAmount;
  @ApiProperty({
    description: `면세 처리된 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  taxFreeAmount: TTossCashReceiptTaxFreeAmount;
}
export class TossCashReceiptInPaymentDto
  extends OmitType(TossCashReceiptDto, [
    'orderId',
    'orderName',
    'businessNumber',
    'transactionType',
    'issueStatus',
    'failure',
    'customerIdentityNumber',
    'requestedAt',
  ])
  implements ITossCashReceiptInPaymentDto {}
