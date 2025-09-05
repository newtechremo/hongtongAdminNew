import {
  ITossSettlementAmountDto,
  ITossSettlementApprovedAtDto,
  ITossSettlementCancelDto,
  ITossSettlementCardDto,
  ITossSettlementCurrencyDto,
  ITossSettlementDto,
  ITossSettlementEasyPayDto,
  ITossSettlementFeesDto,
  ITossSettlementGiftCertificateDto,
  ITossSettlementInterestFeeDto,
  ITossSettlementMethodDto,
  ITossSettlementMIdDto,
  ITossSettlementMobilePhoneDto,
  ITossSettlementOrderIdDto,
  ITossSettlementPaidOutDateDto,
  ITossSettlementPaymentKeyDto,
  ITossSettlementPayOutAmountDto,
  ITossSettlementSoldDateDto,
  ITossSettlementSupplyAmountDto,
  ITossSettlementTransactionKeyDto,
  ITossSettlementTransferDto,
  ITossSettlementVatDto,
  ITossSettlementVirtualAccountDto,
  TTossSettlementAmount,
  TTossSettlementApprovedAt,
  TTossSettlementCancel,
  TTossSettlementCard,
  TTossSettlementCurrency,
  TTossSettlementEasyPay,
  TTossSettlementFees,
  TTossSettlementGiftCertificate,
  TTossSettlementInterestFee,
  TTossSettlementMethod,
  TTossSettlementMId,
  TTossSettlementMobilePhone,
  TTossSettlementOrderId,
  TTossSettlementPaidOutDate,
  TTossSettlementPaymentKey,
  TTossSettlementPayOutAmount,
  TTossSettlementSoldDate,
  TTossSettlementSupplyAmount,
  TTossSettlementTransactionKey,
  TTossSettlementTransfer,
  TTossSettlementVat,
  TTossSettlementVirtualAccount,
} from '../constants/toss-settlement-constants';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import {
  IsDateString,
  IsNumber,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { TossCancelPaymentDto } from './toss-cancel-payment.dto';
import { TossVirtualAccountDto } from './toss-virtual-account.dto';
import { TossTransferDto } from './toss-transfer.dto';
import { TossMobilePhoneDto } from './toss-mobile-phone.dto';
import { TossGiftCertificateDto } from './toss-gift-certificate.dto';
import { TossCardDto } from './toss-card.dto';
import { TossEasyPayDto } from './toss-easypay.dto';

export class TossSettlementMIdDto implements ITossSettlementMIdDto {
  @ApiProperty({
    description: `상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(14)
  mid: TTossSettlementMId;
}

export class TossSettlementPaymentKeyDto
  implements ITossSettlementPaymentKeyDto
{
  @ApiProperty({
    description: `결제의 키 값입니다. 최대 길이는 200자입니다. 결제를 식별하는 역할로, 중복되지 않는 고유한 값입니다.${lineBreakFromMD}
     결제 데이터 관리를 위해 반드시 저장해야 합니다. 결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     결제 승인, 결제 조회, 결제 취소 API에 사용합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(10)
  @MaxLength(200)
  paymentKey: TTossSettlementPaymentKey;
}

export class TossSettlementTransactionKeyDto
  implements ITossSettlementTransactionKeyDto
{
  @ApiProperty({
    description: `거래의 키 값입니다. 한 결제 건의 승인 거래와 취소 거래를 구분하는 데 사용됩니다. 최대 길이는 64자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(64)
  transactionKey: TTossSettlementTransactionKey;
}

export class TossSettlementOrderIdDto implements ITossSettlementOrderIdDto {
  @ApiProperty({
    description: `주문 ID 입니다. 최소 길이는 6자, 최대 길이는 64자입니다.${lineBreakFromMD}
     주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용합니다.
     ${lineBreakFromMD}결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(64)
  orderId: TTossSettlementOrderId;
}

export class TossSettlementCurrencyDto implements ITossSettlementCurrencyDto {
  @ApiProperty({
    description: `결제할 때 사용한 통화입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  currency: TTossSettlementCurrency;
}

export class TossSettlementMethodDto implements ITossSettlementMethodDto {
  @ApiProperty({
    description: `결제수단입니다.${lineBreakFromMD}
    카드, 가상계좌, 간편결제, 휴대폰, 계좌이체, 문화상품권, 도서문화상품권, 게임문화상품권 중 하나입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  method: TTossSettlementMethod;
}

export class TossSettlementAmountDto implements ITossSettlementAmountDto {
  @ApiProperty({
    description: `결제한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  amount: TTossSettlementAmount;
}

export class TossSettlementInterestFeeDto
  implements ITossSettlementInterestFeeDto
{
  @ApiProperty({
    description: `할부 수수료 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  interestFee: TTossSettlementInterestFee;
}

export class TossSettlementFeesDto implements ITossSettlementFeesDto {
  @ApiProperty({
    description: `결제 수수료의 상세 정보입니다. 수수료 상세 정보가 담긴 객체가 배열로 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @ValidateNested({ each: true })
  fees: TTossSettlementFees;
}

export class TossSettlementSupplyAmountDto
  implements ITossSettlementSupplyAmountDto
{
  @ApiProperty({
    description: `결제 수수료의 공급가액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  supplyAmount: TTossSettlementSupplyAmount;
}

export class TossSettlementVatDto implements ITossSettlementVatDto {
  @ApiProperty({
    description: `결제 수수료 부가세입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  vat: TTossSettlementVat;
}

export class TossSettlementPayOutAmountDto
  implements ITossSettlementPayOutAmountDto
{
  @ApiProperty({
    description: `지급 금액입니다. 결제 금액 ${generateLink(
      'amount',
      'https://docs.tosspayments.com/reference#paymentsettlementdto-amount',
    )}에서 수수료인 ${generateLink(
      'fee',
      'https://docs.tosspayments.com/reference#paymentsettlementdto-feesfee',
    )}를 제외한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  payOutAmount: TTossSettlementPayOutAmount;
}

export class TossSettlementApprovedAtDto
  implements ITossSettlementApprovedAtDto
{
  @ApiProperty({
    description: `거래가 승인된 시점의 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.${lineBreakFromMD}
(e.g. 2022-01-01T00:00:00+09:00)${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  approvedAt: TTossSettlementApprovedAt;
}

export class TossSettlementSoldDateDto implements ITossSettlementSoldDateDto {
  @ApiProperty({
    description: `지급 금액의 ${generateLink(
      '정산',
      'https://docs.tosspayments.com/resources/glossary/settlement',
    )} 기준이 되는 정산 매출일입니다.${lineBreakFromMD}
상점의 정산 주기에 따라 달라집니다. yyyy-MM-dd 형식입니다. (e.g. 2022-01-01)${lineBreakFromMD}
* ${generateLink(
      '정산 기록 조회하기',
      'https://docs.tosspayments.com/common/apis/settlements#%EC%A0%95%EC%82%B0-%EC%A1%B0%ED%9A%8C-%EA%B8%B0%EC%A4%80-%EC%9D%B4%ED%95%B4%ED%95%98%EA%B8%B0',
    )}에서 정산 지급일을 더 자세히 설명합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  soldDate: TTossSettlementSoldDate;
}

export class TossSettlementPaidOutDateDto
  implements ITossSettlementPaidOutDateDto
{
  @ApiProperty({
    description: `지급 금액을 상점에 지급할 ${generateLink(
      '정산',
      'https://docs.tosspayments.com/resources/glossary/settlement',
    )} 지급일입니다.${lineBreakFromMD}
상점의 정산 기준일과 정산 주기에 따라 달라집니다. yyyy-MM-dd 형식입니다. (e.g. 2022-01-01)${lineBreakFromMD}
* ${generateLink(
      '정산 기록 조회하기',
      'https://docs.tosspayments.com/common/apis/settlements#%EC%A0%95%EC%82%B0-%EC%A1%B0%ED%9A%8C-%EA%B8%B0%EC%A4%80-%EC%9D%B4%ED%95%B4%ED%95%98%EA%B8%B0',
    )}에서 정산 지급일을 더 자세히 설명합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  paidOutDate: TTossSettlementPaidOutDate;
}

export class TossSettlementCardDto implements ITossSettlementCardDto {
  @ApiProperty({
    description: `${generateLink(
      '카드',
      'https://docs.tosspayments.com/resources/glossary/card',
    )}로 결제하면 제공되는 카드 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  card: TTossSettlementCard;
}

export class TossSettlementEasyPayDto implements ITossSettlementEasyPayDto {
  @ApiProperty({
    description: `${generateLink(
      '간편결제',
      'https://docs.tosspayments.com/resources/glossary/easypay',
    )} 정보입니다.${lineBreakFromMD}
     고객이 선택한 결제수단에 따라 amount, discountAmount가 달라집니다.${lineBreakFromMD}
     간편결제 응답 확인 가이드를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  easyPay: TTossSettlementEasyPay;
}

export class TossSettlementGiftCertificateDto
  implements ITossSettlementGiftCertificateDto
{
  @ApiProperty({
    description: `${generateLink(
      '상품권',
      'https://docs.tosspayments.com/resources/glossary/gift-certificate',
    )}으로 결제하면 제공되는 상품권 결제 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossGiftCertificateDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  giftCertificate: TTossSettlementGiftCertificate;
}

export class TossSettlementMobilePhoneDto
  implements ITossSettlementMobilePhoneDto
{
  @ApiProperty({
    description: `결제에 사용한 휴대폰 번호입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossMobilePhoneDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  mobilePhone: TTossSettlementMobilePhone;
}

export class TossSettlementTransferDto implements ITossSettlementTransferDto {
  @ApiProperty({
    description: `${generateLink(
      '계좌이체',
      'https://docs.tosspayments.com/resources/glossary/transfer-payment',
    )}로 결제했을 때 이체 정보가 담기는 객체입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossTransferDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  transfer: TTossSettlementTransfer;
}

export class TossSettlementVirtualAccountDto
  implements ITossSettlementVirtualAccountDto
{
  @ApiProperty({
    description: `${generateLink(
      '가상계좌',
      'https://docs.tosspayments.com/resources/glossary/virtual-account',
    )}로 결제하면 제공되는 가상계좌 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossVirtualAccountDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  virtualAccount: TTossSettlementVirtualAccount;
}

export class TossSettlementCancelDto implements ITossSettlementCancelDto {
  @ApiProperty({
    description: `결제 취소 이력이 담기는 객체입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: () => [TossCancelPaymentDto],
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  cancel: TTossSettlementCancel;
}
export class TossSettlementDto implements ITossSettlementDto {
  @ApiProperty({
    description: `상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(14)
  mid: TTossSettlementMId;
  @ApiProperty({
    description: `결제의 키 값입니다. 최대 길이는 200자입니다. 결제를 식별하는 역할로, 중복되지 않는 고유한 값입니다.${lineBreakFromMD}
     결제 데이터 관리를 위해 반드시 저장해야 합니다. 결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     결제 승인, 결제 조회, 결제 취소 API에 사용합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(10)
  @MaxLength(200)
  paymentKey: TTossSettlementPaymentKey;
  @ApiProperty({
    description: `거래의 키 값입니다. 한 결제 건의 승인 거래와 취소 거래를 구분하는 데 사용됩니다. 최대 길이는 64자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(64)
  transactionKey: TTossSettlementTransactionKey;
  @ApiProperty({
    description: `주문 ID 입니다. 최소 길이는 6자, 최대 길이는 64자입니다.${lineBreakFromMD}
     주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용합니다.
     ${lineBreakFromMD}결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(64)
  orderId: TTossSettlementOrderId;
  @ApiProperty({
    description: `결제할 때 사용한 통화입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  currency: TTossSettlementCurrency;
  @ApiProperty({
    description: `결제수단입니다.${lineBreakFromMD}
    카드, 가상계좌, 간편결제, 휴대폰, 계좌이체, 문화상품권, 도서문화상품권, 게임문화상품권 중 하나입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  method: TTossSettlementMethod;
  @ApiProperty({
    description: `결제한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  amount: TTossSettlementAmount;
  @ApiProperty({
    description: `할부 수수료 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  interestFee: TTossSettlementInterestFee;
  @ApiProperty({
    description: `결제 수수료의 상세 정보입니다. 수수료 상세 정보가 담긴 객체가 배열로 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @ValidateNested({ each: true })
  fees: TTossSettlementFees;
  @ApiProperty({
    description: `결제 수수료의 공급가액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  supplyAmount: TTossSettlementSupplyAmount;
  @ApiProperty({
    description: `결제 수수료 부가세입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  vat: TTossSettlementVat;
  @ApiProperty({
    description: `지급 금액입니다. 결제 금액 ${generateLink(
      'amount',
      'https://docs.tosspayments.com/reference#paymentsettlementdto-amount',
    )}에서 수수료인 ${generateLink(
      'fee',
      'https://docs.tosspayments.com/reference#paymentsettlementdto-feesfee',
    )}를 제외한 금액입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  payOutAmount: TTossSettlementPayOutAmount;
  @ApiProperty({
    description: `거래가 승인된 시점의 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.${lineBreakFromMD}
(e.g. 2022-01-01T00:00:00+09:00)${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  approvedAt: TTossSettlementApprovedAt;
  @ApiProperty({
    description: `지급 금액의 ${generateLink(
      '정산',
      'https://docs.tosspayments.com/resources/glossary/settlement',
    )} 기준이 되는 정산 매출일입니다.${lineBreakFromMD}
상점의 정산 주기에 따라 달라집니다. yyyy-MM-dd 형식입니다. (e.g. 2022-01-01)${lineBreakFromMD}
* ${generateLink(
      '정산 기록 조회하기',
      'https://docs.tosspayments.com/common/apis/settlements#%EC%A0%95%EC%82%B0-%EC%A1%B0%ED%9A%8C-%EA%B8%B0%EC%A4%80-%EC%9D%B4%ED%95%B4%ED%95%98%EA%B8%B0',
    )}에서 정산 지급일을 더 자세히 설명합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  soldDate: TTossSettlementSoldDate;
  @ApiProperty({
    description: `지급 금액을 상점에 지급할 ${generateLink(
      '정산',
      'https://docs.tosspayments.com/resources/glossary/settlement',
    )} 지급일입니다.${lineBreakFromMD}
상점의 정산 기준일과 정산 주기에 따라 달라집니다. yyyy-MM-dd 형식입니다. (e.g. 2022-01-01)${lineBreakFromMD}
* ${generateLink(
      '정산 기록 조회하기',
      'https://docs.tosspayments.com/common/apis/settlements#%EC%A0%95%EC%82%B0-%EC%A1%B0%ED%9A%8C-%EA%B8%B0%EC%A4%80-%EC%9D%B4%ED%95%B4%ED%95%98%EA%B8%B0',
    )}에서 정산 지급일을 더 자세히 설명합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  paidOutDate: TTossSettlementPaidOutDate;
  @ApiProperty({
    description: `${generateLink(
      '카드',
      'https://docs.tosspayments.com/resources/glossary/card',
    )}로 결제하면 제공되는 카드 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossCardDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  card: TTossSettlementCard;
  @ApiProperty({
    description: `${generateLink(
      '간편결제',
      'https://docs.tosspayments.com/resources/glossary/easypay',
    )} 정보입니다.${lineBreakFromMD}
     고객이 선택한 결제수단에 따라 amount, discountAmount가 달라집니다.${lineBreakFromMD}
     간편결제 응답 확인 가이드를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossEasyPayDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  easyPay: TTossSettlementEasyPay;
  @ApiProperty({
    description: `${generateLink(
      '상품권',
      'https://docs.tosspayments.com/resources/glossary/gift-certificate',
    )}으로 결제하면 제공되는 상품권 결제 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossGiftCertificateDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  giftCertificate: TTossSettlementGiftCertificate;
  @ApiProperty({
    description: `결제에 사용한 휴대폰 번호입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossMobilePhoneDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  mobilePhone: TTossSettlementMobilePhone;
  @ApiProperty({
    description: `${generateLink(
      '계좌이체',
      'https://docs.tosspayments.com/resources/glossary/transfer-payment',
    )}로 결제했을 때 이체 정보가 담기는 객체입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossTransferDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  transfer: TTossSettlementTransfer;
  @ApiProperty({
    description: `${generateLink(
      '가상계좌',
      'https://docs.tosspayments.com/resources/glossary/virtual-account',
    )}로 결제하면 제공되는 가상계좌 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: TossVirtualAccountDto,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  virtualAccount: TTossSettlementVirtualAccount;
  @ApiProperty({
    description: `결제 취소 이력이 담기는 객체입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#%EC%A0%95%EC%82%B0',
     )}`,
    required: true,
    nullable: true,
    type: () => [TossCancelPaymentDto],
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  cancel: TTossSettlementCancel;
}
