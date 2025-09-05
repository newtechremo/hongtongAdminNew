import { TossBillingCustomerKeyDto } from '../../handler/payments/dto/toss-billing.dto';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../utils/MarkDownUtils';
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  IsCardExpirationMonth,
  IsCardExpirationYear,
} from '../../utils/validators/is-card-expiration-year.validator';
import { IsCustomerIdentityNumber } from '../../utils/validators/is-customer-identity-number.validator';
import { IsCardPrefixPassword } from '../../utils/validators/is-card-prefix-password.validator';

export class VBVDto {
  @ApiProperty({
    description: `3D Secure 인증 세션의 인증 값입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  cavv: any;
  @ApiProperty({
    description: `트랜잭션 ID입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  xid: any;
  @ApiProperty({
    description: `3DS 인증 결과의 코드 값입니다..${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  eci: any;
}
export class GetTossBillingKeyWithCustomerKeyBodyDto extends TossBillingCustomerKeyDto {
  @ApiProperty({
    description: `카드 번호입니다. 최대 길이는 20자입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(20)
  cardNumber: string;
  @ApiProperty({
    description: `카드 유효 연도입니다.YY(00~99) 포맷입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsCardExpirationYear()
  cardExpirationYear: string;
  @ApiProperty({
    description: `카드 유효 연도입니다.YY(01~12) 포맷입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsCardExpirationMonth()
  cardExpirationMonth: string;
  @ApiProperty({
    description: `카드 소유자 정보입니다. 생년월일 6자리(YYMMDD) 혹은 사업자등록번호 10자리가 들어갑니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: true,
    nullable: false,
  })
  @IsCustomerIdentityNumber()
  customerIdentityNumber: string;
  @ApiProperty({
    description: `카드 비밀번호 앞 두 자리입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsCardPrefixPassword()
  cardPassword?: string;
  @ApiProperty({
    description: `고객 이름입니다. 최대 길이는 100자입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  customerName?: string;
  @ApiProperty({
    description: `고객의 이메일 주소입니다. 결제 결과를 알려줄 때 사용합니다. 최대 길이는 100자입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(100)
  customerEmail?: string;
  @ApiProperty({
    description: `해외 카드 결제의 3DS 인증에 사용합니다. 3DS 인증 결과를 전송해야 되면 필수입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#request-body-%ED%8C%8C%EB%9D%BC%EB%AF%B8%ED%84%B0-4',
     )}`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @ValidateNested()
  vbv?: VBVDto;
}
