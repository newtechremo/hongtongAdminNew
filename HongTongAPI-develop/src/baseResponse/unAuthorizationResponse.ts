import { ApiProperty } from '@nestjs/swagger';
import { generateGFMTable, lineBreakFromMD } from '../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../utils/EnumUtil';
import { ErrorResponseStatusEnum } from '../enums/ErrorResponseStatusEnum';

export class UnAuthorizationResponse {
  @ApiProperty({
    description: `UnAuthorizeException 발생 이유 나타내는 메시지.`,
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
    description: `UnAuthorizedException 이 발생한 토큰의 종류.${lineBreakFromMD}
    내용은 아래 표를 참조 한다.${generateGFMTable([
      ['문자열', '설명'],
      [
        'ADMIN',
        '전체 관리자 accessToken 에서 unauthorized exception 발생. refresh 필요.(단 리프레시 토큰 API 에서 난 경우는 재로그인필요)',
      ],
      [
        'COMMON_MEMBER',
        'API 콜 유저(센터관리자, 일반 유저, 관리자등) authorization 에 세팅한 accessToken 에서 unauthorized exception 발생. refresh 필요.(단 리프레시 토큰 API 에서 난 경우는 재로그인필요)',
      ],
      [
        'CONTRACTOR',
        'API 콜 유저(센터관리자, 일반 유저, 관리자등) authorization 에 세팅한 accessToken 에서 unauthorized exception 발생. refresh 필요.(단 리프레시 토큰 API 에서 난 경우는 재로그인필요)',
      ],
      [
        'PARTNER_COMPANY',
        'API 콜 유저(센터관리자, 일반 유저, 관리자등) authorization 에 세팅한 accessToken 에서 unauthorized exception 발생. refresh 필요.(단 리프레시 토큰 API 에서 난 경우는 재로그인필요)',
      ],
      [
        'TEAM',
        'API 콜 유저(센터관리자, 일반 유저, 관리자등) authorization 에 세팅한 accessToken 에서 unauthorized exception 발생. refresh 필요.(단 리프레시 토큰 API 에서 난 경우는 재로그인필요)',
      ],
    ])}`,
    required: false,
    nullable: true,
  })
  type?: string;
}
