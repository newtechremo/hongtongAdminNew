import {
  ITossMobilePhoneCustomerMobilePhoneDto,
  ITossMobilePhoneDto,
  ITossMobilePhoneReceiptURLDto,
  ITossMobilePhoneSettlementStatusDto,
  TTossMobilePhoneSettlementStatus,
  TTossMobilePhoneSettlementStatusRecord,
} from '../constants/toss-mobile-phone-constants';
import { IsIn, IsMobilePhone, IsString, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class TossMobilePhoneCustomerMobilePhoneDto
  implements ITossMobilePhoneCustomerMobilePhoneDto
{
  @ApiProperty({
    description: `결제에 사용한 휴대폰 번호입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsMobilePhone()
  customerMobilePhone: string;
}
export class TossMobilePhoneSettlementStatusDto
  implements ITossMobilePhoneSettlementStatusDto
{
  @ApiProperty({
    description: `정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TTossMobilePhoneSettlementStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TTossMobilePhoneSettlementStatusRecord))
  settlementStatus: TTossMobilePhoneSettlementStatus;
}
export class TossMobilePhoneReceiptURLDto
  implements ITossMobilePhoneReceiptURLDto
{
  @ApiProperty({
    description: `휴대폰 결제 내역 영수증을 확인할 수 있는 주소입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUrl()
  receiptUrl: string;
}
export class TossMobilePhoneDto implements ITossMobilePhoneDto {
  @ApiProperty({
    description: `결제에 사용한 휴대폰 번호입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsMobilePhone()
  customerMobilePhone: string;
  @ApiProperty({
    description: `정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TTossMobilePhoneSettlementStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TTossMobilePhoneSettlementStatusRecord))
  settlementStatus: TTossMobilePhoneSettlementStatus;
  @ApiProperty({
    description: `휴대폰 결제 내역 영수증을 확인할 수 있는 주소입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUrl()
  receiptUrl: string;
}
