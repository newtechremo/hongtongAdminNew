import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  ITossCardAcquireCode,
  ITossCardAcquireStatus,
  ITossCardAmount,
  ITossCardApproveNo,
  ITossCardCardType,
  ITossCardDto,
  ITossCardInstallmentPlanMonths,
  ITossCardInterestPayer,
  ITossCardIsInterestFree,
  ITossCardIssuerCode,
  ITossCardOwnerType,
  ITossCardUseCardPoint,
  ITossDiscountCardBalance,
  ITossDiscountCardCompanyCode,
  ITossDiscountCardDiscountAmount,
  ITossDiscountCardDiscountCode,
  ITossDiscountCardDto,
  ITossDiscountCardDueDate,
  ITossDiscountCardMaximumPaymentAmount,
  ITossDiscountCardMinimumPaymentAmount,
  ITossInterestFreeCardCompanyCode,
  ITossInterestFreeCardDto,
  ITossInterestFreeCardDueDate,
  ITossInterestFreeCardInstallmentFreeMonths,
  ITossInterestFreeCardMinimumPaymentAmount,
  ITossNumber,
  TTossCardCode,
  TTossCardForeignTranslateEnglishRecord,
  TTossCardForeignTranslateKoreanRecord,
  TTossCardKoreanTranslateEnglishRecord,
  TTossCardKoreanTranslateKoreanRecord,
  TTossDiscountCardBalance,
  TTossDiscountCardDiscountAmount,
  TTossDiscountCardDiscountCode,
  TTossDiscountCardDueDate,
  TTossDiscountCardMaximumPaymentAmount,
  TTossDiscountCardMinimumPaymentAmount,
  TTossInterestFreeCardDueDate,
  TTossInterestFreeCardInstallmentFreeMonths,
  TTossInterestFreeCardMinimumPaymentAmount,
  TTossPaymentCardAcquireStatus,
  TTossPaymentCardOwnerType,
  TTossPaymentCardType,
  TTossPaymentInterestPayer,
} from '../constants/toss-card-constants';
import {
  ITossCardPromotionDiscountCards,
  ITossCardPromotionDto,
  ITossCardPromotionInterestFreeCards,
  TTossCardPromotionDiscountCards,
  TTossCardPromotionInterestFreeCards,
} from '../constants/toss-card-promotion-constants';

export const TossPaymentCardTypes: Record<TTossPaymentCardType, any> =
  Object.freeze({
    신용: '',
    체크: '',
    기프트: '',
    미확인: '',
  });
export const TossPaymentCardOwnerTypes: Record<TTossPaymentCardOwnerType, any> =
  Object.freeze({
    개인: '',
    법인: '',
    미확인: '',
  });
export const TossPaymentCardAcquireStatus: Record<
  TTossPaymentCardAcquireStatus,
  any
> = Object.freeze({
  READY: '',
  REQUEST: '',
  COMPLETED: '',
  CANCEL_REQUESTED: '',
  CANCELED: '',
});

export const TossPaymentInterestPayer: Record<TTossPaymentInterestPayer, any> =
  Object.freeze({
    BUYER: '',
    CARD_COMPANY: '',
    MERCHANT: '',
  });

export const TossCardForeignTranslateKorean: TTossCardForeignTranslateKoreanRecord =
  Object.freeze({
    '6D': '다이너스',
    '4M': '마스터',
    '3C': '유니온페이',
    '7A': '아메리칸 익스프레스',
    '4J': 'JCB',
    '4V': '비자',
  });
export const TossCardForeignTranslateEnglish: TTossCardForeignTranslateEnglishRecord =
  Object.freeze({
    '6D': 'DINERS',
    '4M': 'MASTER',
    '3C': 'UNIONPAY',
    '7A': 'AMEX',
    '4J': 'JCB',
    '4V': 'VISA',
  });
export const TossCardKoreanTranslateKorean: TTossCardKoreanTranslateKoreanRecord =
  Object.freeze({
    '3K': '기업비씨',
    '46': '광주',
    '71': '롯데',
    '30': '산업',
    '31': 'BC',
    '51': '삼성',
    '38': '새마을',
    '41': '신한',
    '62': '신협',
    '36': '씨티',
    '33': '우리',
    W1: '우리',
    '37': '우체국',
    '39': '저축',
    '35': '전북',
    '42': '제주',
    '15': '카카오뱅크',
    '3A': '케이뱅크',
    '24': '토스뱅크',
    '21': '하나',
    '61': '현대',
    '11': '국민',
    '91': '농협',
    '34': '수협',
  });
export const TossCardKoreanTranslateEnglish: TTossCardKoreanTranslateEnglishRecord =
  Object.freeze({
    '3K': 'IBK_BC',
    '46': 'GWANGJUBANK',
    '71': 'LOTTE',
    '30': 'KDBBANK',
    '31': 'BC',
    '51': 'SAMSUNG',
    '38': 'SAEMAUL',
    '41': 'SHINHAN',
    '62': 'SHINHYEOP',
    '36': 'CITI',
    '33': 'WOORI',
    W1: 'WOORI',
    '37': 'POST',
    '39': 'SAVINGBANK',
    '35': 'JEONBUKBANK',
    '42': 'JEJUBANK',
    '15': 'KAKAOBANK',
    '3A': 'KBANK',
    '24': 'TOSSBANK',
    '21': 'HANA',
    '61': 'HYUNDAI',
    '11': 'KOOKMIN',
    '91': 'NONGHYEOP',
    '34': 'SUHYEOP',
  });
export const TossCardIssuerCodes = Object.keys(
  TossCardForeignTranslateKorean,
).concat(Object.keys(TossCardKoreanTranslateKorean));

export class TossCardAmountDto implements ITossCardAmount {
  @IsNumber()
  @Min(0)
  amount: number;
}

export class TossCardIssuerCodeDto implements ITossCardIssuerCode {
  @IsString()
  @IsIn(TossCardIssuerCodes)
  issuerCode: TTossCardCode;
}

export class TossCardAcquireCodeDto implements ITossCardAcquireCode {
  @IsString()
  @IsIn(TossCardIssuerCodes)
  @ValidateIf((object, value) => value !== null)
  acquirerCode: TTossCardCode | null;
}

export class TossCardNumberDto implements ITossNumber {
  @IsString()
  @MaxLength(20)
  number: string;
}

export class TossCardInstallmentPlanMonthsDto
  implements ITossCardInstallmentPlanMonths
{
  @IsInt()
  @Min(0)
  installmentPlanMonths: number;
}

export class TossCardApproveNoDto implements ITossCardApproveNo {
  @IsString()
  @MaxLength(8)
  approveNo: string;
}

export class TossCardUseCardPointDto implements ITossCardUseCardPoint {
  @IsBoolean()
  useCardPoint: boolean;
}

export class TossCardCardTypeDto implements ITossCardCardType {
  @IsString()
  @IsIn(Object.keys(TossPaymentCardTypes))
  cardType: TTossPaymentCardType;
}

export class TossCardOwnerTypeDto implements ITossCardOwnerType {
  @IsString()
  @IsIn(Object.keys(TossPaymentCardOwnerTypes))
  ownerType: TTossPaymentCardOwnerType;
}

export class TossCardAcquireStatusDto implements ITossCardAcquireStatus {
  @IsString()
  @IsIn(Object.keys(TossPaymentCardAcquireStatus))
  acquireStatus: TTossPaymentCardAcquireStatus;
}

export class TossCardIsInterestFreeDto implements ITossCardIsInterestFree {
  @IsBoolean()
  isInterestFree: boolean;
}

export class TossCardInterestPayer implements ITossCardInterestPayer {
  @IsString()
  @IsIn(Object.keys(TossPaymentInterestPayer))
  @ValidateIf((object, value) => value !== null)
  interestPayer: TTossPaymentInterestPayer | null;
}

export class TossCardDto implements ITossCardDto {
  @ApiProperty({
    description: ` ${generateLink(
      '카드 결제',
      'https://docs.tosspayments.com/resources/glossary/card-payment',
    )}의 매입 상태입니다. 아래와 같은 상태 값을 가질 수 있습니다.${lineBreakFromMD}
- READY: 아직 매입 요청이 안 된 상태입니다.

- REQUESTED: 매입이 요청된 상태입니다.

- COMPLETED: 요청된 매입이 완료된 상태입니다.

- CANCEL_REQUESTED: 매입 취소가 요청된 상태입니다.

- CANCELED: 요청된 매입 취소가 완료된 상태입니다.${lineBreakFromMD}

     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentCardAcquireStatus))
  acquireStatus: TTossPaymentCardAcquireStatus;
  @ApiProperty({
    description: `${generateLink(
      '카드 매입사',
      'https://docs.tosspayments.com/resources/glossary/card#%EC%B9%B4%EB%93%9C-%EB%A7%A4%EC%9E%85%EC%82%AC%EC%99%80-%EB%B0%9C%EA%B8%89%EC%82%AC-%EC%9D%B4%ED%95%B4%ED%95%98%EA%B8%B0',
    )} 숫자 코드입니다. ${generateLink(
      '카드사 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%B9%B4%EB%93%9C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}${lineBreakFromMD}
     정의되어 있는 카드사 코드와 이름은 아래 표와 같습니다.
     ${generateGFMTable([
       ['코드', '카드사(한국어)', '카드사(영어)'],
       ...Object.values(TossCardIssuerCodes).map((code) => {
         if (TossCardKoreanTranslateKorean[code])
           return [
             code,
             TossCardKoreanTranslateKorean[code],
             TossCardKoreanTranslateEnglish[code],
           ];
         else
           return [
             code,
             TossCardForeignTranslateKorean[code],
             TossCardForeignTranslateEnglish[code],
           ];
       }),
     ])}`,
    required: true,
    nullable: false,
    enum: TossCardIssuerCodes,
  })
  @IsString()
  @IsIn(TossCardIssuerCodes)
  @ValidateIf((object, value) => value !== null)
  acquirerCode: TTossCardCode | null;
  @ApiProperty({
    description: `카드사에 결제 요청한 금액입니다. 즉시 할인 금액(discount.amount)이 포함됩니다.${lineBreakFromMD}
    * 간편결제에 등록된 카드로 결제했다면 ${generateLink(
      '간편결제 응답 확인 가이드',
      'https://docs.tosspayments.com/common/easypay-response',
    )}를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  @Min(0)
  amount: number;
  @ApiProperty({
    description: `카드사 승인 번호입니다. 최대 길이는 8자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(8)
  approveNo: string;
  @ApiProperty({
    description: `카드 종류입니다. ${lineBreakFromMD}
신용, 체크, 기프트, 미확인 중 하나입니다. 고객이 해외 카드로 결제했거나 간편결제의 결제 수단을 조합해서 결제했을 때 미확인으로 표시됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentCardTypes))
  cardType: TTossPaymentCardType;
  @ApiProperty({
    description: `할부 개월 수입니다. 일시불이면 0입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsInt()
  @Min(0)
  installmentPlanMonths: number;
  @ApiProperty({
    description: `할부가 적용된 결제에서 할부 수수료를 부담하는 주체입니다. BUYER, CARD_COMPANY, MERCHANT 중 하나입니다.${lineBreakFromMD}

- BUYER: 상품을 구매한 고객이 할부 수수료를 부담합니다. 일반적인 할부 결제입니다.

- CARD_COMPANY: 카드사에서 할부 수수료를 부담합니다. 무이자 할부 결제입니다.

- MERCHANT: 상점에서 할부 수수료를 부담합니다. 무이자 할부 결제입니다.
${lineBreakFromMD}

     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentInterestPayer))
  @ValidateIf((object, value) => value !== null)
  interestPayer: TTossPaymentInterestPayer | null;
  @ApiProperty({
    description: `무이자 할부의 적용 여부입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isInterestFree: boolean;
  @ApiProperty({
    description: `${generateLink(
      '카드 발급사',
      'https://docs.tosspayments.com/resources/glossary/card#%EC%B9%B4%EB%93%9C-%EB%A7%A4%EC%9E%85%EC%82%AC%EC%99%80-%EB%B0%9C%EA%B8%89%EC%82%AC-%EC%9D%B4%ED%95%B4%ED%95%98%EA%B8%B0',
    )} 숫자 코드입니다. ${generateLink(
      '카드사 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%B9%B4%EB%93%9C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}
     정의되어 있는 카드사 코드와 이름은 아래 표와 같습니다.${lineBreakFromMD}
     ${generateGFMTable([
       ['코드', '카드사(한국어)', '카드사(영어)'],
       ...Object.values(TossCardIssuerCodes).map((code) => {
         if (TossCardKoreanTranslateKorean[code])
           return [
             code,
             TossCardKoreanTranslateKorean[code],
             TossCardKoreanTranslateEnglish[code],
           ];
         else
           return [
             code,
             TossCardForeignTranslateKorean[code],
             TossCardForeignTranslateEnglish[code],
           ];
       }),
     ])}`,
    required: true,
    nullable: false,
    enum: TossCardIssuerCodes,
  })
  @IsString()
  @IsIn(TossCardIssuerCodes)
  issuerCode: TTossCardCode;
  @ApiProperty({
    description: `카드번호입니다. 번호의 일부는 마스킹 되어 있습니다. 최대 길이는 20자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(20)
  number: string;
  @ApiProperty({
    description: `카드의 소유자 타입입니다.${lineBreakFromMD}
 개인, 법인, 미확인 중 하나입니다. 고객이 해외 카드로 결제했거나 간편결제의 결제 수단을 조합해서 결제했을 때 미확인으로 표시됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossPaymentCardOwnerTypes))
  ownerType: TTossPaymentCardOwnerType;
  @ApiProperty({
    description: `카드사 포인트 사용 여부입니다.${lineBreakFromMD}
* 일반 카드사 포인트가 아닌, 특수한 포인트나 바우처를 사용하면 할부 개월 수가 변경되어 응답이 돌아오니 유의해주세요.${lineBreakFromMD}
${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  useCardPoint: boolean;
}

export class TossCardInBillingDto extends OmitType(TossCardDto, [
  'useCardPoint',
  'isInterestFree',
  'interestPayer',
  'approveNo',
  'amount',
  'acquireStatus',
]) {}

export class TossDiscountCardCompanyCodeDto
  implements ITossDiscountCardCompanyCode
{
  @ApiProperty({
    description: `카드사 숫자 코드입니다. ${generateLink(
      '카드사 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%B9%B4%EB%93%9C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
     )}${lineBreakFromMD}
     정의되어 있는 카드사 코드와 이름은 아래 표와 같습니다.
     ${generateGFMTable([
       ['코드', '카드사(한국어)', '카드사(영어)'],
       ...Object.values(TossCardIssuerCodes).map((code) => {
         if (TossCardKoreanTranslateKorean[code])
           return [
             code,
             TossCardKoreanTranslateKorean[code],
             TossCardKoreanTranslateEnglish[code],
           ];
         else
           return [
             code,
             TossCardForeignTranslateKorean[code],
             TossCardForeignTranslateEnglish[code],
           ];
       }),
     ])}`,
    required: true,
    nullable: false,
    enum: TossCardIssuerCodes,
  })
  @IsString()
  @IsIn(TossCardIssuerCodes)
  @ValidateIf((object, value) => value !== null)
  companyCode: TTossCardCode;
}

export class TossDiscountCardDiscountAmountDto
  implements ITossDiscountCardDiscountAmount
{
  @ApiProperty({
    description: `할인 금액입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  discountAmount: TTossDiscountCardDiscountAmount;
}

export class TossDiscountCardBalanceDto implements ITossDiscountCardBalance {
  @ApiProperty({
    description: `남은 프로모션 예산입니다. 값이 '0'이면 즉시 할인을 적용할 수 없습니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  balance: TTossDiscountCardBalance;
}

export class TossDiscountCardDiscountCodeDto
  implements ITossDiscountCardDiscountCode
{
  @ApiProperty({
    description: `즉시 할인 코드(카드사 고유 번호)로 결제할 때 함께 넘겨야 하는 값입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsString()
  discountCode: TTossDiscountCardDiscountCode;
}

export class TossDiscountCardDueDateDto implements ITossDiscountCardDueDate {
  @ApiProperty({
    description: `할인 종료일입니다. *yyyy-MM-dd* 형식입니다. 종료일의 *23:59:59*까지 행사가 유효합니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsString()
  dueDate: TTossDiscountCardDueDate;
}

export class TossDiscountCardMinimumPaymentAmountDto
  implements ITossDiscountCardMinimumPaymentAmount
{
  @ApiProperty({
    description: `즉시 할인을 적용할 수 있는 최소 결제 금액입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  minimumPaymentAmount: TTossDiscountCardMinimumPaymentAmount;
}

export class TossDiscountCardMaximumPaymentAmountDto
  implements ITossDiscountCardMaximumPaymentAmount
{
  @ApiProperty({
    description: `즉시 할인을 적용할 수 있는 최대 결제 금액입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  maximumPaymentAmount: TTossDiscountCardMaximumPaymentAmount;
}

export class TossDiscountCardDto implements ITossDiscountCardDto {
  @ApiProperty({
    description: `카드사 숫자 코드입니다. ${generateLink(
      '카드사 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%B9%B4%EB%93%9C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
     )}${lineBreakFromMD}
     정의되어 있는 카드사 코드와 이름은 아래 표와 같습니다.
     ${generateGFMTable([
       ['코드', '카드사(한국어)', '카드사(영어)'],
       ...Object.values(TossCardIssuerCodes).map((code) => {
         if (TossCardKoreanTranslateKorean[code])
           return [
             code,
             TossCardKoreanTranslateKorean[code],
             TossCardKoreanTranslateEnglish[code],
           ];
         else
           return [
             code,
             TossCardForeignTranslateKorean[code],
             TossCardForeignTranslateEnglish[code],
           ];
       }),
     ])}`,
    required: true,
    nullable: false,
    enum: TossCardIssuerCodes,
  })
  @IsString()
  @IsIn(TossCardIssuerCodes)
  @ValidateIf((object, value) => value !== null)
  companyCode: TTossCardCode;
  @ApiProperty({
    description: `할인 금액입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  discountAmount: TTossDiscountCardDiscountAmount;
  @ApiProperty({
    description: `남은 프로모션 예산입니다. 값이 '0'이면 즉시 할인을 적용할 수 없습니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  balance: TTossDiscountCardBalance;
  @ApiProperty({
    description: `즉시 할인 코드(카드사 고유 번호)로 결제할 때 함께 넘겨야 하는 값입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsString()
  discountCode: TTossDiscountCardDiscountCode;
  @ApiProperty({
    description: `할인 종료일입니다. *yyyy-MM-dd* 형식입니다. 종료일의 *23:59:59*까지 행사가 유효합니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsString()
  dueDate: TTossDiscountCardDueDate;
  @ApiProperty({
    description: `즉시 할인을 적용할 수 있는 최소 결제 금액입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  minimumPaymentAmount: TTossDiscountCardMinimumPaymentAmount;
  @ApiProperty({
    description: `즉시 할인을 적용할 수 있는 최대 결제 금액입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  maximumPaymentAmount: TTossDiscountCardMaximumPaymentAmount;
}

export class TossInterestFreeCardCompanyCodeDto
  implements ITossInterestFreeCardCompanyCode
{
  @ApiProperty({
    description: `카드사 숫자 코드입니다. ${generateLink(
      '카드사 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%B9%B4%EB%93%9C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
     )}${lineBreakFromMD}
     정의되어 있는 카드사 코드와 이름은 아래 표와 같습니다.
     ${generateGFMTable([
       ['코드', '카드사(한국어)', '카드사(영어)'],
       ...Object.values(TossCardIssuerCodes).map((code) => {
         if (TossCardKoreanTranslateKorean[code])
           return [
             code,
             TossCardKoreanTranslateKorean[code],
             TossCardKoreanTranslateEnglish[code],
           ];
         else
           return [
             code,
             TossCardForeignTranslateKorean[code],
             TossCardForeignTranslateEnglish[code],
           ];
       }),
     ])}`,
    required: true,
    nullable: false,
    enum: TossCardIssuerCodes,
  })
  @IsString()
  @IsIn(TossCardIssuerCodes)
  @ValidateIf((object, value) => value !== null)
  companyCode: TTossCardCode;
}

export class TossInterestFreeCardDueDateDto
  implements ITossInterestFreeCardDueDate
{
  @ApiProperty({
    description: `무이자 할부 행사 종료일입니다. *yyyy-MM-dd* 형식입니다. 종료일의 *23:59:59*까지 행사가 유효합니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  dueDate: TTossInterestFreeCardDueDate;
}

export class TossInterestFreeCardInstallmentFreeMonthsDto
  implements ITossInterestFreeCardInstallmentFreeMonths
{
  @ApiProperty({
    description: `무이자 할부를 적용할 수 있는 개월 수 입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber(undefined, { each: true })
  installmentFreeMonths: TTossInterestFreeCardInstallmentFreeMonths;
}

export class TossInterestFreeCardMinimumPaymentAmountDto
  implements ITossInterestFreeCardMinimumPaymentAmount
{
  @ApiProperty({
    description: `무이자 할부를 적용할 수 있는 최소 결제 금액입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  minimumPaymentAmount: TTossInterestFreeCardMinimumPaymentAmount;
}

export class TossInterestFreeCardDto implements ITossInterestFreeCardDto {
  @ApiProperty({
    description: `카드사 숫자 코드입니다. ${generateLink(
      '카드사 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%B9%B4%EB%93%9C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}를 참고하세요.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
     )}${lineBreakFromMD}
     정의되어 있는 카드사 코드와 이름은 아래 표와 같습니다.
     ${generateGFMTable([
       ['코드', '카드사(한국어)', '카드사(영어)'],
       ...Object.values(TossCardIssuerCodes).map((code) => {
         if (TossCardKoreanTranslateKorean[code])
           return [
             code,
             TossCardKoreanTranslateKorean[code],
             TossCardKoreanTranslateEnglish[code],
           ];
         else
           return [
             code,
             TossCardForeignTranslateKorean[code],
             TossCardForeignTranslateEnglish[code],
           ];
       }),
     ])}`,
    required: true,
    nullable: false,
    enum: TossCardIssuerCodes,
  })
  @IsString()
  @IsIn(TossCardIssuerCodes)
  @ValidateIf((object, value) => value !== null)
  companyCode: TTossCardCode;
  @ApiProperty({
    description: `무이자 할부 행사 종료일입니다. *yyyy-MM-dd* 형식입니다. 종료일의 *23:59:59*까지 행사가 유효합니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  dueDate: TTossInterestFreeCardDueDate;
  @ApiProperty({
    description: `무이자 할부를 적용할 수 있는 개월 수 입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
    type: () => [Number],
  })
  @IsNumber(undefined, { each: true })
  installmentFreeMonths: TTossInterestFreeCardInstallmentFreeMonths;
  @ApiProperty({
    description: `무이자 할부를 적용할 수 있는 최소 결제 금액입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  minimumPaymentAmount: TTossInterestFreeCardMinimumPaymentAmount;
}

export class TossCardPromotionDiscountCardsDto
  implements ITossCardPromotionDiscountCards
{
  @ApiProperty({
    description: `카드사의 즉시 할인 정보입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @ValidateNested({ each: true })
  discountCards: TTossCardPromotionDiscountCards;
}

export class TossCardPromotionInterestFreeCardsDto
  implements ITossCardPromotionInterestFreeCards
{
  @ApiProperty({
    description: `카드사의 무이자 할부 정보입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
  })
  @ValidateNested({ each: true })
  interestFreeCards: TTossCardPromotionInterestFreeCards;
}
export class TossCardPromotionDto implements ITossCardPromotionDto {
  @ApiProperty({
    description: `카드사의 즉시 할인 정보입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
    type: [TossDiscountCardDto],
  })
  @ValidateNested({ each: true })
  discountCards: TTossCardPromotionDiscountCards;
  @ApiProperty({
    description: `카드사의 무이자 할부 정보입니다.${lineBreakFromMD}
${generateLink(
  'Reference Link',
  'https://docs.tosspayments.com/reference#cardpromotion-%EA%B0%9D%EC%B2%B4',
)}`,
    required: true,
    nullable: false,
    type: [TossInterestFreeCardDto],
  })
  @ValidateNested({ each: true })
  interestFreeCards: TTossCardPromotionInterestFreeCards;
}
