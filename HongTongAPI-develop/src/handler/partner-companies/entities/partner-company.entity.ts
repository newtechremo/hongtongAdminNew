import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { IPartnerCompany } from './partner-company.interface';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { PartnerCompanyPermission } from '../../partner-company-permissions/entities/partner-company-permission.entity';
import { PartnerCompanyAttendance } from '../../partner-company-attendances/entities/partner-company-attendance.entity';
import {
  NAME_LENGTH_CONSTANT,
  URL_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { PartnerCompanyPermissionProfile } from '../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { PartnerCompanyAttendanceCount } from '../../partner-company-attendance-counts/entities/partner-company-attendance-count.entity';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { PartnerCompanyJoinToTongPlace } from '../../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import { PartnerCompanyTeam } from '../../partner-company-teams/entities/partner-company-team.entity';

@Entity()
export class PartnerCompany
  extends RemoBaseParanoidVersioningEntity
  implements IPartnerCompany
{
  @ApiProperty({
    description: `협력사 이름`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;
  @ApiProperty({
    description: `협력사 주소`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  address?: string;
  @ApiProperty({
    description: `협력사 주소 상세`,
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
    description: `협력사 이메일`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  email?: string;
  @ApiProperty({
    description: `협력사 연락처`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  tel?: string;
  @ApiProperty({
    description: `협력사 핸드폰`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  phone?: string;
  @ApiProperty({
    description: `협력사 locale`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  locale?: string;
  @ApiProperty({
    description: `협력사 사업자 등록 번호`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, unique: true })
  businessRegisterNumber: string;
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
    description: `시공사 owner UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  ownerUUID: string;
  @ApiProperty({
    description: `협력사 owner`,
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (owner) => owner.partnerCompanyList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'ownerUUID' })
  owner: User;
  @ApiProperty({
    description: `협력사 유저 권한 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyPermission],
  })
  @OneToMany(
    () => PartnerCompanyPermission,
    (partnerCompanyPermission) => partnerCompanyPermission.partnerCompany,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyPermissionUUID',
  })
  partnerCompanyPermissionList: Promise<PartnerCompanyPermission[]>;
  @ApiProperty({
    description: `협력사 유저 출근 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyAttendance],
  })
  @OneToMany(
    () => PartnerCompanyAttendance,
    (partnerCompanyAttendance) => partnerCompanyAttendance.partnerCompany,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyAttendanceUUID',
  })
  partnerCompanyAttendanceList: Promise<PartnerCompanyAttendance[]>;
  @ApiProperty({
    description: `협력사 유저 권한 프로필 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyPermissionProfile],
  })
  @OneToMany(
    () => PartnerCompanyPermissionProfile,
    (partnerCompanyPermissionProfile) =>
      partnerCompanyPermissionProfile.partnerCompany,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyPermissionProfileUUID',
  })
  partnerCompanyPermissionProfileList: Promise<
    PartnerCompanyPermissionProfile[]
  >;
  @ApiProperty({
    description: `협력사 유저 출근 카운팅 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyAttendanceCount],
  })
  @OneToMany(
    () => PartnerCompanyAttendanceCount,
    (partnerCompanyAttendanceCount) =>
      partnerCompanyAttendanceCount.partnerCompany,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyAttendanceCountUUID',
  })
  partnerCompanyAttendanceCountList: Promise<PartnerCompanyAttendanceCount[]>;
  @ApiProperty({
    description: `시공사`,
    required: false,
    nullable: true,
    type: () => Contractor,
  })
  @ManyToOne(() => Contractor, (contractor) => contractor.partnerCompanyList)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorUUID',
  })
  contractor: Promise<Contractor>;
  @ApiProperty({
    description: `join 현장 리스트`,
    required: true,
    nullable: false,
    type: () => [PartnerCompanyJoinToTongPlace],
  })
  @OneToMany(() => PartnerCompanyJoinToTongPlace, (join) => join.partnerCompany)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyJoinToTongPlaceUUID',
  })
  partnerCompanyJoinToTongPlaceList: Promise<PartnerCompanyJoinToTongPlace>[];
  @ApiProperty({
    description: `협력사 팀`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyTeam],
  })
  @OneToMany(
    () => PartnerCompanyTeam,
    (partnerCompanyTeam) => partnerCompanyTeam.partnerCompany,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyTeamUUID',
  })
  partnerCompanyTeamList: Promise<PartnerCompanyTeam[]>;
}
