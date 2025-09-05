import {
  ITossGiftCertificateApproveNoDto,
  ITossGiftCertificateDto,
  ITossGiftCertificateSettlementStatusDto,
  TTossGiftCertificateSettlementStatus,
  TTossGiftCertificateSettlementStatusRecord,
} from '../constants/toss-gift-certificate-constants';
import { IsIn, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { generateLink, lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class TossGiftCertificateApproveNoDto
  implements ITossGiftCertificateApproveNoDto
{
  @ApiProperty({
    description: `결제 승인번호입니다. 최대 길이는 8자입니다.${lineBreakFromMD}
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
}

export class TossGiftCertificateSettlementStatusDto
  implements ITossGiftCertificateSettlementStatusDto
{
  @ApiProperty({
    description: `정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TTossGiftCertificateSettlementStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TTossGiftCertificateSettlementStatusRecord))
  settlementStatus: TTossGiftCertificateSettlementStatus;
}
export class TossGiftCertificateDto implements ITossGiftCertificateDto {
  @ApiProperty({
    description: `결제 승인번호입니다. 최대 길이는 8자입니다.${lineBreakFromMD}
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
    description: `정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TTossGiftCertificateSettlementStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TTossGiftCertificateSettlementStatusRecord))
  settlementStatus: TTossGiftCertificateSettlementStatus;
}
