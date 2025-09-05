import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable, lineBreakFromMD } from '../utils/MarkDownUtils';
import { BadRequestException } from '@nestjs/common';

export class BadRequestResponse {
  @ApiProperty({
    description: `${BadRequestException.name} 발생 이유 나타내는 메시지.${lineBreakFromMD}
     파라미터가 잘못된 경우 발생한다.${lineBreakFromMD}
     에러 응답의 body 가 있고 body 에 type 이 있는 경우는${lineBreakFromMD}
     헤더에 세팅된 토큰이 잘못된 경우로 로그아웃 시키고${lineBreakFromMD}
     이외에는 요청 파라미터 잘못된 경우이므로 파라미터 잘못 보냈음을 알리도록 한다.`,
    required: true,
    nullable: false,
  })
  message: string;
  @ApiProperty({
    description: `${
      BadRequestException.name
    } 이 발생한 토큰의 종류.${lineBreakFromMD}
    내용은 아래 표를 참조 한다.${generateGFMTable([
      ['문자열', '설명'],
      [
        'ADMIN',
        `전체 관리자 accessToken 에서 ${BadRequestException.name} 발생.${lineBreakFromMD}
        TokenExpiredError 를 제외한 나머지 JWT error(Invalid JWT, NBF JWT, ...etc) 에 대해서 발생.`,
      ],
      [
        'COMMON_MEMBER',
        `일반 사용자 accessToken 에서  ${BadRequestException.name} 발생.${lineBreakFromMD}
        TokenExpiredError 를 제외한 나머지 JWT error(Invalid JWT, NBF JWT, ...etc) 에 대해서 발생.`,
      ],
      [
        'CONTRACTOR',
        `시공사 accessToken 에서  ${BadRequestException.name} 발생.${lineBreakFromMD}
        TokenExpiredError 를 제외한 나머지 JWT error(Invalid JWT, NBF JWT, ...etc) 에 대해서 발생.`,
      ],
      [
        'PARTNER_COMPANY',
        `협력사 accessToken 에서  ${BadRequestException.name} 발생.${lineBreakFromMD}
        TokenExpiredError 를 제외한 나머지 JWT error(Invalid JWT, NBF JWT, ...etc) 에 대해서 발생.`,
      ],
      [
        'TEAM',
        `팀 accessToken 에서  ${BadRequestException.name} 발생.${lineBreakFromMD}
        TokenExpiredError 를 제외한 나머지 JWT error(Invalid JWT, NBF JWT, ...etc) 에 대해서 발생.`,
      ],
    ])}`,
    required: false,
    nullable: true,
  })
  type?: string;
}
