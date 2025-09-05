import {
  ITossTransferBankCodeDto,
  ITossTransferDto,
  ITossTransferSettlementStatusDto,
  TTossTransferBankCode,
  TTossTransferSettlementStatus,
  TTossTransferSettlementStatusRecord,
} from '../constants/toss-transfer-constants';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { IsIn, IsString } from 'class-validator';
import { TossBankAndSecuritiesCompanyRecord } from '../constants/toss-virtual-account-contants';

export class TossTransferBankCodeDto implements ITossTransferBankCodeDto {
  @ApiProperty({
    description: `은행 숫자 코드입니다. ${generateLink(
      '은행 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%9D%80%ED%96%89-%EC%BD%94%EB%93%9C',
    )}와 ${generateLink(
      '증권사 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%A6%9D%EA%B6%8C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}를 참고하세요.${lineBreakFromMD}지원하는 은행, 증권사코드는 아래와 같습니다.${lineBreakFromMD}
    ${generateGFMTable([
      ['Code', 'Name'],
      ...Object.entries(TossBankAndSecuritiesCompanyRecord),
    ])}
     
     
   ${generateLink(
     'Reference Link',
     'https://docs.tosspayments.com/reference',
   )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossBankAndSecuritiesCompanyRecord),
    type: 'TTossBankAndSecuritiesCompanyCode',
  })
  @IsString()
  @IsIn(Object.keys(TossBankAndSecuritiesCompanyRecord))
  bankCode: TTossTransferBankCode;
}

export class TossTransferSettlementStatusDto
  implements ITossTransferSettlementStatusDto
{
  @ApiProperty({
    description: `정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TTossTransferSettlementStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TTossTransferSettlementStatusRecord))
  settlementStatus: TTossTransferSettlementStatus;
}
export class TossTransferDto implements ITossTransferDto {
  @ApiProperty({
    description: `은행 숫자 코드입니다. ${generateLink(
      '은행 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%9D%80%ED%96%89-%EC%BD%94%EB%93%9C',
    )}와 ${generateLink(
      '증권사 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%A6%9D%EA%B6%8C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}를 참고하세요.${lineBreakFromMD}지원하는 은행, 증권사코드는 아래와 같습니다.${lineBreakFromMD}
    ${generateGFMTable([
      ['Code', 'Name'],
      ...Object.entries(TossBankAndSecuritiesCompanyRecord),
    ])}
     
     
   ${generateLink(
     'Reference Link',
     'https://docs.tosspayments.com/reference',
   )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossBankAndSecuritiesCompanyRecord),
    type: 'TTossBankAndSecuritiesCompanyCode',
  })
  @IsString()
  @IsIn(Object.keys(TossBankAndSecuritiesCompanyRecord))
  bankCode: TTossTransferBankCode;
  @ApiProperty({
    description: `정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TTossTransferSettlementStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TTossTransferSettlementStatusRecord))
  settlementStatus: TTossTransferSettlementStatus;
}
