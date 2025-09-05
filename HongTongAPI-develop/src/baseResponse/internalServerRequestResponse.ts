import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable, lineBreakFromMD } from '../utils/MarkDownUtils';
import { InternalServerErrorException } from '@nestjs/common';

export class InternalServerRequestResponse {
  @ApiProperty({
    description: `${InternalServerErrorException.name} 발생 이유 나타내는 메시지.${lineBreakFromMD}
    type 이 있는 ${InternalServerErrorException.name} 은 guard 에서 해당 토큰의 유저 조회중 DB error(lock 제외) 난 경우로${lineBreakFromMD}
    일반 요청과 마찬가지로 실패 후 재요청 처리 하도록 한다.`,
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
        'ADMIN',
        `전체 관리자 accessToken 에서 ${InternalServerErrorException.name} 발생.${lineBreakFromMD}
        해당 토큰의 유저 조회중 DB error(lock 제외) 거나 핸들링 되지 않은 에러이다.`,
      ],
      [
        'COMMON_MEMBER',
        `일반 사용자 accessToken 에서  ${InternalServerErrorException.name} 발생.${lineBreakFromMD}
        해당 토큰의 유저 조회중 DB error(lock 제외) 거나 핸들링 되지 않은 에러이다.`,
      ],
      [
        'CONTRACTOR',
        `시공사 accessToken 에서  ${InternalServerErrorException.name} 발생.${lineBreakFromMD}
        해당 토큰의 유저 조회중 DB error(lock 제외) 거나 핸들링 되지 않은 에러이다.`,
      ],
      [
        'PARTNER_COMPANY',
        `협력사 accessToken 에서  ${InternalServerErrorException.name} 발생.${lineBreakFromMD}
        해당 토큰의 유저 조회중 DB error(lock 제외) 거나 핸들링 되지 않은 에러이다.`,
      ],
      [
        'TEAM',
        `팀 accessToken 에서  ${InternalServerErrorException.name} 발생.${lineBreakFromMD}
        해당 토큰의 유저 조회중 DB error(lock 제외) 거나 핸들링 되지 않은 에러이다.`,
      ],
    ])}`,
    required: false,
    nullable: true,
  })
  type: string;
}
