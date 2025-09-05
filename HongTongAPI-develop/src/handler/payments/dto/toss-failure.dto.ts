import {
  ITossFailureCodeDto,
  ITossFailureDto,
  ITossFailureMessageDto,
  TTossFailureCodeType,
  TTossFailureMessageType,
} from '../constants/toss-failure-constants';
import { ApiProperty } from '@nestjs/swagger';
import {
  generateGFMTable,
  generateLink,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { TossCoreAPIHttpExceptionRecord } from '../constants/toss-core-api-error-code-constants';
import { TossBrandPayHttpExceptionRecord } from '../constants/toss-brand-pay-api-error-code-constants';
import { IsIn, IsString, MaxLength } from 'class-validator';

export class TossFailureCodeDto implements ITossFailureCodeDto {
  @ApiProperty({
    description: `오류 타입을 보여주는 에러 코드입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}${lineBreakFromMD}
     발생 할 수 있는 코드는 아래 테이블의 code 이고 그에 따른 내용은 message 입니다.
     ${generateGFMTable([
       ['code', 'message(english)'],
       Object.entries(Object.values(TossCoreAPIHttpExceptionRecord)).concat(
         Object.entries(Object.values(TossBrandPayHttpExceptionRecord)),
       ),
     ])}`,
    required: true,
    nullable: false,
    enum: Object.keys(TossCoreAPIHttpExceptionRecord),
  })
  @IsString()
  @IsIn(Object.keys(TossCoreAPIHttpExceptionRecord))
  code: TTossFailureCodeType;
}
export class TossFailureMessageDto implements ITossFailureMessageDto {
  @ApiProperty({
    description: `오류 타입을 보여주는 에러 코드입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}${lineBreakFromMD}
     발생 할 수 있는 코드는 아래 테이블의 code 이고 그에 따른 내용은 message 입니다.
     ${generateGFMTable([
       ['code', 'message(english)'],
       Object.entries(Object.values(TossCoreAPIHttpExceptionRecord)).concat(
         Object.entries(Object.values(TossBrandPayHttpExceptionRecord)),
       ),
     ])}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(510)
  message: TTossFailureMessageType;
}
export class TossFailureDto implements ITossFailureDto {
  @ApiProperty({
    description: `오류 타입을 보여주는 에러 코드입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}${lineBreakFromMD}
     발생 할 수 있는 코드는 아래 테이블의 code 이고 그에 따른 내용은 message 입니다.
     ${generateGFMTable([
       ['code', 'message(english)'],
       ...Object.values(TossCoreAPIHttpExceptionRecord)
         .concat(Object.values(TossBrandPayHttpExceptionRecord))
         .map((value) => Object.entries(value))
         .flat(),
     ])}`,
    required: true,
    nullable: false,
    enum: Object.values(TossCoreAPIHttpExceptionRecord)
      .concat(Object.values(TossBrandPayHttpExceptionRecord))
      .map((value) => Object.keys(value))
      .flat(),
  })
  @IsString()
  @IsIn(Object.keys(TossCoreAPIHttpExceptionRecord))
  code: TTossFailureCodeType;
  @ApiProperty({
    description: `에러 메시지입니다. 에러 발생 이유를 알려줍니다. 최대 길이는 510자입니다.${lineBreakFromMD}
     ${generateLink(
       'Reference Link',
       'https://docs.tosspayments.com/reference',
     )}${lineBreakFromMD}
     발생 할 수 있는 코드는 아래 테이블의 code 이고 그에 따른 내용은 message 입니다.
     ${generateGFMTable([
       ['code', 'message(english)'],
       ...Object.values(TossCoreAPIHttpExceptionRecord)
         .concat(Object.values(TossBrandPayHttpExceptionRecord))
         .map((value) => Object.entries(value))
         .flat(),
     ])}`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MaxLength(510)
  message: TTossFailureMessageType;
}
