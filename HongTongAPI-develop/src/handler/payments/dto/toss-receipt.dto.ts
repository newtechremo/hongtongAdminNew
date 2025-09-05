import { ITossReceiptDto } from '../constants/toss-receipt-constants';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { IsString } from 'class-validator';

export class TossReceiptDto implements ITossReceiptDto {
  @ApiProperty({
    description: `고객에게 제공할 수 있는 결제수단별 영수증입니다.${lineBreakFromMD}
     카드 결제는 매출전표, 가상계좌는 무통장 거래 명세서, 계좌이체・휴대폰・상품권 결제는 결제 거래 내역 확인서가 제공됩니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  url: string;
}
