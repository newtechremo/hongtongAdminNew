import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable, lineBreakFromMD } from '../utils/MarkDownUtils';
import { ErrorResponseStatusEnum } from '../enums/ErrorResponseStatusEnum';
import { getKenAndValueArrayFromEnum } from '../utils/EnumUtil';

export class TooManyRequestResponse {
  @ApiProperty({
    description: `TooManyRequestResponse 발생 이유 나타내는 메시지. lock 걸린 상황과 API 를 짧은 시간(RateLimit 조건)에 요청 보냈을 시 발생 한다.`,
    required: true,
    nullable: false,
  })
  message: string;
  @ApiProperty({
    description: `에러의 내용을 나타내는 코드.${lineBreakFromMD}
    나올 수 있는 코드는 아래 표를 참조 한다.${generateGFMTable(
      [['value', 'description']].concat(
        getKenAndValueArrayFromEnum(ErrorResponseStatusEnum),
      ),
    )}`,
    required: false,
    nullable: true,
  })
  status?: string;
  @ApiProperty({
    description: `TooManyRequestResponse 이 발생한 토큰의 종류.${lineBreakFromMD}
    내용은 아래 표를 참조 한다.${generateGFMTable([
      ['문자열', '설명'],
      [ErrorResponseStatusEnum.EXCEEDED_LIMIT, '팀 생성 갯수 초과'],
    ])}`,
    required: false,
    nullable: true,
  })
  type?: string;
}
