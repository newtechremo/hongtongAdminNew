import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable, lineBreakFromMD } from '../utils/MarkDownUtils';
import {
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ErrorResponseTypeEnum } from '../enums/ErrorResponseTypeEnum';
const docsParam = {
  childStatusHistoryList: '연결 status(점검 연장등)',
  closedAt: 'status 닫힌시간',
  createdAt: 'status 생성시간',
  deletedAt: 'status 삭제시간',
  description: 'status 설명(ex: 정기정검)',
  estimatedCompletionTime: '점검등 완료 후 서비스 재개 예정 시간',
  healthStatus: '서버 상태',
  id: 'status id',
  isClosed: 'status 닫힌지 여부',
  issuedAt: 'status 작업 시작 시간',
  parentStatus:
    'childStatusHistoryList 에 있는 status 만 가지는 자신의 부모(첫 생성) status',
  updatedAt: 'status 수정된 시간',
  uuid: 'status uuid',
};
export class ServiceUnavailableResponse {
  @ApiProperty({
    description: `${
      ServiceUnavailableException.name
    } 발생 이유 나타내는 메시지.${lineBreakFromMD}
    type 이 있는 ${
      ServiceUnavailableException.name
    } 은 guard 에서 서버 점검등의 작업이 있을 때 발생. Status 의 JSON string 이 내려감.
    ${generateGFMTable([['키', '설명'], ...Object.entries(docsParam)])}`,
    required: true,
    nullable: false,
  })
  message: string;
  @ApiProperty({
    description: `${
      InternalServerErrorException.name
    } 이 발생한 토큰의 종류.${lineBreakFromMD}
    내용은 아래 표를 참조 한다.${generateGFMTable([
      ['문자열', '설명'],
      [
        ErrorResponseTypeEnum.IsOperatingUnNormally,
        `서버 점검이나 핫픽스 중임. 타입 없이 ${ServiceUnavailableException.name} 이 발생하는 경우는 서버 문제이므로 서버 관리자에게 문의.`,
      ],
    ])}`,
    required: true,
    nullable: false,
  })
  type: string;
}
