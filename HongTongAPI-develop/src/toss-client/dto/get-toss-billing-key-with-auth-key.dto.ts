import { TossBillingCustomerKeyDto } from '../../handler/payments/dto/toss-billing.dto';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../utils/MarkDownUtils';
import { IsString, MaxLength } from 'class-validator';

export class GetTossBillingKeyWithAuthKeyBodyDto extends TossBillingCustomerKeyDto {
  @ApiProperty({
    description: `카드 번호입니다. 최대 길이는 300자입니다.${lineBreakFromMD}
     ${generateLink(
       '빌링키 발급 요청 바디 파라미터',
       'https://docs.tosspayments.com/reference#authkey%EB%A1%9C-%EC%B9%B4%EB%93%9C-%EC%9E%90%EB%8F%99%EA%B2%B0%EC%A0%9C-%EB%B9%8C%EB%A7%81%ED%82%A4-%EB%B0%9C%EA%B8%89-%EC%9A%94%EC%B2%AD',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(300)
  authKey: string;
}
