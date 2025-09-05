import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable, lineBreakFromMD } from '../utils/MarkDownUtils';
import { ErrorResponseStatusEnum } from '../enums/ErrorResponseStatusEnum';
import { getKenAndValueArrayFromEnum } from '../utils/EnumUtil';
import { ForbiddenException } from '@nestjs/common';

export class ForbiddenRequestResponse {
  @ApiProperty({
    description: `${ForbiddenException.name} 발생 이유 나타내는 메시지.${lineBreakFromMD}
     본인에게 허용된 Resource 접근이 아닌경우 발생하며 올바르지 않은 접근임을 알려주도록 한다.`,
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
    )}${lineBreakFromMD}
    type 이 존재하는 ${
      ForbiddenException.name
    } 은 guard 에서 검사 중 기기 관련 권한이 올바르지 않을 때(사용승인 만료, 승인 시작 전, 올바르지 않은 기기토큰, 기기 정보 변경됨) 에 의해 발생한다.${lineBreakFromMD}
    사용 승인 관련 및 기기 정보 관련중 ${ErrorResponseStatusEnum.DELETED}, ${
      ErrorResponseStatusEnum.RECOVERED
    } 의 경우는 리프레시 요청 보내지 않도록 처리한다.`,
    required: false,
    nullable: true,
  })
  status?: string;
  @ApiProperty({
    description: `${
      ForbiddenException.name
    } 이 발생한 토큰의 종류.${lineBreakFromMD}
    내용은 아래 표를 참조 한다.${generateGFMTable([
      ['문자열', '설명'],
      [
        'ADMIN',
        `전체 관리자 accessToken 에서 ${ForbiddenException.name} 발생.${lineBreakFromMD}`,
      ],
      [
        'COMMON_MEMBER',
        `일반 사용자 accessToken 에서 ${ForbiddenException.name} 발생.${lineBreakFromMD}`,
      ],
      [
        'CONTRACTOR',
        `시공사 accessToken 에서  ${ForbiddenException.name} 발생.${lineBreakFromMD}`,
      ],
      [
        'PARTNER_COMPANY',
        `협력사 accessToken 에서  ${ForbiddenException.name} 발생.${lineBreakFromMD}`,
      ],
      [
        'TEAM',
        `팀 accessToken 에서  ${ForbiddenException.name} 발생.${lineBreakFromMD}`,
      ],
    ])}`,
    required: false,
    nullable: true,
  })
  type?: string;
}
