import {
  ITossBillingAuthenticatedAtDto,
  ITossBillingBillingKeyDto,
  ITossBillingCardDto,
  ITossBillingCustomerKeyDto,
  ITossBillingDto,
  ITossBillingMethodDto,
  ITossBillingMIdDto,
  TTossBillingAuthenticatedAt,
  TTossBillingBillingKey,
  TTossBillingCustomerKey,
  TTossBillingMethod,
  TTossBillingMId,
} from '../constants/toss-billing-constants';
import { TossCardInBillingDto } from './toss-card.dto';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import {
  IsDateString,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

export class TossBillingMIdDto implements ITossBillingMIdDto {
  @ApiProperty({
    description: `상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(14)
  mid: string;
}

export class TossBillingCustomerKeyDto implements ITossBillingCustomerKeyDto {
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
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(300)
  customerKey: string;
}

export class TossBillingAuthenticatedAtDto
  implements ITossBillingAuthenticatedAtDto
{
  @ApiProperty({
    description: `결제수단이 인증된 시점의 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다. (e.g. 2022-01-01T00:00:00+09:00)${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  authenticatedAt: string;
}

export class TossBillingMethodDto implements ITossBillingMethodDto {
  @ApiProperty({
    description: `결제수단입니다. 현재 자동결제는 카드만 지원하기 때문에 카드로 값이 고정되어 돌아옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
    enum: ['카드'],
  })
  @IsString()
  method: '카드';
}

export class TossBillingBillingKeyDto implements ITossBillingBillingKeyDto {
  @ApiProperty({
    description: `자동결제에서 카드 정보 대신 사용되는 값입니다. ${generateLink(
      'customerKey',
      'https://docs.tosspayments.com/reference#billingconfirmdto-customerkey',
    )} 와 연결됩니다. 최대 길이는 200자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(200)
  billingKey: string;
}

export class TossBillingCardDto implements ITossBillingCardDto {
  @ApiProperty({
    description: `발급된 빌링키와 연결된 카드 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @ValidateNested()
  card: TossCardInBillingDto;
}
export class TossBillingDto implements ITossBillingDto {
  @ApiProperty({
    description: `상점아이디(MID)입니다. 토스페이먼츠에서 발급합니다. 최대 길이는 14자(토스 문서에는 14자라고 되어있는데 실제로 15자짜리도 나오므로 15자로 제한)입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(15)
  mid: TTossBillingMId;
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
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(300)
  customerKey: TTossBillingCustomerKey;
  @ApiProperty({
    description: `결제수단이 인증된 시점의 날짜와 시간 정보입니다. yyyy-MM-dd'T'HH:mm:ss±hh:mm ISO 8601 형식입니다. (e.g. 2022-01-01T00:00:00+09:00)${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsDateString()
  authenticatedAt: TTossBillingAuthenticatedAt;
  @ApiProperty({
    description: `결제수단입니다. 현재 자동결제는 카드만 지원하기 때문에 카드로 값이 고정되어 돌아옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
    enum: ['카드'],
  })
  @IsString()
  method: TTossBillingMethod;
  @ApiProperty({
    description: `자동결제에서 카드 정보 대신 사용되는 값입니다. ${generateLink(
      'customerKey',
      'https://docs.tosspayments.com/reference#billingconfirmdto-customerkey',
    )} 와 연결됩니다. 최대 길이는 200자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(200)
  billingKey: TTossBillingBillingKey;
  @ApiProperty({
    description: `발급된 빌링키와 연결된 카드 정보입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference#billing-%EA%B0%9D%EC%B2%B4',
     )}`,
    required: true,
    nullable: false,
  })
  @ValidateNested()
  card: TossCardInBillingDto;
}
