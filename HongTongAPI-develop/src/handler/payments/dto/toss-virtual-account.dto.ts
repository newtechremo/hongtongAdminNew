import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  ITossRefundReceiveAccount,
  ITossVirtualAccountAccountNumber,
  ITossVirtualAccountAccountType,
  ITossVirtualAccountBankCode,
  ITossVirtualAccountCustomerName,
  ITossVirtualAccountDto,
  ITossVirtualAccountDueDate,
  ITossVirtualAccountExpired,
  ITossVirtualAccountRefundReceiveAccount,
  ITossVirtualAccountRefundStatus,
  ITossVirtualAccountSettlementStatus,
  TossAccountTypes,
  TossBankAndSecuritiesCompanyRecord,
  TossVirtualAccountRefundStatusRecord,
  TossVirtualAccountSettlementStatusRecord,
  TTossAccountType,
  TTossBankAndSecuritiesCompanyCode,
  TTossVirtualAccountRefundStatus,
  TTossVirtualAccountSettlementStatus,
} from '../constants/toss-virtual-account-contants';

export class TossRefundReceiveAccountDto implements ITossRefundReceiveAccount {
  @ApiProperty({
    description: `예금주 정보.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  holderName: string;
  @ApiProperty({
    description: `계좌번호입니다. 최대 길이는 20자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossAccountTypes))
  accountNumber: string;
  @ApiProperty({
    description: `가상계좌 은행 숫자 코드입니다. ${generateLink(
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
  bankCode: TTossBankAndSecuritiesCompanyCode;
}

export class TossVirtualAccountRefundReceiveAccountDto
  implements ITossVirtualAccountRefundReceiveAccount
{
  @ApiProperty({
    description: `결제위젯 가상계좌 환불 정보 입력 기능으로 받은 고객의 환불 계좌 정보입니다. 은행 코드(bankCode), 계좌번호(accountNumber), 예금주 정보(holderName)가 담긴 객체입니다.

* 구매자의 환불계좌 정보는 결제창을 띄운 시점부터 30분 동안만 조회할 수 있습니다. 이후에는 값이 내려가지 않습니다. 더 자세한 내용은 ${generateLink(
      '결제 취소 가이드',
      'https://docs.tosspayments.com/common/apis/cancel-payment#case-2-%EA%B2%B0%EC%A0%9C%EC%9C%84%EC%A0%AF-%ED%99%98%EB%B6%88-%EA%B3%84%EC%A2%8C-%ED%99%95%EC%9D%B8%ED%95%98%EA%B8%B0',
    )}를 참고하세요.
    
    
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @ValidateNested({ each: true })
  @ValidateIf((object, value) => value !== null)
  refundReceiveAccount: TossRefundReceiveAccountDto | null;
}
export class TossVirtualAccountAccountTypeDto
  implements ITossVirtualAccountAccountType
{
  @ApiProperty({
    description: `가상계좌 타입을 나타냅니다. 일반, 고정 중 하나입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossAccountTypes),
  })
  @IsString()
  @IsIn(Object.keys(TossAccountTypes))
  accountType: TTossAccountType;
}
export class TossVirtualAccountAccountNumberDto
  implements ITossVirtualAccountAccountNumber
{
  @ApiProperty({
    description: `발급된 계좌번호입니다. 최대 길이는 20자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossAccountTypes))
  accountNumber: TTossAccountType;
}
export class TossVirtualAccountBankCodeDto
  implements ITossVirtualAccountBankCode
{
  @ApiProperty({
    description: `가상계좌 은행 숫자 코드입니다. ${generateLink(
      '은행 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%9D%80%ED%96%89-%EC%BD%94%EB%93%9C',
    )}와 ${generateLink(
      '증권사 코드',
      'https://docs.tosspayments.com/reference/codes#%EC%A6%9D%EA%B6%8C%EC%82%AC-%EC%BD%94%EB%93%9C',
    )}를 참고하세요.${lineBreakFromMD}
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
  bankCode: TTossBankAndSecuritiesCompanyCode;
}
export class TossVirtualAccountCustomerNameDto
  implements ITossVirtualAccountCustomerName
{
  @ApiProperty({
    description: `가상계좌를 발급한 고객 이름입니다. 최대 길이는 100자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(100)
  customerName: string;
}
export class TossVirtualAccountDueDateDto
  implements ITossVirtualAccountDueDate
{
  @ApiProperty({
    description: `입금 기한입니다. yyyy-MM-dd'T'HH:mm:ss ISO 8601 형식을 사용합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  dueDate: string;
}
export class TossVirtualAccountRefundStatusDto
  implements ITossVirtualAccountRefundStatus
{
  @ApiProperty({
    description: `환불 처리 상태입니다. 아래와 같은 상태 값을 가질 수 있습니다.

- NONE: 환불 요청이 없는 상태입니다.

- PENDING: 환불을 처리 중인 상태입니다.

- FAILED: 환불에 실패한 상태입니다.

- PARTIAL_FAILED: 부분 환불에 실패한 상태입니다.

- COMPLETED: 환불이 완료된 상태입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossVirtualAccountRefundStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossVirtualAccountRefundStatusRecord))
  refundStatus: TTossVirtualAccountRefundStatus;
}
export class TossVirtualAccountExpiredDto
  implements ITossVirtualAccountExpired
{
  @ApiProperty({
    description: `가상계좌의 만료 여부입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  expired: boolean;
}
export class TossVirtualAccountSettlementStatusDto
  implements ITossVirtualAccountSettlementStatus
{
  @ApiProperty({
    description: `정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossVirtualAccountSettlementStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossVirtualAccountSettlementStatusRecord))
  settlementStatus: TTossVirtualAccountSettlementStatus;
}

export class TossVirtualAccountDto implements ITossVirtualAccountDto {
  @ApiProperty({
    description: `가상계좌를 발급한 고객 이름입니다. 최대 길이는 100자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(100)
  customerName: string;
  @ApiProperty({
    description: `입금 기한입니다. yyyy-MM-dd'T'HH:mm:ss ISO 8601 형식을 사용합니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  dueDate: string;
  @ApiProperty({
    description: `환불 처리 상태입니다. 아래와 같은 상태 값을 가질 수 있습니다.

- NONE: 환불 요청이 없는 상태입니다.

- PENDING: 환불을 처리 중인 상태입니다.

- FAILED: 환불에 실패한 상태입니다.

- PARTIAL_FAILED: 부분 환불에 실패한 상태입니다.

- COMPLETED: 환불이 완료된 상태입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossVirtualAccountRefundStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossVirtualAccountRefundStatusRecord))
  refundStatus: TTossVirtualAccountRefundStatus;
  @ApiProperty({
    description: `가상계좌의 만료 여부입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsBoolean()
  expired: boolean;
  @ApiProperty({
    description: `정산 상태입니다. 정산이 아직 되지 않았다면 INCOMPLETED, 정산이 완료됐다면 COMPLETED 값이 들어옵니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossVirtualAccountSettlementStatusRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossVirtualAccountSettlementStatusRecord))
  settlementStatus: TTossVirtualAccountSettlementStatus;
  @ApiProperty({
    description: `결제위젯 가상계좌 환불 정보 입력 기능으로 받은 고객의 환불 계좌 정보입니다. 은행 코드(bankCode), 계좌번호(accountNumber), 예금주 정보(holderName)가 담긴 객체입니다.${lineBreakFromMD}
${generateLink('Reference Link', 'https://docs.tosspayments.com/reference')}
* 구매자의 환불계좌 정보는 결제창을 띄운 시점부터 30분 동안만 조회할 수 있습니다. 이후에는 값이 내려가지 않습니다. 더 자세한 내용은 ${generateLink(
      '결제 취소 가이드',
      'https://docs.tosspayments.com/common/apis/cancel-payment#case-2-%EA%B2%B0%EC%A0%9C%EC%9C%84%EC%A0%AF-%ED%99%98%EB%B6%88-%EA%B3%84%EC%A2%8C-%ED%99%95%EC%9D%B8%ED%95%98%EA%B8%B0',
    )}를 참고하세요.`,
    required: true,
    nullable: false,
  })
  @ValidateNested({ each: true })
  @ValidateIf((object, value) => value !== null)
  refundReceiveAccount: TossRefundReceiveAccountDto | null;
  @ApiProperty({
    description: `발급된 계좌번호입니다. 최대 길이는 20자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsIn(Object.keys(TossAccountTypes))
  accountNumber: string;
  @ApiProperty({
    description: `가상계좌 타입을 나타냅니다. 일반, 고정 중 하나입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossAccountTypes),
  })
  @IsString()
  @IsIn(Object.keys(TossAccountTypes))
  accountType: TTossAccountType;
  @ApiProperty({
    description: `가상계좌 은행 숫자 코드입니다. ${generateLink(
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
  bankCode: TTossBankAndSecuritiesCompanyCode;
}
