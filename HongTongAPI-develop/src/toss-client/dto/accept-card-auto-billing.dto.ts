import { TossBillingBillingKeyDto } from '../../handler/payments/dto/toss-billing.dto';
import { TossPaymentDto } from '../../handler/payments/dto/toss-payment.dto';
import { ApiProperty, PickType } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../utils/MarkDownUtils';
import {
  IsEmail,
  IsInt,
  IsNumber,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class AcceptCardAutoBillingParamDto extends TossBillingBillingKeyDto {}

export class AcceptCardAutoBillingBodyDto extends PickType(TossPaymentDto, [
  'orderId',
  'orderName',
  'taxFreeAmount',
  'taxExemptionAmount',
]) {
  @ApiProperty({
    description: `결제할 금액입니다.${lineBreakFromMD}
     ${generateLink(
       '카드 자동결제 승인 바디 파라미터',
       'https://docs.tosspayments.com/reference#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8',
     )}`,
    required: true,
    nullable: false,
  })
  @IsNumber()
  amount: number;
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
       'https://docs.tosspayments.com/reference#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(300)
  customerKey: string;
  @ApiProperty({
    description: `신용 카드의 할부 개월 수입니다. 값을 넣으면 해당 할부 개월 수로 결제가 진행됩니다.${lineBreakFromMD}
2부터 12사이의 값을 사용할 수 있고, 0이 들어가거나 값을 넣지 않으면 할부가 아닌 일시불로 결제됩니다.${lineBreakFromMD}
${generateLink(
  '카드 자동결제 승인 바디 파라미터',
  'https://docs.tosspayments.com/reference#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8',
)}`,
    required: false,
    nullable: false,
  })
  @IsInt()
  @Min(0)
  cardInstallmentPlan: number;
  @ApiProperty({
    description: `고객의 이메일 주소입니다. 결제 결과를 알려줄 때 사용합니다. 최대 길이는 100자입니다.${lineBreakFromMD}
     ${generateLink(
       '카드 자동결제 승인 바디 파라미터',
       'https://docs.tosspayments.com/reference#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8',
     )}`,
    required: false,
    nullable: false,
  })
  @IsString()
  @IsEmail()
  @MaxLength(100)
  customerEmail: string;
  @ApiProperty({
    description: `고객 이름입니다. 최대 길이는 100자입니다.${lineBreakFromMD}
     ${generateLink(
       '카드 자동결제 승인 바디 파라미터',
       'https://docs.tosspayments.com/reference#%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EC%8A%B9%EC%9D%B8',
     )}`,
    required: false,
    nullable: false,
  })
  @IsString()
  @MaxLength(100)
  customerName: string;
}
