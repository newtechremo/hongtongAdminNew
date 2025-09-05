import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { RemoBaseParanoidEntity } from '../../../base/remoBaseEntity';
import { IUser } from './user.interface';
import { Profile } from '../../profiles/entities/profile.entity';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { Team } from '../../teams/entities/team.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { ContractorPermission } from '../../contractor-permissions/entities/contractor-permission.entity';
import { PartnerCompanyPermission } from '../../partner-company-permissions/entities/partner-company-permission.entity';
import { TeamPermission } from '../../team-permissions/entities/team-permission.entity';
import { TongPlacePermission } from '../../tong-place-permissions/entities/tong-place-permission.entity';
import { ContractorAttendance } from '../../contractor-attendances/entities/contractor-attendance.entity';
import { PartnerCompanyAttendance } from '../../partner-company-attendances/entities/partner-company-attendance.entity';
import { TeamAttendance } from '../../team-attendances/entities/team-attendance.entity';
import { TongPlaceAttendance } from '../../tong-place-attendances/entities/tong-place-attendance.entity';
import { ContractorPermissionProfile } from '../../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { PartnerCompanyPermissionProfile } from '../../partner-company-permission-profiles/entities/partner-company-permission-profile.entity';
import { TeamPermissionProfile } from '../../team-permission-profiles/entities/team-permission-profile.entity';
import { TongPlacePermissionProfile } from '../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { USER_STATE } from '../enum/user-state.enum';
import { File } from '../../files/entities/file.entity';
import { CreateTongPlacesTransactionEntity } from '../../create-tong-places-transaction/entities/create-tong-places-transaction.entity';
import { USER_TYPE } from '../enum/user-type.enum';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

@Entity()
export class User extends RemoBaseParanoidEntity implements IUser {
  @ApiProperty({
    description: `유저 전화번호 (ID)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, unique: true })
  phone: string;
  @ApiProperty({
    description: `유저 비밀번호`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  password: string;
  @ApiProperty({
    description: `유저 locale`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  locale: string;
  @ApiProperty({
    description: `유저 state`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: USER_STATE.NEED_PASSWORD_SET })
  state: USER_STATE;
  @ApiProperty({
    description: `android device token`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  deviceToken: string;
  @ApiProperty({
    description: `web device token`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  webDeviceToken: string;
  @ApiProperty({
    description: `apple device token`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  appleDeviceToken: string;

  @ApiProperty({
    description: `백오피스 관리자 계정 여부. true 면 관리자 false 면 일반 유저.`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: false })
  isAdmin: boolean;

  @ApiProperty({
    description: `관리자 계정인 경우(isAdmin 이 true 인 경우) 관리자의 권한 수준.${lineBreakFromMD}
    ${USER_TYPE.ADMIN} 은 리모 백오피스 루트 관리자로 한개만 존재.${lineBreakFromMD}
    (isAdmin 이 false 인 경우) ${USER_TYPE.SALES_MANAGER} 는 리모 영업 혈력사 계정(추천코드로 영업관리위함)으로 여러개 존재 할 수 있음.`,
    required: false,
    nullable: false,
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  adminRole?: 'ADMIN' | 'SALES_MANAGER' | null;

  // relation
  @ApiProperty({
    description: `유저 프로필`,
    required: false,
    nullable: true,
    type: () => Profile,
  })
  @OneToOne(() => Profile, (profile) => profile.owner)
  profile: Profile;
  @ApiProperty({
    description: `시공사`,
    required: false,
    nullable: true,
    type: () => Contractor,
  })
  @OneToOne(() => Contractor, (contractor) => contractor.owner)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  contractor: Promise<Contractor>;
  @ApiProperty({
    description: `협력사 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompany],
  })
  @OneToMany(() => PartnerCompany, (partnerCompany) => partnerCompany.owner)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  partnerCompanyList: Promise<PartnerCompany[]>;
  @ApiProperty({
    description: `팀 리스트`,
    required: false,
    nullable: true,
    type: () => [Team],
  })
  @OneToMany(() => Team, (team) => team.owner)
  teamList: Promise<Team[]>;
  @ApiProperty({
    description: `현장 리스트`,
    required: false,
    nullable: true,
    type: () => [TongPlace],
  })
  @OneToMany(() => TongPlace, (tongPlace) => tongPlace.owner)
  tongPlaceList: Promise<TongPlace[]>;
  @ApiProperty({
    description: `시공사 권한 리스트 (user)`,
    required: false,
    nullable: true,
    type: () => [ContractorPermission],
  })
  @OneToMany(
    () => ContractorPermission,
    (contractorPermission) => contractorPermission.user,
  )
  userContractorPermissionList: Promise<ContractorPermission[]>;
  @ApiProperty({
    description: `시공사 권한 리스트 (provider)`,
    required: false,
    nullable: true,
    type: () => [ContractorPermission],
  })
  @OneToMany(
    () => ContractorPermission,
    (contractorPermission) => contractorPermission.user,
  )
  providerContractorPermissionList: Promise<ContractorPermission[]>;
  @ApiProperty({
    description: `협력사 권한 리스트 (user)`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyPermission],
  })
  @OneToMany(
    () => PartnerCompanyPermission,
    (partnerCompanyPermission) => partnerCompanyPermission.user,
  )
  userPartnerCompanyPermissionList: Promise<PartnerCompanyPermission[]>;
  @ApiProperty({
    description: `협력사 권한 리스트 (provider)`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyPermission],
  })
  @OneToMany(
    () => PartnerCompanyPermission,
    (partnerCompanyPermission) => partnerCompanyPermission.user,
  )
  providerPartnerCompanyPermissionList: Promise<PartnerCompanyPermission[]>;
  @ApiProperty({
    description: `팀 권한 리스트 (user)`,
    required: false,
    nullable: true,
    type: () => [TeamPermission],
  })
  @OneToMany(() => TeamPermission, (teamPermission) => teamPermission.user)
  userTeamPermissionList: Promise<TeamPermission[]>;
  @ApiProperty({
    description: `팀 권한 리스트 (provider)`,
    required: false,
    nullable: true,
    type: () => [TeamPermission],
  })
  @OneToMany(() => TeamPermission, (teamPermission) => teamPermission.user)
  providerTeamPermissionList: Promise<TeamPermission[]>;
  @ApiProperty({
    description: `현장 권한 리스트 (user)`,
    required: false,
    nullable: true,
    type: () => [TongPlacePermission],
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlacePermissionUUID',
  })
  userTongPlacePermissionList: Promise<TongPlacePermission[]>;
  @ApiProperty({
    description: `현장 권한 리스트 (provider)`,
    required: false,
    nullable: true,
    type: () => [TongPlacePermission],
  })
  @OneToMany(
    () => TongPlacePermission,
    (tongPlacePermission) => tongPlacePermission.user,
  )
  providerTongPlacePermissionList: Promise<TongPlacePermission[]>;
  @ApiProperty({
    description: `시공사 출근 리스트`,
    required: false,
    nullable: true,
    type: () => [ContractorAttendance],
  })
  @OneToMany(
    () => ContractorAttendance,
    (contractorAttendance) => contractorAttendance.user,
  )
  contractorAttendanceList: Promise<ContractorAttendance[]>;
  @ApiProperty({
    description: `협력사 출근 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyAttendance],
  })
  @OneToMany(
    () => PartnerCompanyAttendance,
    (partnerCompanyAttendance) => partnerCompanyAttendance.user,
  )
  partnerCompanyAttendanceList: Promise<PartnerCompanyAttendance[]>;
  @ApiProperty({
    description: `팀 출근 리스트`,
    required: false,
    nullable: true,
    type: () => [TeamAttendance],
  })
  @OneToMany(() => TeamAttendance, (teamAttendance) => teamAttendance.user)
  teamAttendanceList: Promise<TeamAttendance[]>;
  @ApiProperty({
    description: `현장 출근 리스트`,
    required: false,
    nullable: true,
    type: () => [TongPlaceAttendance],
  })
  @OneToMany(
    () => TongPlaceAttendance,
    (tongPlaceAttendance) => tongPlaceAttendance.user,
  )
  tongPlaceAttendanceList: Promise<TongPlaceAttendance[]>;
  @ApiProperty({
    description: `시공사 권한 프로필 리스트`,
    required: false,
    nullable: true,
    type: () => [ContractorPermissionProfile],
  })
  @OneToMany(
    () => ContractorPermissionProfile,
    (contractorPermissionProfile) => contractorPermissionProfile.user,
  )
  contractorPermissionProfileList: Promise<ContractorPermissionProfile[]>;
  @ApiProperty({
    description: `협력사 권한 프로필 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyPermissionProfile],
  })
  @OneToMany(
    () => PartnerCompanyPermissionProfile,
    (partnerCompanyPermissionProfile) => partnerCompanyPermissionProfile.user,
  )
  partnerCompanyPermissionProfileList: Promise<
    PartnerCompanyPermissionProfile[]
  >;
  @ApiProperty({
    description: `팀 권한 프로필 리스트`,
    required: false,
    nullable: true,
    type: () => [TeamPermissionProfile],
  })
  @OneToMany(
    () => TeamPermissionProfile,
    (teamPermissionProfile) => teamPermissionProfile.user,
  )
  teamPermissionProfileList: Promise<TeamPermissionProfile[]>;
  @ApiProperty({
    description: `현장 권한 프로필 리스트`,
    required: false,
    nullable: true,
    type: () => [TongPlacePermissionProfile],
  })
  @OneToMany(
    () => TongPlacePermissionProfile,
    (tongPlacePermissionProfile) => tongPlacePermissionProfile.user,
  )
  tongPlacePermissionProfileList: Promise<TongPlacePermissionProfile[]>;
  @ApiProperty({
    description: `개인 서류`,
    required: false,
    nullable: true,
    type: () => [File],
  })
  @OneToMany(() => File, (file) => file.user)
  fileList: File[];
  @ApiProperty({
    description: `유저가 요청한 현장 생성 요청 리스트`,
    required: false,
    nullable: true,
    type: () => [CreateTongPlacesTransactionEntity],
  })
  @OneToMany(
    () => CreateTongPlacesTransactionEntity,
    (createTongPlaceTransaction) => createTongPlaceTransaction.requester,
  )
  requestCreateTongPlaceTransactions: CreateTongPlacesTransactionEntity[];
  @ApiProperty({
    description: `유저가 승인한 현장 생성 요청 리스트`,
    required: false,
    nullable: true,
    type: () => [CreateTongPlacesTransactionEntity],
  })
  @OneToMany(
    () => CreateTongPlacesTransactionEntity,
    (createTongPlaceTransaction) => createTongPlaceTransaction.reviewer,
  )
  reviewCreateTongPlaceTransactions: CreateTongPlacesTransactionEntity[];
}
