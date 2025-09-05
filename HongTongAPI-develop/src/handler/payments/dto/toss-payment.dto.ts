import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { TossCancelPaymentDto } from './toss-cancel-payment.dto';
import { TossCardDto } from './toss-card.dto';
import { TossVirtualAccountDto } from './toss-virtual-account.dto';
import {
  ISO3166Alpha2Type,
  ITossPaymentApprovedAtDto,
  ITossPaymentBalanceAmountDto,
  ITossPaymentCancelsDto,
  ITossPaymentCardDto,
  ITossPaymentCashReceiptDto,
  ITossPaymentCashReceiptsDto,
  ITossPaymentCultureExpenseDto,
  ITossPaymentCurrencyDto,
  ITossPaymentDiscountDto,
  ITossPaymentDto,
  ITossPaymentGiftCertificateDto,
  ITossPaymentIsPartialCancelableDto,
  ITossPaymentLastTransactionKeyDto,
  ITossPaymentMethodDto,
  ITossPaymentMIdDto,
  ITossPaymentMobilePhoneDto,
  ITossPaymentOrderIdDto,
  ITossPaymentOrderNameDto,
  ITossPaymentPaymentKeyDto,
  ITossPaymentRequestedAtDto,
  ITossPaymentSecretDto,
  ITossPaymentStatusDto,
  ITossPaymentSuppliedAmountDto,
  ITossPaymentTaxExemptionAmountDto,
  ITossPaymentTaxFreeAmountDto,
  ITossPaymentTotalAmountDto,
  ITossPaymentTypeDto,
  ITossPaymentUseEscrowDto,
  ITossPaymentVATDto,
  ITossPaymentVersionDto,
  ITossVirtualAccountDto,
  TossPaymentCountryRecord,
  TossPaymentMethodType,
  TossPaymentStatusType,
  TTossPaymentType,
} from '../constants/toss-payment-type-constants';
import { TossMobilePhoneDto } from './toss-mobile-phone.dto';
import { TossGiftCertificateDto } from './toss-gift-certificate.dto';
import { TossTransferDto } from './toss-transfer.dto';
import { TossReceiptDto } from './toss-receipt.dto';
import { TossCheckoutDto } from './toss-checkout.dto';
import { TossEasyPayDto } from './toss-easypay.dto';
import { TossFailureDto } from './toss-failure.dto';
import {
  TossCashReceiptDto,
  TossCashReceiptInPaymentDto,
} from './toss-cash-receipt.dto';
import { TossDiscountDto } from './toss-discount.dto';

export const TossPaymentTypes: Record<TTossPaymentType, any> = Object.freeze({
  NORMAL: '',
  BILLING: '',
  BRANDPAY: '',
});
export const TossPaymentStatusTypes: Record<TossPaymentStatusType, any> =
  Object.freeze({
    READY: '',
    IN_PROGRESS: '',
    EXPIRED: '',
    DONE: '',
    ABORTED: '',
    CANCELED: '',
    PARTIAL_CANCELED: '',
  });

export class TossPaymentVersionDto implements ITossPaymentVersionDto {
  @ApiProperty({
    description: `Toss Payment 객체 버전 Dto 인터페이스. ISO 8601 Date String 중 yyyy-MM-dd 포맷 2022-06-08 버전부터 사용.${lineBreakFromMD}
     이전 버전의 경우는 시멘틱 버저닝룰.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  version: string;
}

export class TossPaymentPaymentKeyDto implements ITossPaymentPaymentKeyDto {
  @ApiProperty({
    description: `Toss Payment 객체의 결제의 키 값입니다. 최대 길이는 200자입니다. 결제를 식별하는 역할로, 중복되지 않는 고유한 값입니다.${lineBreakFromMD}
     결제 데이터 관리를 위해 반드시 저장해야 합니다. 결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     결제 승인, 결제 조회, 결제 취소 API에 사용합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(10)
  @MaxLength(200)
  paymentKey: string;
}

export class TossPaymentTypeDto implements ITossPaymentTypeDto {
  @IsString()
  @IsIn(Object.keys(TossPaymentTypes))
  type: TTossPaymentType;
}

export class TossPaymentOrderIdDto implements ITossPaymentOrderIdDto {
  @IsString()
  @MinLength(6)
  @MaxLength(64)
  orderId: string;
}

export class TossPaymentOrderNameDto implements ITossPaymentOrderNameDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  orderName: string;
}

export class TossPaymentMIdDto implements ITossPaymentMIdDto {
  @IsString()
  @MinLength(1)
  @MaxLength(14)
  mId: string;
}

export class TossPaymentCurrencyDto implements ITossPaymentCurrencyDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  currency: string;
}

export class TossPaymentMethodDto implements ITossPaymentMethodDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  method: TossPaymentMethodType;
}

export class TossPaymentTotalAmountDto implements ITossPaymentTotalAmountDto {
  @IsNumber()
  @Min(1000)
  totalAmount: number;
}

export class TossPaymentBalanceAmountDto
  implements ITossPaymentBalanceAmountDto
{
  @IsNumber()
  @Min(1000)
  balanceAmount: number;
}

export class TossPaymentStatusDto implements ITossPaymentStatusDto {
  @IsString()
  status: TossPaymentStatusType;
}

export class TossPaymentRequestedAtDto implements ITossPaymentRequestedAtDto {
  @IsDateString()
  requestedAt: string;
}

export class TossPaymentApprovedAtDto implements ITossPaymentApprovedAtDto {
  @IsDateString()
  approvedAt: string;
}

export class TossPaymentUseEscrowDto implements ITossPaymentUseEscrowDto {
  @IsBoolean()
  useEscrow: boolean;
}

export class TossPaymentLastTransactionKeyDto
  implements ITossPaymentLastTransactionKeyDto
{
  @IsString()
  @ValidateIf((object, value) => value !== null)
  lastTransactionKey: string | null;
}

export class TossPaymentSuppliedAmountDto
  implements ITossPaymentSuppliedAmountDto
{
  @IsNumber()
  @Min(1000)
  suppliedAmount: number;
}

export class TossPaymentVATDto implements ITossPaymentVATDto {
  @IsNumber()
  @Min(1)
  vat: number;
}

export class TossPaymentCultureExpenseDto
  implements ITossPaymentCultureExpenseDto
{
  @IsBoolean()
  cultureExpense: boolean;
}

export class TossPaymentTaxFreeAmountDto
  implements ITossPaymentTaxFreeAmountDto
{
  @IsNumber()
  @Min(0)
  taxFreeAmount: number;
}

export class TossPaymentTaxExemptionAmountDto
  implements ITossPaymentTaxExemptionAmountDto
{
  @IsInt()
  @Min(0)
  taxExemptionAmount: number;
}

export class TossPaymentCancelsDto implements ITossPaymentCancelsDto {
  @ValidateNested({ each: true })
  @ValidateIf((object, value) => value !== null)
  cancels: Array<TossCancelPaymentDto> | null;
}

export class TossPaymentIsPartialCancelableDto
  implements ITossPaymentIsPartialCancelableDto
{
  @IsBoolean()
  isPartialCancelable: boolean;
}

export class TossPaymentCardDto implements ITossPaymentCardDto {
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  card: TossCardDto | null;
}

export class TossPaymentVirtualAccountDto implements ITossVirtualAccountDto {
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  virtualAccount: TossVirtualAccountDto | null;
}

export class TossPaymentSecretDto implements ITossPaymentSecretDto {
  @IsString()
  @ValidateIf((object, value) => value !== null)
  secret: string | null;
}

export class TossPaymentMobilePhoneDto implements ITossPaymentMobilePhoneDto {
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  mobilePhone: TossMobilePhoneDto | null;
}

export class TossPaymentGiftCertificateDto
  implements ITossPaymentGiftCertificateDto
{
  @ApiProperty({
    description: `${generateLink(
      '상품권',
      'https://docs.tosspayments.com/resources/glossary/gift-certificate',
    )}으로 결제하면 제공되는 상품권 결제 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  giftCertificate: TossGiftCertificateDto | null;
}

export class TossPaymentCashReceiptDto implements ITossPaymentCashReceiptDto {
  @ApiProperty({
    description: `${generateLink(
      '현금영수증',
      'https://docs.tosspayments.com/resources/glossary/cash-receipt',
    )} 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  cashReceipt: TossCashReceiptInPaymentDto | null;
}

export class TossPaymentCashReceiptsDto implements ITossPaymentCashReceiptsDto {
  @ApiProperty({
    description: `${generateLink(
      '현금영수증',
      'https://docs.tosspayments.com/resources/glossary/cash-receipt',
    )} 발행 및 취소 이력이 담기는 배열로 순서가 보장되지 않습니다. 예를 들어 결제 후 부분 취소가 여러 번 일어나면 모든 결제 및 부분 취소 건에 대한 현금영수증을 담고 있습니다. 계좌이체는 결제 즉시 현금영수증 정보를 확인할 수 있습니다.${lineBreakFromMD}
가상계좌는 고객이 입금을 완료하면 현금영수증 정보를 확인할 수 있습니다.${lineBreakFromMD}
* 결제가 이미 승인된 후 ${generateLink(
      '현금영수증 발급 요청 API',
      'https://docs.tosspayments.com/reference#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD',
    )}로 발급한 현금영수증은 먼저 처리된 결제 정보와 연결되지 않아 값이 null입니다. ${generateLink(
      '현금영수증 조회 API',
      'https://docs.tosspayments.com/common/apis/cash-receipt',
    )}로 조회해주세요.${lineBreakFromMD}
자세한 내용은 ${generateLink(
      '현금영수증 발급 및 취소 가이드',
      'https://docs.tosspayments.com/reference#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EC%A1%B0%ED%9A%8C',
    )}에서 확인해주세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested({ each: true })
  @ValidateIf((object, value) => value !== null)
  cashReceipts: Array<TossCashReceiptDto> | null;
}

export class TossPaymentDiscountDto implements ITossPaymentDiscountDto {
  @ApiProperty({
    description: `카드사의 즉시 할인 프로모션 정보입니다. 즉시 할인 프로모션이 적용됐을 때만 생성됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  discount: TossDiscountDto | null;
}
export class TossPaymentDto implements ITossPaymentDto {
  @ApiProperty({
    description: `카드사의 즉시 할인 프로모션 정보입니다. 즉시 할인 프로모션이 적용됐을 때만 생성됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  discount: TossDiscountDto | null;
  @ApiProperty({
    description: `${generateLink(
      '현금영수증',
      'https://docs.tosspayments.com/resources/glossary/cash-receipt',
    )} 발행 및 취소 이력이 담기는 배열로 순서가 보장되지 않습니다. 예를 들어 결제 후 부분 취소가 여러 번 일어나면 모든 결제 및 부분 취소 건에 대한 현금영수증을 담고 있습니다. 계좌이체는 결제 즉시 현금영수증 정보를 확인할 수 있습니다.${lineBreakFromMD}
가상계좌는 고객이 입금을 완료하면 현금영수증 정보를 확인할 수 있습니다.${lineBreakFromMD}
* 결제가 이미 승인된 후 ${generateLink(
      '현금영수증 발급 요청 API',
      'https://docs.tosspayments.com/reference#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD',
    )}로 발급한 현금영수증은 먼저 처리된 결제 정보와 연결되지 않아 값이 null입니다. ${generateLink(
      '현금영수증 조회 API',
      'https://docs.tosspayments.com/common/apis/cash-receipt',
    )}로 조회해주세요.${lineBreakFromMD}
자세한 내용은 ${generateLink(
      '현금영수증 발급 및 취소 가이드',
      'https://docs.tosspayments.com/reference#%ED%98%84%EA%B8%88%EC%98%81%EC%88%98%EC%A6%9D-%EC%A1%B0%ED%9A%8C',
    )}에서 확인해주세요.${lineBreakFromMD}
${lineBreakFromMD}${generateLink(
      'Reference Link',
      'https://docs.tosspayments.com/reference',
    )}`,
    required: true,
    nullable: true,
    type: [TossCashReceiptDto],
  })
  @ValidateNested({ each: true })
  @ValidateIf((object, value) => value !== null)
  cashReceipts: TossCashReceiptDto[] | null;
  @ApiProperty({
    description: `${generateLink(
      '현금영수증',
      'https://docs.tosspayments.com/resources/glossary/cash-receipt',
    )} 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  cashReceipt: TossCashReceiptInPaymentDto | null;
  @ApiProperty({
    description: `결제 승인에 실패하면 응답으로 받는 ${generateLink(
      '에러 객체',
      'https://docs.tosspayments.com/reference/using-api/response#%EC%97%90%EB%9F%AC-%EA%B0%9D%EC%B2%B4',
    )}입니다. 실패한 ${generateLink(
      '결제를 조회',
      'https://docs.tosspayments.com/reference#paymentkey%EB%A1%9C-%EA%B2%B0%EC%A0%9C-%EC%A1%B0%ED%9A%8C',
    )}할 때 확인할 수 있습니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  failure: TossFailureDto | null;
  @ApiProperty({
    description: `결제한 국가입니다. ${generateLink(
      'ISO-3166의 두 자리 국가 코드',
      'https://ko.wikipedia.org/wiki/ISO_3166-1_alpha-2',
    )} 형식입니다.${lineBreakFromMD}
    정의되어 있는 카드사 코드와 이름은 아래 표와 같습니다.${lineBreakFromMD}
${generateGFMTable([['코드'], Object.keys(TossPaymentCountryRecord)])}
${generateLink('Reference Link', 'https://docs.tosspayments.com/reference')}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossPaymentCountryRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentCountryRecord))
  country: ISO3166Alpha2Type;
  @ApiProperty({
    description: `${generateLink(
      '간편결제',
      'https://docs.tosspayments.com/resources/glossary/easypay',
    )} 정보입니다.${lineBreakFromMD}
     고객이 선택한 결제수단에 따라 amount, discountAmount가 달라집니다.${lineBreakFromMD}
     간편결제 응답 확인 가이드를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  easyPay: TossEasyPayDto | null;
  @ApiProperty({
    description: `결제창 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  checkout: TossCheckoutDto | null;
  @ApiProperty({
    description: `발행된 영수증 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  receipt: TossReceiptDto | null;
  @ApiProperty({
    description: `${generateLink(
      '계좌이체',
      'https://docs.tosspayments.com/resources/glossary/transfer-payment',
    )}로 결제했을 때 이체 정보가 담기는 객체입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  transfer: TossTransferDto | null;
  @ApiProperty({
    description: `${generateLink(
      '상품권',
      'https://docs.tosspayments.com/resources/glossary/gift-certificate',
    )}으로 결제하면 제공되는 상품권 결제 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  giftCertificate: TossGiftCertificateDto | null;
  @ApiProperty({
    description: `가상계좌 웹훅이 정상적인 요청인지 검증하는 값입니다.${lineBreakFromMD}
    이 값이 ${generateLink(
      '가상계좌 웹훅 이벤트',
      'https://docs.tosspayments.com/common/webhook#%EC%9D%BC%EB%B0%98-%EA%B2%B0%EC%A0%9C---%EA%B0%80%EC%83%81%EA%B3%84%EC%A2%8C',
    )} 본문으로 돌아온 secret과 같으면 정상적인 요청입니다.${lineBreakFromMD}
    최대 길이는 50자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @IsString()
  @MaxLength(50)
  @ValidateIf((object, value) => value !== null)
  secret: string | null;
  @ApiProperty({
    description: `결제에 사용한 휴대폰 번호입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  mobilePhone: TossMobilePhoneDto | null;
  @ApiProperty({
    description: `결제 승인이 일어난 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.${lineBreakFromMD}
(e.g. 2022-01-01T00:00:00+09:00)${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  approvedAt: string;
  @ApiProperty({
    description: `취소할 수 있는 금액(잔고)입니다.${lineBreakFromMD}
    이 값은 결제 취소나 부분 취소가 되고 나서 남은 값입니다.${lineBreakFromMD}
    결제 상태 변화에 따라 vat, suppliedAmount, taxFreeAmount, taxExemptionAmount와 함께 값이 변합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @Min(1000)
  balanceAmount: number;
  @ApiProperty({
    description: `${generateLink(
      '카드',
      'https://docs.tosspayments.com/resources/glossary/card',
    )}로 결제하면 제공되는 카드 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  card: TossCardDto | null;
  @ApiProperty({
    description: `문화비(도서, 공연 티켓, 박물관·미술관 입장권 등) 지출 여부입니다.${lineBreakFromMD}
     ${generateLink(
       '계좌 이체',
       'https://docs.tosspayments.com/resources/glossary/transfer-payment',
     )}, ${generateLink(
      '가상 계좌',
      'https://docs.tosspayments.com/resources/glossary/virtual-account',
    )} 결제에만 적용됩니다.${lineBreakFromMD}
* 카드 결제는 항상 false로 돌아옵니다. 카드 결제 문화비는 카드사에 ${generateLink(
      '문화비 소득공제 전용 가맹점번호',
      'https://www.culture.go.kr/deduction/companyGuide.do',
    )}로 등록하면 자동으로 처리됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  cultureExpense: boolean;
  @ApiProperty({
    description: `결제할 때 사용한 통화입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  currency: string;
  @ApiProperty({
    description: `마지막 거래의 키 값입니다.${lineBreakFromMD}
    한 결제 건의 승인 거래와 취소 거래를 구분하는 데 사용됩니다.${lineBreakFromMD}
    예를 들어 결제 승인 후 부분 취소를 두 번 했다면 마지막 부분 취소 거래의 키 값이 할당됩니다.${lineBreakFromMD}
    최대 길이는 64자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @ValidateIf((object, value) => value !== null)
  lastTransactionKey: string | null;
  @ApiProperty({
    description: `상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(14)
  mId: string;
  @ApiProperty({
    description: `결제수단입니다.${lineBreakFromMD}
    카드, 가상계좌, 간편결제, 휴대폰, 계좌이체, 문화상품권, 도서문화상품권, 게임문화상품권 중 하나입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  method: TossPaymentMethodType;
  @ApiProperty({
    description: `주문 ID입니다. 최소 길이는 6자, 최대 길이는 64자입니다.${lineBreakFromMD}
    주문한 결제를 식별하는 역할로, 결제를 요청할 때 가맹점에서 만들어서 사용한 값입니다.${lineBreakFromMD}
    결제 데이터 관리를 위해 반드시 저장해야 합니다.${lineBreakFromMD}
    중복되지 않는 고유한 값을 발급해야 합니다. 결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(6)
  @MaxLength(64)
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
  @MinLength(1)
  @MaxLength(100)
  orderName: string;
  @ApiProperty({
    description: `Toss Payment 객체의 결제의 키 값입니다. 최대 길이는 200자입니다. 결제를 식별하는 역할로, 중복되지 않는 고유한 값입니다.${lineBreakFromMD}
     결제 데이터 관리를 위해 반드시 저장해야 합니다. 결제 상태가 변해도 값이 유지됩니다.${lineBreakFromMD}
     결제 승인, 결제 조회, 결제 취소 API에 사용합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(10)
  @MaxLength(200)
  paymentKey: string;
  @ApiProperty({
    description: `결제가 일어난 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다.${lineBreakFromMD}
(e.g. 2022-01-01T00:00:00+09:00)${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  requestedAt: string;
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
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentStatusTypes))
  status: TossPaymentStatusType;
  @ApiProperty({
    description: `공급가액입니다. 결제 취소 및 부분 취소가 되면 공급가액도 일부 취소되어 값이 바뀝니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @Min(1000)
  suppliedAmount: number;
  @ApiProperty({
    description: `과세를 제외한 결제 금액(컵 보증금 등)입니다.${lineBreakFromMD}
    이 값은 결제 취소 및 부분 취소가 되면 과세 제외 금액도 일부 취소되어 값이 바뀝니다.${lineBreakFromMD}
* 과세 제외 금액이 있는 카드 결제는 부분 취소가 안 됩니다.${lineBreakFromMD}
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
    description: `결제 금액 중 면세 금액입니다. 결제 취소 및 부분 취소가 되면 면세 금액도 일부 취소되어 값이 바뀝니다.${lineBreakFromMD}
* 일반 상점일 때는 면세 금액으로 0이 돌아옵니다. 면세 상점, 복합 과세 상점일 때만 면세 금액이 돌아옵니다.${lineBreakFromMD}
 더 자세한 내용은 ${generateLink(
   '세금 처리하기',
   'https://docs.tosspayments.com/common/tax',
 )}에서 살펴보세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @Min(0)
  taxFreeAmount: number;
  @ApiProperty({
    description: `총 결제 금액입니다. 결제가 취소되는 등 결제 상태가 변해도 최초에 결제된 결제 금액으로 유지됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @Min(1000)
  totalAmount: number;
  @ApiProperty({
    description: `${generateLink(
      '에스크로',
      'https://docs.tosspayments.com/resources/glossary/escrow',
    )} 사용 여부입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  useEscrow: boolean;
  @ApiProperty({
    description: `부가세입니다. 결제 취소 및 부분 취소가 되면 부가세도 일부 취소되어 값이 바뀝니다.${lineBreakFromMD}
    (결제 금액 amount - 면세 금액 taxFreeAmount) / 11 후 소수점 첫째 자리에서 반올림해서 계산합니다.${lineBreakFromMD}
(e.g. 결제 금액이 10,000원이고, 면세 금액이 3,000원이라면 부가세는 (10000-3000)/11 = 636.3636..을 반올림한 값 636원입니다.)${lineBreakFromMD}
더 자세한 내용은 ${generateLink(
      '세금 처리하기',
      'https://docs.tosspayments.com/common/tax',
    )}에서 살펴보세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @Min(1)
  vat: number;
  @ApiProperty({
    description: `Toss Payment 객체 버전 Dto 인터페이스. ISO 8601 Date String 중 yyyy-MM-dd 포맷 2022-06-08 버전부터 사용.${lineBreakFromMD}
     이전 버전의 경우는 시멘틱 버저닝룰.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  version: string;
  @ApiProperty({
    description: `결제 타입 정보입니다. NORMAL(일반결제), BILLING(자동결제), BRANDPAY(브랜드페이) 중 하나입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossPaymentTypes),
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentTypes))
  type: TTossPaymentType;
  @ApiProperty({
    description: `결제 취소 이력이 담기는 배열입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
    type: () => [TossCancelPaymentDto],
  })
  @ValidateNested({ each: true })
  @ValidateIf((object, value) => value !== null)
  cancels: Array<TossCancelPaymentDto> | null;
  @ApiProperty({
    description: `부분 취소 가능 여부입니다. 이 값이 false 이면 전액 취소만 가능합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isPartialCancelable: boolean;
  @ApiProperty({
    description: `${generateLink(
      '가상계좌',
      'https://docs.tosspayments.com/resources/glossary/virtual-account',
    )}로 결제하면 제공되는 가상계좌 관련 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: true,
  })
  @ValidateNested()
  @ValidateIf((object, value) => value !== null)
  virtualAccount: TossVirtualAccountDto | null;
}
