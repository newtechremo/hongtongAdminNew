import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { RemoBaseParanoidVersioningEntity } from '../../../base/remoBaseEntity';
import { ITongPlace } from './tong-place.interface';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { TongPlacePermission } from '../../tong-place-permissions/entities/tong-place-permission.entity';
import { TongPlaceAttendance } from '../../tong-place-attendances/entities/tong-place-attendance.entity';
import {
  NAME_LENGTH_CONSTANT,
  URL_LENGTH_CONSTANT,
} from '../../../constants/VarcharConstants';
import { TongPlacePermissionProfile } from '../../tong-place-permission-profiles/entities/tong-place-permission-profile.entity';
import { TongPlaceAttendanceCount } from '../../tong-place-attendance-counts/entities/tong-place-attendance-count.entity';
import { TONG_PLACE_INDUSTRY } from '../enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../enum/tong-place-type.enum';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { TIME_ZONE } from '../enum/tong-place-time-zone';
import { Consortium } from '../../consortiums/entities/consortium.entity';
import { TongPlaceJobTitle } from '../../tong-place-job-titles/entities/tong-place-job-title.entity';
import { Payment } from '../../payments/entities/payment.entity';
import { PartnerCompanyJoinToTongPlace } from '../../partner-company-join-to-tong-place/entities/partner-company-join-to-tong-place.entity';
import {
  TongPlaceStateEnum,
  TongPlaceStateType,
} from '../enum/tong-place-state.enum';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import {
  getKenAndValueArrayFromEnum,
  getKeysFromEnum,
} from '../../../utils/EnumUtil';
import { TongPlaceTeam } from '../../tong-place-teams/entities/tong-place-team.entity';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../../settings/QuotaManager';
import { ApprovalLine } from '../../approval-lines/entities/approval-line.entity';
import { TongPlaceRiskMajorCategory } from '../../risk-categories/entities/tong-place-risk-major-category.entity';
import { CreateTongPlacesTransactionEntity } from '../../create-tong-places-transaction/entities/create-tong-places-transaction.entity';

@Entity()
export class TongPlace
  extends RemoBaseParanoidVersioningEntity
  implements ITongPlace
{
  @ApiProperty({
    description: `현장의 공사 진행 상태.${lineBreakFromMD}
    처음 공사 시작일 과 공사 마감일이 설정 안된 상태는 ${
      TongPlaceStateEnum.NOT_STARTED
    } 이다.${lineBreakFromMD}
    constructionStartDate(공사 시작 날짜)부터 constructionEndDate(공사 마감 날짜) 까지는 ${
      TongPlaceStateEnum.IN_OPERATION
    } 이다.${lineBreakFromMD}
    constructionEndDate 가 지난 경우는 ${
      TongPlaceStateEnum.COMPLETED
    } 상태이고${lineBreakFromMD}
    중간에 중단 요청을 한경우는 ${
      TongPlaceStateEnum.STOPPED
    } 이다.${lineBreakFromMD}
    ${generateGFMTable([
      ['가능한 상태.'],
      getKeysFromEnum(TongPlaceStateEnum),
    ])}`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: TongPlaceStateEnum.NOT_STARTED })
  state: TongPlaceStateType;
  @ApiProperty({
    description: `현장 허용 상태 ${generateGFMTable([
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
    description: `현장 허용 상태 sorting용 컬럼${lineBreakFromMD}
    REQUESTED:0, ALLOWED:1, DISALLOWED:2`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  @Column({ nullable: true, default: 0 })
  allowStateSorting: number;
  @ApiProperty({
    description: `현장 초기화 상태.${lineBreakFromMD}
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
    description: `산업 구분`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  industryClassification: TONG_PLACE_INDUSTRY;
  @ApiProperty({
    description: `현장 이름`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, type: 'varchar', length: NAME_LENGTH_CONSTANT })
  name: string;
  @ApiProperty({
    description: `현장 사진`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  placeImg?: string;
  @ApiProperty({
    description: `사업자 등록증 이미지`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, type: 'varchar', length: URL_LENGTH_CONSTANT })
  businessRegisterNumberImg?: string;
  @ApiProperty({
    description: `현장 구분`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  placeClassification: TONG_PLACE_CONTRACTOR;
  @ApiProperty({
    description: `시공사 이름`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, length: NAME_LENGTH_CONSTANT })
  contractorName?: string;
  @ApiProperty({
    description: `단독현장 소속명`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, length: NAME_LENGTH_CONSTANT })
  affiliatedCompany?: string;
  @ApiProperty({
    description: `사업자 등록 번호`,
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
    description: `공사 시작 날짜`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  constructionStartDate: Date;
  @ApiProperty({
    description: `공사 종료 날짜`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  constructionEndDate: Date;
  @ApiProperty({
    description: `현장 주소`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  address: string;
  @ApiProperty({
    description: `현장 주소 상세`,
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
    description: `현장 전화번호, 팩스번호`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  tongPlaceNumber: string;
  @ApiProperty({
    description: `현장 locale`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: 'ko-KR' })
  locale: string;
  @ApiProperty({
    description: `현장 공사 종류`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  constructionType: TONG_PLACE_TYPE;
  @ApiProperty({
    description: `공사 금액 (백만원)`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false })
  constructionAmount: number;
  @ApiProperty({
    description: `time zone locale`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: TIME_ZONE['Asia/Seoul'] })
  timeZoneLocale: TIME_ZONE;
  @ApiProperty({
    description: `시스템 퇴근 사용 여부`,
    required: true,
    nullable: false,
  })
  @Column({ nullable: false, default: true })
  useSystemLeave: boolean;
  @ApiProperty({
    description: `산재 개시 번호`,
    required: false,
    nullable: true,
  })
  @Column({ nullable: true })
  workersCompensationClaimNumber?: string;

  // relation
  @ApiProperty({
    description: `시공사 owner UUID`,
    required: true,
    nullable: false,
  })
  @Column({ type: 'uuid', nullable: false })
  ownerUUID: string;
  @ApiProperty({
    description: `현장 owner`,
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (owner) => owner.tongPlaceList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'ownerUUID' })
  owner: User;
  @ApiProperty({
    description: `현장 유저 권한 리스트`,
    required: false,
    nullable: true,
    type: () => [TongPlacePermission],
  })
  @OneToMany(
    () => TongPlacePermission,
    (tongPlacePermission) => tongPlacePermission.tongPlace,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlacePermissionUUID',
  })
  tongPlacePermissionList: Promise<TongPlacePermission[]>;
  @ApiProperty({
    description: `현장 유저 출근 리스트`,
    required: false,
    nullable: true,
    type: () => [TongPlaceAttendance],
  })
  @OneToMany(
    () => TongPlaceAttendance,
    (tongPlaceAttendance) => tongPlaceAttendance.tongPlace,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceAttendanceUUID',
  })
  tongPlaceAttendanceList: Promise<TongPlaceAttendance[]>;
  @ApiProperty({
    description: `현장 유저 권한 프로필 리스트`,
    required: false,
    nullable: true,
    type: () => [TongPlacePermissionProfile],
  })
  @OneToMany(
    () => TongPlacePermissionProfile,
    (tongPlacePermissionProfile) => tongPlacePermissionProfile.tongPlace,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlacePermissionProfileUUID',
  })
  tongPlacePermissionProfileList: Promise<TongPlacePermissionProfile[]>;
  @ApiProperty({
    description: `현장 유저 출근 카운팅 리스트`,
    required: false,
    nullable: true,
    type: () => [TongPlaceAttendanceCount],
  })
  @OneToMany(
    () => TongPlaceAttendanceCount,
    (tongPlaceAttendanceCount) => tongPlaceAttendanceCount.tongPlace,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceAttendanceCountUUID',
  })
  tongPlaceAttendanceCountList: Promise<TongPlaceAttendanceCount[]>;
  @ApiProperty({
    description: `현장 시공사`,
    required: false,
    nullable: true,
    type: () => Contractor,
  })
  @ManyToOne(() => Contractor, (contractor) => contractor.tongPlaceList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'contractorUUID',
  })
  contractor: Promise<Contractor>;
  @ApiProperty({
    description: `컨소시움`,
    required: false,
    nullable: true,
    type: () => Consortium,
  })
  @ManyToOne(() => Consortium, (consortium) => consortium.tongPlaceList)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'consortiumUUID',
  })
  consortium: Promise<Consortium>;
  @ApiProperty({
    description: `tong place job title`,
    required: false,
    nullable: true,
    type: () => [TongPlaceJobTitle],
  })
  @OneToMany(
    () => TongPlaceJobTitle,
    (tongPlaceJobTitle) => tongPlaceJobTitle.tongPlace,
  )
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceJobTitleUUID',
  })
  tongPlaceJobTitleList: Promise<TongPlaceJobTitle[]>;
  @OneToMany(() => Payment, (payment) => payment.subscriber)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'paymentUUID',
  })
  payments: Promise<Payment>;
  @ApiProperty({
    description: `join 협력사 리스트`,
    required: false,
    nullable: true,
    type: () => [PartnerCompanyJoinToTongPlace],
  })
  @OneToMany(() => PartnerCompanyJoinToTongPlace, (join) => join.tongPlace)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'partnerCompanyJoinToTongPlaceUUID',
  })
  partnerCompanyJoinToTongPlaceList: Promise<PartnerCompanyJoinToTongPlace>[];
  @ApiProperty({
    description: `현장 팀`,
    required: false,
    nullable: true,
    type: () => [TongPlaceTeam],
  })
  @OneToMany(() => TongPlaceTeam, (tongPlaceTeam) => tongPlaceTeam.tongPlace)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'tongPlaceTeamUUID',
  })
  tongPlaceTeamList: Promise<TongPlaceTeam[]>;
  @ApiProperty({
    description: `결재라인`,
    required: false,
    nullable: true,
    type: () => [ApprovalLine],
  })
  @OneToMany(() => ApprovalLine, (approvalLine) => approvalLine.tongPlace)
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'approvalLineUUID',
  })
  approvalLineList: Promise<ApprovalLine[]>;
  @ApiProperty({
    description: `현장 대분류 리스트`,
    required: false,
    nullable: true,
    type: () => [TongPlaceRiskMajorCategory],
  })
  @OneToMany(
    () => TongPlaceRiskMajorCategory,
    (majorCategory) => majorCategory.tongPlace,
  )
  majorCategories: TongPlaceRiskMajorCategory[];
  @ApiProperty({
    description: '현장 생성 요청 정보',
    required: false,
    nullable: true,
    type: () => CreateTongPlacesTransactionEntity,
  })
  @OneToOne(() => CreateTongPlacesTransactionEntity, { nullable: true })
  @JoinColumn({
    referencedColumnName: 'uuid',
    name: 'createTongPlaceTransactionUUID',
  })
  createTongPlaceTransaction:
    | CreateTongPlacesTransactionEntity
    | (CreateTongPlacesTransactionEntity & string)
    | string;
}
