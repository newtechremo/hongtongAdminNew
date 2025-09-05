import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { IAdminProfile } from './admin-profile.interface';
import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { User } from '../../users/entities/user.entity';
import ValidatorJS from 'validator';

@Entity()
export class AdminProfileEntity
  extends RemoBaseParanoidEntity
  implements IAdminProfile
{
  @ApiProperty({
    description: '루트 관리자 프로필 여부 true 면 루트 관리자.',
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  isAdmin: boolean;
  @ApiProperty({
    description: '세일즈 매니저 프로필 여부 true 면 세일즈 매니저.',
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  isSalesManger: boolean;
  @ApiProperty({
    description: `전화번호`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  phone: string;
  @ApiProperty({
    description: `유저 locale`,
    required: false,
    nullable: false,
  })
  @Column({ nullable: false, default: 'ko-KR' })
  locale: ValidatorJS.MobilePhoneLocale;
  @ApiProperty({
    description: `email`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: true })
  email: string | null;
  @ApiProperty({
    description: `주소`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  address?: string | null;
  @ApiProperty({
    description: `주소 상세`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  addressDetail?: string | null;
  @ApiProperty({
    description: `세일즈 파트너 회사 이름. 루트 관리자면 없다.`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  salesPartnerCompanyName?: string | null;

  @ApiProperty({
    description: `이름`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name?: string | null;
  @ApiProperty({
    description: `국적`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  nationality?: string | null;
  @ApiProperty({
    description: `대표 업종`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  representativeIndustry?: string | null;
  @ApiProperty({
    description: `관리자 혹은 세일즈 매니저 계정의 사용 중지 여부. true 면 사용중지 됨. 기본 값은 false`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  isBlock: boolean;

  @ApiProperty({
    description: `프로필 소유 계정 UUID(FK)`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'uuid' })
  userUUID: string | null;

  /**
   * relation
   */
  @ApiProperty({
    description: `프로필 소유자 계정 정보`,
    required: true,
    nullable: false,
    type: () => User,
  })
  @OneToOne(() => User, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  owner: User;
}
