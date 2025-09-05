import { Column, Entity, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { IContractor } from './contractor.interface';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { ContractorPermission } from '../../contractor-permissions/entities/contractor-permission.entity';
import { ContractorAttendance } from '../../contractor-attendances/entities/contractor-attendance.entity';
import {
  NAME_LENGTH_CONSTANT,
  URL_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { ContractorPermissionProfile } from '../../contractor-permission-profiles/entities/contractor-permission-profile.entity';
import { ContractorAttendanceCount } from '../../contractor-attendance-counts/entities/contractor-attendance-count.entity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';
import { Consortium } from '../../consortiums/entities/consortium.entity';
import { ContractorJobTitle } from '../../contractor-job-titles/entities/contractor-job-title.entity';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { ContractorTeam } from '../../contractor-teams/entities/contractor-team.entity';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { getKenAndValueArrayFromEnum } from '../../../utils/EnumUtil';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../../settings/QuotaManager';
import { ContractorRiskMajorCategory } from '../../risk-categories/entities/contractor-risk-major-category.entity';
import { CreateTongPlacesTransactionEntity } from '../../create-tong-places-transaction/entities/create-tong-places-transaction.entity';

@Entity()
export class Contractor
  extends RemoBaseParanoidVersioningEntity
  implements IContractor
{
  @ApiProperty({
    description: `시공사 이름`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;
  @ApiProperty({
    description: `시공사 허용 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @Column({ nullable: true, default: PERMISSION_STATE.REQUESTED })
  allowState: PERMISSION_STATE;
  @ApiProperty({
    description: `시공사 초기화 상태.${lineBreakFromMD}
    초기 템플릿 데이터 초기화 진행상태에 따라 변경됨.
    ${generateGFMTable([
      ['key', 'description'],
      ...getKenAndValueArrayFromEnum(INITIALIZATION_STATE),
    ])}`,
    required: true,
    nullable: false,
    enum: INITIALIZATION_STATE,
  })
  @Column({ nullable: true, default: INITIALIZATION_STATE.CREATED })
  initializationState: number;
  @ApiProperty({
    description: `시공사 주소`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  address?: string;
  @ApiProperty({
    description: `시공사 주소 상세`,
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
    description: `시공사 이메일`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  email?: string;
  @ApiProperty({
    description: `시공사 연락처`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  tel?: string;
  @ApiProperty({
    description: `시공사 핸드폰`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  phone?: string;
  @ApiProperty({
    description: `시공사 locale`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  locale?: string;
  @ApiProperty({
    description: `시공사 사업자 등록 번호`,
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
  @ApiProperty({
    description:
      '등록 요청한 사업자 등록증 이미지. 요청 확인 후 승인한 경우는 null 로 세팅됨.',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  requestBusinessRegisterNumberImg?: string | null;

  // relation
  @ApiProperty({
    description: `시공사 owner UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  ownerUUID: string;
  @ApiProperty({
    description: `시공사 owner`,
    required: true,
    nullable: false,
    type: () => User,
  })
  @OneToOne(() => User, (owner) => owner.contractor)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'ownerUUID' })
  owner: User;
  @ApiProperty({
    description: `시공사 유저 권한 리스트`,
    required: false,
    nullable: true,
    type: () => [ContractorPermission],
  })
  @OneToMany(
    () => ContractorPermission,
    (contractorPermission) => contractorPermission.contractor,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorPermissionUUID',
  })
  contractorPermissionList: Promise<ContractorPermission[]>;
  @ApiProperty({
    description: `시공사 유저 출근 리스트`,
    required: false,
    nullable: true,
    type: () => [ContractorAttendance],
  })
  @OneToMany(
    () => ContractorAttendance,
    (contractorAttendance) => contractorAttendance.contractor,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorAttendanceUUID',
  })
  contractorAttendanceList: Promise<ContractorAttendance[]>;
  @ApiProperty({
    description: `시공사 유저 권한 프로필 리스트`,
    required: false,
    nullable: true,
    type: () => [ContractorPermissionProfile],
  })
  @OneToMany(
    () => ContractorPermissionProfile,
    (contractorPermissionProfile) => contractorPermissionProfile.contractor,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorPermissionProfileUUID',
  })
  contractorPermissionProfileList: Promise<ContractorPermissionProfile[]>;
  @ApiProperty({
    description: `시공사 유저 출근 카운팅 리스트`,
    required: false,
    nullable: true,
    type: () => [ContractorAttendanceCount],
  })
  @OneToMany(
    () => ContractorAttendanceCount,
    (contractorAttendanceCount) => contractorAttendanceCount.contractor,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorAttendanceCountUUID',
  })
  contractorAttendanceCountList: Promise<ContractorAttendanceCount[]>;
  @ApiProperty({
    description: `협력사 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompany],
  })
  @OneToMany(
    () => PartnerCompany,
    (partnerCompany) => partnerCompany.contractor,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyUUID',
  })
  partnerCompanyList: Promise<PartnerCompany[]>;
  @ApiProperty({
    description: `시공사 현장 리스트`,
    required: false,
    nullable: true,
    type: () => [TongPlace],
  })
  @OneToMany(() => TongPlace, (tongPlace) => tongPlace.contractor)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceUUID',
  })
  tongPlaceList: Promise<TongPlace[]>;
  @ApiProperty({
    description: `컨소시움 리스트 (request)`,
    required: false,
    nullable: true,
    type: () => [Consortium],
  })
  @OneToMany(() => Consortium, (consortium) => consortium.request)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'requestUUID' })
  requestConsortiumList: Promise<Contractor[]>;
  @ApiProperty({
    description: `컨소시움 리스트 (accept)`,
    required: false,
    nullable: true,
    type: () => Consortium,
  })
  @OneToMany(() => Consortium, (consortium) => consortium.accept)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'acceptUUID' })
  acceptConsortiumList: Promise<Contractor[]>;
  @ApiProperty({
    description: `시공사 job title`,
    required: false,
    nullable: true,
    type: () => [ContractorJobTitle],
  })
  @OneToMany(
    () => ContractorJobTitle,
    (contractorJobTitle) => contractorJobTitle.contractor,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorJobTitleUUID',
  })
  contractorJobTitleList: Promise<ContractorJobTitle[]>;
  @ApiProperty({
    description: `시공사 팀`,
    required: false,
    nullable: true,
    type: () => [ContractorTeam],
  })
  @OneToMany(
    () => ContractorTeam,
    (contractorTeam) => contractorTeam.contractor,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorTeamUUID',
  })
  contractorTeamList: Promise<ContractorTeam[]>;
  @ApiProperty({
    description: `시공사 대분류 리스트`,
    required: false,
    nullable: true,
    type: () => [ContractorRiskMajorCategory],
  })
  @OneToMany(
    () => ContractorRiskMajorCategory,
    (majorCategory) => majorCategory.contractor,
  )
  majorCategories: ContractorRiskMajorCategory[];

  @ApiProperty({
    description: `해당 시공사가 요청한 현장 생성 요청 리스트.`,
    required: false,
    nullable: true,
    type: () => [CreateTongPlacesTransactionEntity],
  })
  @OneToMany(
    () => CreateTongPlacesTransactionEntity,
    (createTongPlaceTransaction) => createTongPlaceTransaction.contractor,
  )
  requestCreateTongPlaceTransactions: CreateTongPlacesTransactionEntity[];
}
