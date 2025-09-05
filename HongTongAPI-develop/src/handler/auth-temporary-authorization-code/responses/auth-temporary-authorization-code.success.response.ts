import { ApiProperty } from '@nestjs/swagger';
import { AUTHORIZATION_PURPOSE_ENUM } from '../enum/authorization-purpose.enum';

export class AuthTemporaryAuthorizationCodeCreate {
  @ApiProperty({
    description: 'id',
    required: true,
    nullable: false,
  })
  id: number;
  @ApiProperty({
    description: 'uuid',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '생성일',
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: '수정일',
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: '인증 코드 혹은 가입 링크 받은 전화번호',
    required: false,
    nullable: true,
  })
  phone: string;
  @ApiProperty({
    description: '인증 코드 받은 이메일',
    required: false,
    nullable: true,
  })
  email: string;
  @ApiProperty({
    description: `인증 코드`,
    required: true,
    nullable: false,
  })
  code: string;
  @ApiProperty({
    description: '인증 목적',
    required: true,
    nullable: false,
  })
  purpose: AUTHORIZATION_PURPOSE_ENUM;
  @ApiProperty({
    description: '인증 시간',
    required: false,
    nullable: true,
    format: 'date-time',
  })
  certifiedAt: Date;
  @ApiProperty({
    description: '인증코드 만료 시간(expired 까지만 유효함)',
    required: true,
    nullable: false,
    format: 'date-time',
  })
  expired: Date;
}

export class ExistingUser {
  @ApiProperty({
    description: 'user UUID',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: 'user phone',
    required: true,
    nullable: false,
  })
  phone: string;
  @ApiProperty({
    description: 'user state',
    required: true,
    nullable: false,
  })
  state: string;
}

export class AuthTemporaryAuthorizationCodeSuccessCreate {
  @ApiProperty({
    description: '인증번호 요청한 번호로 전송된 인증번호 정보',
    required: true,
    nullable: false,
  })
  authorizationCode: AuthTemporaryAuthorizationCodeCreate;
  @ApiProperty({
    description: '유저정보 (핸드폰 번호로 가입된 유저가 있을 때)',
    required: true,
    nullable: false,
  })
  user: ExistingUser | null;
}

export class AuthTemporaryAuthorizationCodeSuccessCertificate {
  @ApiProperty({
    description: '인증된 코드 정보',
    required: true,
    nullable: false,
  })
  latestCode: AuthTemporaryAuthorizationCodeCreate;
  @ApiProperty({
    description: '회원가입을 마저 진행하기 위한 임시 토큰',
    required: true,
    nullable: false,
  })
  temporaryAccessToken: string;
}
