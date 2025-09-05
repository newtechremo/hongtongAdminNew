import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity } from 'typeorm';
import { RemoBaseEntity } from '../../../base/remoBaseEntity';
import { IAuthTemporaryAuthorizationCode } from './auth-temporary-authorization-code.interface';
import { AUTHORIZATION_PURPOSE_ENUM } from '../enum/authorization-purpose.enum';

@Entity()
export class AuthTemporaryAuthorizationCode
  extends RemoBaseEntity
  implements IAuthTemporaryAuthorizationCode
{
  @ApiProperty({
    description: `인증 코드 받은 전화번호`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  phone?: string;
  @ApiProperty({
    description: `인증 코드 받은 이메일`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  email?: string;
  @ApiProperty({
    description: `인증 코드.`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  code: string;
  @ApiProperty({
    description: `인증 목적`,
    required: true,
    nullable: false,
    enum: AUTHORIZATION_PURPOSE_ENUM,
  })
  @Column({ nullable: false })
  purpose: AUTHORIZATION_PURPOSE_ENUM;
  @ApiProperty({
    description: `인증 시간`,
    required: false,
    nullable: true,
    format: 'date-time',
  })
  @Column({ type: 'timestamp', precision: 6, nullable: true })
  certifiedAt?: Date;
  @ApiProperty({
    description: `인증코드 만료 시간(expired 까지만 유효함)`,
    required: true,
    nullable: false,
    format: 'date-time',
  })
  @Column({
    type: 'timestamp',
    precision: 6,
    nullable: false,
  })
  expired: Date;
}
