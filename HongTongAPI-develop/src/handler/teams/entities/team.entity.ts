import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { ITeam } from './team.interface';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import {
  NAME_LENGTH_CONSTANT,
  URL_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';

@Entity()
export class Team extends RemoBaseParanoidVersioningEntity implements ITeam {
  @ApiProperty({
    description: `팀 이름`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;
  @ApiProperty({
    description: `기본 team 여부`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  default: boolean;
  @ApiProperty({
    description: `기본 team 생성에 사용되는 템플릿 데이터인지 여부`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  isTemplate: boolean;
  @ApiProperty({
    description: `팀 주소`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  address?: string;
  @ApiProperty({
    description: `팀 주소 상세`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  addressDetail?: string;
  @ApiProperty({
    description: `주소 경도`,
    required: false,
    nullable: true,
  })
  @Column({
    type: 'decimal',
    precision: 11,
    scale: 8,
    nullable: true,
  })
  longitude?: number;
  @ApiProperty({
    description: `주소 위도`,
    required: false,
    nullable: true,
  })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 8,
    nullable: true,
  })
  latitude?: number;
  @ApiProperty({
    description: `팀 이메일`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  email?: string;
  @ApiProperty({
    description: `팀 연락처`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  tel?: string;
  @ApiProperty({
    description: `팀 핸드폰`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  phone?: string;
  @ApiProperty({
    description: `팀 locale`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  locale?: string;
  @ApiProperty({
    description: `팀 사업자 등록 번호`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  businessRegisterNumber?: string;
  @ApiProperty({
    description: `D-U-N-S(Data Universal Numbering System) 번호`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  dunsNumber?: string;
  @ApiProperty({
    description: `time zone locale`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
  timeZoneLocale: TIME_ZONE;
  @ApiProperty({
    description: `로고 이미지`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  logoImg?: string;
  @ApiProperty({
    description: `사업자 등록증 이미지`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  businessRegisterNumberImg?: string;

  // relation
  @ApiProperty({
    description: `팀 owner`,
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (owner) => owner.teamList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'ownerUUID' })
  owner: User;
  // @ApiProperty({
  //   description: `팀 유저 권한 리스트`,
  //   required: false,
  //   nullable: true,
  //   type: () => [TeamPermission],
  // })
  // @OneToMany(() => TeamPermission, (teamPermission) => teamPermission.team)
  // @JoinColumn({
  //   referencedColumnName: 'uuid',
  //   name: 'teamPermissionUUID',
  // })
  // teamPermissionList: Promise<TeamPermission[]>;
  // @ApiProperty({
  //   description: `팀 유저 출근 리스트`,
  //   required: false,
  //   nullable: true,
  //   type: () => [TeamAttendance],
  // })
  // @OneToMany(() => TeamAttendance, (teamAttendance) => teamAttendance.team)
  // @JoinColumn({
  //   referencedColumnName: 'uuid',
  //   name: 'teamAttendanceUUID',
  // })
  // teamAttendanceList: Promise<TeamAttendance[]>;
  // @ApiProperty({
  //   description: `팀 유저 권한 프로필 리스트`,
  //   required: false,
  //   nullable: true,
  //   type: () => [TeamPermissionProfile],
  // })
  // @OneToMany(
  //   () => TeamPermissionProfile,
  //   (teamPermissionProfile) => teamPermissionProfile.team,
  // )
  // @JoinColumn({
  //   referencedColumnName: 'uuid',
  //   name: 'teamPermissionProfileUUID',
  // })
  // teamPermissionProfileList: Promise<TeamPermissionProfile[]>;
  // @ApiProperty({
  //   description: `팀 유저 출근 카운팅 리스트`,
  //   required: false,
  //   nullable: true,
  //   type: () => [TeamAttendanceCount],
  // })
  // @OneToMany(
  //   () => TeamAttendanceCount,
  //   (teamAttendanceCount) => teamAttendanceCount.team,
  // )
  // @JoinColumn({
  //   referencedColumnName: 'uuid',
  //   name: 'teamAttendanceCountUUID',
  // })
  // teamAttendanceCountList: Promise<TeamAttendanceCount[]>;
}
